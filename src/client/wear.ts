import { GlProgram, Graphics, Mesh, MeshGeometry, Shader, UniformGroup } from "pixi.js";
import { PRIZED, TOP_GRADE, type Copy } from "../shared/grading.js";
import { COLORS, label } from "./theme.js";

const W = 300, H = 416;

const quad = new MeshGeometry({
  positions: new Float32Array([0, 0, W, 0, W, H, 0, H]),
  uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
});

const VERTEX = `#version 300 es
in vec2 aPosition;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
out vec2 vP;
void main() {
  vP = aPosition;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1)).xy, 0, 1);
}
`;

/*
 * Everything is worked out per pixel, in the card's own pixels, and drawn into a texture once per grade and look.
 * Noise decides where the print gives way, so borders fray, and each mark has light on one side and shadow on the
 * other, from the lamp at the top left.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vP;
out vec4 result;
/** Grades below 10, and which of the looks. */
uniform float uLost;
uniform float uLook;
const vec2 CARD = vec2(300, 416);
const vec3 INK_SHADE = vec3(0.07, 0.035, 0.09);

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ramp(float from, float to, float x) { float t = clamp((x - from) / (to - from), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, size = 0.533;
  for (int i = 0; i < 4; i++) { sum += noise(p) * size; p = turn(0.6) * p * 2.03 + 17.0; size *= 0.5; }
  return sum;
}
/** A random number from a to b for this card: "thing" is what it's for, "k" which property. */
float pick(float thing, float k, float a, float b) { return mix(a, b, hash(vec2(thing * 7.31 + uLook * 53.7 + uLost * 11.9, k * 5.17 + 3.0))); }
vec2 place() { return vec2(uLook * 91.0 + uLost * 37.0, uLook * 47.0); }

/** What's been laid over the card so far, premultiplied. */
vec4 done = vec4(0);
void lay(vec3 color, float a) { a = clamp(a, 0.0, 1.0); done = done * (1.0 - a) + vec4(color * a, a); }
/** Light above 0, shadow below. */
void shade(float light) { if (light > 0.0) { lay(vec3(1.0, 0.97, 0.92), light); } else { lay(INK_SHADE, -light); } }

float inside(vec2 p) {
  vec2 q = abs(p - CARD * 0.5) - CARD * 0.5 + 24.0;
  return 24.0 - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
}
/** How much coffee went into the card here. Bare paper takes its color. */
float soaked = 0.0;
/** The card's bare fibers, greyer the more it went through. */
vec3 paper(vec2 p) {
  float fiber = noise(turn(0.5) * p * vec2(0.25, 1.1)) * 0.6 + noise(p * 0.9) * 0.4;
  return mix(vec3(0.98, 0.94, 0.86), vec3(0.8, 0.7, 0.58), fiber * 0.45 + uLost * 0.03 * fbm(p * 0.06 + 40.0)) * mix(vec3(1), vec3(0.72, 0.5, 0.31), soaked);
}

/** How far past the rubbed-off border a point is, in pixels: above 0 the print is gone. */
float rubbed(vec2 p) {
  float corner = 0.0;
  float first = floor(pick(1.0, 1.0, 0.0, 3.99));
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    // one corner on a 9, all of them from 8 on
    if (uLost < 1.5 && n != first) { continue; }
    vec2 at = vec2(mod(n, 2.0), floor(n / 2.0)) * CARD;
    corner += exp(-length(p - at) / (12.0 + uLost * 1.7)) * pick(n + 2.0, 1.0, 0.6, 1.25);
  }
  float patches = ramp(0.44, 0.72, fbm(p * 0.035 + place()));
  float reach = (uLost * 0.62 - 0.3) * (patches * 1.6 + 0.2) + corner * (uLost < 1.5 ? 18.0 : 9.0 + uLost * 2.1);
  return reach * (0.55 + 0.75 * fbm(p * 0.09 + place())) + (fbm(p * 0.45) - 0.5) * 3.0 - inside(p) - 0.6;
}

/** A fold: "far" is the distance to it with a sign, "along" the way on it. The print cracks off in flakes. */
void fold(vec2 p, float far, float along, float strength) {
  far += (fbm(vec2(along * 0.035, strength * 9.0) + place()) - 0.5) * 9.0 + (noise(vec2(along * 0.22, 4.0)) - 0.5) * 2.4;
  float side = far > 0.0 ? 1.0 : -1.0;
  // the card no longer lies flat: one side catches the lamp, the other falls into shadow
  shade(side < 0.0 ? 0.2 * strength * exp(far / 13.0) : -0.42 * strength * exp(-far / 15.0));
  float loose = fbm(p * 0.16 + place() + 5.0);
  float wide = strength * (0.5 + 4.2 * ramp(0.42, 0.78, loose));
  lay(paper(p), 0.45 * strength * ramp(wide + 6.0, 0.0, abs(far)) * ramp(0.35, 0.7, fbm(p * 0.4)));
  float x = wide - abs(far) + (noise(p * 0.7) - 0.5) * 1.4;
  lay(INK_SHADE, 0.3 * strength * ramp(-2.2, 0.4, x + side * 0.7));
  lay(paper(p), 0.92 * ramp(-0.9, 1.2, x));
  lay(INK_SHADE, 0.35 * strength * ramp(1.2, 0.0, abs(far)));
}

/** One stroke of something sharp: it tapers, skips, and has a lit and a shadowed lip. */
void scratch(vec2 p, vec2 at, float angle, float len, float bend, float wide, float deep, float n) {
  vec2 q = turn(-angle) * (p - at);
  float t = q.x / len;
  if (abs(t) >= 1.0) { return; }
  float far = q.y - bend * t * t - (noise(vec2(q.x * 0.045, n * 3.7)) - 0.5) * 3.0;
  if (abs(far) > wide * 2.0 + 4.0) { return; }
  float press = pow(1.0 - t * t, 0.7) * (0.45 + 0.55 * ramp(0.25, 0.6, noise(vec2(q.x * 0.07, n * 9.1))));
  float w = wide * press;
  float down = far * (cos(angle) > 0.0 ? 1.0 : -1.0);
  lay(INK_SHADE, deep * press * 0.34 * ramp(w + 1.8, 0.0, abs(down + 0.9)));
  float grain = 0.6 + 0.4 * noise(vec2(q.x * 0.5, far * 1.5 + n));
  lay(mix(vec3(0.86, 0.84, 0.88), paper(p), deep), deep * press * grain * ramp(w + 0.7, w * 0.25, abs(far)));
}

/** Joins two shapes like drops that touch. Both are depths: above 0 inside. */
float join(float a, float b, float soft) { float t = clamp(0.5 + 0.5 * (a - b) / soft, 0.0, 1.0); return mix(b, a, t) + soft * t * (1.0 - t); }
/** How deep inside the spill a point is, in pixels, below 0 outside: what a dripping cup left of its foot, and the puddle that ran out of it. */
float spill(vec2 p, vec2 at, float r) {
  vec2 q = p - at;
  q += (vec2(fbm(p * 0.011 + place() + 20.0), fbm(p * 0.011 + place() + 63.0)) - 0.5) * r * 0.75;
  float way = pick(20.0, 6.0, 0.0, 6.28);
  vec2 k = turn(-way) * q; // the puddle is on the right of it
  // it was pushed a little and never stood flat, so its foot is no circle, and open where it stayed dry
  float foot = length(k * vec2(0.93, 1.1)) - r;
  float wet = ramp(-1.5, 0.3, k.x / r + (fbm(p * 0.02 + place() + 5.0) - 0.5) * 3.0);
  float ring = mix(-3.5, 3.8, wet) - abs(foot);
  vec2 pool = k - vec2(r * 0.72, r * 0.25);
  float puddle = r * 0.62 - length(pool * vec2(1.05, 0.8));
  float deep = join(puddle, ring, 10.0);
  // the fibers drew it further in some places than in others
  return deep + (fbm(p * 0.05 + 31.0) - 0.5) * 6.0 + (fbm(turn(0.5) * p * vec2(0.12, 0.4)) - 0.5) * 2.0;
}
/** One edge a puddle left as it dried: sharp outside, fading inwards, and paler in places. */
float tide(float deep, float wide, float n, vec2 p) {
  float strong = ramp(0.3, 0.62, fbm(p * 0.018 + place() + n * 13.0));
  return ramp(-0.9, 0.9, deep) * exp(-max(deep, 0.0) / wide) * (0.3 + 0.7 * strong);
}
/** Coffee that went into the card. It darkens the print from below instead of lying on it, and the paper swelled. */
void coffee(vec2 p, vec2 at, float r) {
  float deep = spill(p, at, r);
  // droplets that landed around it
  for (float i = 0.0; i < (uLost > 7.5 ? 9.0 : 5.0); i++) {
    float a = pick(i + 21.0, 1.0, 0.0, 6.28), size = 1.8 + 6.0 * pow(pick(i + 21.0, 3.0, 0.0, 1.0), 3.0);
    vec2 q = p - at - vec2(cos(a), sin(a)) * r * pick(i + 21.0, 2.0, 1.3, 2.2);
    deep = max(deep, size - length(q + (vec2(noise(p * 0.09 + a), noise(p * 0.09 + a + 9.0)) - 0.5) * size * 0.8));
  }
  // damp around it, and under the cup: barely there
  lay(vec3(0.3, 0.16, 0.06), 0.14 * ramp(-24.0, 0.0, deep));
  if (deep < -3.0) { return; }
  soaked = ramp(-1.5, 3.0, deep);
  float cloud = fbm(p * 0.022 + place() + 70.0), grain = 0.85 + 0.3 * fbm(turn(0.5) * p * vec2(0.12, 0.45));
  // wet through: the colors go brown and dark, and the print shows through
  lay(vec3(0.42, 0.22, 0.08), soaked * (0.2 + 0.2 * ramp(0.35, 0.65, cloud)) * grain);
  lay(vec3(0.12, 0.055, 0.02), soaked * (0.04 + 0.16 * ramp(0.6, 0.35, cloud)) * grain);
  // it swelled and dried wavy
  float wave = fbm(p * 0.03 + place()) - fbm(p * 0.03 + place() + vec2(0.13, 0.16));
  shade(clamp(wave * 1.5, -0.2, 0.12) * soaked);
  // it dried from the outside in, and stopped a few times
  float drift = (fbm(p * 0.025 + 90.0) - 0.5) * 10.0;
  lay(vec3(0.17, 0.075, 0.02), 0.8 * tide(deep, 2.6, 1.0, p) * grain);
  lay(vec3(0.2, 0.09, 0.03), 0.28 * tide(deep - 9.0 + drift, 3.5, 2.0, p) * grain);
  lay(vec3(0.2, 0.09, 0.03), 0.2 * tide(deep - 19.0 + drift * 1.3, 5.0, 3.0, p) * grain);
  // a few grounds
  lay(vec3(0.1, 0.05, 0.02), 0.5 * soaked * ramp(0.86, 0.94, noise(p * 0.55 + 14.0)));
}

void main() {
  vec2 p = vP;
  float used = uLost / 9.0;

  // handled: the print fades in patches and grime gathers toward the edges
  float cloudy = fbm(p * 0.012 + place()), edge = max(inside(p), 0.0);
  lay(vec3(0.82, 0.76, 0.7), used * used * 0.2 * ramp(0.35, 0.75, cloudy));
  lay(vec3(0.2, 0.13, 0.08), used * used * 0.5 * exp(-edge / (10.0 + 22.0 * used)) * (0.4 + fbm(p * 0.05 + 7.0)));
  // a 2 and a 1 are properly dirty
  if (uLost > 7.5) {
    float grime = fbm(p * 0.018 + fbm(p * 0.03 + place()) * 2.0 + place());
    float much = uLost - 7.0;
    lay(vec3(0.24, 0.16, 0.09), much * 0.18 * ramp(0.36, 0.72, grime));
    lay(vec3(0.16, 0.1, 0.06), much * 0.17 * ramp(0.66, 0.8, noise(p * 0.5)) * ramp(0.4, 0.65, fbm(p * 0.03 + 50.0)));
  }

  // 4 and below: a coffee spilled at the café
  if (uLost > 5.5) {
    coffee(p, vec2(pick(20.0, 1.0, 70.0, 230.0), pick(20.0, 2.0, 100.0, 195.0)), pick(20.0, 3.0, 50.0, 62.0));
  }

  // hairlines from sliding over tables: you only see them where the light is right
  float light = 0.35 + 0.65 * ramp(0.35, 0.65, fbm(p * 0.014 + place() + 11.0));
  for (float i = 0.0; i < uLost * 5.0 - 4.0; i++) {
    float n = i + 100.0;
    scratch(p, vec2(pick(n, 1.0, 10.0, 290.0), pick(n, 2.0, 10.0, 406.0)), pick(n, 3.0, -1.5, 1.5), pick(n, 4.0, 14.0, 60.0), pick(n, 5.0, -8.0, 8.0), 0.35, (0.16 + used * 0.24) * light, n);
  }
  // 7 and below: real scratches, each a bundle of strokes, mostly above the text
  float bundles = uLost < 2.5 ? 0.0 : uLost < 3.5 ? 2.0 : floor(uLost * 0.75);
  for (float i = 0.0; i < bundles; i++) {
    float n = i + 60.0;
    vec2 at = vec2(pick(n, 1.0, 50.0, 250.0), pick(n, 2.0, 50.0, 235.0));
    float angle = pick(n, 3.0, -1.2, 0.7), len = pick(n, 4.0, 26.0, 40.0 + uLost * 5.0), bend = pick(n, 5.0, -14.0, 14.0);
    for (float j = 0.0; j < 4.0; j++) {
      float m = n * 10.0 + j;
      if (j > 0.5 && pick(m, 1.0, 0.0, 1.0) > 0.3 + used * 0.5) { continue; }
      vec2 off = turn(angle) * vec2(pick(m, 2.0, -14.0, 14.0), j * pick(m, 3.0, 2.5, 5.0));
      scratch(p, at + off, angle + pick(m, 4.0, -0.06, 0.06), len * (j > 0.5 ? pick(m, 5.0, 0.3, 0.8) : 1.0), bend, j > 0.5 ? 0.4 : 0.6 + used * 0.7, j > 0.5 ? 0.5 : 0.85, m);
    }
  }

  // 5 and below: a corner that was bent
  if (uLost > 4.5) {
    float which = floor(pick(1.0, 7.0, 0.0, 3.99));
    vec2 right = vec2(mod(which, 2.0), floor(which / 2.0));
    vec2 q = abs(p - right * CARD);
    float lean = pick(1.0, 8.0, 0.75, 1.3), size = pick(1.0, 9.0, 40.0, 50.0) + uLost * 2.5;
    float far = (q.x * lean + q.y - size) / length(vec2(lean, 1));
    if (far < 0.0) { shade((right.y > 0.5 ? -0.3 : 0.16) * ramp(0.0, -34.0, far) - 0.1); }
    fold(p, right.y > 0.5 ? -far : far, q.x - q.y + 200.0, 0.62 + used * 0.25);
  }
  // 3 and below: folded once, and once more
  for (float i = 0.0; i < uLost - 6.0; i++) {
    float n = i + 40.0, a = pick(n, 1.0, -0.24, 0.24) + (i > 1.5 ? 1.35 : 0.0);
    vec2 q = turn(-a) * (p - vec2(pick(n, 2.0, 110.0, 190.0), i < 0.5 ? pick(n, 3.0, 150.0, 215.0) : i < 1.5 ? pick(n, 3.0, 288.0, 318.0) : 120.0));
    fold(p, q.y, q.x + 300.0 + i * 500.0, i < 0.5 ? 1.0 : 0.65);
  }

  // edges and corners: rubbed down to the paper, thinning out into the print
  float x = rubbed(p);
  lay(paper(p), 0.5 * ramp(-5.0 - uLost, 0.5, x) * ramp(0.35, 0.75, fbm(p * 0.4 + 9.0)));
  lay(INK_SHADE, 0.2 * ramp(-2.5, 0.0, x));
  lay(paper(p), ramp(-1.0, 1.4, x));
  shade(-0.22 * ramp(-0.5, 1.0, x) * ramp(2.4, 0.0, rubbed(p - vec2(1.1, 1.4)))); // the lip of the print around it
  shade(-0.3 * ramp(-0.5, 1.0, x) * ramp(3.0, 0.0, edge) * used);

  // 2 and below: torn at the side, and on a 1 taped together again
  if (uLost > 7.5) {
    float right = mod(uLook, 2.0);
    vec2 q = vec2(right > 0.5 ? CARD.x - p.x : p.x, p.y - 206.0);
    float deep = 92.0, t = clamp(q.x / deep, 0.0, 1.2);
    float path = (fbm(vec2(q.x * 0.045, uLook * 5.0)) - 0.5) * 34.0 + (noise(vec2(q.x * 0.3, 7.0)) - 0.5) * 4.0 - q.x * 0.12;
    float gap = 9.0 * pow(max(1.0 - t, 0.0), 0.75), far = q.y - path;
    if (t < 1.0) {
      float away = abs(far) - gap;
      shade(-0.5 * ramp(16.0, 0.0, away) * (1.0 - t) * step(0.0, far));
      float lip = (far > 0.0 ? 3.0 : 7.0) * (0.35 + fbm(p * 0.12)) * ramp(1.0, 0.75, t);
      lay(paper(p), ramp(lip + 0.8, lip - 0.8, away));
      lay(vec3(0.045, 0.03, 0.08), ramp(0.7, -0.7, away));
      lay(vec3(0.0), 0.5 * ramp(0.0, 3.0, gap) * ramp(4.0, 0.0, far + gap) * step(-gap, far));
    }
    if (uLost > 8.5) {
      vec2 k = turn(0.14) * (vec2(q.x - 58.0, q.y + 2.0));
      vec2 size = vec2(66.0 + 2.2 * abs(fract(k.y * 0.16) * 2.0 - 1.0), 23.0);
      vec2 r = abs(k) - size;
      float off = max(r.x, r.y);
      shade(-0.3 * ramp(5.0, 0.0, max(off, 0.0)) * step(0.0, off));
      float on = ramp(0.6, -0.6, off);
      float wrinkle = fbm(vec2(k.x * 0.05 + k.y * 0.02, k.y * 0.012) + 3.0);
      lay(vec3(0.93, 0.82, 0.55), on * (0.36 + 0.16 * fbm(k * 0.05)));
      lay(vec3(1.0, 0.97, 0.86), on * (0.4 * ramp(0.035, 0.0, abs(wrinkle - 0.5)) + 0.22 * ramp(7.0, 0.0, abs(k.y + 11.0 + k.x * 0.05)) + 0.35 * ramp(1.6, 0.2, abs(off + 1.0))));
      lay(vec3(0.4, 0.27, 0.12), on * 0.3 * ramp(-5.0, 0.0, off) * fbm(p * 0.1));
    }
  }

  result = done * ramp(-0.5, 0.5, inside(p));
}
`;

let program: GlProgram | undefined;

/** What a grade below 10 did to a card, over its picture: each grade down adds something you can point at. */
export function drawWear(grade: number, look: number): Mesh<MeshGeometry, Shader> {
  program ??= new GlProgram({ vertex: VERTEX, fragment: FRAGMENT, name: "wear" });
  const wear = new UniformGroup({ uLost: { value: TOP_GRADE - grade, type: "f32" }, uLook: { value: look, type: "f32" } });
  return new Mesh({ geometry: quad, shader: new Shader({ glProgram: program, resources: { wear } }) });
}

/** Gold for a 10, teal for what else the cashier shows off, plain for the rest. */
export const gradeColor = (grade: number) => (grade === TOP_GRADE ? 0xffd166 : grade >= PRIZED ? COLORS.teal : 0xb9aed0);

/** How far a graded card's case sticks out on each side. */
export const CASE_EDGE = 32;
/** How much smaller to draw a card so its case takes about the room of a card without one. */
export const caseFit = (copy: Copy | null) => (copy?.graded ? (W + 12) / (W + CASE_EDGE * 2) : 1);
/** The clear case around a graded card, around its middle, with the grade on top. */
export function drawCase({ grade }: Copy): Graphics {
  const color = gradeColor(grade), x = -W / 2 - 13, y = -H / 2 - 13;
  const g = new Graphics();
  g.roundRect(x, y, W + 26, H + 26, 26).stroke({ width: 13, color: 0xffffff, alpha: 0.2 });
  g.roundRect(x - 5, y - 5, W + 36, H + 36, 30).stroke({ width: grade === TOP_GRADE ? 7 : 4, color });
  g.poly([-20, -H / 2, 40, -H / 2, -70, H / 2, -130, H / 2]).fill({ color: 0xffffff, alpha: grade === TOP_GRADE ? 0.12 : 0.05 });
  const width = grade === TOP_GRADE ? 156 : 92;
  g.roundRect(-width / 2, y - 15, width, 54, 16).fill(COLORS.panel).stroke({ width: 5, color });
  if (grade === TOP_GRADE) { for (const s of [-1, 1]) { g.star(s * 52, y + 12, 5, 16, 7).fill(color); } }
  const number = label(String(grade), 42, { fontWeight: "900", fill: color });
  number.anchor.set(0.5);
  number.position.set(0, y + 12);
  g.addChild(number);
  return g;
}
