import { GlProgram, MeshGeometry, Shader, UniformGroup, type Texture } from "pixi.js";
import { seventhWorlds } from "./foilSeventh.js";

/** How far a rare card leans at full tilt, in radians. */
export const LEAN = 0.34;

/** The card, 300 by 416 around its middle, and a little more so its edge is smooth. */
const X = 153, Y = 211;
export const foilGeometry = new MeshGeometry({
  positions: new Float32Array([-X, -Y, X, -Y, X, Y, -X, Y]),
  uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
});

/*
 * A rare card is a window into a small world. The vertex shader leans the card in perspective, and hands on the
 * line of sight in the card's own space. "at(depth)" is where that line passes a layer behind the card (or, with a
 * negative depth, in front of it), so everything shifts like real things at that distance.
 * Unit: half the card's width. x is -1 to 1, y -1.39 (top) to 1.39.
 */
export const VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uWorldColorAlpha;
uniform vec4 uColor;
uniform vec2 uTilt;
out vec2 vP;
out vec3 vRay;
out vec4 vColor;
const float EYE = 5.0;
void main() {
  vec2 p = aPosition / 150.0;
  vec2 s = sin(uTilt * ${LEAN}), c = cos(uTilt * ${LEAN});
  mat3 lean = mat3(1, 0, 0, 0, c.y, -s.y, 0, s.y, c.y) * mat3(c.x, 0, -s.x, 0, 1, 0, s.x, 0, c.x);
  vec3 q = lean * vec3(p, 0);
  vP = p;
  vRay = vec3(p, 0) - transpose(lean) * vec3(0, 0, EYE);
  vColor = uColor * uWorldColorAlpha;
  float w = 1.0 - q.z / EYE;
  vec3 clip = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(q.xy / w * 150.0, 1);
  gl_Position = vec4(clip.xy * w, 0, w);
}
`;

const COMMON = `#version 300 es
precision highp float;
in vec2 vP;
in vec3 vRay;
in vec4 vColor;
out vec4 result;
uniform sampler2D uSubject;
uniform sampler2D uDepth;
uniform sampler2D uBack;
uniform sampler2D uFront;
uniform sampler2D uWear;
uniform vec2 uTilt;
uniform float uTime;
const float TAU = 6.2831853;
/** The middle of the picture. */
const vec2 MID = vec2(0, -0.44);

vec2 at(float depth) { return vP - vRay.xy / vRay.z * depth; }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }
/** smoothstep, but also defined on every GPU when it goes down (from > to). */
float ramp(float from, float to, float x) { float t = clamp((x - from) / (to - from), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < 4; i++) { sum += noise(p) * size; p = turn(0.6) * p * 2.03; size *= 0.5; }
  return sum;
}
vec3 rainbow(float t) { return 0.5 + 0.5 * cos(TAU * (t + vec3(0.0, 0.33, 0.67))); }
float box(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
/** Glowing specks that drift and twinkle: embers, stars, pollen. */
float motes(vec2 p, float count, vec2 drift, float size) {
  p = p * count - drift * uTime;
  vec2 cell = floor(p), h = hash2(cell);
  float d = length(fract(p) - 0.2 - h * 0.6);
  return ramp(size, 0.0, d) * (0.6 + 0.4 * sin(uTime * (1.0 + h.x * 2.0) + h.y * TAU)) * step(0.45, hash(cell + 9.1));
}
/** Foil flakes: each lights up at its own angle. */
float glitter(vec2 p, float count) {
  vec2 cell = floor(p * count), h = hash2(cell);
  float lit = sin(h.x * TAU + dot(uTilt, h * 14.0 - 7.0) + uTime * 0.25);
  return pow(max(lit, 0.0), 24.0) * ramp(0.5, 0.1, length(fract(p * count) - 0.5));
}
`;

/** What all rare cards share: the frame, the picture standing in the window, its shadow, the text and the gloss. */
const MAIN = `
vec4 subject(vec2 p, float blur) {
  vec2 uv = (p - MID) / 1.86 + 0.5;
  vec2 inside = step(vec2(0), uv) * step(uv, vec2(1));
  return textureLod(uSubject, uv, blur) * inside.x * inside.y;
}
/** Where the line of sight meets the figure: what's nearer to you stands further in front of the card. */
vec2 meet() {
  vec2 p = at(-0.1);
  for (int i = 0; i < 3; i++) { p = at(-0.02 - 0.34 * textureLod(uDepth, clamp((p - MID) / 1.86 + 0.5, 0.0, 1.0), 0.0).r); }
  return p;
}
// how strongly the moving light shows over the painting. More where the light is the story
#ifndef ALIVE
#define ALIVE 0.34
#endif
// how much of the foil shows around the figure, and how much more towards the frame: the card has to read at a glance
#ifdef SUPER
#define FOIL vec2(0.30, 0.55)
#else
#define FOIL vec2(0.10, 0.45)
#endif
/** The painted world far behind the window. What moves in it is light from this card's own scene(). */
vec3 world() {
  vec3 painted = texture(uBack, clamp(at(0.7) / vec2(2.3, 3.19) + 0.5, 0.0, 1.0)).rgb, moving = scene();
  float light = dot(moving, vec3(0.35, 0.45, 0.2));
  return painted * (0.98 + 0.30 * light) + moving * ramp(0.32, 0.95, light) * ALIVE;
}
void main() {
  const vec2 CARD = vec2(1.0, 1.38667);
  float edge = box(vP, CARD, 0.16);
  float smoothing = fwidth(edge);
  float window = box(vP, CARD - 0.058, 0.115);

  vec3 c = world();
  // the window has walls, and what stands in it throws a shadow
  c *= 1.0 - 0.75 * ramp(-0.32, 0.12, box(at(0.45), CARD - 0.058, 0.115));
  c *= 1.0 - 0.6 * subject(at(0.55) - vec2(0.03, 0.09), 4.0).a;
  vec3 shine = foil(vP) * (FOIL.x + FOIL.y * ramp(0.55, 1.15, length((vP - MID) * vec2(1.0, 0.85))));
  c += shine * (1.0 - c * 0.6);

#ifdef SUPER
  c = goldLines(c, edge, smoothing);
#else
  // a bevelled metal frame, with colors running along it
  float along = dot(vP, vec2(0.8, 0.55)) + dot(uTilt, vec2(0.9, 0.7));
  float bevel = clamp(-edge / 0.058, 0.0, 1.0);
  float gleam = pow(0.5 + 0.5 * sin(along * 5.0), 3.0);
  vec3 metal = mix(TRIM * 0.42, mix(TRIM, vec3(1), 0.35), 0.25 + 0.75 * gleam) * (0.7 + 0.5 * sin(bevel * 3.14));
  metal += (rainbow(along * 0.8) - 0.4) * 0.28 + glitter(vP, 26.0) * 0.8;
  c = mix(c, metal, ramp(-smoothing, smoothing, window));
#endif

  // the figure stands in front of the frame
  vec2 spot = meet();
  vec4 figure = subject(spot, 0.0);
  float slope = subject(spot + vec2(0.05, 0.05) * (uTilt + vec2(-0.6, -0.8)), 2.5).a;
  c = c * (1.0 - figure.a) + figure.rgb * (1.0 + 0.25 * dot(uTilt, vec2(-0.5, -0.5)));
  c += figure.a * ((1.0 - slope) * TRIM * 0.9 + shine * 0.22);
#ifdef SUPER
  c += figure.a * polish(spot, figure.rgb);
#endif

  c += front() * ramp(0.62, 0.2, vP.y);
  vec4 text = texture(uFront, vP / (CARD * 2.0) + 0.5);
  c = c * (1.0 - text.a) + text.rgb;
  // light sliding over the lacquer
  float band = dot(vP, vec2(0.75, 0.4)) + dot(uTilt, vec2(1.5, 1.1)) - 0.45;
  c += vec3(1.0, 0.96, 0.9) * (exp(-band * band * 14.0) * 0.11 + exp(-(band - 0.32) * (band - 0.32) * 260.0) * 0.1);
  vec4 wear = texture(uWear, vP / (CARD * 2.0) + 0.5);
  c = c * (1.0 - wear.a) + wear.rgb;
  c += wear.rgb * exp(-band * band * 7.0) * 0.3; // scratches and bare edges catch it too
  float shape = ramp(smoothing * 0.5, -smoothing * 0.5, edge);
  result = vec4(clamp(c, 0.0, 1.0), 1) * shape * vColor;
}
`;

/** What a super rare has instead of a metal frame, and the light on what stands in its window. */
const GOLD = `
vec3 goldLines(vec3 c, float edge, float smoothing) {
  // two gold lines, a chain of petals between them and a lotus in each corner
  vec2 q = abs(vP), corner = vec2(1.0, 1.38667) - 0.1 - q;
  float along = q.x > q.y - 0.38667 ? vP.y : vP.x;
  float chain = abs(edge + 0.052) - 0.017 * abs(sin(along * 22.0));
  float line = min(abs(edge + 0.026) - 0.007, min(abs(edge + 0.078) - 0.004, abs(chain) - 0.002));
  float leaf = atan(corner.y, corner.x) / 1.5708;
  float size = 0.27 * (0.55 + 0.45 * abs(sin(leaf * 3.0 * 3.14159)));
  float inner = step(0.0, min(corner.x, corner.y));
  // the cost sits in the top left corner
  float ornament = min(abs(length(corner) - size), abs(length(corner) - size * 0.62)) - 0.004;
  if (inner > 0.5 && (vP.x > 0.0 || vP.y > 0.0)) { line = min(line, ornament); }
  float run = atan(vP.y, vP.x) / TAU + dot(uTilt, vec2(0.16, 0.12));
  float gleam = pow(0.5 + 0.5 * sin(run * TAU * 3.0 - uTime * 0.8), 5.0);
  vec3 gold = mix(TRIM * 0.62, vec3(1.0, 0.95, 0.8), gleam) + (rainbow(run * 3.0) - 0.4) * 0.16;
  c *= 1.0 - 0.6 * ramp(-0.1, -0.06, edge);
  c += TRIM * exp(-max(line, 0.0) * 45.0) * (0.12 + gleam * 0.4);
  return mix(c, gold, ramp(smoothing, -smoothing * 0.5, line));
}
vec3 polish(vec2 p, vec3 color) {
  float light = dot(color, vec3(0.35, 0.45, 0.2));
  float band = pow(0.5 + 0.5 * sin(dot(p, vec2(5.0, 3.5)) + light * 6.0 + dot(uTilt, vec2(5.0, 4.0)) - uTime * 0.6), 3.0);
  return rainbow(light * 1.5 + dot(p, vec2(0.7, 0.9)) + dot(uTilt, vec2(0.7, 0.5))) * (0.05 + band * 0.34);
}
`;

/**
 * The world of an energy card: light streaming past its planet, in rings that come toward you. "flow" is the
 * pattern of the clouds around it and "press" the one in the foil, both 0 to 1 for a vec2 p.
 */
const energyWorld = (trim: string, deep: string, bright: string, flow: string, press: string, isSuper: boolean) => `
${isSuper ? "#define SUPER" : ""}
const vec3 TRIM = ${isSuper ? "vec3(1.0, 0.8, 0.42)" : trim};
const vec3 DEEP = ${deep};
const vec3 BRIGHT = ${bright};
float flow(vec2 p) { ${flow} }
float press(vec2 p) { ${press} }
vec3 scene() {
  vec3 c = DEEP * 0.16 + vec3(0.02, 0.015, 0.05);
  c += vec3(0.9, 0.9, 1.0) * (motes(at(4.2), 6.0, vec2(0), 0.09) + motes(at(3.4) + 5.0, 9.0, vec2(0), 0.1) * 0.6);
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    float cloud = flow(at(3.2 - n * 0.65) * (0.9 + n * 0.12) + n * 4.7);
    c = mix(c, mix(DEEP, BRIGHT, cloud * 0.6 + n * 0.08), cloud * 0.4);
  }
  vec2 q = at(2.0) - MID;
  c += BRIGHT * exp(-length(q) * 2.3) * 0.9;
  for (int i = 0; i < 5; i++) {
    float n = float(i), z = fract(n / 5.0 + uTime * 0.05);
    vec2 ring = turn(n) * (at(3.4 - z * 3.0) - MID);
    float r = length(ring), wide = 0.35 + z * 1.5;
    float arc = 0.35 + 0.65 * ramp(-0.4, 0.7, sin(atan(ring.y, ring.x) * 2.0 + uTime * 0.3));
    c += mix(BRIGHT, vec3(1), 0.25) * exp(-abs(r - wide) * 34.0) * arc * ramp(0.0, 0.2, z) * ramp(1.0, 0.6, z) * 0.75;
  }
  ${isSuper ? "float a = atan(q.y, q.x); c += (rainbow(a / TAU + uTime * 0.02) * 0.5 + BRIGHT * 0.5) * pow(0.5 + 0.5 * sin(a * 14.0 + sin(uTime * 0.2) * 2.0), 6.0) * exp(-length(q) * 0.9) * 0.55;" : ""}
  return c;
}
vec3 foil(vec2 p) {
  float lines = press(p);
  float lit = pow(0.5 + 0.5 * sin(dot(p, vec2(2.0, 1.5)) + dot(uTilt, vec2(4.0, 3.2))), 3.0);
  return mix(BRIGHT, rainbow(dot(p, vec2(0.3, 0.4)) + dot(uTilt, vec2(0.6, 0.5))), ${isSuper ? "0.75" : "0.4"}) * lines * (0.08 + lit * 0.5)
    + vec3(1.0, 0.92, 0.8) * glitter(p, 22.0) * ${isSuper ? "0.9" : "0.4"};
}
vec3 front() { return BRIGHT * (motes(at(-0.45), 2.6, vec2(0.05, -0.3), 0.08) + motes(at(-0.8) + 4.0, 1.7, vec2(-0.06, -0.2), 0.05)); }
${isSuper ? GOLD : ""}`;

const ENERGY_LOOKS: Record<string, [trim: string, deep: string, bright: string, flow: string, press: string]> = {
  // flames, and the cracks of cooling rock
  cindra: ["vec3(1.0, 0.55, 0.3)", "vec3(0.6, 0.08, 0.05)", "vec3(1.0, 0.6, 0.22)",
    "return ramp(0.36, 0.66, fbm(vec2(p.x * 2.1, p.y * 1.2 + uTime * 0.25)));",
    "p += fbm(p * 2.4) * 0.9; vec2 f = abs(fract(p * 2.6) - 0.5); return ramp(0.07, 0.0, abs(f.x - f.y));"],
  // bands of storm, and waves
  vitrix: ["vec3(0.55, 0.82, 1.0)", "vec3(0.05, 0.2, 0.62)", "vec3(0.4, 0.86, 1.0)",
    "return ramp(0.2, 0.95, 0.5 + 0.5 * sin(p.y * 4.5 + fbm(vec2(p.x * 1.4 + uTime * 0.12, p.y * 2.0)) * 5.0));",
    "return pow(0.5 + 0.5 * sin(p.y * 26.0 + sin(p.x * 5.0 + uTime * 0.4) * 2.2), 7.0);"],
  // drifting leaves of light, and a lattice of seeds
  mosshara: ["vec3(0.6, 0.95, 0.5)", "vec3(0.04, 0.34, 0.16)", "vec3(0.66, 1.0, 0.42)",
    "p = turn(0.5) * p; return ramp(0.32, 0.7, fbm(p * vec2(1.0, 2.6) + vec2(0, uTime * 0.08)));",
    "vec2 f = turn(0.785) * (fract(p * 4.2) - 0.5); return ramp(0.05, 0.0, abs(length(vec2(abs(f.x) + 0.16, f.y)) - 0.36));"],
  // the smoke of an eclipse, and rings around it
  nocthra: ["vec3(0.74, 0.55, 1.0)", "vec3(0.2, 0.06, 0.46)", "vec3(0.78, 0.45, 1.0)",
    "return ramp(0.35, 0.72, fbm(turn(length(p) * 0.9 - uTime * 0.06) * p * 1.8));",
    "return pow(0.5 + 0.5 * sin(length(p - MID) * 24.0), 9.0) * (0.4 + 0.6 * step(0.0, sin(atan(p.y - MID.y, p.x) * 9.0)));"],
};

/**
 * One world per rare card. Each has a frame color (TRIM) and three functions: scene() is what's behind the
 * window, foil() the pattern pressed into the surface, front() what floats between the card and you.
 * A super rare starts with "#define SUPER": its picture fills the whole card. It has two more functions: goldLines()
 * draws the lines at the edge instead of the metal frame, and polish() is the light on what stands in the window.
 */
const WORLDS: Record<string, string> = {
  ...seventhWorlds(GOLD),
  ...Object.fromEntries(Object.entries(ENERGY_LOOKS).flatMap(([planet, look]) => [[`${planet}-e3`, energyWorld(...look, false)], [`${planet}-e4`, energyWorld(...look, true)]])),
  // Kiln Drake: the inside of a furnace, and dragon scales
  "cindra-m6": `
const vec3 TRIM = vec3(1.0, 0.66, 0.3);
vec3 scene() {
  vec3 c = vec3(0.13, 0.02, 0.05);
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 q = at(2.8 - n * 0.55);
    float heat = fbm(vec2(q.x * 1.9 + n * 7.3, q.y * 1.3 + uTime * (0.35 + n * 0.09)));
    float flame = heat + q.y * 0.32 + 0.12 - n * 0.045;
    vec3 hot = mix(vec3(0.62, 0.08, 0.06), vec3(1.0, 0.42, 0.12), ramp(0.45, 0.68, flame));
    hot = mix(hot, vec3(1.0, 0.86, 0.5), ramp(0.66, 0.95, flame));
    c = mix(c, hot, ramp(0.4, 0.52, flame) * 0.8);
    c += vec3(1.0, 0.5, 0.15) * motes(q + n * 3.1, 3.5, vec2(0.15, -0.7), 0.13);
  }
  return c;
}
vec3 foil(vec2 p) {
  vec2 q = p * vec2(5.0, 6.0);
  float row = floor(q.y), x = q.x + 0.5 * mod(row, 2.0);
  float arc = length(vec2(fract(x) - 0.5, fract(q.y) * 0.85));
  // outside its arc begins the scale of the next row
  if (arc > 0.5) { row += 1.0; x = q.x + 0.5 * mod(row, 2.0); }
  float h = hash(vec2(floor(x), row));
  float lit = pow(0.5 + 0.5 * sin(dot(p, vec2(2.2, 1.6)) + dot(uTilt, vec2(4.0, 3.2)) + h * 1.6), 5.0);
  return mix(vec3(1.0, 0.5, 0.2), rainbow(h * 0.3 + dot(uTilt, vec2(0.5)) + p.y * 0.3), 0.4) * lit * (0.18 + 0.7 * ramp(0.1, 0.03, abs(arc - 0.5)));
}
vec3 front() { return vec3(1.0, 0.62, 0.25) * (motes(at(-0.45), 2.6, vec2(0.2, -0.8), 0.09) + motes(at(-0.8) + 4.0, 1.7, vec2(-0.1, -0.7), 0.06)); }
`,

  // Lava Spill: thick cracked rock with lava deep down
  "cindra-t3": `
const vec3 TRIM = vec3(1.0, 0.42, 0.26);
vec3 crust(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  float near = 9.0, next = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y), h = hash2(cell + o);
    float d = length(o + 0.15 + h * 0.7 - f);
    if (d < near) { next = near; near = d; id = h.x; } else if (d < next) { next = d; }
  }
  return vec3(next - near, id, near);
}
vec3 scene() {
  vec2 deep = at(1.9);
  float flow = fbm(deep * 2.2 + vec2(uTime * 0.12, fbm(deep * 1.6 - uTime * 0.1) * 2.0));
  vec3 c = mix(vec3(0.75, 0.08, 0.04), vec3(1.0, 0.5, 0.1), ramp(0.3, 0.52, flow));
  c = mix(c, vec3(1.0, 0.92, 0.6), ramp(0.52, 0.74, flow));
  // the walls of the cracks, from the bottom up
  for (int i = 0; i < 7; i++) {
    float up = float(i) / 6.0;
    vec3 rock = crust(at(1.35 - up * 0.95) * 2.1 + 3.0);
    float gap = 0.17 + 0.05 * sin(uTime * 0.7 + rock.y * 9.0);
    vec3 stone = mix(vec3(0.85, 0.2, 0.06), vec3(0.2, 0.07, 0.11), sqrt(up)) * (0.75 + rock.y * 0.5);
    if (i == 6) { stone += vec3(1.0, 0.35, 0.12) * ramp(0.16, 0.0, rock.x - gap) * 0.45; }
    c = mix(c, stone, ramp(gap - 0.02, gap + 0.02, rock.x));
  }
  return c;
}
vec3 foil(vec2 p) {
  vec3 rock = crust(at(0.4) * 2.1 + 3.0);
  float lit = pow(0.5 + 0.5 * sin(rock.y * 19.0 + dot(uTilt, vec2(sin(rock.y * 40.0), cos(rock.y * 40.0))) * 5.0), 6.0);
  return rainbow(rock.y + dot(uTilt, vec2(0.6, 0.4)) + rock.z * 0.4) * vec3(1.0, 0.6, 0.55) * lit * 0.5 * ramp(0.2, 0.3, rock.x);
}
vec3 front() { return vec3(1.0, 0.45, 0.15) * (motes(at(-0.5), 2.3, vec2(0.05, -0.5), 0.1) + motes(at(0.2) + 7.0, 4.0, vec2(-0.1, -0.6), 0.12)); }
`,

  // Tempest Leviathan: a storm at sea, wave behind wave
  "vitrix-m6": `
const vec3 TRIM = vec3(0.6, 0.84, 1.0);
vec3 scene() {
  vec2 sky = at(3.4);
  float cloud = fbm(sky * vec2(0.9, 1.6) + vec2(uTime * 0.06, 0));
  vec3 c = mix(vec3(0.05, 0.08, 0.27), vec3(0.32, 0.4, 0.75), ramp(0.3, 0.8, cloud));
  // a slow flash, far away
  float beat = uTime * 0.17, hit = floor(beat);
  float flash = ramp(0.0, 0.06, fract(beat)) * ramp(0.42, 0.08, fract(beat));
  float path = (hash(vec2(hit, 3.0)) - 0.5) * 2.2 + (fbm(vec2(sky.y * 2.6, hit * 5.0)) - 0.5) * 1.1;
  float bolt = abs(sky.x - path);
  c += flash * (vec3(0.65, 0.75, 1.0) * ramp(0.03, 0.0, bolt) + vec3(0.28, 0.35, 0.7) * exp(-bolt * 2.5));
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    vec2 q = at(2.7 - n * 0.46);
    float speed = uTime * (0.35 + n * 0.08) * (mod(n, 2.0) * 2.0 - 1.0);
    float top = -0.62 + n * 0.23 + sin(q.x * 2.1 + speed + n * 2.0) * 0.13 + sin(q.x * 4.7 - speed * 1.3 + n) * 0.05;
    float below = q.y - top;
    vec3 water = mix(vec3(0.1, 0.24, 0.58), vec3(0.16, 0.55, 0.85), n / 5.0) * (1.0 - ramp(0.0, 0.9, below) * 0.7);
    water += vec3(0.6, 0.95, 1.0) * (ramp(0.05, 0.0, below) * 0.75 + ramp(0.02, 0.0, abs(below - 0.09 - 0.02 * sin(q.x * 9.0))) * 0.2);
    c = mix(c, water, ramp(0.0, 0.02, below));
  }
  return c;
}
vec3 foil(vec2 p) {
  // ripples crossing each other, like light on a pool
  vec2 q = p * 3.2 + uTilt * 0.8;
  for (int i = 0; i < 3; i++) { q += vec2(sin(q.y * 1.7 + uTime * 0.4), cos(q.x * 1.6 - uTime * 0.3)) * 0.55; }
  float net = pow(1.0 - abs(sin(q.x) * cos(q.y)), 7.0);
  float lit = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(dot(p, vec2(1.8, 2.4)) - dot(uTilt, vec2(3.6, 3.0))), 3.0);
  return mix(vec3(0.35, 0.8, 1.0), rainbow(q.x * 0.1 + dot(uTilt, vec2(0.6))), 0.55) * net * lit * 0.62;
}
vec3 front() {
  vec2 a = at(-0.4), b = at(0.3);
  a.x += a.y * 0.25; b.x += b.y * 0.25;
  float rain = motes(a * vec2(1.0, 0.13), 7.0, vec2(0, 1.7), 0.09) + motes(b * vec2(1.0, 0.16) + 5.0, 11.0, vec2(0, 2.1), 0.12) * 0.6;
  return vec3(0.7, 0.9, 1.0) * rain * 0.8;
}
`,

  // Second Wind: flying through a tunnel of wind
  "vitrix-t3": `
const vec3 TRIM = vec3(0.42, 0.95, 0.95);
vec3 scene() {
  vec2 far = at(4.0) - MID;
  vec3 c = mix(vec3(0.55, 0.9, 1.0), vec3(0.03, 0.09, 0.3), ramp(0.0, 1.1, length(far)));
  for (int i = 0; i < 10; i++) {
    float n = float(i), z = fract(n / 10.0 - uTime * 0.045);
    float depth = z * 4.2 - 0.1;
    vec2 q = at(depth) - MID;
    float wave = atan(q.y, q.x) + n * 2.0 + uTime * 0.25;
    float r = length(q), wide = 1.0 + 0.07 * sin(wave * 3.0);
    float gust = ramp(-0.3, 0.9, sin(wave) + 0.4 * sin(wave * 2.0 + n));
    float fade = ramp(0.0, 0.12, z) * ramp(1.0, 0.6, z);
    vec3 tone = mix(vec3(0.24, 0.88, 0.82), vec3(0.4, 0.6, 1.0), 0.5 + 0.5 * sin(n * 1.9));
    c = mix(c, tone * 0.5, fade * gust * ramp(wide - 0.05, wide + 0.25, r) * 0.32);
    c += tone * fade * gust * (ramp(0.035, 0.0, abs(r - wide)) + ramp(0.018, 0.0, abs(r - wide - 0.1)) * 0.6);
  }
  return c;
}
vec3 foil(vec2 p) {
  vec2 q = p - MID;
  float angle = atan(q.y, q.x), r = length(q);
  float line = sin(angle * 26.0 + r * 9.0) * 0.5 + 0.5;
  float lit = pow(0.5 + 0.5 * cos(angle * 2.0 + r * 1.5 - dot(uTilt, vec2(3.2, 2.6))), 4.0);
  return rainbow(r * 0.6 - dot(uTilt, vec2(0.7, 0.5)) + angle / TAU) * (0.2 + 0.8 * pow(line, 3.0)) * lit * 0.55 * ramp(0.15, 0.6, r);
}
vec3 front() {
  vec2 q = turn(-0.35) * at(-0.5);
  return vec3(0.75, 1.0, 1.0) * motes(q * vec2(0.12, 1.0), 8.0, vec2(1.8, 0.0), 0.1) * 0.8;
}
`,

  // Dying Starlight: a star bursting, seen through the shells of gas it throws off
  "vitrix-star": `
const vec3 TRIM = vec3(0.5, 0.74, 1.0);
const vec2 STAR = MID + vec2(0, -0.32);
vec3 scene() {
  vec3 c = mix(vec3(0.02, 0.03, 0.12), vec3(0.06, 0.1, 0.32), fbm(at(4.4) * 1.2));
  c += vec3(0.8, 0.9, 1.0) * (motes(at(4.4), 6.0, vec2(0), 0.09) + motes(at(3.2) + 5.0, 4.0, vec2(0), 0.07));
  for (int i = 0; i < 6; i++) {
    float n = float(i), z = fract(n / 6.0 + uTime * 0.035);
    vec2 q = at(3.4 - z * 2.9) - STAR;
    float r = length(q);
    vec2 dir = q / max(r, 0.001);
    float torn = fbm(dir * 2.4 + n * 5.0 + r * 0.8);
    float wide = 0.2 + z * 1.75 + (torn - 0.45) * 0.55;
    float fade = ramp(0.0, 0.15, z) * ramp(1.0, 0.55, z);
    vec3 gas = mix(vec3(0.7, 0.92, 1.0), mix(vec3(0.18, 0.4, 1.0), vec3(0.5, 0.3, 0.9), 0.5 + 0.5 * sin(n * 2.4)), ramp(0.0, 0.6, z));
    c += gas * fade * (exp(-abs(r - wide) * 26.0) * 0.8 + ramp(wide - 0.45, wide, r) * ramp(wide + 0.03, wide, r) * torn * 0.55);
  }
  vec2 q = at(2.0) - STAR;
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  float rays = pow(noise(dir * 5.0 + uTime * 0.08) * 0.6 + noise(dir * 13.0 - uTime * 0.05) * 0.5, 3.0);
  c += vec3(0.45, 0.72, 1.0) * rays * exp(-r * 1.1) * 1.5;
  return c + vec3(0.85, 0.95, 1.0) * exp(-r * 4.0) * (0.9 + 0.1 * sin(uTime * 2.3));
}
vec3 foil(vec2 p) {
  // four-pointed glints pressed in rows, each lit from its own side
  vec2 q = turn(0.785) * (p - STAR) * 4.4;
  float h = hash(floor(q));
  vec2 f = abs(turn(-0.785) * (fract(q) - 0.5));
  float glint = ramp(0.75, 0.45, sqrt(f.x) + sqrt(f.y));
  float r = length(p - STAR);
  float lit = pow(0.5 + 0.5 * sin(h * 2.5 - r * 4.0 + dot(uTilt, vec2(4.0, 3.4))), 4.0);
  return mix(vec3(0.6, 0.85, 1.0), rainbow(r * 0.5 + h * 0.2 + dot(uTilt, vec2(0.6, 0.5))), 0.5) * glint * (0.05 + lit * 0.75);
}
vec3 front() {
  // dust blown at you from the star
  vec2 q = at(-0.5) - STAR;
  vec2 ray = vec2(atan(q.x, q.y) * 2.2, log(length(q) + 0.05) * 1.1);
  return vec3(0.75, 0.9, 1.0) * (motes(ray, 2.6, vec2(0, 0.45), 0.1) + motes(at(-0.8), 1.8, vec2(0.05, 0.12), 0.05));
}
`,

  // Canopy Titan: a deep forest in morning light
  "mosshara-m6": `
const vec3 TRIM = vec3(0.78, 0.95, 0.5);
vec3 scene() {
  vec2 far = at(3.8);
  vec3 c = mix(vec3(1.0, 0.93, 0.62), vec3(0.24, 0.66, 0.5), ramp(0.0, 1.8, length(far - vec2(0.7, -1.2))));
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 q = at(3.2 - n * 0.55);
    q.x += n * 1.37 + sin(uTime * 0.3 + n) * 0.02;
    vec3 tone = mix(vec3(0.36, 0.74, 0.5), vec3(0.03, 0.16, 0.14), pow(near, 0.7));
    float each = q.x * 1.15, h = hash(vec2(floor(each), n));
    float trunk = abs(fract(each) - 0.3 - h * 0.4) - 0.05 - h * 0.05 - 0.05 * ramp(0.2, 1.4, q.y);
    float crown = q.y + 1.02 - near * 0.12 - (fbm(q * 2.6 + n * 4.0) - 0.45) * 1.3;
    float ground = 0.42 + near * 0.35 + (noise(q * vec2(3.0, 1.0) + n * 9.0) - 0.5) * 0.35 - q.y;
    float leaf = min(min(trunk, crown), ground);
    c = mix(c, tone, ramp(0.02, -0.01, leaf));
    c += vec3(0.75, 0.95, 0.4) * ramp(0.035, 0.0, abs(leaf + 0.02)) * 0.13;
    // sunbeams between the rows of trees
    vec2 sun = at(3.2 - n * 0.55) - vec2(1.3, -2.1);
    float beam = noise(vec2(atan(sun.x, sun.y) * 11.0 + n * 3.0, uTime * 0.12));
    c += vec3(1.0, 0.9, 0.5) * ramp(0.5, 0.95, beam) * 0.13;
  }
  return c;
}
vec3 foil(vec2 p) {
  // leaves with veins
  vec2 q = turn(0.5) * p * 2.3;
  float h = hash(floor(q));
  vec2 f = turn(floor(h * 4.0) * 1.5708) * (fract(q) - 0.5);
  float shape = length(vec2(abs(f.x) + 0.28, f.y)) - 0.55;
  float vein = min(abs(f.x), abs(fract((f.y + abs(f.x) * 0.9) * 7.0) - 0.5) * 0.14);
  float lit = pow(0.5 + 0.5 * sin(h * 5.0 + dot(p, vec2(1.2, 1.5)) + dot(uTilt, vec2(4.2, 3.4))), 4.0);
  return mix(vec3(0.75, 1.0, 0.4), rainbow(h * 0.4 + dot(uTilt, vec2(0.6)) + f.y * 0.4), 0.55)
    * lit * ramp(0.01, -0.02, shape) * (0.16 + 0.7 * ramp(0.022, 0.0, vein));
}
vec3 front() { return vec3(1.0, 0.95, 0.45) * (motes(at(-0.5), 1.9, vec2(0.12, -0.14), 0.09) + motes(at(0.7) + 3.0, 3.1, vec2(-0.1, -0.12), 0.1)); }
`,

  // Moonbloom: petals opening behind petals
  "mosshara-t3": `
const vec3 TRIM = vec3(1.0, 0.72, 0.86);
vec3 scene() {
  vec3 c = mix(vec3(0.1, 0.2, 0.3), vec3(0.06, 0.09, 0.2), vP.y * 0.4 + 0.5);
  c += vec3(0.8, 0.9, 1.0) * motes(at(3.4), 5.0, vec2(0), 0.09);
  for (int i = 0; i < 8; i++) {
    float n = float(i);
    vec2 q = turn((mod(n, 2.0) - 0.5) * uTime * 0.09 + n * 0.39) * (at(2.7 - n * 0.3) - MID);
    float r = length(q), slice = atan(q.y, q.x) / TAU * 8.0;
    float across = abs(fract(slice) - 0.5) * 2.0;
    float reach = (2.15 - n * 0.23) * (1.0 + 0.04 * sin(uTime * 0.8 - n * 0.6));
    float tip = reach * (0.66 + 0.34 * sqrt(max(0.0, 1.0 - across * across)));
    vec3 petal = mix(vec3(0.56, 0.22, 0.86), vec3(1.0, 0.55, 0.76), n / 7.0);
    petal = mix(petal, vec3(0.3, 0.72, 0.78), 0.8 * step(n, 4.0) * mod(n, 2.0));
    petal *= 0.78 + 0.5 * ramp(reach * 0.4, reach, r) - 0.24 * ramp(0.45, 1.0, across);
    petal += vec3(1.0, 0.9, 0.8) * (ramp(0.045, 0.0, tip - r) * 0.55 + ramp(0.05, 0.0, across) * 0.1);
    c *= 1.0 - 0.42 * ramp(0.16, 0.0, r - tip); // its shadow on the one behind
    c = mix(c, petal, ramp(0.012, 0.0, r - tip));
  }
  return c;
}
vec3 foil(vec2 p) {
  vec2 q = p - MID;
  float r = length(q), a = atan(q.y, q.x);
  float lace = sin(r * 15.0 + 2.2 * cos(a * 8.0) - uTime * 0.3);
  float lit = pow(0.5 + 0.5 * sin(a + dot(uTilt, vec2(3.0, 3.0)) + r * 2.0), 2.0);
  return mix(rainbow(r * 0.5 + dot(uTilt, vec2(0.7, 0.6))), vec3(1, 0.9, 0.95), 0.25) * (0.12 + ramp(0.75, 1.0, lace) * 0.6) * lit * 0.6;
}
vec3 front() {
  vec2 q = at(-0.5) * 1.5 + vec2(sin(uTime * 0.5) * 0.15, -uTime * 0.16);
  float h = hash(floor(q));
  vec2 f = turn(h * TAU + uTime * (h - 0.5)) * (fract(q) - 0.3 - 0.4 * hash2(floor(q) + 3.0));
  float petal = ramp(0.012, 0.0, length(vec2(abs(f.x) + 0.05, f.y)) - 0.1) * step(0.5, h);
  return vec3(0.85, 0.45, 0.62) * petal * 0.8 + vec3(1, 0.9, 0.8) * motes(at(-0.2), 3.0, vec2(0.05, 0.1), 0.06);
}
`,

  // Eclipse Tortoise: a black sun with its corona, behind a shield of hexagons
  "nocthra-m6": `
const vec3 TRIM = vec3(0.76, 0.62, 1.0);
vec3 scene() {
  vec3 c = mix(vec3(0.05, 0.03, 0.15), vec3(0.3, 0.13, 0.48), ramp(0.35, 0.75, fbm(at(3.6) * 1.3 + 4.0)));
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    c += mix(vec3(0.8, 0.85, 1.0), vec3(1.0, 0.8, 0.7), n * 0.5) * motes(at(4.4 - n * 1.1) + n * 5.0, 6.0 - n * 1.3, vec2(0.02, 0), 0.1);
  }
  vec2 q = at(2.0) - MID;
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  float rays = fbm(dir * 2.6 + vec2(uTime * 0.05, -r * 0.7)) * 0.7 + fbm(dir * 6.0 - uTime * 0.04) * 0.4;
  float away = max(r - 0.95, 0.0);
  c += mix(vec3(1.0, 0.75, 0.55), vec3(0.62, 0.36, 1.0), ramp(0.0, 0.45, away)) * exp(-away * 3.2) * (0.35 + rays * 1.3) * step(0.95, r);
  c = mix(c, vec3(0.02, 0.01, 0.06), ramp(0.96, 0.94, r));
  c += vec3(1.0, 0.92, 0.8) * ramp(0.03, 0.0, abs(r - 0.955)) * (0.5 + 0.9 * pow(max(0.0, 0.5 + 0.5 * dot(dir, normalize(vec2(0.6, -0.8) + uTilt * 0.5))), 6.0));
  // the disc of dust, in slices from back to front
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    vec2 d = turn(-0.32) * (at(2.5 - n * 0.2) - MID);
    d.y = d.y * 4.2 - (n - 2.5) * 0.06;
    float ring = length(d);
    float dust = ramp(1.05, 1.3, ring) * ramp(1.95, 1.4, ring) * (0.35 + 0.8 * noise(vec2(ring * 22.0, 2.0)));
    if (d.y > 0.0 || r > 0.95) { c += mix(vec3(1.0, 0.6, 0.45), vec3(0.6, 0.4, 1.0), ramp(1.1, 1.8, ring)) * dust * 0.2; }
  }
  return c;
}
vec3 foil(vec2 p) {
  const vec2 S = vec2(1.0, 1.7320508);
  vec2 q = p * 3.6;
  vec4 centers = floor(vec4(q, q - vec2(0.5, 1.0)) / S.xyxy) + 0.5;
  vec4 h = vec4(q - centers.xy * S, q - (centers.zw + 0.5) * S);
  bool first = dot(h.xy, h.xy) < dot(h.zw, h.zw);
  vec2 f = first ? h.xy : h.zw, cell = first ? centers.xy : centers.zw + 9.5;
  vec2 g = abs(f);
  float rim = 0.5 - max(dot(g, S * 0.5), g.x), seed = hash(cell);
  float lit = pow(0.5 + 0.5 * sin(dot(cell, vec2(0.7, 0.9)) + dot(uTilt, vec2(4.4, 3.8)) + seed), 6.0);
  return mix(vec3(0.7, 0.5, 1.0), rainbow(seed * 0.4 + dot(uTilt, vec2(0.7)) + f.x * 0.3), 0.6) * (lit * (0.2 + 0.8 * ramp(0.09, 0.02, rim)) + 0.05 * ramp(0.05, 0.02, rim)) * 0.85;
}
vec3 front() { return vec3(0.8, 0.7, 1.0) * (motes(at(-0.45), 2.4, vec2(0.12, 0.05), 0.07) + motes(at(-0.85) + 6.0, 1.6, vec2(-0.1, 0.06), 0.05)); }
`,

  // Long Shadow: a canyon of obsidian shards, lit from behind
  "nocthra-t3": `
const vec3 TRIM = vec3(0.62, 0.46, 1.0);
vec3 scene() {
  vec2 light = at(4.2) - MID;
  vec3 c = mix(vec3(1.0, 0.72, 0.5), vec3(0.5, 0.2, 0.75), ramp(0.2, 1.3, length(light)));
  c = mix(c, vec3(0.08, 0.04, 0.22), ramp(0.7, 2.0, length(light)));
  for (int i = 0; i < 7; i++) {
    float n = float(i), near = n / 6.0;
    vec2 q = at(3.6 - n * 0.52);
    float left = step(q.x, 0.0), row = q.y * (0.9 + near * 0.3) + n * 3.7 + left * 11.0 + abs(q.x) * 0.75;
    float cell = floor(row), f = fract(row), h = hash(vec2(cell, n));
    float spike = 1.28 - near * 0.1 - (0.3 + h * 0.42) * (1.0 - abs(f - 0.4 - h * 0.2) / 0.6);
    float into = abs(q.x) - spike;
    float facet = step(0.4 + h * 0.2, f);
    vec3 shard = mix(vec3(0.5, 0.28, 0.85), vec3(0.11, 0.06, 0.26), pow(near, 0.8)) * (0.6 + 0.65 * facet);
    shard += mix(vec3(1.0, 0.65, 0.5), vec3(0.65, 0.45, 1.0), near) * ramp(0.045, 0.0, into) * (0.3 + 0.6 * facet);
    c = mix(c, shard, ramp(0.0, 0.012, into));
    c += vec3(0.5, 0.3, 0.9) * fbm(q * 1.5 + vec2(uTime * 0.08 * (1.0 + n * 0.2), n * 5.0)) * 0.09;
    // long bands of shadow falling towards you
    vec2 fan = q - MID;
    float ray = noise(vec2(atan(fan.x, fan.y + 0.25) * 7.0, uTime * 0.15 + n * 0.1));
    c *= 1.0 - 0.13 * ramp(0.45, 0.75, ray) * ramp(-0.2, 0.5, fan.y);
  }
  return c;
}
vec3 foil(vec2 p) {
  // cut glass: triangles that each catch another color
  vec2 q = p * 2.6;
  q = vec2(q.x + q.y * 0.577, q.y * 1.155);
  vec2 cell = floor(q), f = fract(q);
  float upper = step(1.0, f.x + f.y), h = hash(cell + upper * 17.0);
  float rim = min(min(upper > 0.5 ? 1.0 - f.x : f.x, upper > 0.5 ? 1.0 - f.y : f.y), abs(f.x + f.y - 1.0));
  float lit = pow(0.5 + 0.5 * sin(h * TAU + dot(uTilt, vec2(cos(h * 30.0), sin(h * 30.0))) * 6.0), 7.0);
  return rainbow(h + dot(uTilt, vec2(0.5, 0.8)) + (f.x - f.y) * 0.25) * vec3(0.85, 0.65, 1.0) * (lit * 0.42 + ramp(0.035, 0.0, rim) * (0.05 + lit * 0.5));
}
vec3 front() { return vec3(0.75, 0.55, 1.0) * (motes(at(-0.5), 2.2, vec2(0.05, -0.2), 0.08) + motes(at(0.6) + 2.0, 4.0, vec2(0.04, -0.16), 0.1)); }
`,

  // Comet Phoenix: comets falling past, and feathers
  "cindra-phoenix": `
const vec3 TRIM = vec3(1.0, 0.56, 0.42);
vec3 scene() {
  vec2 sky = at(4.2);
  vec3 c = mix(vec3(0.07, 0.03, 0.18), vec3(0.42, 0.1, 0.24), ramp(-1.2, 1.3, sky.y + fbm(sky * 1.4) * 0.8 - 0.4));
  c += vec3(1.0, 0.85, 0.8) * motes(sky, 6.0, vec2(0), 0.09);
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 q = turn(-0.65) * at(3.5 - n * 0.5);
    q.x += uTime * (0.22 + near * 0.2) + n * 1.7;
    q.y += n * 0.31;
    float lane = floor(q.y * 1.3), h = hash(vec2(lane, n));
    float x = fract(q.x * 0.28 + h) / 0.28, y = (fract(q.y * 1.3) - 0.5) / 1.3;
    // x runs back from the head along the tail
    float wide = 0.05 + x * 0.075, tail = exp(-x * 1.15) * ramp(0.0, 0.06, x);
    float torn = 0.6 + 0.7 * noise(vec2(x * 3.0 - uTime * 0.8, y * 16.0 + n * 7.0));
    float glow = exp(-y * y / (wide * wide)) * tail * torn * step(0.35, h);
    c += mix(vec3(1.0, 0.36, 0.2), vec3(1.0, 0.45, 0.65), h) * glow * (0.5 + near * 0.6);
    c += vec3(1.0, 0.9, 0.65) * ramp(0.09, 0.0, length(vec2(x - 0.08, y))) * step(0.35, h);
  }
  return c;
}
vec3 foil(vec2 p) {
  vec2 q = turn(0.35) * p * vec2(3.4, 2.1);
  float row = floor(q.y);
  q.x += 0.5 * mod(row, 2.0);
  vec2 f = vec2(fract(q.x) - 0.5, fract(q.y));
  float h = hash(vec2(floor(q.x), row));
  float inside = 0.46 * sqrt(max(0.0, sin(f.y * 3.1416))) - abs(f.x);
  float barb = pow(0.5 + 0.5 * sin((f.y * 2.0 - abs(f.x) * 2.4) * 30.0), 2.0);
  float lit = pow(0.5 + 0.5 * sin(h * 3.0 + p.y * 1.6 + dot(uTilt, vec2(4.0, 3.4))), 5.0);
  return mix(vec3(1.0, 0.55, 0.25), rainbow(f.y * 0.5 + h * 0.3 + dot(uTilt, vec2(0.6))), 0.45)
    * lit * ramp(0.0, 0.05, inside) * (0.16 + 0.35 * barb + 0.6 * ramp(0.03, 0.0, abs(f.x)));
}
vec3 front() { return vec3(1.0, 0.6, 0.3) * (motes(at(-0.5), 2.4, vec2(-0.5, 0.45), 0.09) + motes(at(-0.85) + 3.0, 1.7, vec2(-0.6, 0.5), 0.06)); }
`,

  // Solar Rhino: the sun rising over a burnt plain
  "cindra-rhino": `
const vec3 TRIM = vec3(1.0, 0.82, 0.36);
vec3 scene() {
  vec2 q = at(3.6) - MID - vec2(0, 0.1);
  float r = length(q);
  vec3 c = mix(vec3(1.0, 0.55, 0.22), vec3(0.36, 0.06, 0.16), ramp(0.6, 2.2, r));
  vec2 dir = q / max(r, 0.001);
  c += vec3(1.0, 0.6, 0.2) * pow(noise(dir * 4.0 + uTime * 0.1), 2.0) * exp(-max(r - 1.0, 0.0) * 1.6) * 0.8;
  float cells = fbm(q * 5.0 + vec2(uTime * 0.07, fbm(q * 3.0 - uTime * 0.05) * 2.0));
  vec3 sun = mix(vec3(1.0, 0.45, 0.1), vec3(1.0, 0.95, 0.6), ramp(0.3, 0.65, cells)) * (1.1 - 0.3 * r);
  c = mix(c, sun, ramp(1.04, 1.0, r));
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 g = at(3.0 - n * 0.5);
    float ridge = -0.12 + near * 0.62 + (noise(vec2(g.x * 1.7 + n * 5.3, n)) - 0.5) * 0.5 + (noise(vec2(g.x * 7.0, n + 4.0)) - 0.5) * 0.08;
    float below = g.y - ridge;
    vec3 rock = mix(vec3(0.75, 0.24, 0.12), vec3(0.14, 0.04, 0.09), near);
    rock += vec3(1.0, 0.6, 0.25) * ramp(0.05, 0.0, below) * (1.0 - near * 0.5) + vec3(1.0, 0.35, 0.1) * motes(g + n * 3.0, 5.0, vec2(0), 0.1) * 0.4;
    c = mix(c, rock, ramp(0.0, 0.015, below));
  }
  return c;
}
vec3 foil(vec2 p) {
  // rays cut into rings, turning against each other
  vec2 q = p - MID;
  float r = length(q), a = atan(q.y, q.x), ring = floor(r * 4.0);
  float ray = fract(a / TAU * (10.0 + ring * 4.0) + ring * 0.37 + dot(uTilt, vec2(0.5, 0.4)) * (mod(ring, 2.0) * 2.0 - 1.0));
  float wedge = ramp(0.03, 0.08, 0.5 * (1.0 - fract(r * 4.0) * 0.8) - abs(ray - 0.5));
  float lit = pow(0.5 + 0.5 * cos(a - dot(uTilt, vec2(3.4, 2.8)) + ring), 4.0);
  return mix(vec3(1.0, 0.75, 0.3), rainbow(ring * 0.17 + ray * 0.2 + dot(uTilt, vec2(0.6))), 0.4) * wedge * lit * 0.5 * ramp(0.1, 0.5, r);
}
vec3 front() { return vec3(1.0, 0.75, 0.35) * (motes(at(-0.45), 2.2, vec2(0.35, -0.2), 0.08) + motes(at(-0.8) + 2.0, 1.6, vec2(0.45, -0.15), 0.06)); }
`,

  // Library Kraken: shelves of books at the bottom of the sea
  "vitrix-kraken": `
const vec3 TRIM = vec3(0.5, 0.78, 1.0);
vec3 scene() {
  vec3 c = vec3(0.04, 0.2, 0.36);
  for (int i = 0; i < 5; i++) {
    float n = float(i), near = n / 4.0;
    vec2 q = at(3.7 - n * 0.7);
    // an aisle in the middle, wider toward you
    float into = abs(q.x) - (0.32 + near * 0.62);
    vec2 s = vec2(q.x * 7.0, q.y * 1.9 + n * 0.4);
    float shelf = floor(s.y), book = floor(s.x + shelf * 3.7), h = hash(vec2(book, shelf + n * 13.0));
    float up = fract(s.y), across = fract(s.x + shelf * 3.7);
    vec3 cover = h < 0.3 ? vec3(0.75, 0.25, 0.3) : h < 0.55 ? vec3(0.9, 0.7, 0.35) : h < 0.8 ? vec3(0.2, 0.6, 0.65) : vec3(0.4, 0.35, 0.8);
    cover *= 0.55 + 0.45 * sin(across * 3.14);
    cover += vec3(0.9, 0.75, 0.4) * ramp(0.02, 0.0, abs(up - 0.45 - h * 0.2)) * 0.5;
    vec3 wood = mix(vec3(0.03, 0.1, 0.2), cover, step(0.1 + h * 0.22, up) * step(up, 0.93));
    wood += vec3(0.3, 0.2, 0.12) * step(0.93, up);
    wood = mix(vec3(0.05, 0.26, 0.45), wood, 0.3 + near * 0.7);
    c = mix(c, wood, ramp(0.0, 0.015, into));
    vec2 sun = q - vec2(0.3, -2.4);
    c += vec3(0.25, 0.6, 0.75) * ramp(0.5, 0.95, noise(vec2(atan(sun.x, sun.y) * 9.0 + n, uTime * 0.15))) * 0.15;
  }
  return c;
}
vec3 foil(vec2 p) {
  // lines of ink, curling
  vec2 q = p * 1.7;
  q += 0.35 * vec2(sin(q.y * 2.6 + uTime * 0.15), cos(q.x * 2.2 - uTime * 0.12));
  float line = pow(0.5 + 0.5 * sin(q.y * 24.0 + sin(q.x * 5.0) * 2.0), 6.0);
  float lit = pow(0.5 + 0.5 * sin(q.x * 2.4 + q.y + dot(uTilt, vec2(4.0, 3.2))), 3.0);
  return mix(vec3(0.45, 0.8, 1.0), rainbow(q.x * 0.25 + dot(uTilt, vec2(0.6, 0.5))), 0.5) * line * lit * 0.55;
}
vec3 front() {
  // bubbles
  vec2 q = at(-0.5) * 2.1 + vec2(sin(uTime * 0.6) * 0.08, uTime * 0.28);
  vec2 cell = floor(q), h = hash2(cell);
  float size = 0.09 + h.x * 0.11, d = length(fract(q) - 0.3 - h * 0.4);
  float on = step(0.6, hash(cell + 3.3));
  return vec3(0.65, 0.9, 1.0) * on * (ramp(0.03, 0.0, abs(d - size)) * 0.7 + ramp(size, 0.0, d) * 0.12);
}
`,

  // Orbit Swap: a clockwork of orbits, seen from above
  "vitrix-swap": `
const vec3 TRIM = vec3(0.45, 0.88, 1.0);
vec3 scene() {
  vec3 c = mix(vec3(0.03, 0.04, 0.16), vec3(0.14, 0.12, 0.42), fbm(at(4.4) * 1.1 + 2.0));
  c += vec3(0.85, 0.9, 1.0) * (motes(at(4.4), 6.0, vec2(0), 0.09) + motes(at(3.4) + 3.0, 4.0, vec2(0), 0.07));
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    vec2 q = turn(0.5 - n * 0.22) * (at(3.0 - n * 0.42) - MID);
    q.y *= 1.7;
    float r = length(q), wide = 1.75 - n * 0.2, a = atan(q.y, q.x);
    vec3 tone = mod(n, 2.0) < 0.5 ? vec3(0.24, 0.88, 0.82) : vec3(1.0, 0.42, 0.68);
    float spin = uTime * (0.25 + n * 0.05) * (mod(n, 2.0) * 2.0 - 1.0);
    float trail = pow(0.5 + 0.5 * cos((a - spin) * 0.5), 6.0);
    c += tone * (ramp(0.05, 0.0, abs(r - wide)) * (0.25 + trail) + exp(-abs(r - wide) * 9.0) * 0.12);
    vec2 moon = q - vec2(cos(spin), sin(spin)) * wide;
    moon.y /= 1.7;
    float d = length(moon);
    vec3 ball = mix(tone, vec3(1), 0.55) * (0.65 - dot(moon, vec2(2.2, 2.8)));
    c = mix(c, ball, ramp(0.17, 0.155, d));
  }
  return c + vec3(0.5, 0.6, 1.0) * exp(-length(at(2.0) - MID) * 2.2) * 0.4;
}
vec3 foil(vec2 p) {
  // circles around two middles, crossing
  vec2 q = p - MID, apart = vec2(0.42 + uTilt.x * 0.08, uTilt.y * 0.06);
  float a = sin(length(q - apart) * 26.0), b = sin(length(q + apart) * 26.0);
  float lit = 0.2 + 0.8 * pow(0.5 + 0.5 * sin(dot(p, vec2(1.8, 1.2)) + dot(uTilt, vec2(3.8, 3.0))), 3.0);
  return rainbow((a + b) * 0.12 + length(q) * 0.4 + dot(uTilt, vec2(0.6))) * vec3(0.75, 0.95, 1.0) * pow(max(0.0, a * b), 2.0) * lit * 0.5;
}
vec3 front() { return vec3(0.7, 0.95, 1.0) * (motes(at(-0.5), 2.3, vec2(0.18, 0.06), 0.07) + motes(at(-0.8) + 5.0, 1.8, vec2(-0.18, -0.05), 0.05)); }
`,

  // Mushroom Queen: a wood of glowing mushrooms at night
  "mosshara-queen": `
const vec3 TRIM = vec3(1.0, 0.62, 0.78);
vec3 scene() {
  vec2 far = at(4.0);
  vec3 c = mix(vec3(0.03, 0.12, 0.2), vec3(0.1, 0.42, 0.4), ramp(-1.3, 0.8, far.y + fbm(far * 1.5) * 0.6));
  for (int i = 0; i < 7; i++) {
    float n = float(i), near = n / 6.0;
    vec2 q = at(3.6 - n * 0.52);
    float scale = 1.0 + near * 0.25, x = (q.x + n * 0.73) * scale, cell = floor(x), h = hash(vec2(cell, n));
    vec2 m = vec2(fract(x) - 0.5, q.y - (-0.35 + near * 0.75 - h * 0.5));
    m.x += sin(m.y * 2.0 + h * 9.0) * 0.03;
    float size = 0.3 + h * 0.13;
    float cap = max(length(m * vec2(1.0, 1.25)) - size, m.y - 0.02);
    float stem = max(abs(m.x) - 0.045 - max(0.0, m.y) * 0.03, -m.y);
    vec3 tone = h < 0.4 ? vec3(0.95, 0.35, 0.55) : h < 0.7 ? vec3(0.4, 0.85, 0.55) : vec3(0.55, 0.45, 0.95);
    vec3 dark = vec3(0.03, 0.1, 0.13);
    c = mix(c, mix(vec3(0.75, 0.85, 0.75) * 0.7, dark, near * 0.6), ramp(0.01, -0.01, stem));
    vec3 top = mix(tone * (0.65 - m.y * 1.3), dark, near * 0.45);
    vec2 dots = m * 9.0;
    top += vec3(1.0, 0.9, 0.85) * ramp(0.3, 0.2, length(fract(dots) - 0.5)) * step(0.5, hash(floor(dots) + h * 50.0)) * 0.6;
    c = mix(c, top, ramp(0.01, -0.01, cap));
    c += tone * exp(-max(0.0, abs(m.y - 0.05) * 5.0 + max(0.0, abs(m.x) - size) * 9.0)) * 0.3 * (0.8 + 0.2 * sin(uTime + h * 20.0));
  }
  return c;
}
vec3 foil(vec2 p) {
  // spots of all sizes
  vec3 sum = vec3(0);
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 q = turn(n * 0.7) * p * (2.4 + n * 1.7) + n * 4.0, cell = floor(q), h = hash2(cell);
    float d = length(fract(q) - 0.35 - h * 0.3), size = 0.16 + h.x * 0.14;
    float lit = pow(0.5 + 0.5 * sin(h.y * 4.0 + dot(p, vec2(1.0, 1.4)) + dot(uTilt, vec2(4.2, 3.4))), 5.0);
    sum += mix(vec3(1.0, 0.7, 0.85), rainbow(h.x + d + dot(uTilt, vec2(0.6))), 0.5) * lit * (ramp(size, size - 0.03, d) * 0.2 + ramp(0.035, 0.0, abs(d - size)) * 0.5);
  }
  return sum;
}
vec3 front() { return vec3(0.75, 1.0, 0.75) * (motes(at(-0.45), 2.6, vec2(0.08, -0.25), 0.08) + motes(at(-0.8) + 7.0, 1.7, vec2(-0.06, -0.2), 0.07)); }
`,

  // Great Grove Bear: pines under northern lights, and rings of wood
  "mosshara-bear": `
const vec3 TRIM = vec3(0.62, 0.9, 0.6);
vec3 scene() {
  vec2 sky = at(4.2);
  vec3 c = mix(vec3(0.02, 0.05, 0.16), vec3(0.06, 0.22, 0.3), ramp(-1.3, 0.6, sky.y));
  c += vec3(0.9, 0.95, 1.0) * motes(sky, 6.0, vec2(0), 0.09);
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 q = at(3.9 - n * 0.3);
    float fold = -0.62 + n * 0.16 + sin(q.x * 1.7 + n * 2.0 + uTime * 0.16) * 0.2 + (noise(vec2(q.x * 2.2 - uTime * 0.12, n)) - 0.5) * 0.35;
    float up = fold - q.y;
    float curtain = ramp(-0.03, 0.03, up) * exp(-max(0.0, up) * 2.6) * (0.45 + 0.75 * noise(vec2(q.x * 11.0 + n * 3.0, uTime * 0.3)));
    c += mix(vec3(0.25, 1.0, 0.55), vec3(0.55, 0.4, 1.0), clamp(up * 1.3, 0.0, 1.0)) * curtain * 0.6;
  }
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 q = at(3.2 - n * 0.55);
    float x = q.x * (2.4 - near * 0.9) + n * 0.61, h = hash(vec2(floor(x), n));
    float top = -0.38 + near * 0.42 - h * 0.45, down = q.y - top;
    float layer = fract(down * 4.5);
    float pine = abs(fract(x) - 0.5) - down * 0.42 - layer * 0.07 + 0.05;
    vec3 tone = mix(vec3(0.14, 0.42, 0.38), vec3(0.02, 0.1, 0.1), near);
    tone += vec3(0.3, 0.9, 0.55) * ramp(0.35, 0.0, layer) * 0.18 * (1.0 - near * 0.6);
    c = mix(c, tone, ramp(0.015, -0.015, pine) * step(0.0, down));
    c = mix(c, tone, ramp(0.0, 0.05, q.y - 0.35 - near * 0.3));
  }
  return c;
}
vec3 foil(vec2 p) {
  vec2 q = p - vec2(0.5, 0.25);
  float r = length(q * vec2(1.0, 0.8)) + (fbm(p * 1.8) - 0.5) * 0.45;
  float ring = pow(0.5 + 0.5 * sin(r * 34.0), 5.0) * (0.5 + 0.5 * noise(vec2(floor(r * 5.4), 3.0)));
  float lit = pow(0.5 + 0.5 * sin(atan(q.y, q.x) * 2.0 + r * 2.0 + dot(uTilt, vec2(3.8, 3.2))), 4.0);
  return mix(vec3(0.7, 1.0, 0.5), rainbow(r * 0.7 + dot(uTilt, vec2(0.7, 0.5))), 0.5) * ring * lit * 0.65;
}
vec3 front() { return vec3(0.8, 1.0, 0.55) * (motes(at(-0.5), 2.0, vec2(0.1, -0.08), 0.08) + motes(at(0.5) + 3.0, 3.4, vec2(-0.08, -0.06), 0.09)); }
`,

  // Moonlit Invitation: a gallery of arches that leads to the moon
  "nocthra-invite": `
const vec3 TRIM = vec3(0.92, 0.7, 1.0);
vec3 scene() {
  vec2 q = at(4.6) - MID;
  vec3 c = mix(vec3(0.5, 0.36, 0.85), vec3(0.08, 0.05, 0.24), ramp(0.3, 1.5, length(q)));
  c += vec3(0.9, 0.85, 1.0) * motes(at(4.6), 6.0, vec2(0), 0.09);
  c = mix(c, vec3(1.0, 0.93, 0.82) * (0.88 + 0.2 * noise(q * 7.0)), ramp(0.42, 0.4, length(q + vec2(0, 0.18))));
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 p = at(4.0 - n * 0.68) - MID;
    float wide = 0.92;
    float arch = p.y < -0.25 ? length(p + vec2(0, 0.25)) - wide : abs(p.x) - wide;
    float ground = 0.95 - p.y;
    float wall = max(arch, -ground);
    vec3 stone = mix(vec3(0.42, 0.28, 0.72), vec3(0.09, 0.05, 0.2), near) * (0.8 + 0.35 * noise(p * 6.0 + n * 3.0));
    stone += mix(vec3(1.0, 0.85, 0.95), vec3(0.7, 0.45, 1.0), near) * ramp(0.07, 0.0, wall) * 0.55;
    if (ground < 0.0 && arch < 0.0) { stone += vec3(0.9, 0.7, 1.0) * ramp(0.7, 0.0, abs(p.x)) * 0.25 * (1.0 - near * 0.6); }
    c = mix(c, stone, ramp(0.0, 0.012, wall));
    // a lantern hangs from each arch, left and right in turn
    vec2 lamp = p - vec2((mod(n, 2.0) * 2.0 - 1.0) * 0.5, -0.72 + sin(uTime * 0.8 + n) * 0.015);
    c += vec3(1.0, 0.6, 0.35) * (ramp(0.075, 0.04, length(lamp)) + exp(-length(lamp) * 7.0) * 0.55);
  }
  return c;
}
vec3 foil(vec2 p) {
  // damask: curled diamonds
  vec2 q = turn(0.785) * p * 2.6, cell = floor(q), f = fract(q) - 0.5;
  float h = hash(cell), r = length(f), a = atan(f.y, f.x);
  float curl = ramp(0.05, 0.0, abs(r - 0.3 - 0.1 * cos(a * 4.0))) + ramp(0.04, 0.0, abs(r - 0.15 - 0.06 * cos(a * 4.0 + 3.14)));
  float edge = ramp(0.035, 0.0, 0.5 - max(abs(f.x), abs(f.y)));
  float lit = pow(0.5 + 0.5 * sin(dot(cell, vec2(0.8, 0.5)) + dot(uTilt, vec2(4.2, 3.6))), 5.0);
  return mix(vec3(1.0, 0.75, 0.95), rainbow(h * 0.3 + r * 0.6 + dot(uTilt, vec2(0.6))), 0.5) * (curl * 0.6 + edge * 0.35 + 0.08) * lit;
}
vec3 front() { return vec3(1.0, 0.75, 0.85) * (motes(at(-0.5), 2.2, vec2(0.06, 0.12), 0.07) + motes(at(-0.8) + 4.0, 1.6, vec2(-0.08, 0.1), 0.05)); }
`,

  // Nebula Ferryman: a river of stars between banks of cloud
  "nocthra-ferry": `
const vec3 TRIM = vec3(0.7, 0.62, 1.0);
vec3 scene() {
  const float SHORE = 0.0;
  vec2 q = at(3.8);
  // the water mirrors the sky, broken by waves
  float water = step(SHORE, q.y);
  vec2 s = vec2(q.x + water * sin(q.y * 26.0 + uTime * 1.2) * 0.035 * (1.0 + q.y * 2.0), water > 0.5 ? SHORE - (q.y - SHORE) * 1.4 : q.y);
  float gas = fbm(s * 1.3 + vec2(uTime * 0.03, fbm(s * 1.7 + 3.0) * 1.6));
  vec3 c = mix(vec3(0.04, 0.03, 0.16), vec3(0.5, 0.22, 0.75), ramp(0.35, 0.75, gas));
  c = mix(c, vec3(1.0, 0.5, 0.65), ramp(0.58, 0.85, gas) * 0.8);
  c += vec3(0.9, 0.9, 1.0) * motes(s, 6.0, vec2(0), 0.1);
  vec2 moon = s - vec2(0.55, -0.85);
  c = mix(c, vec3(1.0, 0.94, 0.85), ramp(0.24, 0.225, length(moon)) * ramp(0.2, 0.215, length(moon - vec2(-0.1, -0.04))));
  c *= 1.0 - water * 0.3;
  for (int i = 0; i < 5; i++) {
    float n = float(i), near = n / 4.0;
    vec2 p = at(3.0 - n * 0.55);
    float side = mod(n, 2.0) * 2.0 - 1.0;
    // banks of mist from both sides
    float bank = p.y - 0.05 - near * 0.42 + (fbm(vec2(p.x * 2.0 + n * 4.0 + uTime * 0.05 * side, n)) - 0.5) * 0.5 - max(0.0, p.x * side) * 0.45 + 0.28;
    vec3 mist = mix(vec3(0.42, 0.26, 0.7), vec3(0.1, 0.05, 0.24), near);
    mist += vec3(0.8, 0.55, 1.0) * ramp(0.1, 0.0, bank) * 0.4;
    c = mix(c, mist, ramp(0.0, 0.12, bank) * 0.85);
  }
  vec2 lamp = at(1.2) - vec2(0.45, -0.75);
  return c + vec3(1.0, 0.6, 0.3) * exp(-length(lamp) * 3.0) * 0.5;
}
vec3 foil(vec2 p) {
  // the moon's path on water: short dashes that light up in turn
  vec2 q = vec2(p.x * 2.2, p.y * 15.0);
  float row = floor(q.y), h = hash(vec2(row, 1.0));
  float x = q.x + h * 7.0 + sin(uTime * 0.3 + h * 9.0) * 0.2, cell = floor(x), g = hash(vec2(cell, row));
  float dash = ramp(0.5, 0.35, abs(fract(x) - 0.5) + 0.1) * ramp(0.5, 0.2, abs(fract(q.y) - 0.5) + abs(fract(x) - 0.5) * 0.5);
  float lit = pow(0.5 + 0.5 * sin(g * 4.0 + p.x * 1.6 + dot(uTilt, vec2(4.4, 3.4))), 6.0);
  return mix(vec3(0.75, 0.65, 1.0), rainbow(g * 0.5 + p.y * 0.3 + dot(uTilt, vec2(0.6))), 0.5) * dash * lit * 0.6;
}
vec3 front() { return vec3(1.0, 0.75, 0.5) * (motes(at(-0.5), 2.1, vec2(0.14, -0.06), 0.08) + motes(at(-0.85) + 6.0, 1.6, vec2(0.1, 0.05), 0.06)); }
`,

  // Nova Wyvern: rings of fire thrown off by a new star, and wing leather
  "cindra-wyvern": `
const vec3 TRIM = vec3(1.0, 0.5, 0.38);
vec3 scene() {
  vec2 far = at(4.4);
  vec3 c = mix(vec3(0.05, 0.02, 0.12), vec3(0.4, 0.05, 0.2), ramp(0.3, 0.8, fbm(far * 1.3 + 6.0)));
  c += vec3(1.0, 0.85, 0.75) * motes(far, 6.0, vec2(0), 0.09);
  for (int i = 0; i < 6; i++) {
    float n = float(i), z = fract(n / 6.0 + uTime * 0.05);
    vec2 q = turn(n * 1.1) * (at(3.4 - z * 2.8) - MID);
    q.y *= 1.0 + 0.7 * hash(vec2(n, 2.0));
    float r = length(q), a = atan(q.y, q.x);
    float wide = 0.25 + z * 1.6, torn = fbm(vec2(cos(a), sin(a)) * 2.6 + n * 4.0 + r * 0.7);
    float fade = ramp(0.0, 0.15, z) * ramp(1.0, 0.55, z);
    vec3 fire = mix(vec3(1.0, 0.86, 0.5), vec3(1.0, 0.24, 0.16), ramp(0.1, 0.8, z));
    c += fire * fade * (exp(-abs(r - wide - torn * 0.3 + 0.12) * 16.0) + ramp(wide - 0.5, wide, r) * ramp(wide + 0.05, wide, r) * torn * 0.5);
  }
  return c + vec3(1.0, 0.8, 0.5) * exp(-length(at(2.0) - MID) * 2.6) * 0.8;
}
vec3 foil(vec2 p) {
  // leather between long bones that spread from below
  vec2 q = p - vec2(0.0, 1.5);
  float a = atan(q.x, -q.y) * 5.0 + 0.5, r = length(q);
  float bone = ramp(0.045, 0.0, abs(fract(a) - 0.5) / 5.0);
  float skin = pow(0.5 + 0.5 * sin(r * 22.0 + sin(fract(a) * 3.14) * 5.0), 3.0);
  float lit = pow(0.5 + 0.5 * sin(floor(a) * 1.3 + r * 1.4 + dot(uTilt, vec2(4.2, 3.4))), 4.0);
  return mix(vec3(1.0, 0.45, 0.25), rainbow(r * 0.4 + dot(uTilt, vec2(0.6))), 0.45) * lit * (0.1 + skin * 0.28 + bone * 0.6);
}
vec3 front() { return vec3(1.0, 0.65, 0.3) * (motes(at(-0.5), 2.3, vec2(0.25, -0.55), 0.09) + motes(at(-0.85) + 5.0, 1.6, vec2(-0.3, -0.5), 0.06)); }
`,

  // Chain Reaction: blasts that go off one after the other, deep into the card
  "cindra-chain": `
const vec3 TRIM = vec3(1.0, 0.72, 0.28);
vec3 scene() {
  vec3 c = mix(vec3(0.1, 0.03, 0.09), vec3(0.3, 0.06, 0.1), fbm(at(4.0) * 1.6));
  for (int i = 0; i < 8; i++) {
    float n = float(i);
    vec2 spot = vec2(sin(n * 2.4) * 0.75, cos(n * 1.7) * 0.6 - 0.35);
    vec2 q = at(3.6 - n * 0.4) - spot;
    // each starts a little after the one behind it
    float t = fract(uTime * 0.16 - n * 0.11), r = length(q), a = atan(q.y, q.x);
    float wide = 0.75 * (1.0 - pow(1.0 - t, 3.0)) * (0.85 + 0.3 * noise(vec2(cos(a), sin(a)) * 3.0 + n * 7.0));
    float fade = ramp(1.0, 0.35, t);
    float smoke = fbm(q * 3.5 + n * 3.0 - uTime * 0.1);
    vec3 fire = mix(vec3(1.0, 0.9, 0.6), vec3(1.0, 0.3, 0.1), ramp(0.0, 0.9, r / max(wide, 0.05) + smoke * 0.4));
    c = mix(c, mix(vec3(0.24, 0.08, 0.1), fire, fade), ramp(wide + 0.02, wide - 0.1, r) * fade * 0.85);
    c += vec3(1.0, 0.6, 0.25) * exp(-abs(r - wide) * 22.0) * fade * 0.8;
  }
  return c;
}
vec3 foil(vec2 p) {
  // links of a chain, crossing the card
  vec2 q = turn(0.6) * p * vec2(3.2, 3.8);
  float row = floor(q.y);
  q.x += row * 0.37;
  vec2 f = fract(q) - 0.5;
  float h = hash(vec2(row, 4.0));
  float link = abs(box(f, vec2(0.46, 0.24), 0.23)) - 0.02;
  float joint = abs(box(vec2(abs(f.x) - 0.5, f.y), vec2(0.2, 0.05), 0.05)) - 0.015;
  float lit = pow(0.5 + 0.5 * sin(floor(q.x) * 0.9 + h * 5.0 + dot(uTilt, vec2(4.4, 3.4))), 4.0);
  return mix(vec3(1.0, 0.7, 0.3), rainbow(q.x * 0.12 + dot(uTilt, vec2(0.6))), 0.45) * ramp(0.03, 0.0, min(link, joint)) * (0.08 + lit * 0.75);
}
vec3 front() { return vec3(1.0, 0.7, 0.3) * (motes(at(-0.45), 2.8, vec2(0.4, 0.3), 0.08) + motes(at(-0.8) + 2.0, 2.0, vec2(-0.45, 0.35), 0.06)); }
`,

  // Gravity Manta: space bent into a funnel
  "vitrix-manta": `
const vec3 TRIM = vec3(0.46, 0.7, 1.0);
vec3 scene() {
  vec3 c = vec3(0.01, 0.02, 0.08);
  for (int i = 0; i < 9; i++) {
    float n = float(i), near = n / 8.0;
    vec2 q = at(4.0 - n * 0.4) - MID;
    // each layer has a hole, and is pulled round it
    float r = length(q), hole = 0.32 + near * 0.75;
    vec2 s = turn(1.4 / (r + 0.3) + uTime * (0.16 - near * 0.1)) * q;
    vec2 g = abs(fract(s * (3.2 - near * 1.4)) - 0.5);
    float grid = ramp(0.46, 0.5, max(g.x, g.y));
    vec3 tone = mix(vec3(0.45, 0.25, 0.95), vec3(0.2, 0.85, 0.95), near);
    float solid = ramp(hole - 0.02, hole + 0.05, r);
    c = mix(c, tone * 0.13 * (0.6 + fbm(s * 2.0 + n)), solid * 0.55);
    c += tone * (grid * 0.42 * solid + exp(-abs(r - hole) * 24.0) * 0.6);
  }
  c += vec3(0.9, 0.95, 1.0) * motes(at(1.6), 4.0, vec2(0.03, 0), 0.07);
  return c;
}
vec3 foil(vec2 p) {
  // lines of force from pole to pole
  vec2 q = p - MID, pole = vec2(0, 0.62 + uTilt.y * 0.05);
  float field = atan(q.x - pole.x, q.y - pole.y) - atan(q.x + pole.x, q.y + pole.y);
  float line = pow(0.5 + 0.5 * sin(field * 14.0), 8.0);
  float lit = pow(0.5 + 0.5 * sin(field * 2.0 + p.y * 1.5 + dot(uTilt, vec2(4.0, 3.4))), 3.0);
  return mix(vec3(0.4, 0.75, 1.0), rainbow(field * 0.2 + dot(uTilt, vec2(0.7, 0.5))), 0.5) * line * lit * 0.7;
}
vec3 front() {
  vec2 q = at(-0.5) - MID;
  vec2 ray = vec2(atan(q.x, q.y) * 1.9, log(length(q) + 0.05) * 1.1 + uTime * 0.06);
  return vec3(0.6, 0.85, 1.0) * (motes(ray, 2.6, vec2(0.15, -0.35), 0.09) + motes(at(-0.8), 1.8, vec2(0.1, 0.1), 0.05));
}
`,

  // Null Signal: waves in the dark that stop at an edge
  "vitrix-null": `
const vec3 TRIM = vec3(0.5, 0.95, 0.92);
vec3 scene() {
  vec3 c = mix(vec3(0.02, 0.05, 0.14), vec3(0.05, 0.16, 0.28), fbm(at(4.2) * 1.2 + 1.0));
  c += vec3(0.8, 0.95, 1.0) * motes(at(4.2), 6.0, vec2(0), 0.08);
  for (int i = 0; i < 9; i++) {
    float n = float(i), near = n / 8.0;
    vec2 q = at(3.6 - n * 0.36);
    // noisy on the right, calm once it has crossed the line
    float edge = ramp(-0.25, 0.5, q.x + q.y * 0.35);
    float wave = (noise(vec2(q.x * 7.0 + uTime * 0.9, n * 9.0)) - 0.5) * 0.5 + sin(q.x * 13.0 + uTime * 2.0 + n) * 0.09;
    float y = q.y + 1.05 - n * 0.23 - wave * edge;
    vec3 tone = mix(vec3(0.24, 0.88, 0.82), vec3(1.0, 0.37, 0.64), edge) * (0.45 + near * 0.6);
    c = mix(c, vec3(0.02, 0.05, 0.13), ramp(0.0, 0.03, y) * ramp(0.3, 0.05, y) * 0.75);
    c += tone * (ramp(0.022, 0.0, abs(y)) + exp(-abs(y) * 20.0) * 0.28);
  }
  return c;
}
vec3 foil(vec2 p) {
  // columns of blocks, like a code, that switch as the card leans
  vec2 q = p * vec2(9.0, 7.0), cell = floor(q), f = fract(q) - 0.5;
  float h = hash(cell), on = step(0.55, hash(cell + 3.0));
  float block = ramp(0.03, -0.03, box(f, vec2(0.4, 0.3), 0.08));
  float lit = pow(0.5 + 0.5 * sin(h * TAU + cell.x * 0.5 + dot(uTilt, vec2(5.0, 4.0))), 6.0);
  return mix(vec3(0.4, 1.0, 0.95), rainbow(cell.x * 0.08 + dot(uTilt, vec2(0.6))), 0.45) * block * on * lit * 0.42;
}
vec3 front() { return vec3(0.6, 1.0, 0.95) * (motes(at(-0.5), 2.3, vec2(-0.3, 0.0), 0.07) + motes(at(-0.8) + 4.0, 1.7, vec2(-0.38, 0.02), 0.05)); }
`,

  // Grandmother Oak: a hollow tree, seen from the inside out into autumn light
  "mosshara-oak": `
const vec3 TRIM = vec3(0.9, 0.78, 0.42);
vec3 scene() {
  vec2 far = at(4.2);
  vec3 c = mix(vec3(1.0, 0.85, 0.5), vec3(0.3, 0.6, 0.35), ramp(0.1, 1.7, length(far - vec2(0.2, -0.7))));
  c = mix(c, vec3(0.18, 0.42, 0.24), ramp(0.42, 0.55, fbm(far * 2.4)) * 0.6);
  for (int i = 0; i < 8; i++) {
    float n = float(i), near = n / 7.0;
    vec2 q = at(3.7 - n * 0.44) - MID;
    float a = atan(q.y, q.x), r = length(q * vec2(1.0, 0.82));
    float rough = noise(vec2(cos(a), sin(a)) * 2.6 + n * 1.9) * 0.4 + noise(vec2(a * 7.0, n)) * 0.07;
    float hollow = 0.62 + near * 0.36 + rough;
    float into = r - hollow;
    vec3 wood = mix(vec3(0.56, 0.36, 0.18), vec3(0.13, 0.08, 0.07), near) * (0.75 + 0.45 * noise(vec2(a * 16.0, r * 2.5 + n)));
    wood += vec3(1.0, 0.8, 0.4) * ramp(0.07, 0.0, into) * (0.6 - near * 0.3);
    wood += vec3(0.35, 0.7, 0.25) * ramp(0.6, 0.8, noise(q * 5.0 + n * 6.0)) * 0.4;
    c = mix(c, wood, ramp(0.0, 0.015, into));
  }
  return c;
}
vec3 foil(vec2 p) {
  // bark: long plates with cracks between them
  vec2 q = vec2(p.x * 4.6 + (noise(p * vec2(2.0, 3.0)) - 0.5) * 1.3, p.y * 1.5);
  float column = floor(q.x), y = q.y + hash(vec2(column, 1.0)) * 5.0, h = hash(vec2(column, floor(y)));
  float rim = min(0.5 - abs(fract(q.x) - 0.5), (0.5 - abs(fract(y) - 0.5)) * 2.5);
  float lit = pow(0.5 + 0.5 * sin(h * 5.0 + dot(p, vec2(1.5, 1.0)) + dot(uTilt, vec2(4.2, 3.2))), 4.0);
  return mix(vec3(1.0, 0.8, 0.35), rainbow(h * 0.35 + p.y * 0.3 + dot(uTilt, vec2(0.6))), 0.45) * lit * (0.1 + 0.55 * ramp(0.12, 0.04, rim) * ramp(0.0, 0.03, rim));
}
vec3 front() {
  // falling leaves
  vec2 q = at(-0.5) * 1.6 + vec2(sin(uTime * 0.6) * 0.2, -uTime * 0.2);
  vec2 cell = floor(q);
  float h = hash(cell);
  vec2 f = turn(h * TAU + uTime * (h - 0.5) * 1.6) * (fract(q) - 0.3 - 0.4 * hash2(cell + 3.0));
  float leaf = ramp(0.012, 0.0, length(vec2(abs(f.x) + 0.06, f.y)) - 0.115) * step(0.5, h);
  return mix(vec3(0.95, 0.6, 0.2), vec3(0.6, 0.85, 0.3), hash(cell + 8.0)) * leaf * (0.65 + 0.35 * ramp(0.0, 0.02, abs(f.x)));
}
`,

  // Overbloom: a flower that never stops opening, seen from right above
  "mosshara-bloom": `
const vec3 TRIM = vec3(1.0, 0.6, 0.74);
vec3 scene() {
  vec3 c = mix(vec3(0.05, 0.22, 0.16), vec3(0.02, 0.09, 0.1), fbm(at(4.0) * 2.0));
  for (int i = 0; i < 11; i++) {
    float n = float(i), z = fract(n / 11.0 + uTime * 0.022);
    // golden angle, like real petals, the outer ones deeper
    vec2 q = turn((n + floor(n / 11.0 + uTime * 0.022) * 11.0) * 2.399) * (at(0.9 + z * 2.6) - MID);
    float a = atan(q.y, q.x) / TAU * 5.0, across = abs(fract(a) - 0.5) * 2.0, r = length(q);
    float size = 0.12 + z * 2.1;
    float tip = size * (0.7 + 0.3 * sqrt(max(0.0, 1.0 - across * across)));
    float shape = ramp(0.015, -0.015, r - tip);
    // painted from the inside out: what's further in stays on top
    vec3 petal = mix(vec3(1.0, 0.82, 0.55), vec3(0.95, 0.2, 0.5), ramp(0.0, 0.5, z));
    petal = mix(petal, vec3(0.45, 0.1, 0.5), ramp(0.5, 1.0, z));
    petal *= 0.62 + 0.5 * ramp(size * 0.3, size, r);
    petal += vec3(1.0, 0.8, 0.85) * ramp(0.05, 0.0, abs(r - tip)) * 0.4;
    float mine = shape * ramp(size - 0.62, size - 0.1, r) * ramp(1.0, 0.85, z);
    c = mix(c, petal, mine);
  }
  return c + vec3(1.0, 0.8, 0.4) * exp(-length(at(0.8) - MID) * 5.0) * 0.7;
}
vec3 foil(vec2 p) {
  // seeds in two sets of spirals, as in a sunflower
  vec2 q = p - MID;
  float r = length(q) + 0.02, a = atan(q.y, q.x) / TAU, l = log(r) * 3.0;
  float u = fract(a * 13.0 + l), v = fract(a * 21.0 - l * 1.25);
  float seed = ramp(0.46, 0.3, length(vec2(u, v) - 0.5));
  float lit = pow(0.5 + 0.5 * sin(l * 2.0 + a * TAU + dot(uTilt, vec2(4.0, 3.4))), 4.0);
  return mix(vec3(1.0, 0.8, 0.6), rainbow(l * 0.2 + dot(uTilt, vec2(0.7, 0.5))), 0.5) * seed * lit * 0.45;
}
vec3 front() { return vec3(1.0, 0.85, 0.45) * (motes(at(-0.45), 2.6, vec2(0.12, -0.2), 0.08) + motes(at(-0.85) + 3.0, 1.7, vec2(-0.1, -0.24), 0.07)); }
`,

  // Midnight Empress: a palace of silk curtains and stars
  "nocthra-empress": `
const vec3 TRIM = vec3(0.96, 0.66, 0.9);
vec3 scene() {
  vec2 q = at(4.4) - MID;
  vec3 c = mix(vec3(0.95, 0.5, 0.7), vec3(0.16, 0.06, 0.36), ramp(0.1, 1.3, length(q)));
  c += vec3(1.0, 0.9, 1.0) * motes(at(4.4), 7.0, vec2(0), 0.1);
  for (int i = 0; i < 6; i++) {
    float n = float(i), near = n / 5.0;
    vec2 p = at(3.7 - n * 0.56) - MID;
    float side = abs(p.x);
    // a pair of curtains, tied back at the middle
    float open = 0.42 + near * 0.34 + 0.3 * exp(-pow((p.y - 0.25) * 1.7, 2.0)) - 0.34 * ramp(-0.2, -1.1, p.y);
    float into = side - open - sin(p.y * 3.0 + uTime * 0.5 + n * 2.0) * 0.03;
    float folds = 0.5 + 0.5 * sin(side * 26.0 / (1.0 + near) + p.y * 2.0 + sin(p.y * 2.2 + n) * 2.0 + uTime * 0.3);
    vec3 silk = mix(vec3(0.72, 0.32, 0.8), vec3(0.17, 0.06, 0.34), near) * (0.5 + 0.7 * folds);
    silk += vec3(1.0, 0.8, 0.5) * ramp(0.05, 0.0, into) * 0.6;
    silk += vec3(1.0, 0.85, 0.95) * motes(p + n * 3.0, 6.0, vec2(0), 0.07) * 0.6;
    c = mix(c, silk, ramp(0.0, 0.015, into));
  }
  return c;
}
vec3 foil(vec2 p) {
  // scales of a moth's wing around large eyes
  vec2 q = vec2(abs(p.x), p.y - MID.y) - vec2(0.72, -0.1);
  float r = length(q);
  float eyes = pow(0.5 + 0.5 * sin(r * 21.0), 5.0) * ramp(0.95, 0.3, r);
  vec2 s = p * vec2(11.0, 9.0);
  float row = floor(s.y), h = hash(vec2(floor(s.x + 0.5 * mod(row, 2.0)), row));
  float scales = ramp(0.55, 0.2, length(vec2(fract(s.x + 0.5 * mod(row, 2.0)) - 0.5, fract(s.y) * 0.8)));
  float lit = pow(0.5 + 0.5 * sin(h * 1.5 + r * 3.0 + dot(uTilt, vec2(4.2, 3.6))), 4.0);
  return mix(vec3(1.0, 0.65, 0.9), rainbow(r * 0.6 + h * 0.15 + dot(uTilt, vec2(0.6))), 0.55) * lit * (eyes * 0.6 + scales * 0.22);
}
vec3 front() { return vec3(1.0, 0.8, 0.6) * (motes(at(-0.5), 2.4, vec2(0.08, 0.16), 0.08) + motes(at(-0.85) + 6.0, 1.7, vec2(-0.08, 0.14), 0.06)); }
`,

  // Total Eclipse: the moon's shadow running over the clouds
  "nocthra-eclipse": `
const vec3 TRIM = vec3(1.0, 0.7, 0.52);
vec3 scene() {
  vec2 q = at(4.4) - MID + vec2(0, 0.25);
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  vec3 c = mix(vec3(0.3, 0.1, 0.34), vec3(0.04, 0.03, 0.14), ramp(0.5, 1.9, r));
  float crown = noise(dir * 3.0 + uTime * 0.04) * 0.6 + noise(dir * 9.0 - uTime * 0.03) * 0.5;
  c += mix(vec3(1.0, 0.8, 0.65), vec3(0.95, 0.35, 0.6), ramp(0.6, 1.3, r)) * exp(-max(r - 0.6, 0.0) * 3.0) * (0.3 + crown * crown * 1.6);
  c = mix(c, vec3(0.02, 0.01, 0.05), ramp(0.62, 0.6, r));
  // the last bead of light, travelling round the edge
  float a = uTime * 0.18 - 0.9;
  c += vec3(1.0, 0.95, 0.85) * (exp(-length(q - vec2(cos(a), sin(a)) * 0.61) * 9.0) * 1.3 + ramp(0.03, 0.0, abs(r - 0.61)) * 0.7);
  c += vec3(0.95, 0.9, 1.0) * motes(at(4.4), 6.0, vec2(0), 0.08) * step(0.62, r);
  for (int i = 0; i < 7; i++) {
    float n = float(i), near = n / 6.0;
    vec2 p = at(3.4 - n * 0.44);
    float top = 0.02 + near * 0.62 - (fbm(vec2(p.x * 1.6 + n * 5.0 + uTime * 0.06, n * 3.0)) - 0.4) * 0.6;
    float below = p.y - top;
    vec3 cloud = mix(vec3(0.75, 0.36, 0.5), vec3(0.13, 0.07, 0.26), near);
    cloud += vec3(1.0, 0.68, 0.5) * ramp(0.12, 0.0, below) * (0.5 - near * 0.3);
    cloud *= 1.0 - 0.55 * exp(-pow((p.x - sin(uTime * 0.2 + n * 0.25) * 0.8) * 1.6, 2.0));
    c = mix(c, cloud, ramp(0.0, 0.06, below) * 0.92);
  }
  return c;
}
vec3 foil(vec2 p) {
  // crescents, turning through their phases row by row
  vec2 q = p * vec2(3.4, 3.6);
  vec2 cell = floor(q), f = fract(q) - 0.5;
  float phase = sin(cell.x * 0.8 + cell.y * 0.6 + dot(uTilt, vec2(2.0, 1.6)) + uTime * 0.15);
  float moon = ramp(0.36, 0.33, length(f)) * ramp(0.32, 0.36, length(f - vec2(phase * 0.42, 0)));
  float rim = ramp(0.02, 0.0, abs(length(f) - 0.4));
  float lit = pow(0.5 + 0.5 * sin(dot(cell, vec2(0.9, 0.7)) + dot(uTilt, vec2(4.2, 3.6))), 4.0);
  return mix(vec3(1.0, 0.72, 0.6), rainbow(cell.x * 0.12 + f.y * 0.4 + dot(uTilt, vec2(0.6))), 0.5) * (moon * 0.5 + rim * 0.35) * (0.06 + lit * 0.9);
}
vec3 front() { return vec3(1.0, 0.75, 0.65) * (motes(at(-0.5), 2.2, vec2(0.1, 0.04), 0.07) + motes(at(-0.85) + 4.0, 1.6, vec2(-0.12, 0.05), 0.05)); }
`,

  // Stacked Coffee: cream turning into a galaxy
  "cafe-t1": `
const vec3 TRIM = vec3(1.0, 0.8, 0.45);
vec3 scene() {
  vec3 c = vec3(0.12, 0.055, 0.07);
  c += vec3(1.0, 0.85, 0.65) * (motes(at(4.2), 6.0, vec2(0), 0.09) + motes(at(3.0) + 4.0, 4.0, vec2(0), 0.07));
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    vec2 q = at(2.6 - n * 0.36) - MID;
    q.y *= 1.12;
    float r = length(q);
    vec2 s = turn(-log(r + 0.12) * 2.3 + uTime * 0.13) * q;
    float cream = fbm(s * 2.4 + n * 0.35);
    float arm = 0.5 + 0.5 * cos(atan(s.y, s.x) * 2.0);
    float amount = ramp(0.42, 0.95, arm * 0.62 + cream * 0.75) * ramp(2.0, 0.5, r);
    vec3 tone = mix(vec3(0.45, 0.2, 0.12), vec3(1.0, 0.86, 0.66), amount);
    tone = mix(tone, vec3(1.0, 0.45, 0.6), ramp(0.6, 1.3, r) * 0.35);
    c = mix(c, tone, amount * 0.42);
    c += vec3(1.0, 0.72, 0.4) * motes(s + n * 2.0, 5.0, vec2(0), 0.07) * 0.7;
  }
  return c + vec3(1.0, 0.7, 0.35) * exp(-length(at(2.0) - MID) * 2.4) * 0.6;
}
vec3 foil(vec2 p) {
  // grooves in circles, with fans of color like on a record
  vec2 q = p - MID;
  float r = length(q), a = atan(q.y, q.x), sweep = dot(uTilt, vec2(2.0, 1.6)) + uTime * 0.08;
  float fan = pow(abs(cos(a - sweep)), 9.0) + 0.6 * pow(abs(cos(a - sweep * 1.4 - 1.2)), 16.0);
  float groove = 0.7 + 0.3 * sin(r * 95.0);
  return rainbow(r * 1.3 - dot(uTilt, vec2(0.8, 0.6))) * fan * groove * 0.42 * ramp(0.1, 0.5, r) + vec3(1.0, 0.85, 0.5) * glitter(p, 17.0) * 0.8;
}
vec3 front() {
  // stars that pop out
  vec2 q = at(-0.55) * 1.7 + vec2(uTime * 0.05, 0);
  float h = hash(floor(q));
  vec2 f = abs(fract(q) - 0.3 - 0.4 * hash2(floor(q) + 5.0));
  float star = 0.0035 / (f.x * f.y + 0.0016) * ramp(0.17, 0.0, f.x + f.y);
  return vec3(1.0, 0.82, 0.5) * min(star, 1.0) * step(0.55, h) * (0.6 + 0.4 * sin(uTime * 1.3 + h * 40.0)) + vec3(1.0, 0.8, 0.5) * motes(at(-0.25), 3.6, vec2(0.05, -0.08), 0.06);
}
`,

  // Dark Space Lotus: a black hole bending the stars, lotuses of light opening out of it, and a foil that splits light
  "cafe-lotus": `
#define SUPER
const vec3 TRIM = vec3(1.0, 0.78, 0.42);
/** Distance to the outline of a lotus with this many petals, below 0 inside. */
float bloom(vec2 q, float petals, float size) {
  float a = atan(q.y, q.x) / TAU * petals;
  float across = abs(fract(a) - 0.5) * 2.0;
  return length(q) - size * (0.62 + 0.38 * pow(1.0 - across, 0.7));
}
vec3 scene() {
  // stars and gas far away, dragged around the hole
  vec2 q = at(4.4) - MID;
  float r = length(q);
  vec2 bent = turn(1.1 / (r + 0.35) + uTime * 0.03) * q * (1.0 - 0.3 / (r * r + 0.45));
  float gas = fbm(bent * 1.5 + 3.0), wisps = fbm(bent * 3.1 - gas * 1.8 + 9.0);
  vec3 c = vec3(0.015, 0.006, 0.05);
  c += mix(vec3(0.3, 0.06, 0.62), vec3(0.85, 0.12, 0.5), ramp(0.35, 0.7, wisps)) * ramp(0.38, 0.8, gas) * 0.85;
  c += vec3(0.05, 0.5, 0.62) * ramp(0.5, 0.8, wisps) * ramp(0.62, 0.3, gas) * 0.8;
  c += vec3(0.85, 0.9, 1.0) * (motes(bent, 7.0, vec2(0), 0.1) + motes(bent + 5.0, 12.0, vec2(0), 0.12) * 0.7);
  // lotuses of light, each opening towards you as the next one starts
  for (int i = 0; i < 6; i++) {
    float n = float(i), z = fract(n / 6.0 + uTime * 0.04);
    vec2 p = turn(n * 0.9 + uTime * 0.05 * (mod(n, 2.0) * 2.0 - 1.0)) * (at(3.6 - z * 3.0) - MID);
    float d = bloom(p, 12.0, 0.5 + z * 1.75);
    float fade = ramp(0.0, 0.2, z) * ramp(1.0, 0.6, z);
    vec3 tone = mix(rainbow(z * 0.8 + n * 0.17 + dot(uTilt, vec2(0.3, 0.2))), vec3(0.75, 0.35, 1.0), 0.45);
    c *= 1.0 - 0.3 * fade * ramp(0.02, -0.02, d);
    c += tone * fade * (ramp(0.02, 0.0, abs(d)) * 0.85 + exp(-abs(d) * 11.0) * 0.26);
  }
  // the hole, its ring of light, and matter falling in
  vec2 h = at(2.2) - MID;
  float away = length(h);
  vec2 swirl = turn(-1.6 * log(away + 0.1) + uTime * 0.35) * h;
  float matter = fbm(swirl * 3.0 + 2.0);
  c += mix(vec3(1.0, 0.72, 0.4), vec3(0.75, 0.15, 0.95), ramp(0.72, 1.25, away)) * ramp(0.35, 0.75, matter) * exp(-abs(away - 0.82) * 4.5) * 1.5;
  c *= ramp(0.66, 0.74, away);
  return c + vec3(1.0, 0.9, 0.78) * (ramp(0.022, 0.0, abs(away - 0.735)) + exp(-abs(away - 0.735) * 14.0) * 0.4);
}
vec3 foil(vec2 p) {
  // a mandala in fine lines, and light that splits into its colors as the card leans
  vec2 q = p - MID;
  float r = length(q), a = atan(q.y, q.x), lines = 0.0;
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    lines = max(lines, ramp(0.016, 0.003, abs(bloom(turn(n * 0.2618) * q, 12.0, 0.62 + n * 0.36))));
  }
  float sweep = dot(uTilt, vec2(2.4, 1.9)) + uTime * 0.16;
  float fan = pow(abs(cos(a * 1.5 - sweep)), 10.0) + 0.7 * pow(abs(cos(a * 2.5 + sweep * 1.3 + r)), 16.0);
  float wave = pow(0.5 + 0.5 * sin(r * 5.0 - dot(uTilt, vec2(4.0, 3.2)) - uTime * 0.7), 4.0);
  vec3 colors = rainbow(r * 1.1 + a / TAU * 2.0 + dot(uTilt, vec2(0.8, 0.6)) - uTime * 0.04);
  // shards of crushed glass, each with its own color
  vec2 cell = floor(turn(0.5) * p * 9.0);
  float lit = pow(0.5 + 0.5 * sin(hash(cell) * TAU + dot(uTilt, hash2(cell + 3.0) * 12.0 - 6.0) + uTime * 0.3), 14.0);
  vec3 shine = colors * (fan * 0.34 + wave * 0.12) * ramp(0.25, 0.8, r);
  shine += rainbow(hash(cell + 8.0) + dot(uTilt, vec2(0.6))) * lit * 0.26;
  shine += mix(TRIM, colors, 0.4) * lines * (0.16 + 0.85 * wave + fan * 0.5);
  return shine + mix(vec3(1), colors, 0.35) * (glitter(p, 21.0) + glitter(p + 3.0, 34.0) * 0.8);
}
${GOLD}vec3 front() {
  // petals of light and stars rising out of the flower
  vec2 q = at(-0.55) * 1.6 + vec2(sin(uTime * 0.4) * 0.2, uTime * 0.17);
  vec2 cell = floor(q), h = hash2(cell);
  vec2 f = turn(h.x * TAU + uTime * (h.y - 0.5)) * (fract(q) - 0.3 - 0.4 * h);
  float d = length(vec2(abs(f.x) + 0.06, f.y)) - 0.12;
  float some = step(0.5, hash(cell + 4.4));
  vec3 c = rainbow(h.x + dot(uTilt, vec2(0.6)) + f.y * 2.0) * (ramp(0.012, 0.0, d) * 0.3 + ramp(0.014, 0.0, abs(d)) * 0.7) * some;
  vec2 s = at(-0.8) * 1.5 + vec2(uTime * 0.04, 0);
  vec2 g = abs(fract(s) - 0.3 - 0.4 * hash2(floor(s) + 5.0));
  float star = min(0.003 / (g.x * g.y + 0.0014), 1.0) * ramp(0.2, 0.0, g.x + g.y);
  c += vec3(1.0, 0.92, 0.85) * star * step(0.5, hash(floor(s) + 2.2)) * (0.55 + 0.45 * sin(uTime * 1.7 + hash(floor(s)) * 40.0));
  return c + vec3(0.8, 0.5, 1.0) * motes(at(-0.3), 3.4, vec2(0.04, -0.25), 0.07);
}
`,

  // Dose of Insanity: a cave whose painted ceiling melts, lightning, a sea of curls, and a spiral that won't stand still
  "cafe-dose": `
#define SUPER
const vec3 TRIM = vec3(1.0, 0.78, 0.42);
/** Paint running down, in columns: how much of it is here. */
float runs(vec2 q, float count, float seed) {
  float x = q.x * count + seed, column = floor(x);
  vec2 h = hash2(vec2(column, seed));
  float end = -0.75 + h.x * 0.85 + 0.12 * sin(uTime * 0.35 + h.y * TAU);
  float off = fract(x) - 0.3 - h.y * 0.4 + 0.12 * sin(q.y * 6.0 + h.x * 20.0);
  float wide = 0.07 + 0.05 * h.y;
  float drop = length(vec2(off, max(q.y - end, 0.0) * count)) - wide * 1.2;
  return ramp(0.04, -0.02, drop) * step(0.35, h.y);
}
/** Branching lightning that comes and goes. */
float bolt(vec2 q, float seed) {
  float beat = uTime * 0.23 + seed * 0.37, hit = floor(beat), t = fract(beat);
  float path = (noise(vec2(q.y * 3.0, hit + seed * 9.0)) - 0.5) * 0.7 + (noise(vec2(q.y * 11.0, hit + seed)) - 0.5) * 0.16;
  float side = (noise(vec2(q.y * 5.0, hit + seed * 3.0)) - 0.5) * 0.5 + (q.y + 0.5) * 0.4;
  float d = min(abs(q.x - path), abs(q.x - path - side) + step(q.y, -0.5));
  return (ramp(0.018, 0.0, d) + exp(-d * 16.0) * 0.35) * (0.3 + 0.7 * ramp(0.0, 0.05, t) * ramp(0.7, 0.1, t));
}
vec3 scene() {
  vec2 far = at(4.0) - MID;
  float r = length(far);
  float whirl = 0.5 + 0.5 * sin(atan(far.y, far.x) * 3.0 + log(r + 0.05) * 7.0 - uTime * 0.5);
  vec3 c = vec3(0.02, 0.01, 0.035) + mix(vec3(0.3, 0.04, 0.34), vec3(0.05, 0.08, 0.32), whirl) * exp(-r * 0.75) * (0.35 + whirl * 0.45);
  vec2 q = at(2.8);
  c += vec3(0.85, 0.82, 1.0) * (bolt(q + vec2(1.05, 0), 1.0) + bolt(q - vec2(1.1, 0), 2.0));
  // the ceiling in three coats, each lower and nearer, with paint running off it
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 p = at(2.3 - n * 0.75);
    float brush = noise(vec2(p.x * 13.0 + n * 5.0, p.y * 1.3)), tone = noise(vec2(p.x * 4.0 + n * 8.0, p.y * 0.9 + 3.0));
    float edge = -1.12 + n * 0.02 + 0.32 * p.x * p.x + (2.0 - n) * 0.16 + (brush - 0.5) * 0.36;
    vec3 paint = mix(vec3(0.42, 0.4, 0.46), vec3(0.93, 0.9, 0.86), ramp(0.25, 0.7, brush * 0.6 + tone * 0.4));
    paint = mix(paint, vec3(1.0, 0.86, 0.24), ramp(0.6, 0.7, tone)) * (0.5 + n * 0.22);
    c = mix(c, paint, ramp(0.03, -0.03, p.y - edge));
    float run = runs(p, 3.2 + n * 0.6, n * 7.0 + 2.0);
    c = mix(c, mix(vec3(1.0, 0.42, 0.68), vec3(1.0, 0.72, 0.84), brush) * (0.55 + n * 0.22), run);
  }
  // waves that roll up into themselves
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 p = at(1.9 - n * 0.45) * 1.5;
    p.x += n * 0.43 + uTime * 0.05 * (mod(n, 2.0) * 2.0 - 1.0);
    float top = 0.2 + n * 0.36;
    vec2 f = vec2(fract(p.x) - 0.5, p.y - top - 0.06 * sin(uTime * 0.6 + floor(p.x) * 2.0));
    float d = length(f);
    float body = max(ramp(0.5, 0.47, d), ramp(0.0, 0.04, f.y));
    float line = sin(atan(f.y, f.x) + log(d + 0.03) * 5.0 + uTime * 0.4);
    vec3 water = mix(vec3(0.07, 0.12, 0.42), vec3(0.2, 0.42, 0.86), ramp(-0.5, 0.9, line)) + vec3(0.4, 0.6, 0.8) * ramp(0.9, 1.0, line) * 0.6;
    c = mix(c, water * (0.45 + n * 0.17) * (1.0 - 0.75 * ramp(0.46, 0.5, d) * ramp(0.54, 0.5, d)), body);
  }
  return c;
}
vec3 foil(vec2 p) {
  // a hypnotic spiral around the forehead, turning as the card leans
  vec2 q = p - MID;
  float r = length(q), a = atan(q.y, q.x);
  float wobble = 0.35 * sin(a * 5.0 + uTime * 0.3);
  float spiral = pow(0.5 + 0.5 * sin(a * 2.0 - log(r + 0.08) * 13.0 + wobble + dot(uTilt, vec2(3.0, 2.4)) + uTime * 0.35), 8.0);
  float fan = pow(abs(cos(a * 1.5 - dot(uTilt, vec2(2.4, 1.9)) - uTime * 0.12)), 6.0);
  vec3 colors = rainbow(r * 0.9 + a / TAU + dot(uTilt, vec2(0.8, 0.6)));
  vec3 shine = mix(vec3(1.0, 0.35, 0.7), colors, 0.65) * spiral * (0.08 + 0.42 * fan) * ramp(0.2, 0.7, r);
  return shine + mix(vec3(1), colors, 0.4) * (glitter(p, 21.0) + glitter(p + 3.0, 34.0) * 0.7);
}
${GOLD}vec3 front() {
  // drops of the potion and of gold, falling past you
  vec3 c = vec3(0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = at(-0.4 - n * 0.4) * (2.4 - n * 0.6) - vec2(0, uTime * (0.3 + n * 0.12));
    vec2 cell = floor(q), h = hash2(cell + n * 13.0), f = fract(q) - 0.3 - 0.4 * h;
    float d = length(vec2(f.x * (1.0 + 2.2 * ramp(0.02, -0.12, f.y)), f.y * 0.62)) - 0.045;
    float some = step(0.6, hash(cell + 4.4 + n));
    vec3 tone = mix(vec3(1.0, 0.25, 0.66), vec3(1.0, 0.76, 0.24), step(0.55, h.y));
    c += (tone * ramp(0.012, -0.01, d) * 0.85 + vec3(1) * ramp(0.02, 0.0, length(f - vec2(-0.015, 0.01)))) * some;
  }
  return c;
}
`,

  // Deathskull in Space Wood: a painted wood under a burning sky, tree behind tree, with something looking out between
  // them, and a swarm of skulls that flies out of the card. Branches of ember grow in from its gold lines
  "cindra-skull": `
#define SUPER
const vec3 TRIM = vec3(1.0, 0.7, 0.36);
/** How the whole card breathes: two beats of a heart, then a rest. */
float heart() { float t = fract(uTime * 0.42); return exp(-pow((t - 0.12) * 16.0, 2.0)) + 0.7 * exp(-pow((t - 0.3) * 16.0, 2.0)); }
float seg(vec2 p, vec2 a, vec2 b, float w0, float w1) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * t) - mix(w0, w1, t); }
/** A small skull, 1 across: x is its bone, y the light in its eyes. */
vec2 skullet(vec2 p, float soft) {
  float bone = min(length(p * vec2(1.0, 1.06) + vec2(0, 0.08)) - 0.42, box(p - vec2(0, 0.36), vec2(0.23, 0.17), 0.07));
  vec2 e = vec2(abs(p.x) - 0.17, p.y + 0.02);
  float hole = min(length(e * vec2(1.0, 0.8)) - 0.125, length(vec2(p.x * 1.5, p.y - 0.17)) - 0.05);
  hole = min(hole, max(abs(p.y - 0.4) - 0.016, abs(p.x) - 0.17));
  hole = min(hole, max(abs(abs(p.x) - 0.06) - 0.012, abs(p.y - 0.42) - 0.08));
  return vec2(ramp(soft, -soft, max(bone, -hole)), exp(-length(e) * 14.0));
}
/** Bare trees in a row, black, their branches reaching up: below 0 inside. */
float wood(vec2 q, float apart, float seed) {
  float d = 9.0, column = floor(q.x / apart);
  for (float i = -1.0; i <= 1.0; i++) {
    vec2 h = hash2(vec2(column + i, seed));
    float side = h.y > 0.5 ? 1.0 : -1.0;
    vec2 p = vec2(q.x - (column + i + 0.25 + h.x * 0.5) * apart, q.y);
    p.x += 0.035 * sin(p.y * 4.0 + h.x * 20.0) + 0.02 * sin(p.y * 9.0 + h.y * 30.0) + 0.015 * sin(uTime * 0.5 + h.x * 9.0) * (0.6 - p.y);
    float wide = 0.05 + h.y * 0.02 + p.y * 0.014, fork = -0.35 - h.x * 0.35, low = 0.05 - h.y * 0.25;
    d = min(d, max(abs(p.x) - wide, p.y - 0.62 - 0.1 * h.x));
    d = min(d, seg(p, vec2(0, fork), vec2(side * 0.34, fork - 0.44), 0.035, 0.012));
    d = min(d, seg(p, vec2(side * 0.17, fork - 0.22), vec2(side * 0.14, fork - 0.5), 0.02, 0.008));
    d = min(d, seg(p, vec2(0, low), vec2(-side * 0.24, low - 0.2), 0.03, 0.02));
    d = min(d, seg(p, vec2(-side * 0.24, low - 0.2), vec2(-side * 0.3, low - 0.48), 0.02, 0.006));
  }
  return d;
}
vec3 scene() {
  float beat = heart();
  // the sky in long strokes, torn open where space shows
  vec2 q = at(4.6);
  float brush = noise(vec2(q.x * 9.0, q.y * 1.1)) * 0.6 + noise(vec2(q.x * 23.0 + 4.0, q.y * 2.0)) * 0.4;
  float cloud = fbm(q * 0.9 + vec2(uTime * 0.03, 2.0));
  vec3 c = mix(vec3(0.32, 0.02, 0.1), vec3(0.86, 0.2, 0.07), ramp(0.15, 0.85, brush * 0.5 + cloud * 0.6 + q.x * 0.1));
  c = mix(c, vec3(1.0, 0.46, 0.16), ramp(0.62, 0.9, brush) * ramp(0.4, 0.7, cloud) * 0.6);
  vec2 s = q - vec2(0.15, -1.0);
  float tear = fbm(turn(1.4 / (length(s) + 0.5) + uTime * 0.03) * s * 1.6 + 7.0) - length(s * vec2(0.55, 0.9)) * 0.42;
  float deep = ramp(0.16, 0.34, tear);
  vec3 space = vec3(0.03, 0.01, 0.07) + vec3(0.3, 0.04, 0.3) * ramp(0.4, 0.75, fbm(q * 2.2 + 3.0));
  space += vec3(1.0, 0.93, 0.85) * (motes(at(6.0), 6.0, vec2(0), 0.1) + motes(at(7.0) + 5.0, 9.0, vec2(0), 0.12));
  c = mix(c, space, deep) + vec3(1.0, 0.42, 0.14) * exp(-abs(tear - 0.2) * 26.0) * 0.55;
  // curls drawn into the wet paint above the trees
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 p = at(4.0) - vec2(n * 0.62 - 0.9, 0.0 + n * 0.05);
    float r = length(p * vec2(1.0, 1.25));
    c += vec3(1.0, 0.3, 0.12) * ramp(0.02, 0.0, abs(r - 0.42 - 0.03 * sin(atan(p.y, p.x) * 3.0 + n))) * ramp(0.1, -0.2, p.y) * 0.4;
  }
  // a sun behind the skull, beating
  float ray = atan(at(3.6).y - MID.y, at(3.6).x), away = length(at(3.6) - MID);
  c += vec3(1.0, 0.3, 0.1) * exp(-away * 1.5) * (0.35 + 0.65 * beat);
  c += vec3(1.0, 0.55, 0.2) * pow(0.5 + 0.5 * sin(ray * 11.0 + sin(ray * 3.0 + uTime * 0.3) * 2.0), 7.0) * exp(-away * 0.9) * (0.16 + 0.4 * beat);
  // moss and mud, brushed sideways
  vec2 g = at(3.4);
  float edge = 0.02 + (fbm(vec2(g.x * 2.5, 3.0)) - 0.5) * 0.5;
  float stroke = noise(vec2(g.x * 1.6 + 3.0, g.y * 17.0)) * 0.6 + noise(vec2(g.x * 5.0, g.y * 31.0)) * 0.4;
  vec3 moss = mix(vec3(0.02, 0.09, 0.07), vec3(0.62, 0.56, 0.14), ramp(0.42, 0.85, stroke + g.x * 0.12) * ramp(1.2, 0.2, g.y));
  c = mix(c, moss, ramp(-0.05, 0.1, g.y - edge));
  // the wood, row before row, with red air between
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 p = at(3.0 - n * 0.55);
    p.y -= n * 0.1;
    // whoever lives there
    vec2 cell = floor(p * vec2(1.7, 2.4) + n * 3.3), h = hash2(cell + 2.0), f = (fract(p * vec2(1.7, 2.4) + n * 3.3) - 0.3 - h * 0.4) / vec2(1.7, 2.4);
    float blink = ramp(0.0, 0.1, sin(uTime * (0.4 + h.x * 0.5) + h.y * 40.0) + 0.35) * step(0.55, hash(cell + n)) * step(-0.25, p.y);
    c += vec3(1.0, 0.3, 0.06) * blink * (ramp(0.024, 0.01, length(vec2(abs(f.x) - 0.045, f.y * 1.3))) * 1.6 + exp(-length(vec2(abs(f.x) - 0.045, f.y)) * 30.0) * 0.5);
    float d = wood(p, 0.95 + n * 0.16, n * 7.0 + 1.0);
    vec3 bark = mix(vec3(0.26, 0.05, 0.07), vec3(0.03, 0.01, 0.03), n / 4.0);
    bark += vec3(1.0, 0.32, 0.1) * ramp(-0.022, 0.0, d) * (0.3 + 0.7 * beat) * ramp(0.7, -0.6, p.y);
    c = mix(c, bark, ramp(0.012, -0.006, d));
    float fog = fbm(vec2(p.x * 1.2 + uTime * (0.05 + n * 0.02), p.y * 2.5 + n * 5.0));
    c = mix(c, vec3(0.75, 0.14, 0.07), ramp(0.5, 0.85, fog) * ramp(-0.7, 0.4, p.y) * 0.3);
  }
  return c;
}
vec3 foil(vec2 p) {
  // skulls pressed into the foil, each lighting up at its own angle, as if the swarm ran over the card
  vec2 q = turn(0.18) * p * 4.6;
  q.x += 0.5 * mod(floor(q.y), 2.0);
  vec2 cell = floor(q), h = hash2(cell);
  float bone = skullet((fract(q) - 0.5) * 1.25, 0.05).x;
  float lit = pow(0.5 + 0.5 * sin(dot(p, vec2(1.6, 2.1)) * 1.4 + dot(uTilt, vec2(5.0, 4.2)) + h.x * 1.8 - uTime * 0.55), 7.0);
  vec2 m = p - MID;
  float r = length(m), a = atan(m.y, m.x);
  vec3 colors = rainbow(r * 0.8 + h.y * 0.25 + dot(uTilt, vec2(0.8, 0.6)));
  // cracks of light running out from it, in time with its heart
  float crack = pow(abs(cos(a * 4.5 + (noise(vec2(a * 3.0, r * 4.0)) - 0.5) * 2.5)), 40.0);
  float wave = exp(-pow((r - fract(uTime * 0.42) * 2.6) * 4.5, 2.0));
  vec3 shine = mix(vec3(1.0, 0.45, 0.2), colors, 0.65) * bone * (0.03 + lit * 0.6);
  shine += mix(vec3(1.0, 0.36, 0.12), colors, 0.35) * (crack * (0.1 + 0.7 * wave) + wave * 0.1) * ramp(0.35, 0.8, r);
  return shine + mix(vec3(1.0, 0.85, 0.7), colors, 0.45) * (glitter(p, 21.0) + glitter(p + 3.0, 34.0) * 0.9);
}
vec3 goldLines(vec3 c, float edge, float smoothing) {
  float run = atan(vP.y, vP.x) / TAU, along = abs(vP.x) > abs(vP.y) - 0.38667 ? vP.y : vP.x;
  // branches growing in from the edge, most in the corners
  vec2 corner = vec2(1.0, 1.38667) - abs(vP);
  float reach = 0.12 + 0.34 * exp(-max(corner.x, corner.y) * 2.2) + 0.03 * sin(uTime * 0.6 + along * 5.0);
  float inwards = -edge, twig = 9.0;
  if (vP.x > -0.62 || vP.y > -0.6) {
    for (float k = 0.0; k < 2.0; k++) {
      float u = along * (3.4 + k * 1.7) + k * 0.37 + inwards * (k * 2.0 - 1.0) * 1.8 + (noise(vec2(along * 9.0, inwards * 12.0 + k * 5.0)) - 0.5) * 0.35;
      float tall = reach * (0.45 + 0.55 * hash(vec2(floor(u), k + sign(vP.x) + 2.0 * sign(vP.y))));
      twig = min(twig, abs(fract(u) - 0.5) / (3.4 + k * 1.7) - 0.014 * (1.0 - inwards / tall));
    }
  }
  float wooden = ramp(smoothing, -smoothing, twig) * step(0.05, inwards);
  float line = min(abs(edge + 0.026) - 0.009, abs(edge + 0.062) - 0.004);
  // a flame that runs around the card
  float chase = pow(0.5 + 0.5 * cos((run * 2.0 - uTime * 0.16) * TAU), 10.0);
  float gleam = pow(0.5 + 0.5 * sin(run * TAU * 3.0 + dot(uTilt, vec2(1.6, 1.3)) - uTime * 0.8), 5.0);
  float flame = exp(-inwards * 9.0) * ramp(0.25, 0.75, fbm(vec2(along * 5.0, inwards * 7.0 - uTime * 1.3)));
  c *= 1.0 - 0.7 * ramp(-0.12, -0.05, edge);
  c += (vec3(1.0, 0.34, 0.08) * flame * 1.3 + TRIM * exp(-max(line, 0.0) * 40.0) * 0.4) * (0.2 + chase + 0.5 * heart());
  c = mix(c, mix(vec3(0.06, 0.015, 0.03), vec3(1.0, 0.45, 0.14), 0.12 + 0.75 * chase + 0.35 * gleam), wooden * ramp(0.9, 0.5, vP.y));
  vec3 gold = mix(TRIM * 0.62, vec3(1.0, 0.95, 0.8), max(gleam, chase)) + (rainbow(run * 3.0 + dot(uTilt, vec2(0.2))) - 0.4) * 0.2;
  return mix(c, gold, ramp(smoothing, -smoothing * 0.5, line));
}
vec3 polish(vec2 p, vec3 color) {
  // bone shimmers in all colors, and fire shows under the black
  float light = dot(color, vec3(0.35, 0.45, 0.2));
  float band = pow(0.5 + 0.5 * sin(dot(p, vec2(5.0, 3.5)) + dot(uTilt, vec2(5.0, 4.0)) - uTime * 0.6), 3.0);
  float veins = ramp(0.06, 0.0, abs(fbm(p * 5.0 + 3.0) - 0.47)) * ramp(0.25, 0.05, light);
  float red = ramp(0.25, 0.7, color.r - color.g);
  return rainbow(light + dot(p, vec2(0.7, 0.9)) + dot(uTilt, vec2(0.7, 0.5))) * (0.03 + band * 0.4) * ramp(0.2, 0.7, light)
    + vec3(1.0, 0.24, 0.05) * veins * (0.12 + 0.7 * heart()) + vec3(1.0, 0.5, 0.2) * red * (0.2 + heart());
}
vec3 front() {
  // the swarm, flying out of the wood and past you
  vec3 c = vec3(0);
  for (int i = 0; i < 9; i++) {
    float n = float(i), z = fract(n / 9.0 + uTime * 0.075);
    vec2 h = hash2(vec2(n, floor(n / 9.0 + uTime * 0.075) + 3.0));
    float a = h.x * TAU + z * 2.4 * (h.y > 0.5 ? 1.0 : -1.0);
    vec2 to = MID + vec2(cos(a), sin(a) * 1.1) * (0.35 + z * 1.15);
    float size = 0.1 + z * z * 0.32;
    vec2 p = turn(sin(uTime * 1.7 + n * 2.0) * 0.35) * (at(0.3 - z * 1.3) - to) / size;
    if (max(abs(p.x), abs(p.y)) > 1.6) { continue; }
    vec2 skull = skullet(p, 0.03 + z * 0.05);
    float seen = ramp(0.0, 0.15, z) * ramp(1.0, 0.75, z);
    float side = 0.5 + 0.5 * dot(normalize(p + 0.001), vec2(-0.5, -0.8));
    c += seen * (mix(vec3(0.95, 0.4, 0.2), vec3(1.0, 0.9, 0.78), side) * skull.x * 0.75 + vec3(1.0, 0.25, 0.04) * skull.y * 1.3);
  }
  return c + vec3(1.0, 0.45, 0.14) * (motes(at(-0.45), 3.0, vec2(0.12, -0.7), 0.08) + motes(at(-0.9) + 4.0, 1.9, vec2(-0.1, -0.6), 0.05));
}
`,

  // Deny: spells break on a barrier of emerald light, under three moons, one for each Power it costs. Hexagons run through
  // the barrier from where it's struck, and its lines are of neon and emerald instead of gold
  "mosshara-deny": `
#define SUPER
#define ALIVE 0.9
const vec3 TRIM = vec3(0.3, 1.0, 0.62);
const vec2 HIT = vec2(-0.47, -0.52);
/** From a spot of the card to where this layer is seen, in the card's units. */
vec2 off(float depth, vec2 spot) { return at(depth) / (1.0 + depth / 5.0) - spot; }
/** The barrier: 0 on its edge, below that inside. */
float dome(vec2 p) { return (length((p - vec2(1.12, -0.5)) / vec2(1.6, 1.62)) - 1.0) * 1.6; }
/** Hexagons: how near their rim is, 0 to 0.5, and a number of each one's own. */
vec4 hexes(vec2 p) {
  const vec2 S = vec2(1.0, 1.7320508);
  vec4 centers = floor(vec4(p, p - vec2(0.5, 1.0)) / S.xyxy) + 0.5;
  vec4 h = vec4(p - centers.xy * S, p - (centers.zw + 0.5) * S);
  bool first = dot(h.xy, h.xy) < dot(h.zw, h.zw);
  vec2 f = first ? h.xy : h.zw, cell = first ? centers.xy * S : (centers.zw + 0.5) * S;
  vec2 g = abs(f);
  return vec4(0.5 - max(dot(g, S * 0.5), g.x), hash(cell * 7.3), cell);
}
/** The beat of the barrier: a spell strikes it, and the ring runs outward. */
float beat() { return fract(uTime * 0.32); }
float ring(float r) { float b = beat(); return exp(-pow((r - b * 2.6) * 6.0, 2.0)) * (1.0 - b); }
float star(vec2 p, float size) { p = abs(p) / size; return min(0.05 / (p.x * p.y * 18.0 + 0.045), 1.0) * ramp(1.0, 0.0, p.x + p.y); }
vec3 moon(vec3 c, vec2 p, float r, float seed) {
  float d = length(p) - r;
  vec2 n = p / r;
  float lit = ramp(-0.1, 0.45, dot(n, normalize(vec2(-0.75, 0.66))) - 0.08 + (fbm(n * 2.6 + seed) - 0.5) * 0.3);
  vec3 stone = mix(vec3(0.05, 0.1, 0.17), vec3(0.9, 1.0, 0.97), lit * (0.7 + 0.6 * fbm(n * 4.0 + seed)));
  c = mix(c, stone, ramp(0.008, -0.008, d));
  float glint = 0.55 + 0.45 * sin(uTime * 1.4 + seed * 2.0);
  return c + vec3(0.35, 1.0, 0.72) * exp(-max(d, 0.0) / r * 3.6) * step(0.0, d) * (0.16 + 0.22 * glint) + vec3(0.9, 1.0, 0.95) * star(n - vec2(-0.68, 0.62), 1.25) * glint;
}
/** A spell flying from a to b: a white core, blue around it and violet at the edge, with lightning along it. */
vec3 spell(vec2 p, vec2 a, vec2 b, float wide, float seed) {
  vec2 d = b - a;
  float l = length(d);
  d /= l;
  vec2 q = vec2(dot(p - a, d), dot(p - a, vec2(-d.y, d.x)));
  float rush = fract(uTime * 0.32 + 0.04 + seed), reach = l * (0.9 + 0.1 * ramp(0.7, 1.0, rush));
  float body = ramp(-0.3, reach * 0.8, q.x) * ramp(reach + 0.03, reach - 0.13, q.x + abs(q.y) * 1.2);
  float streak = noise(vec2(q.x * 3.0 - uTime * 5.0, q.y * 30.0 + seed * 9.0));
  float across = abs(q.y) / (wide * (0.75 + 0.5 * streak));
  vec3 c = vec3(0.46, 0.2, 1.0) * ramp(1.7, 0.6, across) * 0.75 + vec3(0.1, 0.62, 1.0) * ramp(1.05, 0.3, across) + vec3(0.8, 0.95, 1.0) * ramp(0.5, 0.0, across);
  float hop = floor(uTime * 9.0 + seed * 7.0);
  float bolt = abs(q.y - (noise(vec2(q.x * 9.0, hop)) - 0.5) * wide * 5.0);
  return (c + vec3(0.55, 0.88, 1.0) * (ramp(0.012, 0.0, bolt) + exp(-bolt * 45.0) * 0.3) * step(0.3, hash(vec2(hop, seed)))) * body;
}
vec3 scene() {
  vec2 q = at(4.6);
  float gas = fbm(q * 0.9 + vec2(uTime * 0.012, 1.0)), wisps = fbm(q * 2.1 + gas * 2.0 + 5.0);
  float band = exp(-pow((q.x * 0.6 + q.y + 0.35) * 0.9, 2.0));
  vec3 c = vec3(0.012, 0.022, 0.07) + vec3(0.02, 0.05, 0.12) * gas;
  c += vec3(0.04, 0.42, 0.42) * ramp(0.4, 0.78, wisps) * (0.35 + band * 0.65);
  c += vec3(0.42, 0.08, 0.46) * ramp(0.45, 0.8, fbm(q * 1.4 + 11.0)) * band * 0.8;
  c += vec3(0.85, 0.95, 1.0) * (motes(at(5.0), 6.0, vec2(0), 0.09) + motes(at(4.0) + 5.0, 10.0, vec2(0), 0.11) * 0.7);
  // the spells, and the last of them bursting on the barrier
  float b = beat(), flash = exp(-b * 5.0);
  c += spell(off(1.1, vec2(0)), vec2(-1.35, -0.6), HIT + vec2(0.02, 0), 0.12, 0.0);
  c += spell(off(1.7, vec2(0)), vec2(-1.2, -1.35), vec2(-0.5, -0.82), 0.075, 0.3);
  c += spell(off(2.0, vec2(0)), vec2(-0.62, -1.6), vec2(-0.27, -1.16), 0.04, 0.55);
  c += spell(off(1.7, vec2(0)), vec2(-1.2, 0.35), vec2(-0.5, -0.24), 0.07, 0.7);
  c += spell(off(2.0, vec2(0)), vec2(-0.75, 0.75), vec2(-0.4, 0.05), 0.05, 0.15);
  // the barrier, a shell of glass in three layers
  vec2 far = off(0.9, vec2(0));
  c *= 1.0 - 0.45 * ramp(0.02, -0.12, dome(far));
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 p = off(1.0 - n * 0.32, vec2(0));
    float d = dome(p), inside = ramp(0.01, -0.01, d);
    vec4 cell = hexes(p * (6.4 - n * 0.6) + n * 3.1);
    float r = length(p - HIT), wave = ring(r + cell.y * 0.12);
    c += vec3(0.05, 0.85, 0.42) * inside * exp(d * (3.4 + n)) * (0.24 + 0.12 * noise(vec2(p.y * 3.0 + uTime * 0.2, d * 14.0)));
    c += mix(vec3(0.12, 1.0, 0.5), vec3(0.75, 1.0, 0.85), wave) * inside * ramp(0.07, 0.015, cell.x) * (0.1 + wave * 0.9) * exp(d * 1.5) * 0.7;
    c += vec3(0.1, 0.9, 0.5) * inside * wave * 0.2;
  }
  float d = dome(off(0.6, vec2(0)));
  c += vec3(0.75, 1.0, 0.85) * ramp(0.02, 0.0, abs(d)) + vec3(0.1, 0.95, 0.45) * exp(-abs(d) * 13.0) * (0.75 + 0.25 * sin(vP.y * 6.0 - uTime * 2.0));
  // the moons shine through it
  c = moon(c, off(3.4, vec2(0.35, -1.21)), 0.06, 1.0);
  c = moon(c, off(2.9, vec2(0.35, -0.95)), 0.085, 4.0);
  c = moon(c, off(2.4, vec2(0.67, -1.05)), 0.18, 7.0);
  // rings of light around the palm
  vec2 h = off(0.35, vec2(-0.12, -0.55));
  for (int i = 0; i < 4; i++) {
    float n = float(i), size = 0.42 + n * 0.17 + 0.012 * sin(uTime * 1.3 + n * 2.0);
    float e = abs(length(h * vec2(1.5, 0.92) - vec2(n * 0.05, 0)) - size), a = atan(h.y, h.x);
    c += vec3(0.25, 1.0, 0.58) * (ramp(0.017, 0.0, e) + exp(-e * 30.0) * 0.25) * ramp(-0.3, 0.7, sin(a * 1.5 + n * 1.9 + uTime * 0.35)) * 0.85;
  }
  vec2 s = off(0.7, HIT);
  float a = atan(s.y, s.x), r = length(s);
  float spikes = pow(noise(vec2(a * 5.0, floor(uTime * 6.0))), 2.0);
  c += vec3(0.7, 0.95, 1.0) * exp(-r * (15.0 - 7.0 * flash - spikes * 6.0)) * (0.9 + flash * 0.8) + vec3(0.2, 0.7, 1.0) * exp(-r * 4.5) * (0.16 + 0.4 * flash);
  return c;
}
vec3 foil(vec2 p) {
  // hexagons pressed all over the card, brightest in the barrier and around the moons, each lit at an angle of its own
  vec4 cell = hexes(p * 7.0);
  float r = length(p - HIT), inside = ramp(0.02, -0.02, dome(p));
  float near = exp(-length(p - vec2(0.52, -1.05)) * 2.6);
  float lean = dot(uTilt, vec2(4.6, 3.8));
  float lit = pow(0.5 + 0.5 * sin(cell.y * 2.2 + dot(cell.zw, vec2(0.34, 0.26)) + lean), 6.0);
  vec3 colors = rainbow(dot(p, vec2(0.45, 0.6)) + cell.y * 0.12 + dot(uTilt, vec2(0.8, 0.6)) - uTime * 0.03);
  vec3 green = vec3(0.2, 1.0, 0.55);
  float rim = ramp(0.085, 0.015, cell.x);
  vec3 shine = mix(green, colors, 0.6) * (lit * (0.1 + 0.55 * rim) + rim * ring(r) * 0.45) * (0.3 + 0.5 * max(inside, near));
  // two sweeps of light crossing the card: emerald, then all colors
  float along = dot(p, vec2(0.8, 0.45));
  float first = pow(0.5 + 0.5 * sin(along * 3.2 - uTime * 0.7 + lean * 0.9), 14.0), second = pow(0.5 + 0.5 * sin((p.x * 0.5 - p.y * 0.75) * 3.6 + uTime * 0.45 + lean), 12.0);
  float grain = 0.75 + 0.25 * sin(dot(p, vec2(60.0, 34.0)));
  shine += (green * first * 0.3 + rainbow(along * 1.6 + dot(uTilt, vec2(1.0, 0.7))) * second * 0.34) * grain;
  return shine + mix(vec3(0.85, 1.0, 0.92), colors, 0.5) * (glitter(p, 21.0) * 0.55 + glitter(p + 3.0, 34.0) * 0.4);
}
vec3 goldLines(vec3 c, float edge, float smoothing) {
  float run = atan(vP.y, vP.x) / TAU + dot(uTilt, vec2(0.16, 0.12)), along = abs(vP.x) > abs(vP.y) - 0.38667 ? vP.y : vP.x;
  // a band of polished emerald between two lines of light, cut into facets, with a charge running around it
  float band = abs(edge + 0.045) - 0.02;
  float outer = abs(edge + 0.014) - 0.005, inner = abs(edge + 0.082) - 0.005;
  float cut = abs(fract(along * 7.0 + (edge + 0.045) * 7.0 * sign(vP.x * vP.y)) - 0.5);
  float facet = hash(vec2(floor(along * 7.0 + (edge + 0.045) * 7.0 * sign(vP.x * vP.y)), sign(vP.x) + sign(vP.y) * 2.0));
  float gleam = pow(0.5 + 0.5 * sin(run * TAU * 3.0 + facet * 1.5 - uTime * 0.9), 4.0);
  float charge = pow(0.5 + 0.5 * cos((run * 2.0 - uTime * 0.17) * TAU), 18.0);
  // the frame thickens to half a hexagon in the corners, but for the one with the cost
  vec2 corner = vec2(1.0, 1.38667) - 0.082 - abs(vP);
  float hexagon = max(dot(abs(corner), vec2(0.5, 0.866)), abs(corner.x)) - 0.2;
  if ((vP.x > 0.0 || vP.y > 0.0) && min(corner.x, corner.y) > 0.0) { inner = min(inner, min(abs(hexagon) - 0.004, abs(hexagon + 0.035) - 0.002)); }
  c *= 1.0 - 0.75 * ramp(-0.13, -0.05, edge);
  vec3 stone = mix(vec3(0.0, 0.2, 0.12), vec3(0.12, 0.95, 0.52), 0.15 + 0.5 * facet * gleam + 0.6 * gleam) + (rainbow(run * 3.0 + facet * 0.3) - 0.4) * 0.22 * gleam;
  stone += vec3(0.8, 1.0, 0.9) * (ramp(0.06, 0.0, cut) * 0.25 + charge * 0.8);
  c = mix(c, stone, ramp(smoothing, -smoothing, band));
  float line = min(outer, inner);
  c += TRIM * exp(-max(line, 0.0) * 42.0) * (0.22 + 0.25 * gleam + 0.8 * charge);
  vec3 neon = mix(vec3(0.35, 1.0, 0.66), vec3(1.0), 0.25 + 0.5 * gleam + charge);
  return mix(c, min(neon, vec3(1)), ramp(smoothing, -smoothing * 0.5, line));
}
vec3 polish(vec2 p, vec3 color) {
  // the visor and the suit catch the sweep, and the barrier lights them from the left as it's struck
  float light = dot(color, vec3(0.35, 0.45, 0.2));
  float band = pow(0.5 + 0.5 * sin(dot(p, vec2(5.0, 3.5)) + light * 5.0 + dot(uTilt, vec2(5.0, 4.0)) - uTime * 0.6), 4.0);
  float flash = exp(-beat() * 5.0) * exp(-length(p - HIT) * 1.6);
  return mix(vec3(0.3, 1.0, 0.62), rainbow(light + dot(p, vec2(0.7, 0.9)) + dot(uTilt, vec2(0.7, 0.5))), 0.6) * band * 0.2 + vec3(0.3, 1.0, 0.65) * flash * 0.4 * light;
}
vec3 front() {
  // splinters of the barrier drifting by, and starlight
  vec3 c = vec3(0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = at(-0.35 - n * 0.4) * (2.3 - n * 0.6) + vec2(-uTime * (0.1 + n * 0.05), uTime * 0.06);
    vec2 cell = floor(q), h = hash2(cell + n * 7.0);
    vec2 f = turn(h.x * TAU + uTime * (h.y - 0.5) * 1.4) * (fract(q) - 0.3 - 0.4 * h);
    f.x /= 0.35 + 0.65 * abs(sin(uTime * 0.8 + h.y * TAU));
    vec2 g = abs(f);
    float d = max(dot(g, vec2(0.5, 0.866)), g.x) - 0.05 - 0.04 * h.y;
    float some = step(0.62, hash(cell + 2.7 + n));
    c += mix(vec3(0.2, 1.0, 0.55), rainbow(h.x + dot(uTilt, vec2(0.8))), 0.3) * some * (ramp(0.01, 0.0, d) * 0.28 + ramp(0.012, 0.0, abs(d)) * 0.75);
  }
  vec2 s = at(-0.7) * 1.6 + vec2(uTime * 0.03, 0);
  vec2 cell = floor(s);
  float twinkle = 0.5 + 0.5 * sin(uTime * 1.8 + hash(cell) * 40.0);
  c += vec3(0.85, 1.0, 0.93) * star(fract(s) - 0.3 - 0.4 * hash2(cell + 5.0), 0.2) * step(0.5, hash(cell + 2.2)) * twinkle;
  return c + vec3(0.4, 1.0, 0.7) * motes(at(-0.25), 3.6, vec2(0.05, -0.12), 0.06);
}
`,
};

// The 4th century's rares look into worlds that exist already, until they get their own
for (const [id, like] of [
  ["cindra-hydra", "cindra-wyvern"], ["cindra-skillet", "cindra-m6"], ["vitrix-octopus", "vitrix-swap"], ["vitrix-narwhal", "vitrix-m6"], ["mosshara-sloth", "mosshara-m6"],
  ["mosshara-acorn", "mosshara-oak"], ["nocthra-magpie", "nocthra-invite"], ["nocthra-mask", "nocthra-eclipse"], ["cafe-barista", "cafe-t1"],
  // and so do the 5th century's
  ["cafe-wraith", "nocthra-empress"], ["cafe-golem", "nocthra-t3"],
  // the 6th century's too, each where it feels at home: a bookworm among shelves of books, a safety net in the wood of mushrooms
  ["cindra-popcorn", "cindra-rhino"], ["cindra-finale", "cindra-chain"], ["vitrix-sender", "vitrix-t3"], ["vitrix-echo", "vitrix-null"], ["mosshara-elephant", "mosshara-t3"],
  ["mosshara-net", "mosshara-queen"], ["nocthra-worm", "vitrix-kraken"], ["nocthra-shells", "nocthra-empress"], ["cafe-door", "cafe-t1"],
]) { WORLDS[id] = WORLDS[like]; }

const programs = new Map<string, GlProgram>();

/** The shader of a rare card. "figure", "depth" and "back" are its painting, "front" its text and badges, and "wear" what happened to this copy. */
export function createFoil(id: string, { figure, depth, back }: Record<"figure" | "depth" | "back", Texture>, front: Texture, wear: Texture) {
  let glProgram = programs.get(id);
  if (!glProgram) {
    glProgram = new GlProgram({ vertex: VERTEX, fragment: COMMON + WORLDS[id] + MAIN, name: `foil-${id}` });
    programs.set(id, glProgram);
  }
  const foil = new UniformGroup({
    uTilt: { value: new Float32Array(2), type: "vec2<f32>" },
    uTime: { value: 0, type: "f32" },
  });
  const shader = new Shader({ glProgram, resources: { foil, uSubject: figure.source, uDepth: depth.source, uBack: back.source, uFront: front.source, uWear: wear.source } });
  return { shader, uniforms: foil.uniforms };
}

export const hasFoil = (id: string) => id in WORLDS;
