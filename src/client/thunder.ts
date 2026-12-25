import { Container3D, FlatMaterial, Mesh3D, PlaneGeometry, Vector3, type ShaderBit } from "@pixi/3d";

/**
 * What happens as Thunder Bolt resolves, in seconds, staged like a strike in an anime: the table goes dark and all light runs together
 * on the enemy, everything holds its breath, and lightning as wide as the monster comes down in two drawn frames, black on light and light
 * on black. It strikes twice more, and leaves the ground glowing.
 */
const HOLD = 0.68, LAND = 0.8, AGAIN = [1.02, 1.2], END = 2;
const GOLD = 0xffc24a, FIRE = 0xff6a3c;
/** Wide enough to cover the screen from any place on the table. */
const WIDE = 26;

const SQUARE = new PlaneGeometry({ width: 1, height: 1 });

/** All of it is drawn on one square that faces the camera, around the enemy. `strike` is the time, a seed, 1 for full motion, and how many seconds ago it last struck. */
const strikeBit: ShaderBit = {
  name: "thunderStrike",
  bindings: { material: { strike: "vec4<f32>" } },
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    header: `
float boltHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float boltNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(boltHash(i), boltHash(i + vec2(1, 0)), f.x), mix(boltHash(i + vec2(0, 1)), boltHash(i + vec2(1, 1)), f.x), f.y);
}
/** Distance to a stroke that gets thinner from a to b. */
float stroke(vec2 p, vec2 a, vec2 b, float from, float to) {
  vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0);
  return length(p - a - d * t) - mix(from, to, t);
}
/** A zigzag down onto 0, 0 from high above, with arms. \`lean\` is how far aside it starts, \`wide\` its width. */
float zigzag(vec2 p, float seed, float lean, float wide, float arms) {
  float d = 1e3; vec2 a = vec2(lean, 4.6); float thick = wide * 1.5;
  for (int i = 1; i <= 9; i++) {
    float way = float(i) / 9.0, side = mod(float(i) + floor(seed), 2.0) * 2.0 - 1.0, h = boltHash(vec2(seed, float(i)));
    vec2 b = i == 9 ? vec2(0.0) : vec2(lean * (1.0 - way) + side * (0.10 + 0.20 * h) * (1.15 - way * 0.7), 4.6 * (1.0 - way) + (h - 0.5) * 0.16);
    float next = wide * mix(1.4, i == 9 ? 0.12 : 0.62, way);
    d = min(d, stroke(p, a, b, thick, next));
    if (arms > 0.0 && i > 2 && i < 9) {
      vec2 c = b + vec2(side * (0.26 + 0.30 * h), -0.20 - 0.22 * h), e = c + vec2(side * (0.05 + 0.25 * h), -0.30 - 0.2 * h);
      d = min(d, min(stroke(p, b, c, next * 0.42, wide * 0.10), stroke(p, c, e, wide * 0.10, -0.085)));
    }
    a = b; thick = next;
  }
  return d;
}
void lay(inout vec4 under, vec3 color, float a) {
  a = clamp(a, 0.0, 1.0); float all = a + under.a * (1.0 - a);
  under = vec4((color * a + under.rgb * under.a * (1.0 - a)) / max(all, 0.0001), all);
}
/** Lines that run at the middle, as in a drawn impact: how much of one is here. */
float rush(float angle, float r, float seed, float inner) {
  float cells = 84.0, at = (angle / 6.2831853 + 0.5) * cells, h = boltHash(vec2(floor(at), seed)), from = inner * (0.8 + 0.9 * h);
  return step(0.35, h) * step(abs(fract(at) - 0.5), (0.10 + 0.34 * h) * smoothstep(from, from + 2.0, r));
}`,
    vertex: { beforeTransform: "vPlace = position.xyz;" },
    fragment: { material: `{
      const vec3 NIGHT = vec3(0.010, 0.004, 0.030), GOLDEN = vec3(1.0, 0.50, 0.07), RED = vec3(0.80, 0.07, 0.03), PALE = vec3(1.0, 0.90, 0.62);
      vec2 p = vPlace.xy * ${WIDE.toFixed(1)}; float t = material.strike.x, seed = material.strike.y, motion = material.strike.z, since = material.strike.w;
      float r = length(p), angle = atan(p.y, p.x), after = t - ${LAND.toFixed(2)}, hit = step(0.0, after);
      vec2 ground = (p + vec2(0.0, 0.20)) * vec2(1.0, 1.30); float far = length(ground), turned = atan(ground.y, ground.x);
      vec4 c = vec4(0.0);

      // the table goes dark, with smoke in it. What is about to be struck is the last thing that is lit
      float dark = smoothstep(0.0, 0.38, t) * (1.0 - smoothstep(0.55, 1.15, after)) * mix(0.55, 0.84, motion);
      float smoke = boltNoise(p * 1.1 + vec2(t * 0.8, -t * 0.5)) * 0.6 + boltNoise(p * 2.7 - vec2(t * 1.2, t * 0.4)) * 0.4;
      float spot = exp(-r * r * 2.2) * (1.0 - smoothstep(${(HOLD - 0.08).toFixed(2)}, ${HOLD.toFixed(2)}, t) * (1.0 - hit) * 0.6);
      lay(c, NIGHT + vec3(0.026, 0.006, 0.048) * smoothstep(0.42, 0.8, smoke), dark * (1.0 - 0.72 * spot));

      // charging: light runs in from everywhere, a ring closes on the ground, and small bolts crawl around it
      float charge = smoothstep(0.05, 0.45, t) * (1.0 - smoothstep(${(HOLD - 0.05).toFixed(2)}, ${HOLD.toFixed(2)}, t));
      if (charge > 0.0) {
        float at = (angle / 6.2831853 + 0.5) * 46.0, h = boltHash(vec2(floor(at), 3.0)), way = fract(h * 7.0 + t * (1.7 + h)), head = 2.9 * (1.0 - way) * (1.0 - way) + 0.16;
        float streak = smoothstep(0.5, 0.1, abs(fract(at) - 0.5) / (0.35 + 0.3 * h)) * smoothstep(head - 0.02, head + 0.02, r) * smoothstep(head + 0.75 * (1.0 - way) + 0.08, head, r) * step(0.3, h);
        lay(c, mix(GOLDEN, PALE, way), streak * charge * 0.95);
        float close = 1.7 - 1.45 * smoothstep(0.05, ${HOLD.toFixed(2)}, t);
        lay(c, GOLDEN, (exp(-abs(far - close) * 34.0) + exp(-abs(far - close * 1.35) * 60.0) * 0.6) * charge);
        for (int i = 0; i < 4; i++) {
          float a = boltHash(vec2(seed, float(i))) * 6.28, span = 0.6 + boltHash(vec2(seed, float(i) + 9.0)); vec2 from = vec2(cos(a), sin(a) * 1.15) * 0.34, to = vec2(cos(a + span), sin(a + span) * 1.15) * 0.42, mid = (from + to) * (0.42 + 0.3 * boltHash(vec2(seed, float(i) + 5.0)));
          float d = min(stroke(p, from, mid, 0.004, 0.011), stroke(p, mid, to, 0.011, 0.002));
          lay(c, GOLDEN, exp(-max(d, 0.0) * 38.0) * 0.75 * charge); lay(c, PALE, smoothstep(0.006, 0.0, d) * charge);
        }
      }
      // a breath: only one point of light is left
      float breath = smoothstep(${(HOLD - 0.06).toFixed(2)}, ${HOLD.toFixed(2)}, t) * (1.0 - hit);
      lay(c, PALE, breath * (exp(-r * 26.0) + exp(-abs(p.y) * 90.0 - abs(p.x) * 3.0)) );

      if (hit > 0.0) {
        // the ground breaks open and glows
        float veins = 11.0, wander = turned + (boltNoise(vec2(far * 5.0, floor(turned * 1.75))) - 0.5) * 0.7, cell = (wander / 6.2831853 + 0.5) * veins, v = boltHash(vec2(floor(cell), 21.0)), reach = (0.55 + 0.75 * v) * smoothstep(0.0, 0.12, after);
        float gap = abs(fract(cell) - 0.5) / veins * 6.28 * far, crack = smoothstep(0.030, 0.004, gap - 0.016 * (1.0 - far / reach)) * step(far, reach) * smoothstep(0.05, 0.16, far), cool = 1.0 - smoothstep(0.35, 1.15, after);
        lay(c, mix(RED, GOLDEN, cool * (1.0 - far / 1.4)), crack * cool);
        lay(c, GOLDEN, exp(-far * 3.2) * 0.75 * cool);
        // and waves run out over it
        for (int i = 0; i < 3; i++) {
          float w = (after - float(i) * 0.11) * 2.0, line = 0.2 + 3.4 * (1.0 - exp(-w * 1.3));
          lay(c, i == 1 ? RED : GOLDEN, step(0.0, w) * exp(-abs(far - line) * (30.0 - 14.0 * min(w, 1.0))) * (1.0 - smoothstep(0.2, 1.5, w)));
        }

        // two drawn frames as it lands
        float first = motion * step(after, 0.05), second = motion * step(0.05, after) * step(after, 0.13), drawn = max(first, second);
        lay(c, first > 0.0 ? vec3(0.86, 0.70, 0.46) : NIGHT * 0.6, first * 0.96 + second * 0.97);
        float lines = rush(angle, r, seed, 0.75 + after) * motion * (1.0 - smoothstep(0.16, 0.4, after));
        lay(c, first > 0.0 ? NIGHT : boltHash(vec2(floor(angle * 13.0), 2.0)) > 0.6 ? GOLDEN : PALE, lines * 0.95);

        // the lightning: white, in a hard edge of gold and one of red, as if it was inked
        float on = 1.0 - smoothstep(0.03, 0.2, since), thin = mix(0.35, 1.0, on) * (after < ${(AGAIN[0] - LAND).toFixed(2)} ? 1.0 : 0.62), gone = 1.0 - smoothstep(0.14, 0.24, since);
        if (gone > 0.0) {
          float lean = (boltHash(vec2(floor(seed * 0.5), 77.0)) - 0.5) * 1.6, d = zigzag(p, seed, lean, 0.215 * thin, 1.0);
          if (after < ${(AGAIN[0] - LAND).toFixed(2)}) { d = min(d, min(zigzag(p - vec2(-0.62, -0.10), seed + 5.0, -1.5, 0.028 * thin, 0.0), zigzag(p - vec2(0.66, -0.02), seed + 9.0, 1.7, 0.024 * thin, 0.0))); }
          if (first > 0.0) { lay(c, RED, smoothstep(0.075, 0.065, d)); lay(c, NIGHT, smoothstep(0.008, 0.0, d)); }
          else {
            lay(c, GOLDEN, exp(-max(d, 0.0) * 5.0) * 0.62 * gone); lay(c, RED, smoothstep(0.085, 0.075, d) * gone);
            lay(c, GOLDEN, smoothstep(0.045, 0.037, d) * gone); lay(c, vec3(1.0, 0.97, 0.86), smoothstep(0.008, 0.0, d) * gone);
          }
        }
        // where it meets the ground, light stands out in spikes
        float spikes = pow(abs(cos(angle * 5.0 + seed)), 14.0) * 0.55 + pow(abs(cos(angle * 3.0 + seed * 2.0)), 26.0) * 0.6, star = (0.24 + spikes) * mix(0.4, 1.0, on);
        if (first == 0.0) { lay(c, GOLDEN, smoothstep(star * 1.35, star * 0.8, r) * gone); lay(c, vec3(1.0, 0.97, 0.86), smoothstep(star, star * 0.65, r) * gone); }
        else { lay(c, NIGHT, smoothstep(star, star * 0.9, r)); }
      }
      albedo = c.rgb; alpha *= c.a;
    }` },
  },
};

interface Show { root: Container3D; mesh: Mesh3D; material: FlatMaterial; time: number; id: number; target: () => Vector3 | null; land: () => void; struck: number; last: number; flicker: number; seed: number; }

type Spark = (at: Vector3, color: number, count: number, speed: number, drift?: number) => void;
/** `spark` and `ripple` are the table's own. `calm` leaves out what flashes. Several can run at once. */
export function createThunder(world: Container3D, spark: Spark, ripple: (at: Vector3, color: number, size: number) => void, quake: (force: number) => void, calm: boolean) {
  const shows: Show[] = [];

  function end(show: Show) {
    if (!show.struck) { show.struck = 1; show.land(); }
    show.root.destroy({ children: true });
    show.material.destroy();
    shows.splice(shows.indexOf(show), 1);
  }

  return {
    /** `land` is called as the lightning hits. */
    start(id: number, target: () => Vector3 | null, land: () => void) {
      const at = target();
      if (!at) { return land(); }
      const root = new Container3D({ parent: world });
      root.position.copyFrom(at);
      // the camera looks down at 50 degrees
      root.rotation.x = -0.87;
      const material = new FlatMaterial({ baseColor: 0xffffff, alphaMode: "blend", doubleSided: true, extraBits: [strikeBit] });
      // over everything on the table, but under the sparks
      material.state.depthTest = false;
      const mesh = new Mesh3D({ geometry: SQUARE, material, castShadow: false, parent: root });
      mesh.scale.set(WIDE, WIDE, 1);
      mesh.renderOrder = 5;
      material.data.strike = [0, 1, calm ? 0 : 1, 9];
      shows.push({ root, mesh, material, time: 0, id, target, land, struck: 0, last: 0, flicker: 0, seed: 1 });
    },
    stop() { for (const show of [...shows]) { end(show); } },
    /** Seconds until this monster is hit, 0 if it isn't about to be. */
    due(id: number): number {
      const show = shows.find((show) => show.id === id && !show.struck);
      return show ? Math.max(0, LAND - show.time) : 0;
    },
    update(dt: number) {
      for (const show of [...shows]) {
        const t = show.time += dt, { root } = show, at = show.target();
        if (at) { root.position.copyFrom(at); }
        // another path down, every few frames
        if (t - show.flicker > (calm ? 0.3 : 0.055)) { show.flicker = t; show.seed = 1 + Math.floor(Math.random() * 400); }
        if (!show.struck && t > LAND) {
          show.struck = 1;
          show.last = t;
          show.land();
          spark(root.position, GOLD, 34, 2.6);
          spark(root.position, FIRE, 20, 1.7);
          const floor = new Vector3(root.position.x, 0, root.position.z);
          ripple(floor, GOLD, 2.4);
          ripple(floor, FIRE, 1.4);
          quake(1);
        } else if (show.struck && !calm && t > (AGAIN[show.struck - 1] ?? Infinity)) {
          show.struck++;
          show.last = t;
          spark(root.position, GOLD, 12, 1.9);
          quake(0.55);
        }
        show.material.data.strike = [t, show.seed, calm ? 0 : 1, show.struck ? t - show.last : 9];
        if (t > END) { end(show); }
      }
    },
  };
}
