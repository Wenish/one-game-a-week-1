/**
 * What every creature and thing is made of, as lists of simple parts. This is a creature's identity: its silhouette,
 * colors and where it glows. It's pure data, read by three makers (see Documentation/ArtDirection/CREATURE_DESIGN_GUIDE.md):
 *   scripts/art/sculpt.ts    melts the parts into one smooth sculpture, for the table and for the card paintings
 *   src/client/models.ts     draws parts as they are, for furniture and small things
 *   scripts/art/paint.py     lights and paints the sculptures for the cards
 */
import { PLANETS, PLANET_IDS, type PlanetId } from "../shared/cards.js";
import type { MaterialKind } from "./style.js";

/** Models face +Z and are about 1 unit tall. */
export type Shape = "box" | "ball" | "gem" | "tube" | "cone" | "ring" | "hoop";
/** shape, color, position, scale, rotation in radians, glow strength, what it's made of */
export type Part = [Shape, number, [number, number, number], [number, number, number], [number, number, number]?, number?, MaterialKind?];

export const INK = 0x1a1326;
export const CREAM = 0xfff3e0;

/** Two dark eyes with a small light in each. */
export const eyes = (y: number, z: number, gap: number, size = 0.1): Part[] => [-1, 1].flatMap((side): Part[] => [
  ["ball", INK, [side * gap, y, z], [size, size * 1.25, size * 0.6]],
  ["ball", CREAM, [side * gap + size * 0.18, y + size * 0.3, z + size * 0.26], [size * 0.35, size * 0.35, size * 0.2], undefined, 1],
]);
export const pair = (make: (side: number) => Part): Part[] => [make(-1), make(1)];
/**
 * A tentacle, a neck, a spout or a wire: a chain through these points, from one thickness to another. With `kind`
 * "skin" or "jelly" its links melt into one curved form.
 */
export function strand(color: number, points: [number, number, number][], from: number, to: number, kind?: MaterialKind, glow?: number): Part[] {
  const parts: Part[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], long = Math.hypot(d[0], d[1], d[2]), wide = from + ((to - from) * (i + 0.5)) / (points.length - 1);
    parts.push([kind === "metal" || glow ? "tube" : "ball", color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [wide, long + (kind === "metal" || glow ? wide * 0.3 : wide * 1.1), wide], [Math.atan2(d[2], d[1]), 0, -Math.asin(Math.max(-1, Math.min(1, d[0] / long)))], glow, kind]);
  }
  return parts;
}
/** A line between two points of a curve, in `steps` straight links. */
export const along = (steps: number, at: (t: number) => [number, number, number]) => Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
export const around = (count: number, make: (angle: number, i: number) => Part): Part[] => Array.from({ length: count }, (_, i) => make((i / count) * Math.PI * 2, i));

/** For those whose antlers or ears would stick out of the picture. */
const shrink = (by: number, parts: Part[]) => parts.map(([shape, color, [x, y, z], [w, h, d], ...rest]): Part => [shape, color, [x * by, y * by, z * by], [w * by, h * by, d * by], ...rest]);

/** The planet of an energy card. From 1, a common, to 4, a super rare, there's more around it. */
function planetModel(planet: PlanetId, tier: number): Part[] {
  const { color } = PLANETS[planet];
  const [dark, light, glow] = { cindra: [0x5a1a16, 0xff8a5c, 0xffb866], vitrix: [0x2564b5, 0x8fd0ff, 0xd8f0ff], mosshara: [0x2f7a3c, 0x8fdc7a, 0xfff27a], nocthra: [0x2a1d4f, 0xb79cff, 0xff9ae8] }[planet];
  const Y = 0.54;
  /** Something on the surface: how far around, how far up, how large, and how high. */
  const on = (shape: "ball" | "gem" | "cone", tone: number, around: number, up: number, size: number, high = 1, shine?: number): Part => {
    const r = shape === "ball" ? 0.34 - size * 0.4 : 0.31, flat = Math.cos(up) * r;
    return [shape, tone, [Math.sin(around) * flat, Y + Math.sin(up) * r, Math.cos(around) * flat], [size, size * high, size], [0, 0, 0], shine];
  };
  const face: Part[] = {
    cindra: [on("ball", dark, 0.5, 0.35, 0.24), on("ball", dark, -0.6, -0.3, 0.28), on("ball", dark, 0.9, -0.5, 0.18), on("ball", dark, -0.4, 0.8, 0.2), on("gem", glow, 0, 0.05, 0.14, 1, 1.5), on("gem", glow, -0.75, 0.35, 0.1, 1, 1.5), on("gem", glow, 0.45, -0.35, 0.11, 1, 1.5)],
    vitrix: [-0.17, 0.02, 0.19].map((y, i): Part => ["tube", [dark, light, dark][i], [0, Y + y, 0], [Math.sqrt(0.41 - 4 * y * y) + 0.02, 0.07, Math.sqrt(0.41 - 4 * y * y) + 0.02]]),
    mosshara: [on("ball", light, 0.4, 0.3, 0.28), on("ball", dark, -0.5, -0.2, 0.32), on("ball", light, 0.6, -0.6, 0.2), ...[0.1, 0.5, 0.9].map((around) => on("cone", dark, around - 0.2, 0.75, 0.11, 2)), on("gem", glow, -0.3, 0.35, 0.09, 1, 1.4)],
    nocthra: [on("ball", dark, -0.35, 0.25, 0.3), on("ball", dark, 0.6, -0.1, 0.24), on("ball", dark, -0.2, -0.6, 0.24), on("gem", glow, 0.25, 0.4, 0.09, 1.6, 1.5), on("gem", glow, -0.7, -0.2, 0.07, 1.6, 1.5)],
  }[planet];
  return [
    ["ball", color, [0, Y, 0], [0.64, 0.64, 0.64]], ...face,
    ...(tier > 1 ? [["ring", light, [0, Y, 0], [1.0, 0.36, 1.0], [0.42, 0, -0.32]], ["ball", CREAM, [0.4, Y + 0.32, 0.12], [0.13, 0.13, 0.13]]] as Part[] : []),
    ...(tier > 2 ? [["hoop", glow, [0, Y, 0], [1.16, 1.4, 1.16], [0.42, 0, -0.32], 1.5], ["gem", glow, [-0.46, Y - 0.22, 0.2], [0.1, 0.16, 0.1], undefined, 1.6], ["gem", light, [-0.32, Y + 0.42, 0], [0.07, 0.12, 0.07], undefined, 1.4]] as Part[] : []),
    ...(tier > 3 ? [
      ["hoop", 0xffd166, [0, Y, 0], [1.04, 1.8, 1.04], [1.2, 0.5, 0.3], 1.6], ["hoop", 0xffd166, [0, Y, 0], [1.1, 1.8, 1.1], [1.5, -0.6, 0], 1.6],
      ...Array.from({ length: 7 }, (_, i): Part => {
        const a = (i / 7) * Math.PI * 2;
        return ["cone", 0xffd166, [Math.cos(a) * 0.45, Y + Math.sin(a) * 0.45, -0.14], [0.08, 0.2, 0.05], [0, 0, a - Math.PI / 2], 0.8];
      }),
    ] as Part[] : []),
  ];
}

type Spot = [number, number, number];
/** What's under a hood, in an eye socket, or down a throat. */
export const VOID = 0x0c0812;
/** Both sides of something made of several parts. */
export const both = (make: (side: number) => Part[]): Part[] => [...make(-1), ...make(1)];
/** A curve from `a` to `c`, pulled toward `b`. */
export const bend = (a: Spot, b: Spot, c: Spot, steps = 5) => along(steps, (t) => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]) as Spot);
/** More points on a smooth line through these ones. */
const through = (points: Spot[], steps = 4): Spot[] => points.slice(1).flatMap((b, i) => {
  const a = points[i], before = points[i - 1] ?? a, after = points[i + 2] ?? b;
  return Array.from({ length: steps }, (_, n) => { const t = (n + (i ? 1 : 0)) / (i ? steps : steps - 1); return [0, 1, 2].map((k) => 0.5 * (2 * a[k] + (b[k] - before[k]) * t + (2 * before[k] - 5 * a[k] + 4 * b[k] - after[k]) * t * t + (3 * a[k] - before[k] - 3 * b[k] + after[k]) * t ** 3)) as Spot; });
});
/** An arm, a leg, a neck or a tail through these points. It melts into the body. */
export const limb = (color: number, points: Spot[], from: number, to: number) => strand(color, points, from, to, "skin");
/** A curved horn, a tusk or a rib: one smooth, hard piece. */
export const horn = (color: number, points: Spot[], from: number, to: number) => strand(color, points.length < 5 ? through(points) : points, from, to, "bone");
/** The same, of light: a tongue of fire or a crescent. */
export const beam = (color: number, points: Spot[], from: number, to: number, glow = 1.6) => horn(color, points, from, to).map(([shape, tone, at, size, turned]): Part => [shape, tone, at, size, turned, glow, "bone"]);
/** A feather, a leaf or a fin between two points. Thinner than 0.055 it stays crisp; `"skin"` melts it into the body. */
export const blade = (color: number, a: Spot, b: Spot, wide: number, deep = 0.04, kind?: MaterialKind, glow?: number): Part => { const [, , at, [w, long], turned] = spike(color, a, b, wide); return ["ball", color, at, [w, long, deep], turned, glow, kind]; };
/** A spine, a tooth, a claw or a flame, from its root to its tip. `deep` makes it flat. */
export const spike = (color: number, a: Spot, b: Spot, wide: number, glow?: number, kind?: MaterialKind, deep = wide): Part => {
  const d = b.map((x, i) => x - a[i]), long = Math.hypot(...d) || 1;
  return ["cone", color, a.map((x, i) => (x + b[i]) / 2) as Spot, [wide, long, deep], [Math.atan2(d[2], d[1]), 0, -Math.asin(d[0] / long)], glow, kind];
};
/** Three claws at the end of an arm or a foot, reaching forward and down. */
export const claws = (color: number, [x, y, z]: Spot, size = 0.1, down = 0.5): Part[] =>
  [-1, 0, 1].map((i) => spike(color, [x + i * size * 0.38, y, z], [x + i * size * 0.62, y - size * down, z + size * (1.15 - 0.2 * Math.abs(i))], size * 0.36, undefined, "bone"));
/** Narrow eyes of light in dark sockets, higher on the outside: they stare you down. */
export const glare = (light: number, y: number, z: number, gap: number, size = 0.1, tilt = 0.45): Part[] => both((s) => [
  ["ball", VOID, [s * gap, y, z], [size * 1.35, size * 0.72, size * 0.5], [0, s * 0.35, s * tilt], undefined, "eye"],
  ["ball", light, [s * gap, y - size * 0.03, z + size * 0.16], [size, size * 0.3, size * 0.32], [0, s * 0.35, s * tilt], 2.3],
]);
/** Spines along a back, from the first point to the last, highest in the middle. */
export const crest = (color: number, points: Spot[], high: number, wide: number, back = 0.5, glow?: number, kind?: MaterialKind): Part[] => points.map((p, i) => {
  const tall = high * (0.55 + 0.45 * Math.sin((Math.PI * (i + 0.5)) / points.length));
  return spike(color, p, [p[0], p[1] + tall, p[2] - tall * back], wide, glow, kind);
});

/** A predator's head: a heavy brow over narrow eyes, a muzzle and an open jaw with fangs. `at` is the middle of the skull. */
const jaws = (coat: number, under: number, light: number, [x, y, z]: Spot, k = 1, long = 1): Part[] => [
  ["ball", coat, [x, y, z], [0.3 * k, 0.24 * k, 0.34 * k]], ["ball", coat, [x, y - 0.02 * k, z + 0.17 * k * long], [0.17 * k, 0.13 * k, 0.32 * k * long], [0.12, 0, 0]],
  ["ball", under, [x, y - 0.105 * k, z + 0.13 * k * long], [0.15 * k, 0.07 * k, 0.28 * k * long], [0.42, 0, 0], undefined, "skin"],
  ["ball", VOID, [x, y + 0.02 * k, z + (0.16 + 0.155 * long) * k], [0.07 * k, 0.05 * k, 0.05 * k]],
  ...both((s): Part[] => [
    ["ball", coat, [x + s * 0.08 * k, y + 0.085 * k, z + 0.1 * k], [0.13 * k, 0.06 * k, 0.16 * k], [0, 0, s * 0.45], undefined, "skin"],
    spike(CREAM, [x + s * 0.05 * k, y - 0.05 * k, z + 0.26 * k * long], [x + s * 0.055 * k, y - 0.15 * k, z + 0.28 * k * long], 0.032 * k, undefined, "bone"),
    spike(CREAM, [x + s * 0.055 * k, y - 0.05 * k, z + 0.17 * k * long], [x + s * 0.06 * k, y - 0.11 * k, z + 0.18 * k * long], 0.026 * k, undefined, "bone"),
  ]),
  ...glare(light, y + 0.035 * k, z + 0.135 * k, 0.09 * k, 0.095 * k).map(([shape, color, at, ...rest]): Part => [shape, color, [at[0] + x, at[1], at[2]], ...rest]),
];
/** A hunter on four legs, low in front with high shoulders. Its head goes at about [0, 0.68, 0.4]; add a tail from [0, 0.46, -0.44]. */
const prowler = (coat: number, under: number, leg: number, claw = CREAM): Part[] => [
  ["ball", coat, [0, 0.45, 0.1], [0.36, 0.38, 0.44]], ["ball", under, [0, 0.36, 0.13], [0.24, 0.24, 0.36]], ["ball", coat, [0, 0.46, -0.13], [0.24, 0.25, 0.42]], ["ball", coat, [0, 0.45, -0.32], [0.3, 0.3, 0.32]],
  ...limb(coat, [[0, 0.52, 0.18], [0, 0.61, 0.28], [0, 0.67, 0.38]], 0.27, 0.21),
  ...both((s) => [
    ["ball", coat, [s * 0.15, 0.52, 0.1], [0.16, 0.32, 0.24], [0.2, 0, 0]], ...limb(leg, [[s * 0.17, 0.42, 0.12], [s * 0.21, 0.24, 0.04], [s * 0.2, 0.06, 0.2]], 0.14, 0.085), ["ball", leg, [s * 0.2, 0.045, 0.24], [0.14, 0.09, 0.18]], ...claws(claw, [s * 0.2, 0.04, 0.3], 0.085, 0.4),
    ["ball", coat, [s * 0.14, 0.4, -0.32], [0.18, 0.32, 0.26], [-0.3, 0, 0]], ...limb(leg, [[s * 0.18, 0.3, -0.24], [s * 0.2, 0.19, -0.42], [s * 0.2, 0.05, -0.32]], 0.12, 0.08), ["ball", leg, [s * 0.2, 0.045, -0.27], [0.13, 0.09, 0.18]], ...claws(claw, [s * 0.2, 0.04, -0.21], 0.08, 0.4),
  ]),
];
/** A heavy animal about to charge: all shoulders, on hooves, its head low in front. The brow is at [0, 0.62, 0.46]; add horns. */
const charger = (coat: number, face: number, leg: number, hoof: number, light: number): Part[] => [
  ["ball", coat, [0, 0.58, 0.06], [0.56, 0.58, 0.56]], ["ball", coat, [0, 0.52, -0.26], [0.42, 0.42, 0.5]], ["ball", coat, [0, 0.62, 0.26], [0.36, 0.38, 0.34]],
  ["ball", face, [0, 0.56, 0.42], [0.28, 0.32, 0.28]], ["ball", face, [0, 0.42, 0.54], [0.19, 0.24, 0.22], [-0.45, 0, 0]], ["ball", VOID, [0, 0.37, 0.64], [0.12, 0.05, 0.05]],
  ...both((s): Part[] => [
    ["ball", face, [s * 0.08, 0.63, 0.53], [0.14, 0.06, 0.12], [0, 0, s * 0.45], undefined, "skin"],
    ...limb(leg, [[s * 0.2, 0.44, 0.12], [s * 0.23, 0.24, 0.17], [s * 0.22, 0.08, 0.12]], 0.2, 0.11), ["tube", hoof, [s * 0.22, 0.05, 0.13], [0.15, 0.1, 0.16], undefined, undefined, "metal"],
    ...limb(leg, [[s * 0.16, 0.42, -0.34], [s * 0.2, 0.25, -0.46], [s * 0.19, 0.08, -0.4]], 0.18, 0.1), ["tube", hoof, [s * 0.19, 0.05, -0.39], [0.14, 0.1, 0.15], undefined, undefined, "metal"],
  ]),
  ...glare(light, 0.575, 0.545, 0.09, 0.1),
];
/** A giant that walks on its fists: a small head sunk between huge shoulders. The head is at [0, 0.72, 0.24]; its crown at 0.86. */
const brute = (coat: number, belly: number, hand: number, light: number, claw = CREAM): Part[] => [
  ["ball", coat, [0, 0.58, -0.04], [0.6, 0.52, 0.46]], ["ball", belly, [0, 0.42, 0.06], [0.42, 0.42, 0.36]], ["ball", coat, [0, 0.74, 0.22], [0.27, 0.26, 0.28]], ["ball", coat, [0, 0.655, 0.32], [0.21, 0.15, 0.18]],
  ...both((s): Part[] => [
    ["ball", coat, [s * 0.32, 0.72, -0.02], [0.32, 0.32, 0.34]], ["ball", coat, [s * 0.07, 0.8, 0.32], [0.13, 0.06, 0.1], [0, 0, s * 0.4], undefined, "skin"],
    ...limb(coat, [[s * 0.38, 0.66, 0.02], [s * 0.5, 0.42, 0.04], [s * 0.42, 0.16, 0.18]], 0.19, 0.16), ["ball", hand, [s * 0.42, 0.12, 0.2], [0.23, 0.2, 0.24]], ...claws(claw, [s * 0.42, 0.1, 0.29], 0.13, 0.55),
    ...limb(coat, [[s * 0.15, 0.32, 0], [s * 0.2, 0.18, 0.05], [s * 0.18, 0.06, 0]], 0.22, 0.15), ["ball", hand, [s * 0.18, 0.05, 0.06], [0.19, 0.1, 0.25]],
  ]),
  ...glare(light, 0.745, 0.355, 0.075, 0.095),
];
/** Someone in a long torn coat. Under the hood are only two slits of light: at [0, 0.86, 0.17], or put a mask there. */
const hooded = (coat: number, lining: number, light: number): Part[] => [
  ["cone", coat, [0, 0.42, -0.04], [0.46, 0.82, 0.38]], ["ball", coat, [0, 0.66, -0.02], [0.44, 0.22, 0.28]], ["ball", coat, [0, 0.87, -0.02], [0.3, 0.34, 0.32]], spike(coat, [0, 0.95, -0.06], [0, 1.02, -0.32], 0.2),
  ["ball", VOID, [0, 0.855, 0.075], [0.21, 0.25, 0.2]], ["ball", lining, [0, 0.655, 0.1], [0.28, 0.13, 0.16]],
  ...around(9, (a, i) => blade(coat, [Math.sin(a) * 0.1, 0.62, -0.04 + Math.cos(a) * 0.07], [Math.sin(a) * (0.29 + 0.05 * (i % 2)), -0.03 + 0.07 * (i % 2), -0.05 + Math.cos(a) * (0.24 + 0.05 * (i % 2))], 0.13, 0.13, "skin")),
  ...glare(light, 0.865, 0.168, 0.052, 0.075),
];
/** A sleeve from the shoulder to a clawed hand. */
const arm = (coat: number, hand: number, points: Spot[], claw = CREAM): Part[] => [...limb(coat, points, 0.15, 0.1), ["ball", hand, points.at(-1), [0.1, 0.1, 0.11], undefined, undefined, "skin"], ...claws(claw, [points.at(-1)[0], points.at(-1)[1], points.at(-1)[2] + 0.03], 0.075, 0.5)];
/** One raised wing: an arm, long feathers fanning out from its wrist, and a row of short ones over them. A `spread` below 1 keeps it closer. */
const wing = (feather: number, covert: number, s: number, spread = 1): Part[] => {
  const wrist: Spot = [s * (0.2 + 0.2 * spread), 0.84, -0.1], from = (t: number): Spot => [s * 0.16 + (wrist[0] - s * 0.16) * t, 0.62 + 0.22 * t, -0.1];
  const out = (at: Spot, a: number, long: number, back: number): Spot => [at[0] + s * Math.sin(a) * long, at[1] + Math.cos(a) * long, at[2] - back];
  return [
    ...limb(covert, [[s * 0.14, 0.62, -0.05], [s * 0.28, 0.68, -0.1], wrist], 0.15, 0.1),
    ...[0.1, 0.38, 0.68, 1.0, 1.34, 1.7].map((a, i) => blade(feather, from(1 - i * 0.02), out(wrist, a * (0.6 + 0.4 * spread), [0.4, 0.5, 0.54, 0.52, 0.46, 0.4][i], 0.1 + i * 0.012), 0.115)),
    ...[0.75, 0.5, 0.25].map((t, i) => blade(feather, from(t), out(from(t), 1.95 + i * 0.3, 0.38 - i * 0.04, 0.12), 0.12)),
    ...[0.2, 0.6, 1.0, 1.4, 1.8, 2.2].map((a, i) => blade(covert, from(1 - i * 0.12), out(from(1 - i * 0.12), a * (0.6 + 0.4 * spread), 0.25, 0.03), 0.1, 0.05)),
  ];
};
/** A bird of prey with its wings up. `spread` is how far they open; its head is at [0, 0.86, 0.14]. */
const raptor = (coat: number, breast: number, feather: number, light: number, beak: number, spread = 1): Part[] => [
  ["ball", coat, [0, 0.52, -0.03], [0.32, 0.44, 0.36], [0.35, 0, 0]], ["ball", breast, [0, 0.5, 0.09], [0.24, 0.34, 0.22], [0.25, 0, 0]], ...limb(coat, [[0, 0.64, 0.03], [0, 0.76, 0.08], [0, 0.85, 0.13]], 0.24, 0.2), ["ball", coat, [0, 0.87, 0.14], [0.23, 0.21, 0.28]],
  ...horn(beak, [[0, 0.88, 0.24], [0, 0.875, 0.34], [0, 0.8, 0.395]], 0.1, 0.025), ["ball", coat, [0, 0.34, -0.26], [0.18, 0.12, 0.3], [0.5, 0, 0]],
  ...[-0.35, 0, 0.35].map((a) => blade(feather, [a * 0.14, 0.34, -0.24], [a * 0.62, 0.08, -0.62 + Math.abs(a) * 0.2], 0.13)),
  ...both((s): Part[] => [
    ["ball", coat, [s * 0.075, 0.94, 0.17], [0.12, 0.05, 0.18], [0.1, 0, s * 0.45], undefined, "skin"], ["ball", feather, [s * 0.2, 0.64, -0.06], [0.24, 0.18, 0.2], [0, 0, s * 0.4]],
    ...wing(feather, coat, s, spread),
    ...limb(coat, [[s * 0.09, 0.38, 0], [s * 0.11, 0.26, 0.05]], 0.15, 0.1), ...horn(beak, [[s * 0.11, 0.26, 0.05], [s * 0.12, 0.13, -0.02], [s * 0.12, 0.04, 0.04]], 0.05, 0.045), ...claws(beak, [s * 0.12, 0.045, 0.04], 0.13, 0.32), spike(beak, [s * 0.12, 0.045, 0.02], [s * 0.12, 0.01, -0.09], 0.045, undefined, "bone"),
  ]),
  ...glare(light, 0.895, 0.255, 0.075, 0.075),
];
/** Something small and wicked: a large head on a crouching body, with long arms and claws. The head is at [0, 0.66, 0.08]. */
const imp = (coat: number, belly: number, claw: number, light: number): Part[] => [
  ["ball", coat, [0, 0.36, -0.02], [0.3, 0.36, 0.27]], ["ball", belly, [0, 0.35, 0.06], [0.2, 0.26, 0.17]], ["ball", coat, [0, 0.67, 0.07], [0.38, 0.28, 0.33]], ["ball", coat, [0, 0.57, 0.13], [0.24, 0.16, 0.22]],
  ["ball", VOID, [0, 0.565, 0.215], [0.18, 0.045, 0.08], undefined, undefined, "eye"], ...[-0.06, -0.02, 0.02, 0.06].map((x) => spike(CREAM, [x, 0.585, 0.25 - Math.abs(x) * 0.3], [x, 0.535, 0.25 - Math.abs(x) * 0.3], 0.026, undefined, "bone")),
  ...both((s): Part[] => [
    ["ball", coat, [s * 0.09, 0.755, 0.18], [0.17, 0.07, 0.14], [0, 0, s * 0.42], undefined, "skin"],
    ...limb(coat, [[s * 0.13, 0.47, 0], [s * 0.33, 0.4, -0.02], [s * 0.31, 0.2, 0.18]], 0.12, 0.09), ["ball", coat, [s * 0.31, 0.19, 0.2], [0.12, 0.1, 0.13]], ...claws(claw, [s * 0.31, 0.18, 0.25], 0.11, 0.7),
    ...limb(coat, [[s * 0.1, 0.26, 0], [s * 0.25, 0.24, 0.1], [s * 0.17, 0.06, 0.02]], 0.14, 0.09), ["ball", coat, [s * 0.17, 0.045, 0.06], [0.13, 0.09, 0.19]], ...claws(claw, [s * 0.17, 0.045, 0.13], 0.09, 0.4),
  ]),
  ...glare(light, 0.69, 0.225, 0.095, 0.12),
];
/** A fire from this point up: a hot heart, and five tongues that lick around each other. */
const flame = (color: number, [x, y, z]: Spot, high: number, wide = high * 0.4): Part[] => [
  ["ball", 0xffe08a, [x, y + wide * 0.45, z], [wide * 0.8, wide * 1.15, wide * 0.8], undefined, 2],
  ...[0, 1, 2, 3, 4].flatMap((i) => {
    const a = i * 1.257 + 0.5, r = wide * 0.3, dx = Math.sin(a) * r, dz = Math.cos(a) * r, tall = high * [1, 0.62, 0.8, 0.55, 0.72][i];
    return beam(i % 2 ? 0xffb84a : color, [[x + dx, y, z + dz], [x + dx * 1.9, y + tall * 0.35, z + dz * 1.6], [x + dx * 1.1 - dz * 0.5, y + tall * 0.7, z + dz * 0.8 - tall * 0.08], [x + dx * 1.7, y + tall, z + dz - tall * 0.2]], wide * 0.5, 0.01, 1.5);
  }),
];

/**
 * The deathskull, after a painting by wenish: a black head with everything on it drawn in strokes of bone.
 * Points are the painting's pixels; `mouth` is how far it opens, 0 to 1. Its chin is near 0 and it's 1.15 tall.
 */
export function deathskull(mouth = 0): { head: Part[]; jaw: Part[] } {
  const BONE = 0xd8ccd0, BLACK = 0x120a14, EMBER = 0xff4a1c;
  const at = (x: number, y: number): [number, number] => [(x - 895) / 850, (1866 - y) / 850];
  /** The front of the head at this point: a big ball for the skull and a smaller one for the jaw. */
  const face = (x: number, y: number) => Math.max(0.02, ...[[0, 0.72, 0.42, 0.42, 0.36], [0, 0.3, 0.34, 0.28, 0.3]].map(([cx, cy, w, h, d]) => d * Math.sqrt(Math.max(0, 1 - ((x - cx) / w) ** 2 - ((y - cy) / h) ** 2))));
  /** One pull of the brush through these points: on the face, or around its edge with `rim`. Its width isn't quite even. */
  const paintLine = (points: number[], width: number, rim = false, color = BONE): Part[] => {
    const knots = Array.from({ length: points.length / 2 }, (_, i) => at(points[i * 2], points[i * 2 + 1])), last = knots.length - 1;
    const knot = (i: number, k: 0 | 1) => (i < 0 ? 2 * knots[0][k] - knots[1][k] : i > last ? 2 * knots[last][k] - knots[last - 1][k] : knots[i][k]);
    const line: [number, number, number][] = [];
    for (let i = 0; i < last; i++) {
      const steps = Math.max(1, Math.round(Math.hypot(knot(i + 1, 0) - knot(i, 0), knot(i + 1, 1) - knot(i, 1)) / (width * 0.62)));
      for (let n = 0; n < steps + (i === last - 1 ? 1 : 0); n++) {
        const t = n / steps, [x, y] = ([0, 1] as const).map((k) => 0.5 * (2 * knot(i, k) + (knot(i + 1, k) - knot(i - 1, k)) * t + (2 * knot(i - 1, k) - 5 * knot(i, k) + 4 * knot(i + 1, k) - knot(i + 2, k)) * t * t + (3 * knot(i, k) - knot(i - 1, k) - 3 * knot(i + 1, k) + knot(i + 2, k)) * t * t * t));
        line.push([x, y, rim ? 0 : face(x, y) + 0.008]);
      }
    }
    return strand(color, line, width, width, "bone").map(([shape, tone, spot, [w, long], turned, ...rest], i): Part => {
      const wide = w * (1 + 0.16 * Math.sin(i * 1.7) * Math.sin(i * 0.6 + 1));
      return [shape, tone, spot, [wide, long + (wide - w) * 1.1, rim ? 0.15 : Math.max(0.04, wide)], turned, ...rest];
    });
  };
  /** As in the painting: a tall black oval in a thin rim, under a heavy pale lid, and a ring that looks at you. */
  const eye = (x: number, y: number, high: number): Part[] => {
    const [ex, ey] = at(x, y), z = face(ex, ey), oval = (rx: number, ry: number, dy = 0) => Array.from({ length: 13 }, (_, i) => [x + Math.sin((i / 12) * Math.PI * 2) * rx, y + dy - Math.cos((i / 12) * Math.PI * 2) * ry]).flat();
    return [
      ["ball", 0x050308, [ex, ey, z - 0.03], [0.15, high * 2.1 / 850, 0.09], undefined, undefined, "bone"], ...paintLine(oval(64, high), 0.022),
      ["ball", BONE, [ex, ey + high * 0.52 / 850, z + 0.006], [0.144, high * 0.94 / 850, 0.085], undefined, undefined, "bone"],
      ["ring", BONE, [ex + 0.006, ey - 0.02, z + 0.03], [0.092, 0.45, 0.092], [Math.PI / 2, 0, 0], undefined, "bone"],
      ["ball", EMBER, [ex + 0.006, ey - 0.02, z + 0.026], [0.05, 0.055, 0.04], undefined, 2.4],
    ];
  };
  const drop = mouth * 0.2;
  const teeth = (y: number): Part[] => Array.from({ length: 8 }, (_, i): Part => {
    const [x, h] = at(752 + i * 40, y);
    return ["box", i % 3 ? 0xa89cab : 0xc4b8c0, [x, h, face(x, h) + 0.012], [0.04, 0.052, 0.05]];
  });
  const lower = [522, 1570, 556, 1680, 612, 1772, 740, 1815, 900, 1826, 1060, 1800, 1172, 1735, 1150, 1650];
  return {
    head: [
      ["ball", BLACK, [0, 0.72, 0], [0.86, 0.86, 0.74]], ["ball", BLACK, [0, 0.69, -0.01], [0.9, 0.9, 0.12]],
      ...paintLine([530, 1580, 532, 1470, 550, 1380, 516, 1290, 524, 1180, 590, 1060, 700, 965, 800, 922, 900, 908, 1000, 918, 1100, 950, 1205, 1030, 1268, 1150, 1264, 1250, 1236, 1370, 1254, 1470, 1220, 1570, 1150, 1650], 0.066, true),
      // cracks
      ...paintLine([850, 930, 858, 1040, 775, 1085, 690, 1055, 655, 1020], 0.032), ...paintLine([690, 1060, 662, 1140], 0.028), ...paintLine([858, 1040, 960, 1076], 0.026),
      ...paintLine([1090, 990, 1066, 1060, 1040, 1090, 1056, 1130], 0.03), ...paintLine([545, 1176, 600, 1195, 662, 1168], 0.026), ...paintLine([600, 1195, 612, 1228], 0.03),
      // brows, eyes, and a nose of arches
      ...paintLine([752, 1165, 800, 1290], 0.04), ...paintLine([956, 1180, 912, 1296], 0.04), ...eye(715, 1410, 140), ...eye(1004, 1385, 128),
      ...[1345, 1392, 1442, 1494, 1548].flatMap((y) => paintLine([822, y + 24, 866, y, 908, y + 18], 0.026)),
      ...paintLine([728, 1622, 1062, 1604], 0.036), ...teeth(1664),
    ],
    jaw: ([
      ["ball", BLACK, [0, 0.3, -0.01], [0.68, 0.5, 0.58]], ["ball", BLACK, [-0.02, 0.29, -0.01], [0.76, 0.44, 0.12]],
      ...paintLine(lower, 0.066, true), ...paintLine([545, 1580, 660, 1620], 0.036), ...teeth(1722),
      ...(mouth ? [["ball", EMBER, [0, 0.26, 0.1], [0.4, 0.2, 0.3], undefined, 1.8] as Part] : []),
    ] as Part[]).map(([shape, color, [x, y, z], ...rest]): Part => [shape, color, [x, y - drop, z], ...rest]),
  };
}
/** One of its swarm, about 1 across. Simple, because there are many. */
export const skullet = (): Part[] => [
  ["ball", 0xe9ddd0, [0, 0.1, 0], [0.9, 0.84, 0.86]], ["box", 0xe9ddd0, [0, -0.32, 0.12], [0.5, 0.3, 0.46]], ["box", 0x120a14, [0, -0.33, 0.33], [0.36, 0.06, 0.08]],
  ...pair((s) => ["ball", 0x120a14, [s * 0.2, 0.08, 0.34], [0.28, 0.34, 0.2]]), ...pair((s) => ["gem", 0xff4a1c, [s * 0.2, 0.06, 0.43], [0.15, 0.17, 0.1], undefined, 2.4]),
];
/** A bare black tree, 1 tall, as in the painting. The other way around with `side` -1. */
export const bareTree = (side = 1): Part[] => [
  ["cone", 0x1c0d18, [0, 0.5, 0], [0.13, 1.06, 0.13]],
  ["cone", 0x1c0d18, [side * 0.14, 0.62, 0], [0.055, 0.42, 0.055], [0, 0, -side * 0.75]],
  ["cone", 0x1c0d18, [-side * 0.12, 0.48, 0], [0.05, 0.34, 0.05], [0, 0, side * 0.85]],
  ["cone", 0x1c0d18, [side * 0.07, 0.86, 0], [0.035, 0.26, 0.035], [0, 0, -side * 0.6]],
];

export const MODELS: Record<string, Part[]> = {
  // 4th century: every one has something to work with
  "cindra-gecko": [ // a low lizard with a frill of fire, on ground it has made red hot
    ...limb(0xb03a26, bend([0, 0.24, -0.36], [0.04, 0.2, -0.06], [0, 0.34, 0.2]), 0.3, 0.24), ...limb(0xffb070, bend([0, 0.16, -0.3], [0, 0.12, -0.06], [0, 0.24, 0.22]), 0.17, 0.15), ...jaws(0xb03a26, 0xffb070, 0xffc45a, [0, 0.46, 0.32], 0.95, 1.1),
    ...[-1.7, -1.15, -0.6, 0, 0.6, 1.15, 1.7].map((a, i) => spike(0xffa040, [Math.sin(a) * 0.1, 0.48 + Math.cos(a) * 0.09, 0.22], [Math.sin(a) * 0.36, 0.48 + Math.cos(a) * (0.4 - 0.02 * (i % 2)), 0.1], 0.12, 1.5)),
    ...both((s) => [0.14, -0.28].flatMap((z): Part[] => [...limb(0xa82b22, [[s * 0.08, 0.24, z], [s * 0.3, 0.3, z - 0.02], [s * 0.36, 0.07, z + 0.1]], 0.13, 0.085), ...claws(CREAM, [s * 0.36, 0.05, z + 0.12], 0.12, 0.3)])),
    ...limb(0xb03a26, bend([0, 0.24, -0.38], [0.1, 0.1, -0.78], [0.34, 0.42, -0.66], 6), 0.2, 0.08), spike(0xffa040, [0.33, 0.4, -0.66], [0.3, 0.66, -0.52], 0.12, 1.6), ...crest(0x52212a, [[0, 0.36, 0.02], [0, 0.32, -0.12], [0, 0.32, -0.26]], 0.16, 0.09, 0.7),
    ["ring", 0xff8a30, [0, 0.03, -0.04], [1.0, 0.4, 1.0], undefined, 1.3],
  ],
  "cindra-wombat": [ // a smith's giant: it breathes in with the bellows on its back, and out through its arms
    ...brute(0x973b34, 0x52212a, 0x52212a, 0xffc45a), ...[0, 1, 2, 3, 4].map((i): Part => ["tube", i % 2 ? 0x52212a : 0xc98a50, [0, 0.62 + i * 0.09, -0.3 - i * 0.012], [0.52 - 0.05 * i, 0.075, 0.34], [-0.15, 0, 0], undefined, "cloth"]), spike(0xb87333, [0, 1.0, -0.35], [0, 1.24, -0.38], 0.13, undefined, "metal"),
    ["ball", VOID, [0, 0.44, 0.2], [0.28, 0.24, 0.12], undefined, undefined, "eye"], ["ball", 0xff8a30, [0, 0.42, 0.235], [0.2, 0.15, 0.08], undefined, 1.9], ["ring", 0xb87333, [0, 0.44, 0.245], [0.28, 0.7, 0.25], [1.5, 0, 0], undefined, "metal"],
    ...both((s): Part[] => [...strand(0xb87333, bend([s * 0.16, 0.84, -0.28], [s * 0.46, 1.0, -0.2], [s * 0.46, 0.78, 0.0]), 0.06, 0.06, "metal"), ["tube", 0xb87333, [s * 0.47, 0.34, 0.1], [0.24, 0.1, 0.24], [0.4, 0, 0], undefined, "metal"], ...flame(0xffa040, [s * 0.46, 0.8, 0.0], 0.24, 0.12), ...horn(CREAM, bend([s * 0.07, 0.62, 0.38], [s * 0.13, 0.62, 0.46], [s * 0.12, 0.74, 0.44], 4), 0.045, 0.015)]),
  ],
  "cindra-crab": [ // a crab in black iron with three mortars on its back
    ["ball", 0xa82a1d, [0, 0.3, 0], [0.76, 0.32, 0.58]], ["ball", 0x52212a, [0, 0.39, -0.03], [0.82, 0.26, 0.6]], ...[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((a) => spike(0x52212a, [Math.sin(a) * 0.36, 0.38, Math.cos(a) * 0.23], [Math.sin(a) * 0.5, 0.4, Math.cos(a) * 0.36], 0.1)),
    ...glare(0xffc45a, 0.29, 0.27, 0.12, 0.13), ...[-0.24, 0, 0.24].flatMap((x): Part[] => { const lean = -x * 1.1, tip: Spot = [x * 1.75, 0.92 - Math.abs(x) * 0.35, -0.2]; return [...strand(0x775c6e, [[x, 0.42, -0.02], tip], 0.21, 0.19, "metal"), ["ring", 0xb87333, tip, [0.21, 0.9, 0.21], [-0.38, 0, lean], undefined, "metal"], ["tube", 0xff8a30, [tip[0], tip[1] + 0.045, tip[2] - 0.01], [0.13, 0.04, 0.13], [-0.38, 0, lean], 2.2]]; }), ...flame(0xffa040, [0, 0.95, -0.22], 0.26, 0.13),
    ...both((s): Part[] => [...limb(0xa82a1d, [[s * 0.32, 0.32, 0.12], [s * 0.56, 0.36, 0.16], [s * 0.54, 0.4, 0.36]], 0.13, 0.13), ["ball", 0xa8322a, [s * 0.52, 0.42, 0.4], [0.24, 0.26, 0.26]], ...horn(0xc9462f, bend([s * 0.6, 0.46, 0.44], [s * 0.66, 0.58, 0.66], [s * 0.42, 0.52, 0.72]), 0.15, 0.03), ...horn(0x52212a, bend([s * 0.46, 0.38, 0.46], [s * 0.42, 0.36, 0.6], [s * 0.42, 0.45, 0.68], 4), 0.1, 0.025),
      ...[-0.2, -0.04, 0.12].flatMap((z) => horn(0xa82a1d, [[s * 0.3, 0.26, z], [s * 0.54, 0.34, z - 0.04], [s * 0.6, 0.0, z - 0.02]], 0.085, 0.025))]),
  ],
  "cindra-goat": [ // a mountain goat of soot whose great horns burn from the middle on
    ...charger(0x803636, 0xa84c37, 0x52212a, 0x451e29, 0xffc45a), ...both((s) => [...horn(0xd8b890, bend([s * 0.08, 0.72, 0.42], [s * 0.2, 1.1, 0.36], [s * 0.32, 1.1, 0.06], 6), 0.13, 0.07), ...beam(0xffa040, [[s * 0.315, 1.105, 0.09], [s * 0.36, 1.06, -0.08], [s * 0.4, 0.92, -0.18], [s * 0.5, 0.86, -0.2]], 0.085, 0.01, 1.8), ...beam(0xffc45a, [[s * 0.3, 1.12, 0.1], [s * 0.32, 1.22, 0.02], [s * 0.3, 1.32, -0.02], [s * 0.36, 1.42, -0.1]], 0.06, 0.01, 1.6)]),
    spike(0xd8b890, [0, 0.36, 0.52], [0, 0.12, 0.5], 0.12, undefined, "skin"), ...pair((s) => spike(0x803636, [s * 0.12, 0.62, 0.38], [s * 0.34, 0.56, 0.34], 0.1, undefined, "skin", 0.07)), ...flame(0xff9a3c, [0, 0.8, 0.06], 0.3, 0.19), ...flame(0xff7a30, [0, 0.74, -0.14], 0.26, 0.18), ...flame(0xff7a30, [0, 0.66, -0.34], 0.2, 0.15), spike(0x803636, [0, 0.62, -0.46], [0, 0.8, -0.6], 0.12),
  ],
  "cindra-stoat": [ // an archer in a stoat's hood, with a string and an arrow of fire
    ...hooded(0xa82f22, 0xffc890, 0xffc45a), ...pair((s) => spike(0xa82f22, [s * 0.1, 0.98, 0], [s * 0.18, 1.2, -0.04], 0.13, undefined, "skin", 0.09)), ...arm(0xa82b22, 0x52212a, [[0.18, 0.67, 0], [0.32, 0.6, 0.14], [0.36, 0.64, 0.36]]), ...arm(0xa82b22, 0x52212a, [[-0.18, 0.67, 0], [-0.36, 0.64, -0.02], [-0.18, 0.62, 0.2]]),
    ...horn(0x52212a, bend([0.36, 0.64, 0.42], [0.46, 0.98, 0.42], [0.3, 1.16, 0.18]), 0.065, 0.03), ...horn(0x52212a, bend([0.36, 0.64, 0.42], [0.46, 0.32, 0.42], [0.3, 0.12, 0.18]), 0.065, 0.03),
    ...strand(0xffc45a, [[0.3, 1.15, 0.18], [-0.12, 0.63, 0.22], [0.3, 0.13, 0.18]], 0.014, 0.014, undefined, 1.8), ...strand(0xc9a06a, [[-0.14, 0.63, 0.22], [0.52, 0.66, 0.5]], 0.028, 0.028, "metal"), spike(0xffa040, [0.44, 0.655, 0.47], [0.76, 0.68, 0.62], 0.12, 2.1), ...limb(0x52212a, bend([0, 0.2, -0.2], [-0.1, 0.02, -0.6], [-0.36, 0.3, -0.56]), 0.12, 0.09),
  ],
  "cindra-buffalo": [ // a warlord's bison: its mane is a bonfire
    ...charger(0x80302a, 0x52212a, 0x52212a, 0x451e29, 0xffc45a), ["ball", 0x692929, [0, 0.8, 0.02], [0.56, 0.4, 0.46]], ...both((s) => horn(CREAM, bend([s * 0.14, 0.68, 0.42], [s * 0.52, 0.62, 0.46], [s * 0.48, 0.96, 0.52], 6), 0.14, 0.02)),
    ...[-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].flatMap((a, i) => [0, 1].flatMap((row) => { const x = Math.sin(a + row * 0.2), y = Math.cos(a + row * 0.2), z = 0.16 - row * 0.2, tall = (0.28 + 0.07 * ((i * 7) % 3)) * (1 - 0.15 * row); return beam([0xffa040, 0xffc45a, 0xff7a30][(i + row) % 3], [[x * 0.24, 0.8 + y * 0.12, z], [x * 0.34, 0.86 + y * 0.15 + tall * 0.25, z - 0.02], [x * 0.3 + 0.03, 0.86 + y * 0.12 + tall * 0.55, z - 0.1], [x * 0.42, 0.84 + y * 0.12 + tall, z - 0.16]], 0.12, 0.012, 1.5); })),
    spike(0x692929, [0, 0.42, 0.5], [0, 0.14, 0.44], 0.2, undefined, "skin"), ["ring", 0xb87333, [0, 0.36, 0.65], [0.13, 0.7, 0.13], [1.4, 0, 0], undefined, "metal"], ...limb(0x52212a, bend([0, 0.6, -0.48], [0, 0.6, -0.68], [0.08, 0.34, -0.66], 4), 0.09, 0.07), spike(0xffa040, [0.08, 0.36, -0.66], [0.1, 0.16, -0.7], 0.1, 1.6),
  ],
  "cindra-hydra": [ // three dragon heads on one body, and fire where the necks meet
    ["ball", 0xa8221d, [0, 0.34, -0.12], [0.62, 0.5, 0.66]], ["ball", 0xe08040, [0, 0.28, 0.06], [0.4, 0.34, 0.4]], ["ball", 0xff8a30, [0, 0.52, 0.12], [0.3, 0.16, 0.2], undefined, 1.6],
    ...([[-1, 0.88, 0.22], [0, 1.14, 0.12], [1, 0.8, 0.28]] as const).flatMap(([s, y, z]) => [...limb(0xa82c22, bend([s * 0.16, 0.48, -0.02], [s * 0.56, 0.62, -0.16], [s * 0.4, y - 0.02, z - 0.1], 5), 0.2, 0.14), ...jaws(0xb8322a, 0xe08040, 0xffc45a, [s * 0.4, y, z], 0.76, 1.1), ...both((t) => horn(0xf0d8b0, bend([s * 0.4 + t * 0.07, y + 0.07, z - 0.02], [s * 0.4 + t * 0.12, y + 0.18, z - 0.08], [s * 0.4 + t * 0.13, y + 0.2, z - 0.24], 4), 0.055, 0.015))]),
    ...both((s): Part[] => [...limb(0x97231f, [[s * 0.24, 0.32, 0.06], [s * 0.38, 0.22, 0.12], [s * 0.34, 0.06, 0.2]], 0.2, 0.13), ...claws(CREAM, [s * 0.34, 0.06, 0.24], 0.15, 0.35), ["ball", 0x97231f, [s * 0.28, 0.22, -0.26], [0.24, 0.36, 0.34]], ["ball", 0x97231f, [s * 0.32, 0.06, -0.14], [0.2, 0.12, 0.3]]]),
    ...limb(0xa8221d, bend([0, 0.28, -0.4], [0.06, 0.06, -0.8], [0.4, 0.26, -0.72], 5), 0.24, 0.08), ...crest(0x52212a, [[0, 0.56, -0.16], [0, 0.52, -0.3], [0, 0.4, -0.42]], 0.18, 0.12, 0.8),
  ],
  "vitrix-penguin": [ // an oarsman in a white beaked mask, who rows between the moons
    ...hooded(0x1f4da8, 0xffb86a, 0x7ff2ff), ["ball", 0xe8f0fa, [0, 0.87, 0.12], [0.2, 0.24, 0.13]], ...horn(0xe8f0fa, bend([0, 0.85, 0.16], [0, 0.85, 0.36], [0, 0.7, 0.44], 5), 0.12, 0.025), ...glare(0x7ff2ff, 0.89, 0.18, 0.058, 0.085), ["cone", 0x173f85, [0, 1.05, -0.02], [0.52, 0.12, 0.5]], ["ball", 0x173f85, [0, 1.08, -0.02], [0.26, 0.16, 0.26]],
    ...arm(0x1f4da8, 0x173f85, [[0.18, 0.67, 0], [0.32, 0.52, 0.12], [0.36, 0.6, 0.24]]), ...arm(0x1f4da8, 0x173f85, [[-0.18, 0.67, 0], [-0.24, 0.46, 0.12], [0.12, 0.38, 0.3]]), ...strand(0xc9a06a, [[-0.18, -0.02 + 0.06, 0.4], [0.62, 1.1, 0.16]], 0.045, 0.045, "metal"), ["ball", 0xc9a06a, [-0.23, 0.12, 0.42], [0.17, 0.4, 0.06], [-0.2, 0, -0.66]], ...strand(0xb87333, [[0.62, 1.1, 0.16], [0.7, 1.12, 0.16], [0.7, 1.0, 0.16]], 0.02, 0.02, "metal"), ["ball", 0x7ff2ff, [0.7, 0.93, 0.16], [0.13, 0.16, 0.13], undefined, 2],
    ["ring", 0x3de0d0, [0, 0.03, 0], [0.96, 0.34, 0.96], undefined, 1.3],
  ],
  "vitrix-walrus": [ // a warden with tusks to its knees and a shield of ice
    ...brute(0x4067a8, 0x9ab8d8, 0x2852a8, 0x7ff2ff), ...both((s) => horn(CREAM, bend([s * 0.07, 0.64, 0.38], [s * 0.13, 0.5, 0.48], [s * 0.1, 0.26, 0.44], 5), 0.085, 0.02)), ["ball", 0x7a9cc8, [0, 0.655, 0.385], [0.24, 0.11, 0.1]], ["ball", 0x2852a8, [0, 0.88, 0.16], [0.3, 0.12, 0.3]], ["ring", 0xb87333, [0, 0.86, 0.17], [0.3, 0.7, 0.3], [0.2, 0, 0], undefined, "metal"], spike(0x8fd8ff, [0, 0.9, 0.16], [0, 1.16, 0.08], 0.12, undefined, "crystal"),
    ...pair((s) => spike(0x8fd8ff, [s * 0.36, 0.82, -0.02], [s * 0.5, 1.06, -0.08], 0.16, undefined, "crystal")), ["tube", 0x5fa8e8, [-0.5, 0.4, 0.36], [0.56, 0.07, 0.66], [1.45, 0, 0.12], undefined, "ceramic"], ["ring", 0xb87333, [-0.5, 0.4, 0.38], [0.56, 0.8, 0.66], [1.45, 0, 0.12], undefined, "metal"], ["ball", 0x7ff2ff, [-0.5, 0.41, 0.42], [0.16, 0.18, 0.08], undefined, 1.8], ...around(4, (a) => spike(0xbfeaff, [-0.5 + Math.sin(a) * 0.1, 0.41 + Math.cos(a) * 0.12, 0.41], [-0.5 + Math.sin(a) * 0.24, 0.41 + Math.cos(a) * 0.28, 0.41], 0.06, undefined, "bone")),
  ],
  "vitrix-dolphin": [ // an orca that hunts with rings of sound
    ...limb(0x1f4494, along(8, (t) => [0.05 * Math.sin(t * 4), 0.52 + 0.1 * Math.sin(t * 3.4) - 0.12 * t, 0.22 - 0.76 * t]), 0.46, 0.1), ["ball", 0x1f4494, [0, 0.56, 0.24], [0.44, 0.4, 0.56]], ["ball", 0xe8f0fa, [0, 0.41, 0.22], [0.32, 0.2, 0.56], [0.12, 0, 0]], ...both((s): Part[] => [["ball", 0xe8f0fa, [s * 0.17, 0.66, 0.26], [0.09, 0.1, 0.22], [0.2, 0, s * 0.5], undefined, "skin"],
      ["ball", 0x163172, [s * 0.36, 0.38, 0.1], [0.19, 0.42, 0.075], [-0.2, 0, -s * 2.0], undefined, "skin"], ["ball", 0x163172, [s * 0.17, 0.42, -0.62], [0.18, 0.4, 0.075], [-1.35, 0, -s * 0.8], undefined, "skin"], ...[0.34, 0.42, 0.49].map((z) => spike(CREAM, [s * (0.13 - (z - 0.34) * 0.35), 0.475, z], [s * (0.13 - (z - 0.34) * 0.35), 0.405, z], 0.036, undefined, "bone"))]),
    ["ball", VOID, [0, 0.45, 0.38], [0.3, 0.05, 0.28], undefined, undefined, "eye"], ...horn(0x163172, bend([0, 0.72, 0.1], [0, 1.0, 0.02], [0, 1.12, -0.26], 5), 0.17, 0.04), ...glare(0x7ff2ff, 0.575, 0.445, 0.125, 0.1), ...[0.2, 0.36, 0.52].map((r, i): Part => ["hoop", 0x3de0d0, [0, 0.34 - i * 0.02, 0.66 + i * 0.09], [r, 1.5, r], [1.5, 0, 0], 1.7 - i * 0.3]),
  ],
  "vitrix-puffin": [ // a storm hawk: one beat of its wings clears a moon
    ...raptor(0x1f4da8, 0xd8e8f8, 0x2f66c8, 0x7ff2ff, 0xff9a4c, 0.85), ...pair((s) => spike(0x5fb0ff, [s * 0.08, 0.96, 0.08], [s * 0.17, 1.14, -0.12], 0.07)), ...[[0.4, 0.4, 0.42], [0.62, 0.34, 0.5]].map(([r, y, z], i): Part => ["hoop", 0x7ff2ff, [0, y, z], [r, 1.6, r * 0.7], [1.15, 0, 0.3 - i * 0.5], 1.5]), ...both((s) => strand(0xbfeaff, bend([s * 0.36, 0.3, 0.12], [s * 0.66, 0.36, 0.2], [s * 0.6, 0.62, 0.24], 5), 0.02, 0.008, undefined, 1.5)),
  ],
  "vitrix-hermit": [ // a hermit crab that has moved into the ruin of a lighthouse, and still works the lamp
    ["tube", 0x607aa8, [0, 0.42, -0.16], [0.5, 0.36, 0.5], [-0.12, 0, 0.05], undefined, "stone"], ["tube", 0xb8c8dc, [-0.02, 0.64, -0.19], [0.42, 0.2, 0.42], [-0.12, 0, 0.05], undefined, "stone"], ["tube", 0x607aa8, [-0.03, 0.8, -0.21], [0.35, 0.18, 0.35], [-0.12, 0, 0.05], undefined, "stone"], ["ring", 0xb87333, [-0.035, 0.9, -0.22], [0.42, 0.7, 0.42], [-0.12, 0, 0.05], undefined, "metal"],
    ["ball", 0xfff27a, [-0.04, 1.0, -0.23], [0.2, 0.2, 0.2], undefined, 2.2], ...around(4, (a) => strand(0x4c659f, [[-0.035 + Math.sin(a + 0.8) * 0.15, 0.9, -0.22 + Math.cos(a + 0.8) * 0.15], [-0.045 + Math.sin(a + 0.8) * 0.13, 1.1, -0.24 + Math.cos(a + 0.8) * 0.13]], 0.03, 0.03, "metal")[0]), ["cone", 0x2852a8, [-0.05, 1.18, -0.25], [0.38, 0.2, 0.38], [-0.12, 0, 0.05]], ...pair((s) => spike(0xfff27a, [-0.04 + s * 0.12, 1.0, -0.2], [-0.04 + s * 0.52, 1.02, -0.02], 0.06, 1.1)),
    ["ball", 0xc9563a, [0, 0.24, 0.18], [0.54, 0.3, 0.46]], ["ball", 0xa8402c, [0, 0.33, 0.2], [0.46, 0.18, 0.38]], ...[-0.5, 0, 0.5].map((a) => spike(0xffb070, [Math.sin(a) * 0.18, 0.36, 0.3], [Math.sin(a) * 0.3, 0.46, 0.44], 0.08)), ...glare(0xfff27a, 0.265, 0.385, 0.11, 0.12),
    ...both((s): Part[] => { const k = s > 0 ? 1.25 : 0.85; return [...limb(0xc9563a, [[s * 0.22, 0.24, 0.24], [s * 0.46, 0.3, 0.26], [s * 0.48, 0.28, 0.42]], 0.13, 0.13 * k), ["ball", 0xd9663f, [s * 0.48, 0.3, 0.46], [0.22 * k, 0.24 * k, 0.24 * k]], ...horn(0xe88a5c, bend([s * 0.54, 0.34, 0.52], [s * 0.6, 0.46 * k, 0.7], [s * 0.4, 0.38, 0.52 + 0.24 * k]), 0.13 * k, 0.03), ...horn(0xa83722, bend([s * 0.42, 0.26, 0.54], [s * 0.38, 0.22, 0.66], [s * 0.38, 0.3, 0.5 + 0.22 * k], 4), 0.09 * k, 0.025), ...[-0.06, 0.1].flatMap((z) => horn(0xa8402c, [[s * 0.24, 0.2, z], [s * 0.5, 0.3, z - 0.06], [s * 0.6, 0.0, z - 0.04]], 0.085, 0.025))]; }),
  ],
  "vitrix-octopus": [ // it wears a broken clock as a halo, and its arms point at hours that aren't there
    ...limb(0x2f4fc0, bend([0, 0.74, 0.08], [0, 1.0, 0.04], [0, 1.12, -0.26], 5), 0.44, 0.28), ["ball", 0x2f4fc0, [0, 0.7, 0.1], [0.42, 0.36, 0.38]], ["ball", 0x1a35a8, [0, 0.52, 0.04], [0.36, 0.2, 0.34]], ["tube", 0xffc45a, [0, 0.7, 0.19], [0.36, 0.09, 0.26], undefined, undefined, "metal"], ...glare(0x7ff2ff, 0.7, 0.312, 0.085, 0.13),
    ["ring", 0xffc45a, [0, 0.84, -0.22], [0.94, 0.5, 0.94], [1.4, 0, 0], undefined, "metal"], ...around(12, (a, i) => spike(i % 3 ? 0xffc45a : 0x7ff2ff, [Math.sin(a) * 0.44, 0.84 + Math.cos(a) * 0.43, -0.2 + Math.cos(a) * -0.07], [Math.sin(a) * (i % 3 ? 0.36 : 0.32), 0.84 + Math.cos(a) * (i % 3 ? 0.35 : 0.31), -0.2], i % 3 ? 0.035 : 0.05, i % 3 ? undefined : 1.7, "metal")), ...strand(0x7ff2ff, [[0, 0.86, -0.16], [0.27, 1.08, -0.18]], 0.025, 0.012, undefined, 1.9),
    ...[-2.6, -1.9, -1.15, -0.45, 0.45, 1.15, 1.9, 2.6].flatMap((a, i): Part[] => { const line = along(7, (t) => [Math.sin(a) * (0.12 + 0.36 * t) + 0.07 * Math.sin(t * 6 + i), 0.5 - 0.72 * t + 0.42 * t ** 3, Math.cos(a) * (0.12 + 0.3 * t)]); return [...strand(i % 2 ? 0x3a62d8 : 0x2a48b0, line, 0.13, 0.045, "jelly"), ["ball", 0x7ff2ff, line[7], [0.045, 0.045, 0.045], undefined, 1.6]]; }), ["ring", 0x3de0d0, [0, 0.03, 0], [0.66, 0.36, 0.66], undefined, 1.2],
  ],
  "vitrix-narwhal": [ // a knight of the deep: a lance of crystal that rings, and answers
    ...limb(0x2551a8, along(8, (t) => [0.05 * Math.sin(t * 5), 0.5 - 0.12 * Math.sin(t * 2.6) + 0.42 * t * t, 0.14 - 0.72 * t]), 0.5, 0.11), ["ball", 0x3462b0, [0, 0.54, 0.2], [0.46, 0.42, 0.48]], ["ball", 0xbfdcf8, [0, 0.39, 0.18], [0.34, 0.24, 0.5]], ["ball", 0xb0bcd4, [0, 0.66, 0.2], [0.4, 0.2, 0.42], [0.25, 0, 0], undefined, "metal"], ["ring", 0xffc45a, [0, 0.62, 0.42], [0.16, 0.8, 0.16], [1.15, 0, 0], undefined, "metal"],
    spike(0xc8f0ff, [0, 0.62, 0.4], [0, 1.06, 1.08], 0.12, 1, "crystal"), ...strand(0x7ff2ff, along(12, (t) => { const r = 0.052 * (1 - t * 0.85); return [Math.sin(t * 16) * r, 0.63 + 0.41 * t + Math.cos(t * 16) * r * 0.86, 0.42 + 0.62 * t - Math.cos(t * 16) * r * 0.5]; }), 0.018, 0.008, undefined, 1.8), ...glare(0x7ff2ff, 0.55, 0.4, 0.13, 0.11),
    ...both((s): Part[] => [["ball", 0x1d4aa8, [s * 0.38, 0.36, 0.04], [0.21, 0.44, 0.075], [0.1, 0, -s * 1.95], undefined, "skin"], ["ball", 0xb0bcd4, [s * 0.24, 0.56, 0.02], [0.12, 0.26, 0.3], [0, 0, s * 0.3], undefined, "metal"], ["ball", 0x1d4aa8, [s * 0.17, 0.92, -0.66], [0.18, 0.4, 0.075], [-0.4, 0, -s * 0.9], undefined, "skin"]]), ...[0.16, 0.28, 0.4].map((r, i): Part => ["hoop", 0x3de0d0, [0, 1.06 + i * 0.055, 1.08 + i * 0.08], [r, 1.6, r], [1.04, 0, 0], 1.8 - i * 0.3]), ["ring", 0x3de0d0, [0, 0.03, 0], [0.7, 0.36, 0.7], undefined, 1.1],
  ],
  "mosshara-wren": [ // a kestrel whose feathers are leaves
    ...raptor(0x80673f, 0xc8b078, 0x3da848, 0xc8ff6a, 0xe8b050, 1.15), ...[-0.4, 0, 0.4].map((a): Part => ["ball", 0x5fd068, [a * 0.14, 1.03, 0.02], [0.08, 0.26, 0.04], [-0.75, 0, -a]]), ...both((s): Part[] => [["ball", 0x5fd068, [s * 0.52, 0.86, -0.14], [0.05, 0.05, 0.05], undefined, 1.4], spike(0xa86942, [s * 0.26, 0.72, -0.02], [s * 0.36, 0.86, 0.06], 0.06)]), ["ball", 0xc8ff6a, [0, 0.56, 0.205], [0.08, 0.13, 0.05], undefined, 1.7],
  ],
  "mosshara-capybara": [ // an antlered druid with a stag's skull for a face, and a cauldron that heals
    ...hooded(0x805536, 0x3da848, 0xc8ff6a), ["ball", 0xe0d0a8, [0, 0.88, 0.11], [0.21, 0.24, 0.16]], ["ball", 0xe0d0a8, [0, 0.78, 0.22], [0.12, 0.16, 0.18], [-0.5, 0, 0]], ...glare(0xc8ff6a, 0.89, 0.182, 0.065, 0.1), ...pair((s) => ["ball", VOID, [s * 0.025, 0.74, 0.295], [0.025, 0.05, 0.03], undefined, undefined, "eye"]),
    ...both((s) => [...horn(0xc8a878, bend([s * 0.08, 0.98, 0.04], [s * 0.36, 1.04, 0.02], [s * 0.34, 1.36, 0.0], 6), 0.07, 0.02), ...horn(0xc8a878, bend([s * 0.24, 1.08, 0.02], [s * 0.18, 1.18, 0.06], [s * 0.18, 1.3, 0.04], 3), 0.045, 0.015), ...horn(0xc8a878, bend([s * 0.31, 1.16, 0.01], [s * 0.42, 1.18, 0.02], [s * 0.5, 1.3, 0.02], 3), 0.045, 0.015)]), ...arm(0x805536, 0xa8794c, [[0.18, 0.67, 0], [0.34, 0.52, 0.12], [0.3, 0.44, 0.34]]), ...arm(0x805536, 0xa8794c, [[-0.18, 0.67, 0], [-0.34, 0.52, 0.12], [-0.3, 0.44, 0.34]]),
    ["ball", 0x48392a, [0, 0.3, 0.42], [0.46, 0.36, 0.42], undefined, undefined, "metal"], ["ring", 0xb87333, [0, 0.41, 0.42], [0.42, 0.7, 0.38], undefined, undefined, "metal"], ["tube", 0x8aff7a, [0, 0.425, 0.42], [0.35, 0.03, 0.32], undefined, 1.8], ...([[0.06, 0.53, 0.42, 0.07], [-0.08, 0.6, 0.4, 0.05], [0.02, 0.68, 0.43, 0.035]] as const).map(([x, y, z, r]): Part => ["ball", 0x8aff7a, [x, y, z], [r, r, r], undefined, 1.8]),
  ],
  "mosshara-rabbit": [ // a hare built for war: ears like blades, legs like springs
    ["ball", 0x977e5c, [0, 0.4, -0.12], [0.32, 0.38, 0.46], [-0.5, 0, 0]], ["ball", 0x977e5c, [0, 0.58, 0.06], [0.3, 0.32, 0.28]], ["ball", 0xa8946c, [0, 0.54, 0.14], [0.2, 0.26, 0.16]], ["ball", 0xa58b66, [0, 0.8, 0.14], [0.27, 0.25, 0.32]], ["ball", 0xa58b66, [0, 0.75, 0.28], [0.16, 0.13, 0.16]], ["ball", VOID, [0, 0.77, 0.36], [0.05, 0.035, 0.03]], ...pair((s) => spike(CREAM, [s * 0.018, 0.71, 0.33], [s * 0.018, 0.63, 0.34], 0.03, undefined, "bone")), ...glare(0xc8ff6a, 0.835, 0.27, 0.09, 0.12),
    ...both((s): Part[] => [...limb(0x977e5c, bend([s * 0.08, 0.9, 0.08], [s * 0.2, 1.2, 0.06], [s * 0.26, 1.34, -0.2], 5), 0.11, 0.07), spike(0x4fae4a, [s * 0.255, 1.31, -0.17], [s * 0.3, 1.36, -0.4], 0.09), ...limb(0x80674c, [[s * 0.12, 0.6, 0.08], [s * 0.3, 0.5, 0.1], [s * 0.28, 0.42, 0.3]], 0.11, 0.08), ...horn(0xb8e088, bend([s * 0.28, 0.46, 0.24], [s * 0.34, 0.36, 0.42], [s * 0.3, 0.14, 0.44], 5), 0.08, 0.02),
      ["ball", 0x977e5c, [s * 0.18, 0.34, -0.16], [0.2, 0.38, 0.36], [0.6, 0, 0]], ...limb(0x69543e, [[s * 0.22, 0.24, -0.02], [s * 0.24, 0.2, -0.32], [s * 0.23, 0.05, -0.22]], 0.13, 0.09), ["ball", 0x69543e, [s * 0.23, 0.045, -0.02], [0.13, 0.09, 0.44]], ...claws(0x452e21, [s * 0.23, 0.045, 0.18], 0.09, 0.3), spike(0xa86942, [s * 0.14, 0.66, -0.04], [s * 0.26, 0.82, -0.18], 0.1)]),
    ["ball", 0x3fa84c, [0, 0.67, 0.08], [0.36, 0.1, 0.32]], ...crest(0xa86942, [[0, 0.68, -0.06], [0, 0.6, -0.18], [0, 0.48, -0.3]], 0.2, 0.09, 0.9),
  ],
  "mosshara-goose": [ // a black swan with a crown of thorns. The others follow it
    ["ball", 0x31483e, [0, 0.36, -0.08], [0.46, 0.38, 0.72]], ...limb(0x31483e, [[0, 0.42, 0.16], [0, 0.52, 0.36], [0, 0.72, 0.36], [0, 0.9, 0.2], [0, 1.08, 0.16], [0, 1.16, 0.26]], 0.24, 0.15), ["ball", 0x3c584c, [0, 1.17, 0.3], [0.19, 0.17, 0.26]], ...horn(0xd9432c, bend([0, 1.17, 0.4], [0, 1.18, 0.56], [0, 1.09, 0.6], 4), 0.09, 0.025), ...glare(0xc8ff6a, 1.2, 0.395, 0.062, 0.075),
    ...around(7, (a) => spike(0xa87a4c, [Math.sin(a) * 0.08, 1.23, 0.27 + Math.cos(a) * 0.09], [Math.sin(a) * 0.15, 1.38, 0.25 + Math.cos(a) * 0.16], 0.04)), ...both((s): Part[] => [...[0, 1, 2, 3, 4, 5].map((i) => blade(i % 2 ? 0x357a42 : 0x2a5f36, [s * 0.18, 0.46, 0.06 - i * 0.05], [s * (0.34 + i * 0.045), 1.02 - i * 0.09, -0.24 - i * 0.09], 0.15)), ...[0, 1, 2, 3, 4].map((i) => blade(0x33463d, [s * 0.2, 0.44, 0.1 - i * 0.05], [s * (0.36 + i * 0.03), 0.8 - i * 0.07, -0.08 - i * 0.09], 0.14, 0.05)), spike(0xa87a4c, [s * 0.22, 0.54, 0.06], [s * 0.34, 0.68, 0.12], 0.07)]),
    ...[-0.5, 0, 0.5].map((a) => spike(0x3c974d, [a * 0.16, 0.4, -0.38], [a * 0.44, 0.6, -0.66], 0.14)), ...horn(0x4fae4a, along(12, (t) => { const a = t * 13; return [Math.sin(a) * 0.115, 0.6 + 0.42 * t, 0.36 - 0.2 * Math.sin(t * 1.6) + Math.cos(a) * 0.115]; }), 0.028, 0.02), ["ball", 0xc8ff6a, [0, 0.44, 0.33], [0.08, 0.1, 0.06], undefined, 1.8], ["ring", 0x8aff7a, [0, 0.05, -0.04], [0.84, 0.36, 1.0], undefined, 1.2],
  ],
  "mosshara-hive": [ // a giant the bees have taken over: its shoulder is their city
    ...brute(0x805b33, 0xa8804c, 0x523a24, 0xffd24a), ["ball", 0xc88a30, [0.3, 0.86, -0.08], [0.46, 0.4, 0.42]], ["ball", 0xd89a38, [0.32, 1.06, -0.1], [0.34, 0.26, 0.32]], ["ball", 0xe0a848, [0.33, 1.2, -0.12], [0.2, 0.18, 0.2]],
    ...([[0.22, 0.9, 0.12], [0.36, 0.92, 0.115], [0.29, 1.04, 0.05], [0.42, 1.06, 0.03], [0.48, 0.86, 0.06], [0.33, 0.79, 0.135]] as const).flatMap((p, i): Part[] => [["tube", 0x483122, [...p], [0.12, 0.05, 0.12], [1.35, 0, -0.2 + p[0] * 0.2], undefined, "metal"], ["tube", 0xffb030, [p[0], p[1], p[2] + 0.025], [0.075, 0.03, 0.075], [1.35, 0, 0], i % 3 === 1 ? 1.1 : 2]]),
    ...both((s) => horn(0x483122, bend([s * 0.1, 0.84, 0.22], [s * 0.24, 0.92, 0.28], [s * 0.2, 1.06, 0.36], 5), 0.08, 0.02)), ...crest(0x523a24, [[-0.3, 0.86, 0], [-0.24, 0.84, -0.14], [-0.4, 0.8, -0.1]], 0.24, 0.12, 0.6), ...([[-0.36, 1.12, 0.2], [0.04, 1.22, 0.1], [0.66, 1.02, 0.12]] as const).flatMap(([x, y, z]): Part[] => [["ball", 0xffd24a, [x, y, z], [0.08, 0.07, 0.12], undefined, 1.6], ...pair((s): Part => ["ball", 0xe8f0c0, [x + s * 0.06, y + 0.05, z - 0.01], [0.09, 0.02, 0.05], [0, 0, s * 0.5]])]),
  ],
  "mosshara-yak": [ // a behemoth under a hill of brambles, on hooves of stone
    ...charger(0x46663b, 0x806746, 0x48392a, 0x77776b, 0xc8ff6a), ["ball", 0x38693b, [0, 0.72, -0.08], [0.68, 0.46, 0.76]], ...both((s) => [...horn(0xe0d0a8, bend([s * 0.13, 0.7, 0.42], [s * 0.6, 0.66, 0.36], [s * 0.6, 1.06, 0.56], 7), 0.14, 0.02), ...[-0.34, -0.14, 0.06, 0.24].map((z, i) => spike(i % 2 ? 0x46663b : 0x568345, [s * 0.27, 0.56, z], [s * 0.35, 0.12 + 0.05 * (i % 2), z + 0.02], 0.2)), ...[-0.32, -0.08, 0.14].map((z, i) => spike(0xa87043, [s * 0.2, 0.86, z], [s * 0.34, 1.12 - 0.04 * i, z - 0.08], 0.09))]),
    ...crest(0xa87043, [[0, 0.92, 0.12], [0, 0.94, -0.04], [0, 0.92, -0.2], [0, 0.84, -0.36]], 0.3, 0.1, 0.4), ...([[0.14, 0.95, 0.04], [-0.18, 0.92, -0.14], [0.1, 0.93, -0.28]] as const).map((p): Part => ["ball", 0xff6a94, [...p], [0.1, 0.08, 0.1], undefined, 1.4]), spike(0x46663b, [0, 0.4, 0.52], [0, 0.12, 0.46], 0.2, undefined, "skin"), ...limb(0x48392a, bend([0, 0.56, -0.48], [0, 0.6, -0.68], [0.05, 0.28, -0.7], 4), 0.09, 0.1),
  ],
  "mosshara-sloth": [ // an old one with hooks for hands, who grows a second of everything under glass
    ...hooded(0x696941, 0x50a858, 0xc8ff6a), ["ball", 0x50a858, [0, 0.76, -0.12], [0.56, 0.34, 0.34]], ["ball", 0xd8c8a0, [0, 0.87, 0.11], [0.22, 0.25, 0.15]], ...both((s): Part[] => [["ball", 0x523d2a, [s * 0.065, 0.885, 0.165], [0.1, 0.06, 0.06], [0, 0, -s * 0.6], undefined, "bone"], ["ball", 0xc8ff6a, [s * 0.062, 0.885, 0.19], [0.07, 0.025, 0.03], [0, 0, -s * 0.5], 2.2],
      ...limb(0x696941, bend([s * 0.18, 0.68, 0], [s * 0.62, 0.6, 0.08], [s * 0.3, 0.22, 0.34], 5), 0.17, 0.13), ...[-1, 0, 1].flatMap((i) => horn(0xe8d8a0, bend([s * 0.29, 0.21 + i * 0.05, 0.38], [s * 0.26, 0.16 + i * 0.07, 0.58], [s * 0.04, 0.17 + i * 0.07, 0.54], 4), 0.05, 0.015)), ...[0, 1, 2].map((i) => spike(0x4fae4a, [s * (0.14 + i * 0.07), 0.8 - i * 0.03, -0.12], [s * (0.18 + i * 0.13), 1.02 - i * 0.05, -0.22], 0.12))]),
    ["ball", 0x9affb0, [0, 0.42, 0.4], [0.36, 0.38, 0.34], undefined, 0.55, "crystal"], ["ring", 0xb87333, [0, 0.27, 0.4], [0.28, 0.8, 0.28], undefined, undefined, "metal"], ["hoop", 0xb87333, [0, 0.42, 0.4], [0.38, 1.4, 0.36], [1.57, 0, 0], undefined, "metal"], ["ball", 0xb87333, [0, 0.62, 0.4], [0.09, 0.07, 0.09], undefined, undefined, "metal"], ["ball", 0xc8ff6a, [0, 0.4, 0.58], [0.09, 0.12, 0.04], undefined, 2], ...pair((s) => ["ball", 0xc8ff6a, [s * 0.05, 0.5, 0.565], [0.05, 0.12, 0.03], [0, 0, -s * 0.5], 1.6]),
  ],
  "nocthra-rat": [ // an acolyte with a rat's skull, a crown of candles and a page it shouldn't have
    ...hooded(0x5e3177, 0xa8306c, 0xffc45a), ["ball", 0xe0d4e8, [0, 0.89, 0.09], [0.22, 0.22, 0.16]], ...horn(0xe0d4e8, [[0, 0.86, 0.14], [0, 0.82, 0.28], [0, 0.78, 0.38]], 0.14, 0.05), ...pair((s) => spike(CREAM, [s * 0.015, 0.77, 0.37], [s * 0.015, 0.68, 0.37], 0.026, undefined, "bone")), ...glare(0xffc45a, 0.9, 0.17, 0.065, 0.1), ...pair((s) => ["tube", 0x9257b2, [s * 0.21, 0.98, -0.02], [0.22, 0.045, 0.22], [1.45, 0, -s * 0.3]]),
    ...([[0, 1.04, 0.02, 0.2], [-0.1, 1.02, -0.03, 0.13], [0.1, 1.02, -0.03, 0.15], [-0.22, 0.76, 0.02, 0.15], [0.23, 0.76, -0.02, 0.11]] as const).flatMap(([x, y, z, h]): Part[] => [["tube", 0xf0e4d0, [x, y + h / 2, z], [0.075, h, 0.075], undefined, undefined, "ceramic"], ["cone", 0xffb040, [x, y + h + 0.06, z], [0.055, 0.15, 0.055], undefined, 2]]),
    ...arm(0x5e3177, 0x9257b2, [[0.18, 0.66, 0], [0.34, 0.5, 0.1], [0.24, 0.46, 0.32]]), ...arm(0x5e3177, 0x9257b2, [[-0.18, 0.66, 0], [-0.34, 0.5, 0.1], [-0.3, 0.42, 0.3]]), ["box", 0xe8dcff, [0.2, 0.6, 0.42], [0.2, 0.28, 0.02], [-0.2, -0.2, -0.15], 0.7], ["ball", 0xff5fa2, [0.2, 0.62, 0.436], [0.09, 0.13, 0.02], [-0.2, -0.2, -0.15], 1.6], ...limb(0xb06a8c, bend([0, 0.12, -0.2], [-0.1, 0.0, -0.6], [-0.44, 0.2, -0.5], 6), 0.09, 0.03),
  ],
  "nocthra-possum": [ // a broker with a smiling mask. The scales always come out in its favor
    ...hooded(0x532e72, 0xb0325c, 0xffd27a), ["ball", 0xf0e8f4, [0, 0.87, 0.12], [0.22, 0.27, 0.12]], ...glare(0xffd27a, 0.9, 0.17, 0.055, 0.09, -0.25), ...strand(0xa81f4c, bend([-0.075, 0.82, 0.165], [0, 0.735, 0.21], [0.075, 0.82, 0.165], 5), 0.018, 0.018, "metal"), ...pair((s) => spike(0x532e72, [s * 0.11, 0.98, -0.02], [s * 0.22, 1.14, -0.06], 0.13, undefined, "skin")),
    ...arm(0x532e72, 0xe0b0c8, [[0.18, 0.67, 0], [0.34, 0.66, 0.08], [0.36, 0.84, 0.24]]), ...arm(0x532e72, 0xe0b0c8, [[-0.18, 0.67, 0], [-0.36, 0.5, 0.08], [-0.28, 0.44, 0.3]]), ...strand(0xffc45a, [[0.37, 0.9, 0.28], [0.37, 1.04, 0.28]], 0.03, 0.03, "metal"), ...strand(0xffc45a, [[0.1, 1.1, 0.28], [0.64, 0.98, 0.28]], 0.03, 0.03, "metal"),
    ...([[0.1, 1.1, 0.74], [0.64, 0.98, 0.56]] as const).flatMap(([x, y, low]): Part[] => [...pair((s): Part => strand(0xffc45a, [[x, y, 0.28], [x + s * 0.1, low, 0.28]], 0.01, 0.01, "metal")[0]), ["tube", 0xffc45a, [x, low, 0.28], [0.24, 0.03, 0.24], undefined, undefined, "metal"]]), ...[0, 1, 2].map((i): Part => ["tube", 0xffd27a, [0.64 + 0.015 * (i % 2), 0.59 + i * 0.035, 0.28], [0.14, 0.028, 0.14], undefined, 1.5]), ["ball", 0xff8ae0, [0.1, 0.82, 0.28], [0.1, 0.13, 0.1], undefined, 1.8],
    ["ball", 0xffd27a, [-0.27, 0.56, 0.36], [0.1, 0.1, 0.025], undefined, 1.8], ...limb(0xb06a8c, bend([0, 0.12, -0.2], [0.1, 0.0, -0.6], [0.4, 0.3, -0.5], 6), 0.09, 0.03),
  ],
  "nocthra-hen": [ // a raven with a third eye. What it looks at goes wrong
    ...raptor(0x52226c, 0x8a3cb2, 0x772bb2, 0xff5fa2, 0x8e68a2, 1.0), ["ball", 0xff5fa2, [0, 0.965, 0.235], [0.05, 0.1, 0.05], undefined, 2.2], ...[-0.5, 0, 0.5].map((a) => spike(0x772bb2, [a * 0.1, 0.96, 0.04], [a * 0.26, 1.12, -0.16], 0.08)), ...crest(0x52226c, [[0, 0.72, 0.18], [0.05, 0.64, 0.19], [-0.05, 0.64, 0.19]], -0.14, 0.08, 0.1),
    ["ball", 0x3de0d0, [0, 0.13, 0.32], [0.18, 0.23, 0.18], undefined, 1.7], ["hoop", 0xff5fa2, [0, 0.13, 0.32], [0.38, 1.2, 0.38], [0.4, 0, 0.3], 1.6], ["hoop", 0xff5fa2, [0, 0.13, 0.32], [0.38, 1.2, 0.38], [-0.5, 0, -0.5], 1.4],
  ],
  "nocthra-gopher": [ // it digs them in, and for a price it digs them out again
    ...hooded(0x624b79, 0x9777b2, 0x9affd8), ...arm(0x624b79, 0x8e68a2, [[0.2, 0.67, 0], [0.4, 0.54, 0.1], [0.4, 0.6, 0.26]]), ...arm(0x624b79, 0x8e68a2, [[-0.2, 0.67, 0], [-0.4, 0.52, 0.1], [-0.38, 0.42, 0.28]]), ...strand(0xa8795e, [[0.44, 0.3, 0.3], [0.36, 1.16, 0.24]], 0.05, 0.05, "metal"), ["ball", 0xb0a8c8, [0.465, 0.15, 0.315], [0.25, 0.36, 0.06], [-0.05, 0, 0.09], undefined, "metal"], ...strand(0xa8795e, [[0.27, 1.15, 0.24], [0.45, 1.17, 0.24]], 0.05, 0.05, "metal"),
    ["box", 0x8881a8, [0, 0.76, -0.27], [0.46, 0.56, 0.13], [0.12, 0, 0.06], undefined, "stone"], ["tube", 0x8881a8, [-0.02, 1.04, -0.235], [0.46, 0.13, 0.46], [1.69, 0, 0.06], undefined, "stone"], ...strand(0x9affd8, [[-0.02, 1.2, -0.17], [0.02, 1.1, -0.165]], 0.022, 0.022, undefined, 1.4), ...strand(0x927ba9, [[-0.38, 0.4, 0.31], [-0.38, 0.32, 0.31]], 0.02, 0.02, "metal"), ["tube", 0x927ba9, [-0.38, 0.31, 0.31], [0.17, 0.04, 0.17], undefined, undefined, "metal"], ["ball", 0x9affd8, [-0.38, 0.21, 0.31], [0.14, 0.17, 0.14], undefined, 1.9], ["tube", 0x927ba9, [-0.38, 0.11, 0.31], [0.17, 0.04, 0.17], undefined, undefined, "metal"],
    ...around(4, (a) => ["tube", 0x927ba9, [-0.38 + Math.sin(a + 0.8) * 0.075, 0.21, 0.31 + Math.cos(a + 0.8) * 0.075], [0.016, 0.2, 0.016], undefined, undefined, "metal"]), ["ball", 0x473659, [0, 0.03, 0.02], [0.9, 0.12, 0.78]],
  ],
  "nocthra-sheep": [ // a black ram that carries the night in its wool: look at it, and you sleep
    ...charger(0x5c237e, 0x391652, 0x52226c, 0x8e68a2, 0xffd27a), ...([[0, 0.86, -0.02, 0.44], [-0.24, 0.74, 0.02, 0.36], [0.24, 0.74, 0.02, 0.36], [0, 0.78, -0.3, 0.42], [-0.22, 0.64, -0.26, 0.34], [0.22, 0.64, -0.26, 0.34], [0, 0.82, 0.2, 0.32]] as const).map(([x, y, z, r]): Part => ["ball", 0x823fb2, [x, y, z], [r, r * 0.86, r]]),
    ...both((s) => horn(0xd8c8e8, along(11, (t) => { const a = 1.9 - t * 7.4, r = 0.21 * (1 - t * 0.72); return [s * (0.13 + 0.26 * Math.sin(t * 1.5)), 0.64 + Math.sin(a) * r, 0.34 + Math.cos(a) * r * 0.9]; }), 0.12, 0.03)), ...([[0.14, 1.04, 0.08], [-0.2, 0.92, 0.16], [0.36, 0.82, 0.1], [-0.36, 0.84, -0.12], [0.05, 0.99, -0.26], [-0.4, 0.66, 0.06], [0.38, 0.66, -0.2]] as const).map((p, i): Part => ["ball", 0xffe0a0, [...p], [0.035 + 0.02 * (i % 2), 0.035 + 0.02 * (i % 2), 0.035], undefined, 2]),
    ...both((s) => beam(0xffd27a, [[0, 1.12, 0.1], [s * 0.1, 1.15, 0.1], [s * 0.17, 1.26, 0.1], [s * 0.15, 1.38, 0.1]], 0.075, 0.012, 1.8)),
  ],
  "nocthra-vole": [ // a count in red velvet: whatever you have, it has too
    ...hooded(0x3c1945, 0x341745, 0xff4a5c), ["ball", 0xd8c0dc, [0, 0.88, 0.09], [0.22, 0.27, 0.18]], ...glare(0xff4a5c, 0.905, 0.17, 0.058, 0.09), ...pair((s) => spike(CREAM, [s * 0.03, 0.8, 0.175], [s * 0.03, 0.725, 0.185], 0.026, undefined, "bone")), spike(0x3c1945, [0, 1.06, 0.06], [0, 0.96, 0.17], 0.13, undefined, "skin"), ...pair((s) => spike(0xb08ab8, [s * 0.1, 0.9, 0.02], [s * 0.28, 1.04, -0.06], 0.09, undefined, "skin")),
    ...both((s): Part[] => [["ball", 0xa8182c, [s * 0.2, 0.86, -0.12], [0.07, 0.5, 0.3], [0.1, -s * 0.5, -s * 0.5], undefined, "skin"], spike(0xa8182c, [s * 0.24, 0.96, -0.12], [s * 0.4, 1.2, -0.16], 0.16, undefined, "skin", 0.07), ["ball", 0xa8182c, [s * 0.3, 0.42, -0.16], [0.34, 0.76, 0.09], [0.14, s * 0.4, s * 0.3], undefined, "skin"], ...[0, 1, 2].map((i) => spike(0xa80d25, [s * (0.24 + i * 0.1), 0.2, -0.18], [s * (0.3 + i * 0.13), 0.0 + i * 0.05, -0.2], 0.13))]),
    ...arm(0x3c1945, 0xd8c0dc, [[0.17, 0.67, 0], [0.34, 0.54, 0.12], [0.34, 0.62, 0.32]]), ...arm(0x3c1945, 0xd8c0dc, [[-0.17, 0.67, 0], [-0.36, 0.52, 0.1], [-0.32, 0.36, 0.26]]), ["ball", 0xff4a5c, [0.34, 0.78, 0.38], [0.17, 0.17, 0.17], undefined, 1.8], ["hoop", 0xff8ae0, [0.34, 0.78, 0.38], [0.28, 1.4, 0.28], [0.5, 0, 0.4], 1.5], ["ball", 0xff4a5c, [0, 0.66, 0.18], [0.06, 0.08, 0.05], undefined, 1.7],
  ],
  "nocthra-magpie": [ // a baron with a beak under the hat and a price for everyone
    ...hooded(0x37235a, 0xe8e0f4, 0x3de0d0), ["ball", 0x37235a, [0, 0.89, 0.04], [0.28, 0.29, 0.28]], ...horn(0xb8a8d0, bend([0, 0.88, 0.16], [0, 0.89, 0.4], [0, 0.76, 0.5], 5), 0.13, 0.025), ...glare(0x3de0d0, 0.925, 0.155, 0.075, 0.1), ["tube", 0x563084, [0, 1.03, 0.02], [0.46, 0.045, 0.44], [0.08, 0, 0.06], undefined, "cloth"], ["tube", 0x563084, [-0.015, 1.2, 0.0], [0.27, 0.32, 0.27], [-0.05, 0, 0.06], undefined, "cloth"], ["ring", 0xffc45a, [-0.005, 1.08, 0.015], [0.28, 0.8, 0.28], [0.05, 0, 0.06], undefined, "metal"],
    ["ring", 0xffc45a, [0.085, 0.92, 0.2], [0.14, 0.5, 0.14], [1.5, 0, 0], undefined, "metal"], ...arm(0x37235a, 0xb8a8d0, [[0.18, 0.67, 0], [0.36, 0.56, 0.1], [0.4, 0.52, 0.28]]), ...arm(0x37235a, 0xb8a8d0, [[-0.18, 0.67, 0], [-0.38, 0.56, 0.08], [-0.3, 0.58, 0.3]]), ...strand(0x8e68a2, [[0.44, 0.02, 0.34], [0.41, 0.58, 0.31]], 0.035, 0.035, "metal"), ["ball", 0x3de0d0, [0.408, 0.64, 0.305], [0.12, 0.13, 0.12], undefined, 1.9],
    ...both((s) => [0, 1, 2].map((i): Part => ["ball", i === 1 ? 0xe8e0f4 : i ? 0x3f6fd0 : 0x563084, [s * (0.12 + i * 0.09), 0.32 - i * 0.02, -0.3 + i * 0.03], [0.14, 0.62, 0.05], [0.42, 0, s * (0.12 + i * 0.22)]])), ["ball", 0xe8e0f4, [0, 0.5, 0.11], [0.2, 0.26, 0.14]], ["ball", 0xffc45a, [-0.3, 0.69, 0.34], [0.1, 0.1, 0.03], undefined, 1.7],
  ],
  "cafe-barista": [ // a ronin who fences with a portafilter. The first cup is free
    ...hooded(0x2f5461, 0xf4dcc8, 0xffb050), ["ball", 0xb8482c, [0, 0.89, 0.02], [0.34, 0.31, 0.33]], ["ball", 0xf4dcc8, [0, 0.82, 0.15], [0.2, 0.13, 0.13]], ["ball", VOID, [0, 0.845, 0.21], [0.05, 0.035, 0.03]], ...pair((s) => ["ball", 0xf4dcc8, [s * 0.1, 0.96, 0.13], [0.1, 0.05, 0.07], [0, 0, s * 0.4], undefined, "skin"]), ...glare(0xffb050, 0.915, 0.168, 0.075, 0.1), ...both((s) => [spike(0xb8482c, [s * 0.12, 1.0, 0], [s * 0.21, 1.2, -0.04], 0.15, undefined, "skin", 0.09), spike(0xf4dcc8, [s * 0.13, 1.03, 0.035], [s * 0.19, 1.14, 0.0], 0.08, undefined, "skin")]),
    ["ring", 0xd9432c, [0, 1.0, 0.03], [0.32, 0.8, 0.32], [0.12, 0, 0]], ...pair((s) => spike(0xd9432c, [0.02, 0.98, -0.14], [0.14 + s * 0.09, 0.8 + s * 0.05, -0.38], 0.07)), ...arm(0x2f5461, 0x52241b, [[0.18, 0.67, 0], [0.36, 0.52, 0.1], [0.34, 0.56, 0.3]]), ...arm(0x2f5461, 0x52241b, [[-0.18, 0.67, 0], [-0.36, 0.54, 0.08], [-0.32, 0.52, 0.3]]),
    ...strand(0x52311e, [[0.3, 0.44, 0.32], [0.37, 0.7, 0.33]], 0.055, 0.055, "metal"), ["tube", 0xb87333, [0.38, 0.73, 0.33], [0.2, 0.04, 0.16], [0, 0, -0.26], undefined, "metal"], ...horn(0xe0e8f0, bend([0.385, 0.75, 0.33], [0.5, 1.12, 0.33], [0.46, 1.42, 0.16], 6), 0.075, 0.02), ...strand(0xffb050, bend([0.415, 0.76, 0.345], [0.54, 1.12, 0.345], [0.49, 1.42, 0.17], 6), 0.016, 0.008, undefined, 1.8),
    ["tube", 0xf4dcc8, [-0.32, 0.62, 0.36], [0.15, 0.13, 0.15], undefined, undefined, "ceramic"], ["tube", 0xffa040, [-0.32, 0.685, 0.36], [0.12, 0.02, 0.12], undefined, 1.6], ...beam(0xffe0b0, [[-0.32, 0.74, 0.36], [-0.28, 0.82, 0.36], [-0.35, 0.92, 0.35], [-0.31, 1.0, 0.35]], 0.04, 0.008, 1), ...bend([0, 0.22, -0.18], [-0.1, 0.02, -0.66], [-0.38, 0.52, -0.56], 7).map((p, i): Part => ["ball", i % 2 ? 0xf0b888 : 0xa83c26, p, [0.2, 0.2, 0.2]]), spike(0x52241b, [-0.37, 0.52, -0.56], [-0.42, 0.74, -0.46], 0.17, undefined, "skin"),
  ],
  "cindra-grinder": [["tube", 0x8a2a1e, [0, 0.3, 0], [0.46, 0.5, 0.46]], ["ball", 0xc9462f, [0, 0.6, 0], [0.4, 0.3, 0.4]], ["ball", 0xd9432c, [0, 0.82, 0], [0.44, 0.34, 0.44]], ["ball", 0xffd166, [0, 1.02, 0], [0.13, 0.13, 0.13]], ...[-0.34, 0, 0.34].map((x): Part => ["gem", 0xffb866, [x, 0.08, 0.3], [0.1, 0.1, 0.1], undefined, 1.6])],
  "cindra-skillet": [["tube", INK, [0, 0.52, 0], [0.84, 0.12, 0.84], [1.2, 0, 0]], ["ring", 0x8a2a1e, [0, 0.52, 0.05], [0.84, 0.9, 0.84], [1.2, 0, 0]], ["tube", 0x5a3f2a, [0.5, 0.92, -0.06], [0.1, 0.5, 0.1], [0, 0, -0.8]], ["gem", 0xffb866, [0, 0.56, 0.14], [0.36, 0.36, 0.3], undefined, 1.7], ...pair((s) => ["cone", 0xff5a3c, [-0.16 + s * 0.1, 0.82, 0.1], [0.14, 0.5, 0.14], [0, 0, 0.6], 1.3])],
  "vitrix-skates": [-0.24, 0.24].flatMap((x): Part[] => [["box", 0x4da3ff, [x, 0.56, -0.08], [0.28, 0.44, 0.3]], ["box", 0x4da3ff, [x, 0.4, 0.08], [0.28, 0.2, 0.56]], ["box", CREAM, [x, 0.76, -0.08], [0.32, 0.1, 0.34]], ["box", 0xbfeaff, [x, 0.2, 0.06], [0.05, 0.14, 0.7], undefined, 1.1]]),
  "vitrix-umbrella": [["cone", 0x4da3ff, [0, 0.82, 0], [1.0, 0.36, 1.0]], ["ring", 0x3de0d0, [0, 0.65, 0], [1.0, 0.6, 1.0], undefined, 1.5], ["tube", 0xffd166, [0, 0.4, 0], [0.06, 0.7, 0.06]], ["ring", 0xffd166, [0.08, 0.1, 0], [0.22, 0.6, 0.22], [Math.PI / 2, 0, 0]], ["ball", CREAM, [0, 1.02, 0], [0.1, 0.1, 0.1], undefined, 1.4]],
  "mosshara-pot": [["cone", 0xd98f45, [0, 0.3, 0], [0.76, 0.9, 0.76], [Math.PI, 0, 0]], ["tube", 0xe0a35a, [0, 0.46, 0], [0.72, 0.14, 0.72]], ["ball", 0x5a3f2a, [0, 0.5, 0], [0.62, 0.12, 0.62]], ["tube", 0x3f8f4a, [0, 0.7, 0], [0.06, 0.4, 0.06]], ...[0, 1, 2, 3, 4].map((i): Part => ["ball", 0xff9ac0, [Math.sin(i * 1.257) * 0.16, 0.94 + Math.cos(i * 1.257) * 0.16, 0], [0.2, 0.2, 0.1]]), ["ball", 0xffd166, [0, 0.94, 0.05], [0.15, 0.15, 0.1], undefined, 1.1]],
  "mosshara-acorn": [["ball", 0xffc94d, [0, 0.4, 0], [0.6, 0.72, 0.6], undefined, 0.75], ["cone", 0xffc94d, [0, 0.06, 0], [0.2, 0.2, 0.2], [Math.PI, 0, 0], 0.75], ["ball", 0x7a5a3c, [0, 0.68, 0], [0.74, 0.34, 0.74]], ["tube", 0x5a3f2a, [0, 0.92, 0], [0.08, 0.22, 0.08], [0, 0, 0.3]], ["ball", 0x5fd068, [0.2, 0.96, 0], [0.32, 0.1, 0.18], [0, 0, 0.4]], ["hoop", 0xfff27a, [0, 0.44, 0], [0.98, 1.4, 0.98], [0.3, 0, 0.3], 1.4]],
  "nocthra-lantern": [["tube", 0x432a85, [0, 0.14, 0], [0.56, 0.12, 0.56]], ["ball", 0xff5fa2, [0, 0.46, 0], [0.4, 0.5, 0.4], undefined, 1.4], ...[0, 1, 2, 3].map((i): Part => ["tube", 0x432a85, [Math.sin(i * 1.571 + 0.78) * 0.25, 0.46, Math.cos(i * 1.571 + 0.78) * 0.25], [0.05, 0.6, 0.05]]), ["cone", 0x5a3aa8, [0, 0.86, 0], [0.64, 0.26, 0.64]], ["ring", 0xb79cff, [0, 1.06, 0], [0.24, 0.6, 0.24], [Math.PI / 2, 0, 0]]],
  "nocthra-mask": [["ball", 0x2a1d4f, [0, 0.52, 0], [0.74, 0.9, 0.3]], ...pair((s) => ["ball", 0xffb866, [s * 0.16, 0.6, 0.14], [0.2, 0.1, 0.06], [0, 0, s * 0.35], 1.8]), ["cone", 0x5a3aa8, [0, 0.46, 0.18], [0.1, 0.26, 0.1]], ["ball", INK, [0, 0.94, 0.04], [0.3, 0.3, 0.2]], ["ring", 0xffb866, [0, 0.94, 0.04], [0.42, 0.5, 0.42], [Math.PI / 2, 0, 0], 1.8], ...pair((s) => ["cone", 0x5a3aa8, [s * 0.36, 0.9, -0.04], [0.16, 0.46, 0.1], [0, 0, -s * 0.5]])],
  "cafe-mug": [["tube", 0x3aa99f, [0, 0.42, 0], [0.5, 0.7, 0.5]], ["tube", CREAM, [0, 0.42, 0], [0.53, 0.24, 0.53]], ["tube", 0x5a3f2a, [0, 0.82, 0], [0.54, 0.12, 0.54]], ["box", 0xffb866, [0, 0.9, 0.12], [0.12, 0.06, 0.12]], ["ring", 0x3aa99f, [0.32, 0.44, 0], [0.36, 0.8, 0.36], [Math.PI / 2, 0, 0]], ["gem", 0xffb866, [0, 0.42, 0.28], [0.16, 0.16, 0.06], undefined, 1.4]],

  ...Object.fromEntries(PLANET_IDS.flatMap((planet) => [1, 2, 3, 4].map((tier) => [`${planet}-e${tier}`, planetModel(planet, tier)]))),

  // Cindra: roasted reds with ember glow
  "cindra-m1": [ // an imp of charred wood with a fire where its hair should be
    ...imp(0xa83122, 0x691f23, CREAM, 0xffc45a), ...flame(0xffa040, [0, 0.77, 0.02], 0.42, 0.2),
    ...both((s) => [...horn(0x522127, bend([s * 0.14, 0.76, 0.08], [s * 0.3, 0.8, 0.06], [s * 0.3, 1.0, -0.02]), 0.09, 0.02)]),
    ...strand(0xffa040, [[0.01, 0.47, 0.125], [-0.035, 0.41, 0.145], [0.03, 0.35, 0.15], [-0.01, 0.27, 0.135]], 0.03, 0.012, undefined, 1.8),
  ],
  "cindra-m2": [ // a lean black-legged fox with three burning tails
    ...prowler(0xc9422c, 0xffc890, 0x451e28), ...jaws(0xd9502f, CREAM, 0xffc45a, [0, 0.7, 0.4], 0.95, 1.15),
    ...pair((s) => spike(0xc9422c, [s * 0.09, 0.78, 0.36], [s * 0.19, 1.08, 0.26], 0.15, undefined, "skin", 0.09)),
    ...[-1, 0, 1].flatMap((a) => [...limb(0xb8381f, bend([0, 0.48, -0.42], [a * 0.16, 0.44, -0.72], [a * 0.3, 0.72 + (a ? 0 : 0.1), -0.72]), 0.13, 0.15), ...flame(0xff9a3c, [a * 0.31, 0.72 + (a ? 0 : 0.1), -0.72], 0.36, 0.17)]),
  ],
  "cindra-m4": [ // a walking furnace: iron bars over a fire, chimneys for horns, and anvils for fists
    ["box", 0x972e25, [0, 0.58, -0.02], [0.64, 0.5, 0.46]], ["box", 0x52212a, [0, 0.81, 0.02], [0.72, 0.1, 0.52], undefined, undefined, "metal"], ["box", 0x52212a, [0, 0.33, 0], [0.6, 0.09, 0.5], undefined, undefined, "metal"],
    ["ball", 0xff8a30, [0, 0.52, 0.17], [0.42, 0.3, 0.14], undefined, 1.9], ...[-0.17, -0.085, 0, 0.085, 0.17].map((x): Part => ["tube", 0x451e29, [x, 0.53, 0.26], [0.035, 0.36, 0.035], undefined, undefined, "metal"]),
    ["box", 0xa83425, [0, 0.93, 0.12], [0.32, 0.2, 0.28]], ["box", VOID, [0, 0.93, 0.265], [0.24, 0.06, 0.03]], ...pair((s) => ["ball", 0xffc45a, [s * 0.06, 0.93, 0.283], [0.08, 0.026, 0.03], [0, 0, s * 0.3], 2.4]),
    ...both((s): Part[] => [
      ["tube", 0x52212a, [s * 0.22, 1.02, -0.16], [0.16, 0.4, 0.16], [-0.12, 0, -s * 0.22], undefined, "metal"], ["ring", 0xb87333, [s * 0.26, 1.18, -0.18], [0.18, 0.7, 0.18], [-0.12, 0, -s * 0.22], undefined, "metal"], ...flame(0xffa040, [s * 0.265, 1.2, -0.18], 0.26, 0.13),
      ["ball", 0xa83425, [s * 0.42, 0.72, 0], [0.3, 0.3, 0.34]], spike(0x52212a, [s * 0.44, 0.82, 0], [s * 0.6, 0.98, -0.02], 0.12, undefined, "metal"), ...limb(0x692326, [[s * 0.45, 0.62, 0.02], [s * 0.53, 0.42, 0.06], [s * 0.5, 0.24, 0.14]], 0.17, 0.17),
      ["box", 0x52212a, [s * 0.5, 0.17, 0.17], [0.27, 0.24, 0.3], undefined, undefined, "metal"], ["box", 0xff8a30, [s * 0.5, 0.17, 0.325], [0.15, 0.04, 0.02], undefined, 1.8], ["box", 0x802727, [s * 0.19, 0.17, 0], [0.22, 0.3, 0.26]], ["box", 0x52212a, [s * 0.19, 0.05, 0.05], [0.26, 0.11, 0.36], undefined, undefined, "metal"],
    ]),
  ],
  "cindra-m6": [ // a drake: long neck, spread wings, glowing belly
    ["ball", 0xd9432c, [0, 0.34, -0.05], [0.5, 0.52, 0.56]],
    ["ball", 0xffb866, [0, 0.3, 0.16], [0.28, 0.34, 0.2], undefined, 1.4],
    ["tube", 0xd9432c, [0, 0.62, 0.1], [0.2, 0.4, 0.2], [0.25, 0, 0]],
    ["ball", 0xff5a3c, [0, 0.84, 0.22], [0.32, 0.26, 0.4]],
    ...pair((s) => ["cone", CREAM, [s * 0.1, 1.0, 0.08], [0.08, 0.26, 0.08], [-0.6, 0, -s * 0.2]]),
    ...eyes(0.88, 0.37, 0.1, 0.07),
    ...pair((s) => ["cone", 0x8a2a1e, [s * 0.46, 0.64, -0.16], [0.44, 0.62, 0.06], [0, 0, -s * 0.9]]),
    ...pair((s) => ["ball", 0x8a2a1e, [s * 0.18, 0.07, 0.1], [0.2, 0.15, 0.3]]),
    ["cone", 0x8a2a1e, [0, 0.16, -0.42], [0.18, 0.5, 0.18], [-1.9, 0, 0]],
  ],

  // Vitrix: glassy blues
  "vitrix-m1": [ // a spirit of the tide: a hood of water with nobody in it
    ["ball", 0x2f6fd8, [0, 0.68, 0], [0.44, 0.44, 0.42]], ...limb(0x2f6fd8, bend([0, 0.82, -0.02], [0, 1.08, -0.04], [0.02, 1.08, -0.26], 4), 0.3, 0.07), ["ball", VOID, [0, 0.66, 0.12], [0.29, 0.29, 0.24]], ...glare(0x7ff2ff, 0.68, 0.225, 0.075, 0.115),
    ...limb(0x2656b8, along(8, (t) => [0.13 * Math.sin(t * 5.5) * t, 0.56 - 0.46 * t, -0.02 - 0.08 * Math.sin(t * 4)]), 0.38, 0.06), ...both((s): Part[] => [...limb(0x2f6fd8, bend([s * 0.17, 0.52, 0.02], [s * 0.42, 0.42, 0], [s * 0.38, 0.52, 0.24], 4), 0.13, 0.09), ...claws(0xbfeaff, [s * 0.38, 0.52, 0.26], 0.13, 0.2), ["ball", 0x7ff2ff, [s * 0.34, 0.92, -0.06], [0.05, 0.075, 0.05], undefined, 1.8]]),
    ...around(5, (a, i) => spike(0x5a9cf0, [Math.sin(a) * 0.12, 0.42, Math.cos(a) * 0.12], [Math.sin(a) * 0.27, 0.18 + 0.05 * (i % 2), Math.cos(a) * 0.24], 0.12)), ["ring", 0x3de0d0, [0, 0.03, 0], [0.62, 0.4, 0.62], undefined, 1.4],
  ],
  "vitrix-m2": [ // a flat manta gliding above its shadow
    ["gem", 0x4da3ff, [0, 0.52, 0], [0.5, 0.24, 0.7]],
    ...pair((s) => ["cone", 0x2f7bd6, [s * 0.36, 0.54, -0.04], [0.5, 0.52, 0.08], [Math.PI / 2, 0, -s * 1.2]]),
    ["cone", 0x8fd0ff, [0, 0.5, -0.5], [0.07, 0.6, 0.07], [-1.5, 0, 0]],
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.1, 0.56, 0.38], [0.08, 0.2, 0.08], [1.2, 0, 0]]),
    ...eyes(0.6, 0.24, 0.14, 0.09),
    ["ring", 0x3de0d0, [0, 0.12, 0], [0.5, 0.5, 0.5], undefined, 1.2],
  ],
  "vitrix-m4": [ // a jellyfish with a storm inside: a dark clear bell, lightning under its skin, and slow arms
    ["ball", 0x3a62e8, [0, 0.76, 0], [0.86, 0.6, 0.8], undefined, undefined, "jelly"], ["ball", 0x4a2f9e, [0, 0.6, 0], [0.7, 0.26, 0.66], undefined, undefined, "jelly"],
    // its frilled edge, with a light in every fold
    ...around(14, (a) => ["ball", 0x7a4fe0, [Math.sin(a) * 0.39, 0.575, Math.cos(a) * 0.36], [0.16, 0.13, 0.16], undefined, undefined, "jelly"]),
    ...around(14, (a) => ["ball", 0x6ff4ff, [Math.sin(a + 0.224) * 0.425, 0.53, Math.cos(a + 0.224) * 0.395], [0.035, 0.045, 0.035], undefined, 1.8]),
    // lightning, forking down from the crown
    ...[0.62, 1.75, 2.75, 3.6, 4.6, 5.66].flatMap((a, k): Part[] => {
      const on = (up: number, turn: number): [number, number, number] => [Math.sin(a + turn) * Math.cos(up) * 0.434, 0.76 + Math.sin(up) * 0.304, Math.cos(a + turn) * Math.cos(up) * 0.404];
      return [...strand(0x7ff2ff, [on(1.42, 0), on(1.1, 0.2), on(0.94, -0.14), on(0.62, 0.12), on(0.46, -0.06), on(0.12, 0.05)], 0.026, 0.01, undefined, 1.7), ...strand(0xb48aff, [on(0.94, -0.14), on(0.72, -0.34), on(0.5, -0.3)], 0.015, 0.007, undefined, 1.5 + (k % 2) * 0.3)];
    }),
    ["gem", 0xffd27a, [0, 1.09, 0], [0.12, 0.2, 0.12], undefined, 1.7],
    // long arms that curl, then the short frilled ones in the middle
    ...[0.35, 1.3, 2.25, 3.2, 4.1, 5.05, 5.95].flatMap((a, i): Part[] => {
      const line = along(7, (t) => [Math.sin(a) * (0.3 + 0.16 * Math.sin(t * 2.6 + i)) + 0.05 * Math.sin(t * 6 + i * 2), 0.56 - 0.5 * t, Math.cos(a) * (0.28 + 0.16 * Math.sin(t * 2.6 + i)) + 0.05 * Math.cos(t * 5 + i)]);
      return [...strand(i % 2 ? 0x5a3fc8 : 0x2f5fd8, line, 0.105, 0.05, "jelly"), ["ball", i % 2 ? 0xff7ad8 : 0x6ff4ff, line[7], [0.055, 0.055, 0.055], undefined, 1.6]];
    }),
    ...[0.8, 2.9, 4.9].flatMap((a, i) => strand(0xc05ae0, along(5, (t) => [Math.sin(a + t * 1.4) * (0.1 + 0.05 * t), 0.55 - 0.42 * t, Math.cos(a + t * 1.4) * (0.1 + 0.05 * t)]), 0.12 - i * 0.01, 0.045, "jelly")),
    ...eyes(0.7, 0.365, 0.165, 0.155),
  ],
  "vitrix-m6": [ // a leviathan with a thunderstorm along its spine
    ...limb(0x2a5cb8, along(8, (t) => [0.06 * Math.sin(t * 4), 0.46 + 0.02 * Math.cos(t * 5) + 0.34 * t * t, 0.12 - 0.76 * t]), 0.58, 0.12), ["ball", 0x2f66c8, [0, 0.52, 0.2], [0.56, 0.46, 0.6]], ["ball", 0xbfdcf8, [0, 0.3, 0.2], [0.46, 0.22, 0.66], [0.2, 0, 0]], ["ball", VOID, [0, 0.4, 0.38], [0.44, 0.1, 0.34], [0.1, 0, 0], undefined, "eye"],
    ...[-0.18, -0.11, -0.04, 0.04, 0.11, 0.18].flatMap((x) => { const z = 0.545 - x * x * 2.6; return [spike(CREAM, [x, 0.455, z], [x, 0.37, z + 0.005], 0.045, undefined, "bone"), spike(CREAM, [x, 0.33, z - 0.02], [x, 0.4, z], 0.035, undefined, "bone")]; }), ...glare(0x7ff2ff, 0.56, 0.4, 0.2, 0.13),
    ...both((s): Part[] => [["ball", 0x1746a8, [s * 0.46, 0.3, 0.02], [0.24, 0.52, 0.075], [0.25, 0, -s * 1.95], undefined, "skin"], ["ball", 0x1746a8, [s * 0.18, 0.98, -0.68], [0.19, 0.42, 0.075], [-0.5, 0, -s * 0.95], undefined, "skin"]]), ...crest(0x9ad8ff, [[0, 0.72, 0.16], [0, 0.72, 0.02], [0, 0.68, -0.12], [0, 0.66, -0.26]], 0.34, 0.12, 0.7, 1.3, "crystal"),
    ...both((s) => strand(0x7ff2ff, [[s * 0.1, 0.72, 0.24], [s * 0.2, 0.68, 0.1], [s * 0.14, 0.7, 0.0], [s * 0.24, 0.6, -0.14], [s * 0.15, 0.6, -0.26]], 0.024, 0.01, undefined, 1.9)), ["ring", 0x3de0d0, [0, 0.03, 0], [0.8, 0.36, 0.8], undefined, 1.2],
  ],

  // Mosshara: leafy greens and bark
  "mosshara-m1": [ // a thorny root that pulled itself out of the ground
    ...imp(0x678046, 0x976544, 0xe8d8a0, 0xc8ff6a), ...both((s) => [["ball", 0x4fae4a, [s * 0.16, 0.92, -0.04], [0.15, 0.4, 0.05], [-0.35, 0, -s * 0.55]], ["ball", 0x3fa84c, [s * 0.29, 0.8, -0.08], [0.12, 0.32, 0.05], [-0.4, 0, -s * 1.15]], spike(0xa86942, [s * 0.32, 0.42, -0.04], [s * 0.42, 0.54, -0.12], 0.07), spike(0xa86942, [s * 0.12, 0.48, -0.1], [s * 0.18, 0.6, -0.26], 0.08)]),
    ["ball", 0x5fd068, [0, 0.98, -0.02], [0.13, 0.42, 0.05], [-0.3, 0, 0]], ["ball", 0xc8ff6a, [0, 0.79, 0.16], [0.06, 0.08, 0.05], undefined, 1.8], ...limb(0x976544, bend([0, 0.24, -0.1], [0, 0.08, -0.36], [0.16, 0.24, -0.42], 4), 0.1, 0.05),
  ],
  "mosshara-m2": [ // a snail that hunts: a neck like a snake under a shell of thorns
    ["ball", 0xa8985c, [0, 0.11, -0.04], [0.36, 0.2, 0.98]], ...limb(0xa8985c, bend([0, 0.14, 0.24], [0, 0.2, 0.56], [0, 0.56, 0.42], 5), 0.26, 0.17), ["ball", 0xb8a868, [0, 0.62, 0.46], [0.24, 0.19, 0.28]], ["ball", VOID, [0, 0.565, 0.56], [0.15, 0.05, 0.09], undefined, undefined, "eye"], ...pair((s) => spike(CREAM, [s * 0.045, 0.57, 0.6], [s * 0.05, 0.48, 0.62], 0.032, undefined, "bone")), ...glare(0xc8ff6a, 0.655, 0.565, 0.072, 0.1),
    ...both((s): Part[] => [...horn(0xb8a868, bend([s * 0.06, 0.7, 0.42], [s * 0.1, 0.84, 0.42], [s * 0.22, 0.9, 0.3], 4), 0.05, 0.03), ["ball", 0xc8ff6a, [s * 0.225, 0.91, 0.29], [0.055, 0.055, 0.055], undefined, 1.9]]),
    ["ball", 0x3c974d, [0, 0.52, -0.16], [0.42, 0.74, 0.78]], ...both((s) => horn(0xc8b070, along(13, (t) => { const a = t * 9.4 + 0.6, r = 0.31 * (1 - t * 0.86); return [s * (0.15 + 0.075 * t), 0.52 + Math.sin(a) * r, -0.16 + Math.cos(a) * r]; }), 0.065, 0.035)), ...[-0.4, 0.1, 0.6, 1.1, 1.6, 2.1, 2.6].map((a) => spike(0xa86942, [0, 0.52 + Math.sin(a) * 0.34, -0.16 + Math.cos(a) * 0.36], [0, 0.52 + Math.sin(a + 0.2) * 0.56, -0.16 + Math.cos(a + 0.2) * 0.58], 0.12)),
  ],
  "mosshara-m4": [ // a stag with fern antlers
    ["ball", 0x7a5a3c, [0, 0.4, -0.08], [0.42, 0.38, 0.62]],
    ["ball", 0x5fd068, [0, 0.52, -0.12], [0.4, 0.24, 0.56]],
    ["ball", 0x8a6a48, [0, 0.66, 0.22], [0.32, 0.36, 0.34]],
    ["ball", CREAM, [0, 0.58, 0.38], [0.18, 0.16, 0.14]],
    ...pair((s) => ["cone", 0x5fd068, [s * 0.2, 0.98, 0.14], [0.12, 0.52, 0.12], [0, 0, -s * 0.5]]),
    ...pair((s) => ["cone", 0x8fdc7a, [s * 0.34, 0.92, 0.14], [0.1, 0.32, 0.1], [0, 0, -s * 1.3]]),
    ...eyes(0.7, 0.36, 0.11, 0.08),
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.13, 0.13, 0.12], [0.1, 0.28, 0.1]]),
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.13, 0.13, -0.26], [0.1, 0.28, 0.1]]),
  ],
  "mosshara-m4b": [ // a space goat unicorn: beard, one glowing horn, a planet's ring around it and stars
    ["ball", CREAM, [0, 0.42, -0.14], [0.42, 0.4, 0.62]],
    ["ball", 0x5fd068, [0, 0.52, -0.18], [0.4, 0.26, 0.5]],
    ["ring", 0xb79cff, [0, 0.42, -0.14], [0.88, 0.5, 0.94], [0.12, 0, 0.3], 1],
    ["ball", CREAM, [0, 0.58, 0.12], [0.26, 0.36, 0.28], [0.4, 0, 0]],
    ["ball", CREAM, [0, 0.76, 0.22], [0.34, 0.34, 0.36]],
    ["ball", 0xe6d2c4, [0, 0.67, 0.39], [0.2, 0.18, 0.22]],
    ["ball", 0xff9ac0, [0, 0.7, 0.49], [0.09, 0.05, 0.05]],
    ["cone", 0x5fd068, [0, 0.49, 0.38], [0.15, 0.28, 0.12], [Math.PI, 0, 0]],
    ...pair((s) => ["ball", 0xe6d2c4, [s * 0.25, 0.78, 0.16], [0.26, 0.1, 0.13], [0, 0, -s * 0.35]]),
    ["ball", 0x5fd068, [0, 0.92, 0.14], [0.2, 0.16, 0.24]],
    ["cone", 0xffb866, [0, 1.06, 0.26], [0.13, 0.36, 0.13], [0.3, 0, 0], 1.5],
    ...eyes(0.79, 0.37, 0.11, 0.09),
    ...[-0.32, 0.06].flatMap((z) => pair((s) => ["tube", CREAM, [s * 0.13, 0.2, z], [0.1, 0.28, 0.1]])),
    ...[-0.32, 0.06].flatMap((z) => pair((s) => ["tube", 0x3f8f4a, [s * 0.13, 0.05, z], [0.13, 0.1, 0.13]])),
    ["cone", 0x5fd068, [0, 0.62, -0.46], [0.13, 0.28, 0.13], [-0.5, 0, 0]],
    ["gem", 0xfff27a, [-0.38, 0.98, 0], [0.1, 0.14, 0.1], undefined, 1.5],
    ["gem", 0xfff27a, [0.4, 1.06, -0.1], [0.07, 0.1, 0.07], undefined, 1.5],
  ],
  "mosshara-m6": [ // a tree giant
    ["tube", 0x7a5a3c, [0, 0.36, 0], [0.46, 0.56, 0.42]],
    ["ball", 0x3f8f4a, [0, 0.84, -0.04], [0.86, 0.5, 0.74]],
    ["ball", 0x5fd068, [0.08, 1.02, 0], [0.54, 0.34, 0.5]],
    ["ball", 0x5fd068, [-0.3, 0.78, 0.16], [0.34, 0.26, 0.32]],
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.36, 0.36, 0.08], [0.16, 0.48, 0.16], [0.2, 0, s * 0.35]]),
    ...pair((s) => ["ball", 0x5fd068, [s * 0.44, 0.14, 0.14], [0.22, 0.2, 0.22]]),
    ...pair((s) => ["box", 0x5a3f2a, [s * 0.15, 0.06, 0.04], [0.22, 0.13, 0.32]]),
    ...pair((s) => ["ball", 0xfff27a, [s * 0.11, 0.46, 0.21], [0.1, 0.12, 0.06], undefined, 1.5]),
    ["ball", 0xff9ac0, [0.3, 0.98, 0.24], [0.13, 0.13, 0.13]],
  ],

  // Nocthra: dusk violets with pale eyes
  "nocthra-m1": [ // a shadow that got up and kept the claws
    ["ball", 0x772db2, [0, 0.62, 0.04], [0.44, 0.38, 0.38]], ...limb(0x772db2, bend([0, 0.74, 0], [0.02, 1.06, -0.02], [0.26, 1.04, -0.16], 5), 0.28, 0.06), ["ball", VOID, [0, 0.6, 0.14], [0.31, 0.24, 0.24]], ...glare(0xff8ae0, 0.64, 0.25, 0.085, 0.135), ...[-0.08, -0.03, 0.03, 0.08].map((x, i) => spike(0xff8ae0, [x, 0.535, 0.245], [x, 0.49 - 0.015 * (i % 2), 0.245], 0.028, 1.4)),
    ["ball", 0x742ab2, [0, 0.36, -0.02], [0.32, 0.4, 0.28]], ...limb(0x742ab2, bend([0, 0.24, -0.04], [0.04, 0.04, 0], [-0.24, 0.06, -0.3], 5), 0.26, 0.05), ...around(6, (a, i) => spike(0x742ab2, [Math.sin(a) * 0.1, 0.26, Math.cos(a) * 0.1], [Math.sin(a) * 0.26, 0.02 + 0.06 * (i % 2), Math.cos(a) * 0.24], 0.13)),
    ...both((s): Part[] => [...limb(0x772db2, bend([s * 0.14, 0.46, 0], [s * 0.42, 0.52, -0.02], [s * 0.38, 0.28, 0.24], 5), 0.13, 0.08), ...claws(0xd8c8ff, [s * 0.38, 0.27, 0.26], 0.15, 0.6)]), ["ring", 0xc76bff, [0, 0.025, 0], [0.66, 0.3, 0.66], undefined, 1],
  ],
  "nocthra-m2": [ // a crab in plates of night, with one claw that's all it needs
    ["ball", 0x853dbb, [0, 0.28, 0.04], [0.7, 0.3, 0.52]], ["ball", 0x5c228b, [0, 0.38, -0.02], [0.84, 0.32, 0.62]], ["ball", 0x762fb2, [0, 0.47, -0.06], [0.6, 0.26, 0.46]], ...[-1.3, -0.85, -0.42, 0, 0.42, 0.85, 1.3].map((a) => spike(0xd59cff, [Math.sin(a) * 0.36, 0.4, -0.02 + Math.cos(a) * 0.25], [Math.sin(a) * 0.52, 0.47, -0.02 + Math.cos(a) * 0.4], 0.085, undefined, "bone")), ...crest(0x5c228b, [[-0.2, 0.54, -0.1], [0, 0.57, -0.08], [0.2, 0.54, -0.1]], 0.24, 0.14, 0.5), ...glare(0xff8ae0, 0.275, 0.285, 0.12, 0.14),
    ...both((s): Part[] => { const k = s > 0 ? 1.4 : 0.8; return [...limb(0x853dbb, [[s * 0.3, 0.3, 0.12], [s * 0.54, 0.38, 0.12], [s * 0.5, 0.42, 0.3]], 0.13, 0.12 * k), ["ball", 0x772db2, [s * 0.5, 0.44, 0.36], [0.24 * k, 0.26 * k, 0.24 * k]], ...horn(0xac57e5, bend([s * 0.5 + 0.07 * s * k, 0.5, 0.42], [s * 0.5 + 0.12 * s * k, 0.44 + 0.22 * k, 0.6], [s * 0.38, 0.46 + 0.05 * k, 0.42 + 0.24 * k]), 0.15 * k, 0.03), ...horn(0x5c228b, bend([s * 0.44, 0.38, 0.44], [s * 0.4, 0.33, 0.58], [s * 0.38, 0.42, 0.4 + 0.22 * k], 4), 0.1 * k, 0.025),
      ...[-0.2, -0.04, 0.12].flatMap((z) => horn(0x853dbb, [[s * 0.3, 0.26, z], [s * 0.56, 0.36, z - 0.05], [s * 0.62, 0.0, z - 0.03]], 0.085, 0.025))]; }), ["ball", 0xffd27a, [0, 0.605, 0.1], [0.1, 0.05, 0.09], undefined, 1.7],
  ],
  "nocthra-m4": [ // a horned owl with the moon on its chest, wrapped in its own wings
    ...raptor(0x762fb2, 0x853dbb, 0x5c228b, 0xffd27a, 0xd8c8a0, 0.62), ["ball", 0x762fb2, [0, 0.88, 0.1], [0.38, 0.3, 0.32]], ["ball", 0xb370dc, [0, 0.88, 0.2], [0.32, 0.22, 0.16]], ...horn(0xffc45a, bend([0, 0.9, 0.26], [0, 0.9, 0.36], [0, 0.78, 0.36], 4), 0.075, 0.02), ...glare(0xffd27a, 0.91, 0.27, 0.085, 0.14), ...pair((s) => spike(0x762fb2, [s * 0.12, 0.98, 0.1], [s * 0.26, 1.24, 0.0], 0.13, undefined, "skin")),
    ["ring", 0xffd27a, [0, 0.54, 0.22], [0.2, 0.8, 0.2], [1.3, 0, 0], 1.7], ["ball", VOID, [0.02, 0.55, 0.225], [0.15, 0.15, 0.04], undefined, undefined, "eye"],
  ],
  "nocthra-m6": [ // a tortoise carrying an eclipse
    ["ball", 0x432a85, [0, 0.42, -0.06], [0.92, 0.6, 0.86]],
    ["tube", 0x7a52d8, [0, 0.24, -0.06], [0.98, 0.1, 0.92]],
    ["ball", INK, [0, 0.82, -0.08], [0.34, 0.34, 0.34]],
    ["ring", 0xffb866, [0, 0.82, -0.08], [0.46, 0.5, 0.46], [1.2, 0, 0], 1.8],
    ["ball", 0x9b6bff, [0, 0.36, 0.5], [0.34, 0.32, 0.32]],
    ...eyes(0.42, 0.63, 0.1, 0.08),
    ...[-1, 1].flatMap((s) => [-0.34, 0.24].map((z): Part => ["tube", 0x7a52d8, [s * 0.3, 0.09, z], [0.2, 0.2, 0.2]])),
  ],

  // 2nd century, Cindra
  "cindra-match": [ // a stick fiend that lights matches as long as itself, and throws them
    ["ball", 0xa8703e, [0, 0.42, -0.02], [0.2, 0.36, 0.18]], ["ball", 0xb8281e, [0, 0.78, 0.04], [0.32, 0.34, 0.31]], ["ball", 0xb8281e, [0, 0.67, 0.12], [0.2, 0.14, 0.18]], ["ball", VOID, [0, 0.675, 0.195], [0.15, 0.04, 0.06], undefined, undefined, "eye"], ...glare(0xffc45a, 0.8, 0.18, 0.075, 0.11),
    ...limb(0xa8703e, [[0, 0.52, 0], [0, 0.66, 0.02]], 0.1, 0.1), ...flame(0xffa040, [0, 0.92, -0.02], 0.34, 0.16),
    ...both((s): Part[] => [...limb(0xa8703e, [[s * 0.05, 0.32, 0], [s * 0.2, 0.24, 0.12], [s * 0.15, 0.05, 0]], 0.09, 0.075), ["ball", 0x692326, [s * 0.15, 0.04, 0.05], [0.12, 0.08, 0.2]]]),
    ...limb(0xa8703e, [[0.06, 0.54, 0], [0.26, 0.42, 0.02], [0.37, 0.56, 0.14]], 0.09, 0.075), ...limb(0xa8703e, [[-0.06, 0.54, 0], [-0.27, 0.44, -0.02], [-0.3, 0.24, 0.16]], 0.09, 0.075), ...claws(CREAM, [-0.3, 0.22, 0.18], 0.11, 0.7),
    ...strand(0xc9a06a, [[0.3, 0.06, 0.2], [0.46, 1.06, 0.08]], 0.05, 0.05, "metal"), ["ball", 0xa81d12, [0.468, 1.1, 0.075], [0.13, 0.18, 0.13]], ...flame(0xffc45a, [0.47, 1.14, 0.07], 0.27, 0.12),
  ],
  "cindra-toad": [ // a horned toad with three craters on its back, about to go off
    ["ball", 0xa82c1f, [0, 0.3, -0.08], [0.78, 0.44, 0.7]], ["ball", 0xe08a50, [0, 0.2, 0.08], [0.62, 0.26, 0.5]], ["ball", 0xa8301f, [0, 0.4, 0.24], [0.6, 0.28, 0.4]], ["ball", VOID, [0, 0.32, 0.38], [0.48, 0.055, 0.14], undefined, undefined, "eye"], ["ball", 0xff8a30, [0, 0.318, 0.42], [0.34, 0.022, 0.08], undefined, 1.8],
    ...both((s): Part[] => [["ball", 0xa8301f, [s * 0.18, 0.54, 0.26], [0.24, 0.12, 0.22], [0, 0, s * 0.35]], spike(0x52212a, [s * 0.2, 0.56, 0.22], [s * 0.34, 0.76, 0.1], 0.1), spike(0x52212a, [s * 0.3, 0.44, 0.2], [s * 0.48, 0.52, 0.12], 0.1),
      ...limb(0xa82b22, [[s * 0.3, 0.3, 0.1], [s * 0.48, 0.24, 0.16], [s * 0.42, 0.06, 0.3]], 0.18, 0.11), ...claws(CREAM, [s * 0.42, 0.05, 0.32], 0.14, 0.3), ["ball", 0xa82b22, [s * 0.36, 0.24, -0.24], [0.26, 0.36, 0.44], [0.4, 0, 0]], ["ball", 0x692326, [s * 0.44, 0.05, -0.1], [0.2, 0.09, 0.34]]]),
    ...glare(0xffc45a, 0.485, 0.385, 0.17, 0.14),
    ...([[0, 0.5, -0.2, 0.36, 0.3], [-0.26, 0.42, -0.14, 0.26, 0.2], [0.27, 0.42, -0.18, 0.26, 0.22]] as const).flatMap(([x, y, z, w, h]): Part[] => [["cone", 0x52212a, [x, y + h * 0.3, z], [w, h * 1.3, w], [0, 0, -x * 0.9]], ["tube", 0xff8a30, [x * 1.22, y + h * 0.76, z], [w * 0.42, 0.06, w * 0.42], [0, 0, -x * 0.9], 2], ...flame(0xffa040, [x * 1.25, y + h * 0.8, z], h * 0.9, w * 0.4)]),
  ],
  "cindra-boar": [ // a charging boar with a mane of embers
    ["ball", 0x7a2a22, [0, 0.4, -0.12], [0.58, 0.54, 0.8]],
    ["ball", 0xa03a2a, [0, 0.42, 0.28], [0.46, 0.46, 0.42]],
    ["tube", 0xe0806a, [0, 0.35, 0.52], [0.24, 0.12, 0.2], [Math.PI / 2, 0, 0]],
    ...pair((s) => ["ball", INK, [s * 0.05, 0.35, 0.59], [0.05, 0.07, 0.03]]),
    ...pair((s) => ["cone", CREAM, [s * 0.2, 0.38, 0.5], [0.09, 0.28, 0.09], [0.3, 0, -s * 0.5]]),
    ...pair((s) => ["cone", 0x7a2a22, [s * 0.17, 0.7, 0.2], [0.14, 0.2, 0.08], [0, 0, -s * 0.4]]),
    ...eyes(0.5, 0.45, 0.14, 0.08),
    ...[0.1, -0.1, -0.3].map((z, i): Part => ["cone", 0xffb866, [0, 0.76 - i * 0.05, z], [0.14, 0.34 - i * 0.05, 0.2], [-0.6, 0, 0], 1.5]),
    ...[-0.36, 0.14].flatMap((z) => pair((s) => ["tube", 0x5a1a16, [s * 0.18, 0.1, z], [0.13, 0.22, 0.13]])),
  ],
  "cindra-rooster": [ // a rooster whose tail is chili peppers
    ["ball", 0xff7a4c, [0, 0.4, -0.02], [0.52, 0.5, 0.6]],
    ["tube", 0xff7a4c, [0, 0.66, 0.16], [0.24, 0.36, 0.24], [0.2, 0, 0]],
    ["ball", 0xffb27a, [0, 0.84, 0.2], [0.3, 0.3, 0.3]],
    ...[-0.08, 0.04, 0.16].map((z, i): Part => ["cone", 0xd9222f, [0, 1.02 - Math.abs(i - 1) * 0.04, z + 0.12], [0.08, 0.2, 0.12]]),
    ["cone", 0xffd166, [0, 0.83, 0.4], [0.11, 0.2, 0.09], [Math.PI / 2, 0, 0]],
    ["ball", 0xd9222f, [0, 0.7, 0.36], [0.1, 0.16, 0.07]],
    ...eyes(0.88, 0.32, 0.1, 0.07),
    ...[-0.5, 0, 0.5].map((a): Part => ["cone", 0xd9222f, [a * 0.36, 0.72, -0.4], [0.17, 0.62, 0.14], [-0.7, 0, -a * 0.9]]),
    ...[-0.5, 0, 0.5].map((a): Part => ["tube", 0x5fd068, [a * 0.2, 0.48, -0.26], [0.09, 0.12, 0.09], [-0.7, 0, -a * 0.9]]),
    ...pair((s) => ["ball", 0xd9432c, [s * 0.27, 0.42, -0.04], [0.12, 0.32, 0.42]]),
    ...pair((s) => ["tube", 0xffd166, [s * 0.12, 0.09, 0.04], [0.06, 0.2, 0.06]]),
    ...pair((s) => ["box", 0xffd166, [s * 0.12, 0.02, 0.1], [0.14, 0.04, 0.2]]),
  ],
  "cindra-bull": [ // a bull with a crater on its back
    ["ball", 0x5a2430, [0, 0.46, -0.1], [0.8, 0.62, 0.86]],
    ["cone", 0x8a2a1e, [0, 0.84, -0.18], [0.6, 0.42, 0.6]],
    ["tube", 0xffb866, [0, 0.98, -0.18], [0.24, 0.12, 0.24], undefined, 1.7],
    ["ball", 0x7a2f38, [0, 0.52, 0.36], [0.44, 0.44, 0.4]],
    ["ball", 0xe0a08a, [0, 0.4, 0.52], [0.32, 0.22, 0.2]],
    ["ring", 0xffd166, [0, 0.33, 0.62], [0.16, 0.3, 0.16], [Math.PI / 2, 0, 0]],
    ...pair((s) => ["cone", CREAM, [s * 0.34, 0.78, 0.36], [0.13, 0.4, 0.13], [0, 0, -s * 0.7]]),
    ...eyes(0.6, 0.53, 0.13, 0.09),
    ...pair((s) => ["box", 0xff7a4c, [s * 0.34, 0.5, 0.06], [0.04, 0.05, 0.4], [0.4, 0, 0], 1.3]),
    ...[-0.34, 0.16].flatMap((z) => pair((s) => ["tube", 0x3a1620, [s * 0.24, 0.11, z], [0.18, 0.24, 0.18]])),
  ],
  "cindra-phoenix": [ // a bird with a comet's tail, wings up
    ["ball", 0xff5a3c, [0, 0.46, 0.02], [0.36, 0.48, 0.38]],
    ["ball", 0xffb866, [0, 0.42, 0.14], [0.24, 0.34, 0.22], undefined, 1.2],
    ["ball", 0xff7a4c, [0, 0.8, 0.1], [0.28, 0.28, 0.28]],
    ["cone", 0xffd166, [0, 0.79, 0.29], [0.1, 0.18, 0.08], [Math.PI / 2, 0, 0]],
    ...eyes(0.83, 0.22, 0.09, 0.07),
    ...[-0.4, 0, 0.4].map((a): Part => ["cone", 0xffd166, [a * 0.18, 1.04, 0.02], [0.07, 0.26, 0.07], [-0.3, 0, -a], 1.5]),
    ...pair((s) => ["cone", 0xd9432c, [s * 0.4, 0.68, -0.06], [0.3, 0.72, 0.07], [0, 0, -s * 0.75]]),
    ...pair((s) => ["cone", 0xff7a4c, [s * 0.44, 0.5, -0.04], [0.26, 0.58, 0.06], [0, 0, -s * 1.25]]),
    ...pair((s) => ["cone", 0xffb866, [s * 0.36, 0.72, 0], [0.14, 0.56, 0.05], [0, 0, -s * 0.75], 1.3]),
    ["cone", 0xffb866, [0, 0.2, -0.3], [0.24, 0.7, 0.16], [-2.1, 0, 0], 1.5],
    ...pair((s) => ["cone", 0xff5fa2, [s * 0.14, 0.18, -0.28], [0.14, 0.6, 0.1], [-2.1, 0, s * 0.35], 1.2]),
    ...pair((s) => ["cone", 0xffd166, [s * 0.09, 0.1, 0.06], [0.08, 0.2, 0.08], [Math.PI, 0, 0]]),
  ],
  "cindra-rhino": [ // a rhino in rock armor with a sun between its shoulders
    ["ball", 0xb8432c, [0, 0.42, -0.12], [0.84, 0.62, 0.9]],
    ["ball", 0x6e2018, [0, 0.54, -0.2], [0.88, 0.5, 0.6]],
    ["ball", 0xffd166, [0, 0.88, -0.18], [0.3, 0.3, 0.3], undefined, 1.8],
    ...Array.from({ length: 7 }, (_, i): Part => {
      const a = ((i - 3) / 7) * Math.PI * 1.5;
      return ["cone", 0xffb866, [Math.sin(a) * 0.25, 0.88 + Math.cos(a) * 0.25, -0.18], [0.08, 0.16, 0.06], [0, 0, -a], 1.5];
    }),
    ["ball", 0xc9563a, [0, 0.46, 0.38], [0.46, 0.42, 0.52]],
    ["cone", CREAM, [0, 0.72, 0.58], [0.18, 0.46, 0.18], [0.35, 0, 0]],
    ["cone", CREAM, [0, 0.7, 0.38], [0.11, 0.2, 0.11], [0.2, 0, 0]],
    ...pair((s) => ["cone", 0xb8432c, [s * 0.2, 0.7, 0.2], [0.13, 0.2, 0.08], [0, 0, -s * 0.4]]),
    ...eyes(0.52, 0.56, 0.16, 0.08),
    ...[-0.4, 0.14].flatMap((z) => pair((s) => ["tube", 0x8a2a1e, [s * 0.26, 0.12, z], [0.22, 0.26, 0.22]])),
  ],

  // 2nd century, Vitrix
  "vitrix-shrimp": [ // a mantis shrimp: two loaded fists, and the current that fires them
    ...limb(0x2f6fd8, along(7, (t) => [0, 0.16 + 0.6 * t - 0.1 * Math.sin(t * 3.1), -0.4 + 0.5 * Math.sin(t * 1.9)]), 0.26, 0.28), ...[0.12, 0.3, 0.48, 0.66].map((t): Part => ["tube", 0x5fb0ff, [0, 0.16 + 0.6 * t - 0.08 * Math.sin(t * 3.1), -0.4 + 0.5 * Math.sin(t * 1.9)], [0.31, 0.05, 0.3], [0.8 - t * 0.7, 0, 0], undefined, "ceramic"]),
    ["ball", 0x3a80e8, [0, 0.82, 0.14], [0.27, 0.24, 0.32]], ["ball", 0x2656b8, [0, 0.74, 0.24], [0.18, 0.14, 0.16]], ...glare(0xfff27a, 0.85, 0.265, 0.09, 0.12), ...both((s): Part[] => [
      ...limb(0x2f6fd8, [[s * 0.1, 0.62, 0.12], [s * 0.34, 0.66, 0.08], [s * 0.36, 0.42, 0.2]], 0.11, 0.1), ["ball", 0xff8a5c, [s * 0.34, 0.5, 0.34], [0.19, 0.3, 0.2], [0.5, 0, 0]], ["ball", 0xfff27a, [s * 0.34, 0.6, 0.43], [0.09, 0.09, 0.05], undefined, 1.9], ...horn(0xbfeaff, [[s * 0.34, 0.38, 0.3], [s * 0.33, 0.28, 0.42], [s * 0.3, 0.3, 0.54]], 0.06, 0.02),
      ...strand(0xfff27a, [[s * 0.07, 0.92, 0.2], [s * 0.2, 1.06, 0.16], [s * 0.2, 1.14, 0.06], [s * 0.38, 1.2, -0.06]], 0.024, 0.01, undefined, 1.8), ...[0, 1, 2].flatMap((i) => horn(0x5fb0ff, [[s * 0.08, 0.24 + i * 0.07, -0.18 + i * 0.09], [s * 0.26, 0.2 + i * 0.05, -0.14 + i * 0.1], [s * 0.28, 0.0, -0.1 + i * 0.13]], 0.05, 0.015)),
      ["ball", 0x2656b8, [s * 0.14, 0.24, -0.6], [0.16, 0.36, 0.075], [-1.1, 0, -s * 0.7], undefined, "skin"]]), ["ball", 0x3a80e8, [0, 0.26, -0.64], [0.16, 0.36, 0.075], [-1.1, 0, 0], undefined, "skin"], ...crest(0xbfeaff, [[0, 0.94, 0.1], [0, 0.86, 0.0], [0, 0.72, -0.02]], 0.2, 0.09, 0.9),
  ],
  "vitrix-seal": [ // a leopard seal with teeth of ice, inside a shield of frozen light
    ...limb(0x3a64a8, along(7, (t) => [0, 0.2 + 0.52 * t ** 2.2, -0.5 + 0.68 * t]), 0.24, 0.3), ["ball", 0x3a64a8, [0, 0.3, -0.12], [0.46, 0.4, 0.56]], ...limb(0xbfdcf8, [[0, 0.24, 0.1], [0, 0.4, 0.2], [0, 0.6, 0.26]], 0.26, 0.17), ...jaws(0x46699f, 0xbfdcf8, 0x7ff2ff, [0, 0.8, 0.22], 1.08, 1.05),
    ...both((s): Part[] => [...limb(0x325aa8, bend([s * 0.17, 0.32, 0.04], [s * 0.44, 0.34, 0.02], [s * 0.42, 0.05, 0.24], 4), 0.16, 0.13), ...claws(0xbfeaff, [s * 0.42, 0.05, 0.28], 0.14, 0.3), ["ball", 0x325aa8, [s * 0.13, 0.17, -0.62], [0.16, 0.34, 0.075], [-1.5, 0, -s * 0.5], undefined, "skin"], spike(CREAM, [s * 0.055, 0.74, 0.5], [s * 0.065, 0.5, 0.52], 0.05, undefined, "bone")]),
    ...crest(0x8fd8ff, [[0, 0.9, 0.14], [0, 0.74, 0.04], [0, 0.58, -0.08], [0, 0.5, -0.24]], 0.26, 0.11, 0.8, undefined, "crystal"), ["hoop", 0x7ff2ff, [0, 0.52, -0.02], [1.16, 1.6, 1.16], [1.35, 0, 0.35], 1.4], ["hoop", 0xbfeaff, [0, 0.52, -0.02], [1.16, 1.2, 1.16], [0.35, 0, -0.4], 1.1],
  ],
  "vitrix-heron": [ // a heron that watches the stars: long lines, layered feathers, and a brass telescope at its eye
    ["ball", 0x2f6fd8, [0, 0.56, -0.08], [0.36, 0.34, 0.56], [0.25, 0, 0]], ["ball", 0xc8dcff, [0, 0.56, 0.08], [0.26, 0.28, 0.3]],
    ...strand(0xb4cdfa, [[0, 0.62, 0.1], [0, 0.74, 0.22], [0, 0.86, 0.2], [0, 0.97, 0.08], [0, 1.08, 0.08]], 0.17, 0.12, "skin"),
    ["ball", 0xc8dcff, [0, 1.12, 0.13], [0.2, 0.2, 0.27]],
    // wings: three rows, each shorter and darker than the one under it
    ...pair((s) => ["ball", 0x3a7ae8, [s * 0.18, 0.62, -0.04], [0.12, 0.26, 0.36], [0.3, 0, s * 0.2]]),
    ...[0, 1, 2].flatMap((row) => Array.from({ length: 5 - row }, (_, i) => i).flatMap((i) => pair((s): Part =>
      ["ball", [0x1b3f9e, 0x2c6ad8, 0x57a4ff][row], [s * (0.2 + row * 0.022), 0.5 + row * 0.075 - i * 0.012, -0.12 - i * 0.075 + row * 0.07], [0.035, 0.105, 0.34 - row * 0.06], [0.42 + i * 0.07, s * 0.12, s * 0.12], undefined, "cloth"]))),
    // tail and crest
    ...[-0.24, 0, 0.24].map((a, i): Part => ["ball", i % 2 ? 0x57a4ff : 0x1b3f9e, [a * 0.3, 0.4, -0.45], [0.075, 0.035, 0.36], [0.5, a, 0], undefined, "cloth"]),
    ...[0, 1, 2].map((i): Part => ["ball", [0x2c6ad8, 0x57a4ff, 0x1b3f9e][i], [0, 1.2 - i * 0.03, -0.08 - i * 0.02], [0.035, 0.05, 0.34 - i * 0.05], [0.45 - i * 0.3, 0, 0], undefined, "cloth"]),
    ["ball", 0x5ff0ff, [0, 1.275, -0.235], [0.04, 0.04, 0.04], undefined, 1.8],
    // beak
    ["cone", 0xffa94a, [0, 1.09, 0.44], [0.075, 0.42, 0.06], [Math.PI / 2 + 0.08, 0, 0], undefined, "ceramic"],
    ...eyes(1.15, 0.225, 0.082, 0.075),
    // the telescope: brass, with a cold lens
    ["tube", 0x3a2f5c, [0.105, 1.17, 0.31], [0.12, 0.18, 0.12], [Math.PI / 2 - 0.1, 0, 0], undefined, "metal"], ["tube", 0xffc25e, [0.105, 1.185, 0.45], [0.15, 0.16, 0.15], [Math.PI / 2 - 0.1, 0, 0], undefined, "metal"],
    ["ring", 0xffb45e, [0.105, 1.178, 0.385], [0.155, 0.3, 0.155], [Math.PI / 2 - 0.1, 0, 0], undefined, "metal"], ["ring", 0xffd98a, [0.105, 1.194, 0.53], [0.165, 0.34, 0.165], [Math.PI / 2 - 0.1, 0, 0], undefined, "metal"],
    ["ball", 0x5ff0ff, [0.105, 1.194, 0.525], [0.135, 0.135, 0.05], [-0.1, 0, 0], 1.7], ["ball", 0xffb45e, [0.105, 1.245, 0.33], [0.035, 0.035, 0.035], undefined, 1.6],
    // legs with knees, and long toes
    ...pair((s) => ["ball", 0x24407e, [s * 0.09, 0.4, -0.05], [0.1, 0.16, 0.12]]),
    ...[-1, 1].flatMap((s): Part[] => [...strand(0xe08a3c, [[s * 0.09, 0.4, -0.05], [s * 0.1, 0.21, -0.1], [s * 0.1, 0.02, 0.0]], 0.036, 0.03, "metal"), ["ball", 0xe08a3c, [s * 0.1, 0.21, -0.1], [0.055, 0.055, 0.055]],
      ...[-0.5, 0, 0.5].map((a): Part => ["cone", 0xe08a3c, [s * 0.1 + Math.sin(a) * 0.07, 0.018, 0.0 + Math.cos(a) * 0.07], [0.035, 0.16, 0.03], [Math.PI / 2, a, 0]])]),
    ...[0.32, 0.55].map((r): Part => ["hoop", 0x40e5d0, [0, 0.012, 0], [r * 1.4, 1, r * 1.4], undefined, 0.9]),
  ],
  "vitrix-eel": [ // an eel rising in an S out of a whirlpool
    ["ring", 0x3de0d0, [0, 0.06, 0], [0.9, 0.7, 0.9], undefined, 1.1],
    ["ring", 0x4da3ff, [0, 0.12, 0], [0.62, 0.7, 0.62], undefined, 1.1],
    ...Array.from({ length: 7 }, (_, i): Part => {
      const t = i / 6;
      return ["ball", i % 2 ? 0x2f7bd6 : 0x2564b5, [Math.sin(t * 5) * 0.2, 0.1 + t * 0.62, Math.cos(t * 4) * 0.1 - 0.08], [0.36 - t * 0.06, 0.24, 0.34 - t * 0.04]];
    }),
    ["ball", 0x4da3ff, [-0.16, 0.86, 0.14], [0.36, 0.3, 0.46]],
    ["ball", 0xd8f0ff, [-0.16, 0.78, 0.2], [0.28, 0.14, 0.36]],
    ...eyes(0.92, 0.32, 0.11, 0.09).map(([shape, color, [x, y, z], ...rest]): Part => [shape, color, [x - 0.16, y, z], ...rest]),
    ["cone", 0x3de0d0, [-0.16, 1.05, 0], [0.08, 0.3, 0.3], [-0.5, 0, 0]],
    ...pair((s) => ["cone", 0x3de0d0, [-0.16 + s * 0.22, 0.84, 0.04], [0.14, 0.26, 0.06], [0, 0, -s * 1.3]]),
  ],
  "vitrix-kraken": [ // a kraken with glasses, reading
    ["ball", 0x3b6fd6, [0, 0.72, -0.08], [0.62, 0.7, 0.6]],
    ["cone", 0x2f55b0, [0, 1.06, -0.14], [0.44, 0.3, 0.44]],
    ...eyes(0.66, 0.2, 0.14, 0.12),
    ...pair((s) => ["ring", 0xffd166, [s * 0.14, 0.66, 0.24], [0.24, 0.3, 0.24], [Math.PI / 2, 0, 0]]),
    ["box", 0xffd166, [0, 0.67, 0.25], [0.06, 0.02, 0.02]],
    ...[-2.3, -1.5, -0.75, 0.75, 1.5, 2.3].flatMap((a): Part[] => [
      ["tube", 0x2f55b0, [Math.sin(a) * 0.28, 0.3, Math.cos(a) * 0.22 - 0.06], [0.15, 0.4, 0.15], [Math.cos(a) * -0.5, 0, Math.sin(a) * 0.6]],
      ["ball", 0x6fa8ea, [Math.sin(a) * 0.46, 0.1, Math.cos(a) * 0.36 - 0.06], [0.24, 0.15, 0.24]],
    ]),
    ...pair((s) => ["box", 0xd9432c, [s * 0.15, 0.33, 0.4], [0.3, 0.03, 0.34], [0.7, 0, s * 0.18]]),
    ...pair((s) => ["box", CREAM, [s * 0.14, 0.355, 0.41], [0.27, 0.03, 0.3], [0.7, 0, s * 0.18]]),
  ],

  // 2nd century, Mosshara
  "mosshara-cub": [ // a young wolf of the grove, with clover for a mane
    ...prowler(0x806746, 0xa88651, 0x48392a), ...jaws(0x8e724e, 0xa88a5c, 0xc8ff6a, [0, 0.7, 0.4], 0.95, 1.1), ...pair((s) => spike(0x806746, [s * 0.09, 0.78, 0.35], [s * 0.15, 1.0, 0.28], 0.13, undefined, "skin", 0.09)),
    ...[-1.9, -1.25, -0.62, 0, 0.62, 1.25, 1.9].flatMap((a, i): Part[] => [["ball", i % 2 ? 0x3fa84c : 0x4fae4a, [Math.sin(a) * 0.2, 0.64 + Math.cos(a) * 0.18, 0.2], [0.17, 0.3, 0.05], [-0.7, 0, -a]], ["ball", 0x3c974d, [Math.sin(a) * 0.19, 0.58 + Math.cos(a) * 0.17, 0.06], [0.16, 0.3, 0.05], [-0.95, 0, -a]]]),
    ...limb(0x806746, bend([0, 0.48, -0.42], [0, 0.42, -0.72], [0.06, 0.72, -0.8], 5), 0.13, 0.17), ...[-0.5, 0, 0.5].map((a): Part => ["ball", 0x4fae4a, [0.06 + a * 0.2, 0.86, -0.8], [0.14, 0.32, 0.06], [-0.1, 0, -a]]), ["ball", 0xc8ff6a, [0, 0.83, 0.42], [0.05, 0.05, 0.05], undefined, 1.8],
  ],
  "mosshara-slug": [ // a crawler with a hundred legs and a garden that grows on what it eats
    ...limb(0x97563e, along(9, (t) => [0.2 * Math.sin(t * 5.5 + 0.4) * (1 - t * 0.7), 0.17 + 0.62 * Math.max(0, t - 0.45) ** 1.15 * 1.9, -0.5 + 0.86 * t - 0.42 * Math.max(0, t - 0.7)]), 0.2, 0.27), ...[1, 2, 3, 4, 5, 6, 7].map((i): Part => { const t = i / 9; return ["ball", i % 2 ? 0xa86942 : 0xa86440, [0.2 * Math.sin(t * 5.5 + 0.4) * (1 - t * 0.7), 0.21 + 0.62 * Math.max(0, t - 0.45) ** 1.15 * 1.9, -0.52 + 0.86 * t - 0.42 * Math.max(0, t - 0.7)], [0.32, 0.22, 0.15]]; }),
    ["ball", 0xa86942, [0.02, 0.84, 0.24], [0.32, 0.25, 0.32]], ...glare(0xc8ff6a, 0.87, 0.365, 0.09, 0.12), ...both((s): Part[] => [...horn(0xe8d8a0, bend([s * 0.09, 0.77, 0.36], [s * 0.2, 0.7, 0.52], [s * 0.03, 0.66, 0.56], 5), 0.065, 0.02), ...horn(0x693b2f, bend([s * 0.08, 0.94, 0.24], [s * 0.14, 1.14, 0.26], [s * 0.32, 1.16, 0.12], 5), 0.035, 0.015),
      ...[1, 2, 3, 4, 5, 6, 7].flatMap((i) => { const t = i / 9, x = 0.2 * Math.sin(t * 5.5 + 0.4) * (1 - t * 0.7), y = 0.17 + 0.62 * Math.max(0, t - 0.45) ** 1.15 * 1.9, z = -0.5 + 0.86 * t - 0.42 * Math.max(0, t - 0.7); return horn(0xc98a50, [[x + s * 0.12, y, z], [x + s * 0.28, y + 0.07, z + 0.03], [x + s * 0.33, Math.max(0, y - 0.2), z + 0.09]], 0.05, 0.015); })]),
    ...([[0.06, 0.32, -0.36, 0.2], [0.17, 0.36, -0.2, 0.26], [0.1, 0.38, -0.04, 0.2], [-0.1, 0.62, 0.02, 0.17]] as const).flatMap(([x, y, z, w]): Part[] => [["tube", 0xd8c8a0, [x, y + 0.05, z], [0.055, 0.2, 0.055]], ["ball", 0x4fae4a, [x, y + 0.17, z], [w, w * 0.6, w]], ["ball", 0xc8ff6a, [x, y + 0.14, z], [w * 0.7, 0.05, w * 0.7], undefined, 1.5]]),
  ],
  "mosshara-squirrel": [ // a raider with a tail like a fern blade, and a seed ready to throw
    ...imp(0xa8613a, 0xc89a68, 0x452e21, 0xc8ff6a), ...pair((s) => spike(0xa8613a, [s * 0.12, 0.76, 0.04], [s * 0.2, 1.02, -0.06], 0.12, undefined, "skin")), ...pair((s) => spike(0x3fa84c, [s * 0.2, 0.99, -0.05], [s * 0.24, 1.12, -0.1], 0.05)),
    ...limb(0x975334, bend([0, 0.24, -0.12], [-0.16, 0.2, -0.62], [-0.14, 0.78, -0.4], 6), 0.13, 0.24), ...limb(0xa8613a, bend([-0.14, 0.78, -0.4], [-0.12, 1.12, -0.28], [-0.3, 1.18, -0.44], 4), 0.24, 0.08), ...[0.3, 0.48, 0.66, 0.84, 1.0].flatMap((y, i) => both((s) => [spike(i % 2 ? 0x3fa84c : 0x4fae4a, [-0.13 + s * 0.06, y, -0.44 + i * 0.015], [-0.13 + s * 0.27, y + 0.16, -0.5], 0.09)])),
    ["ball", 0xa8692c, [0.31, 0.3, 0.29], [0.2, 0.24, 0.2]], ["ball", 0x694129, [0.31, 0.4, 0.29], [0.24, 0.11, 0.24]], ["ring", 0xc8ff6a, [0.31, 0.34, 0.29], [0.215, 0.5, 0.215], undefined, 1.8], ["ball", 0x3fa84c, [0, 0.5, 0.02], [0.34, 0.09, 0.3]],
  ],
  "mosshara-newt": [ // a shaman who carries the rain on a staff
    ...hooded(0x36806a, 0xa86942, 0xc8ff6a), ...around(7, (a) => ["ball", 0x3da85a, [Math.sin(a) * 0.2, 1.0, -0.02 + Math.cos(a) * 0.2], [0.21, 0.04, 0.38], [0.32 * Math.cos(a), a, -0.0], undefined, "skin"]), ["ball", 0x3da85a, [0, 1.04, -0.02], [0.3, 0.12, 0.3]], spike(0x5fd068, [0, 1.06, -0.02], [0.06, 1.24, -0.06], 0.08),
    ...arm(0x36806a, 0x4aa080, [[0.18, 0.67, 0], [0.32, 0.54, 0.1], [0.4, 0.6, 0.24]]), ...arm(0x36806a, 0x4aa080, [[-0.18, 0.67, 0], [-0.34, 0.52, 0.08], [-0.34, 0.6, 0.28]]), ...horn(0xa86a40, [[0.44, 0.0, 0.26], [0.41, 0.36, 0.27], [0.43, 0.76, 0.26], [0.4, 1.04, 0.26]], 0.055, 0.05), ...horn(0xa86a40, bend([0.4, 1.04, 0.26], [0.42, 1.3, 0.26], [0.62, 1.16, 0.28], 5), 0.05, 0.02),
    ["ball", 0x6fe8ff, [0.6, 0.98, 0.28], [0.18, 0.2, 0.18], undefined, 1.7], ...([[-0.36, 0.78, 0.3], [-0.24, 0.92, 0.32], [-0.46, 0.96, 0.22], [0.6, 0.76, 0.28], [0.54, 0.6, 0.32]] as const).map((p): Part => ["cone", 0x6fe8ff, [...p], [0.045, 0.12, 0.045], undefined, 1.6]), ...limb(0x4aa080, bend([0, 0.16, -0.2], [0.04, 0.0, -0.56], [0.32, 0.12, -0.6], 5), 0.17, 0.05),
  ],
  "mosshara-ladybug": [ // a ladybug with solar panels for wings
    ["ball", INK, [0, 0.3, 0], [0.6, 0.44, 0.7]],
    ["ball", 0x3f8f4a, [0, 0.42, -0.06], [0.66, 0.44, 0.66]],
    ...pair((s) => ["box", 0x2a4a9a, [s * 0.36, 0.76, -0.1], [0.44, 0.03, 0.46], [0.3, 0, s * 0.45]]),
    ...pair((s) => ["box", 0x8fe8ff, [s * 0.36, 0.782, -0.1], [0.4, 0.02, 0.03], [0.3, 0, s * 0.45], 1.1]),
    ...pair((s) => ["box", 0x8fe8ff, [s * 0.36, 0.782, -0.1], [0.03, 0.02, 0.42], [0.3, 0, s * 0.45], 1.1]),
    ["ball", 0xffd166, [0, 0.72, -0.08], [0.18, 0.18, 0.18], undefined, 1.6],
    ["ball", 0x5fd068, [0, 0.36, 0.36], [0.42, 0.38, 0.3]],
    ...eyes(0.4, 0.49, 0.12, 0.1),
    ...pair((s) => ["tube", INK, [s * 0.12, 0.6, 0.42], [0.03, 0.22, 0.03], [0.2, 0, -s * 0.4]]),
    ...pair((s) => ["ball", 0xffd166, [s * 0.17, 0.71, 0.44], [0.08, 0.08, 0.08], undefined, 1.3]),
    ...[-0.16, 0.12].flatMap((z) => pair((s) => ["tube", INK, [s * 0.26, 0.08, z], [0.07, 0.18, 0.07], [0, 0, s * 0.4]])),
  ],
  "mosshara-marshal": [ // a hedgehog of brambles with a sash and a flag
    ["ball", 0x3f6f3a, [0, 0.42, -0.1], [0.7, 0.64, 0.68]],
    ...Array.from({ length: 11 }, (_, i): Part => {
      const a = (i % 4) * 0.7 - 1.05 + (i > 3 ? 0.2 : 0), back = -0.2 - Math.floor(i / 4) * 0.45;
      return ["cone", i % 2 ? 0x5fd068 : 0x2f5530, [Math.sin(a) * 0.34, 0.46 + Math.cos(a) * 0.32 * Math.cos(back), -0.1 + Math.sin(back) * 0.3], [0.13, 0.32, 0.13], [back, 0, -a]];
    }),
    ["ball", 0xe0c090, [0, 0.42, 0.2], [0.46, 0.44, 0.36]],
    ["cone", 0xe0c090, [0, 0.38, 0.42], [0.18, 0.22, 0.16], [Math.PI / 2, 0, 0]],
    ["ball", INK, [0, 0.39, 0.54], [0.08, 0.07, 0.07]],
    ...eyes(0.49, 0.36, 0.12, 0.09),
    ["box", 0xff5fa2, [0.02, 0.24, 0.34], [0.46, 0.07, 0.03], [0, 0, 0.5]],
    ["tube", 0x7a5a3c, [0.4, 0.56, 0.18], [0.04, 0.98, 0.04]],
    ["box", 0xffd166, [0.56, 0.93, 0.18], [0.3, 0.2, 0.02]],
    ["gem", 0x5fd068, [0.56, 0.93, 0.2], [0.11, 0.11, 0.04]],
    ...pair((s) => ["ball", 0x8a6a48, [s * 0.17, 0.05, 0.14], [0.2, 0.12, 0.28]]),
  ],
  "mosshara-queen": [ // a queen under a wide mushroom cap, with a small one at her side
    ["tube", CREAM, [0, 0.36, 0], [0.42, 0.5, 0.4]],
    ["cone", 0xe6d2c4, [0, 0.2, 0], [0.7, 0.4, 0.66]],
    ["ball", 0xd9417a, [0, 0.76, 0], [0.96, 0.46, 0.92]],
    ["tube", 0xffc4dc, [0, 0.65, 0], [0.86, 0.05, 0.82]],
    ...([[-0.24, 0.9, 0.2], [0.14, 0.95, 0.18], [0.34, 0.8, 0.2], [-0.06, 0.82, 0.41]] as const).map((p): Part => ["ball", CREAM, [...p], [0.15, 0.08, 0.13], [0.6, 0, 0]]),
    ...[0, 1, 2, 3, 4].map((i): Part => ["cone", 0xffd166, [Math.cos(i * 1.257) * 0.13, 1.07, Math.sin(i * 1.257) * 0.13], [0.08, 0.2, 0.08], undefined, 1]),
    ...eyes(0.48, 0.21, 0.1, 0.09),
    ...pair((s) => ["ball", 0xff9ac0, [s * 0.15, 0.4, 0.18], [0.07, 0.04, 0.03]]),
    ["tube", CREAM, [0.46, 0.1, 0.22], [0.12, 0.2, 0.12]],
    ["ball", 0x5fd068, [0.46, 0.24, 0.22], [0.3, 0.2, 0.3]],
    ["tube", CREAM, [-0.44, 0.07, 0.26], [0.09, 0.14, 0.09]],
    ["ball", 0x5fd068, [-0.44, 0.17, 0.26], [0.22, 0.15, 0.22]],
  ],
  "mosshara-bear": [ // a huge bear with a grove on its shoulders
    ["ball", 0x5a4630, [0, 0.38, -0.1], [0.94, 0.74, 0.84]],
    ["ball", 0x3f8f4a, [0, 0.6, -0.18], [0.9, 0.42, 0.72]],
    ["ball", 0x7a5f40, [0, 0.52, 0.3], [0.54, 0.48, 0.44]],
    ...pair((s) => ["ball", 0x5a4630, [s * 0.21, 0.74, 0.24], [0.17, 0.17, 0.1]]),
    ["ball", 0xd8c0a0, [0, 0.43, 0.5], [0.26, 0.2, 0.16]],
    ["ball", INK, [0, 0.48, 0.58], [0.11, 0.08, 0.06]],
    ...eyes(0.58, 0.49, 0.14, 0.08),
    ...([[-0.28, 0.86, -0.2, 0.3], [0.04, 0.94, -0.3, 0.4], [0.32, 0.86, -0.16, 0.28]] as const).flatMap(([x, y, z, h], i): Part[] => [
      ["tube", 0x5a3f2a, [x, y - 0.06, z], [0.06, 0.16, 0.06]],
      ["cone", i === 1 ? 0x5fd068 : 0x8fdc7a, [x, y + 0.1, z], [0.27, h, 0.27]],
    ]),
    ["ball", 0xff9ac0, [0.2, 0.8, 0.08], [0.09, 0.09, 0.09]],
    ...pair((s) => ["ball", 0x5a4630, [s * 0.36, 0.14, 0.22], [0.3, 0.28, 0.4]]),
    ...pair((s) => ["ball", 0x4a3826, [s * 0.32, 0.12, -0.34], [0.28, 0.24, 0.3]]),
  ],

  // 2nd century, Nocthra
  "nocthra-moth": [ // a fluffy moth with eyes on its wings
    ["ball", 0x7a52d8, [0, 0.42, 0], [0.3, 0.5, 0.3]],
    ["ball", 0xe8dcff, [0, 0.58, 0.04], [0.36, 0.22, 0.32]],
    ["ball", 0x9b6bff, [0, 0.74, 0.06], [0.34, 0.3, 0.3]],
    ...eyes(0.76, 0.2, 0.09, 0.1),
    ...pair((s) => ["cone", 0xb79cff, [s * 0.12, 0.98, 0.06], [0.1, 0.28, 0.04], [0, 0, -s * 0.5]]),
    ...pair((s) => ["ball", 0x5a3aa8, [s * 0.38, 0.62, -0.08], [0.56, 0.5, 0.06], [0, s * 0.3, s * 0.4]]),
    ...pair((s) => ["ball", 0x432a85, [s * 0.3, 0.3, -0.08], [0.4, 0.38, 0.05], [0, s * 0.3, -s * 0.4]]),
    ...pair((s) => ["ball", 0xffb866, [s * 0.4, 0.64, -0.04], [0.18, 0.18, 0.05], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.4, 0.64, -0.01], [0.09, 0.09, 0.04]]),
  ],
  "nocthra-cat": [ // a sitting cat with a crescent moon over its tail
    ["cone", 0x3a2570, [0, 0.3, -0.04], [0.56, 0.62, 0.54]],
    ["ball", 0x4a318f, [0, 0.64, 0.08], [0.48, 0.4, 0.4]],
    ...pair((s) => ["cone", 0x4a318f, [s * 0.16, 0.9, 0.06], [0.18, 0.26, 0.1], [0, 0, -s * 0.15]]),
    ...pair((s) => ["cone", 0xff9ac0, [s * 0.16, 0.88, 0.1], [0.09, 0.16, 0.05], [0, 0, -s * 0.15]]),
    ...pair((s) => ["ball", 0xfff27a, [s * 0.12, 0.66, 0.26], [0.13, 0.12, 0.06], undefined, 1.3]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.66, 0.29], [0.04, 0.1, 0.04]]),
    ["ball", 0xff9ac0, [0, 0.58, 0.28], [0.06, 0.04, 0.04]],
    ["tube", 0x3a2570, [0.34, 0.36, -0.14], [0.09, 0.5, 0.09], [0, 0, -0.4]],
    ["tube", 0x3a2570, [0.42, 0.68, -0.14], [0.08, 0.3, 0.08], [0, 0, 0.2]],
    ["ball", 0xffd166, [0.4, 0.96, -0.14], [0.2, 0.2, 0.08], undefined, 1.3],
    ...pair((s) => ["ball", 0x4a318f, [s * 0.12, 0.06, 0.2], [0.17, 0.12, 0.2]]),
  ],
  "nocthra-bat": [ // a bat drinking light through a straw
    ["ball", 0x5a3aa8, [0, 0.48, 0], [0.46, 0.5, 0.42]],
    ["ball", 0xb79cff, [0, 0.4, 0.1], [0.3, 0.32, 0.28]],
    ...pair((s) => ["cone", 0x5a3aa8, [s * 0.18, 0.86, 0], [0.22, 0.42, 0.1], [0, 0, -s * 0.3]]),
    ...pair((s) => ["cone", 0xff9ac0, [s * 0.18, 0.83, 0.04], [0.12, 0.28, 0.06], [0, 0, -s * 0.3]]),
    ...eyes(0.6, 0.19, 0.12, 0.11),
    ...pair((s) => ["cone", 0x432a85, [s * 0.44, 0.58, -0.08], [0.4, 0.62, 0.05], [0, 0, -s * 1.15]]),
    ...pair((s) => ["cone", 0x432a85, [s * 0.36, 0.36, -0.08], [0.32, 0.44, 0.05], [0, 0, -s * 2]]),
    ["tube", CREAM, [0.02, 0.4, 0.34], [0.05, 0.3, 0.05], [1.1, 0, 0]],
    ["gem", 0x3de0d0, [0.02, 0.28, 0.5], [0.2, 0.2, 0.2], undefined, 1.4],
    ...pair((s) => ["cone", 0x432a85, [s * 0.1, 0.15, 0.02], [0.08, 0.2, 0.08], [Math.PI, 0, 0]]),
  ],
  "nocthra-angler": [ // all mouth, with a lamp in front of it
    ["ball", 0x3a2570, [0, 0.42, -0.08], [0.86, 0.74, 0.82]],
    ["ball", INK, [0, 0.34, 0.24], [0.68, 0.38, 0.3]],
    ...[-0.24, -0.12, 0, 0.12, 0.24].map((x): Part => ["cone", CREAM, [x, 0.47 - Math.abs(x) * 0.2, 0.38 - Math.abs(x) * 0.2], [0.09, 0.18, 0.06], [Math.PI, 0, 0]]),
    ...[-0.18, -0.06, 0.06, 0.18].map((x): Part => ["cone", CREAM, [x, 0.22 + Math.abs(x) * 0.2, 0.38 - Math.abs(x) * 0.2], [0.09, 0.16, 0.06]]),
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.22, 0.65, 0.22], [0.17, 0.17, 0.1], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.21, 0.64, 0.275], [0.07, 0.09, 0.04]]),
    ["tube", 0x5a3aa8, [0, 0.92, 0.06], [0.05, 0.38, 0.05], [0.4, 0, 0]],
    ["tube", 0x5a3aa8, [0, 1.06, 0.28], [0.04, 0.32, 0.04], [1.5, 0, 0]],
    ["ball", 0xffb866, [0, 0.98, 0.46], [0.18, 0.18, 0.18], undefined, 1.8],
    ...pair((s) => ["cone", 0x5a3aa8, [s * 0.46, 0.4, -0.14], [0.26, 0.32, 0.06], [0, 0, -s * 1.4]]),
    ["cone", 0x5a3aa8, [0, 0.42, -0.56], [0.36, 0.34, 0.07], [Math.PI / 2, 0, 0]],
  ],
  "nocthra-raccoon": [ // a raccoon in a hood with a sack of light
    ["ball", 0x6a5f8a, [0, 0.3, 0], [0.5, 0.52, 0.46]],
    ["ball", 0x8a7fae, [0, 0.66, 0.08], [0.5, 0.42, 0.42]],
    ["cone", 0x3a2570, [0, 0.82, -0.08], [0.62, 0.5, 0.56], [-0.35, 0, 0]],
    ["ball", INK, [0, 0.67, 0.25], [0.42, 0.13, 0.12]],
    ...pair((s) => ["ball", 0xfff27a, [s * 0.11, 0.68, 0.31], [0.09, 0.09, 0.04], undefined, 1.3]),
    ["ball", CREAM, [0, 0.56, 0.28], [0.18, 0.13, 0.14]],
    ["ball", INK, [0, 0.59, 0.36], [0.07, 0.06, 0.05]],
    ...pair((s) => ["cone", 0x8a7fae, [s * 0.2, 0.9, 0.14], [0.14, 0.18, 0.08], [0, 0, -s * 0.3]]),
    ["ball", 0x7a5a3c, [0.34, 0.34, 0.16], [0.34, 0.38, 0.32]],
    ["gem", 0xffb866, [0.34, 0.56, 0.18], [0.16, 0.18, 0.16], undefined, 1.7],
    ...[0, 1, 2, 3].map((i): Part => ["ball", i % 2 ? INK : 0x8a7fae, [-0.24 - i * 0.07, 0.16 + i * 0.13, -0.24], [0.24, 0.17, 0.24], [0, 0, 0.5]]),
    ...pair((s) => ["ball", INK, [s * 0.14, 0.05, 0.1], [0.17, 0.11, 0.24]]),
  ],
  "nocthra-ferry": [ // a hooded ferryman in a crescent boat, with a lantern
    ["ball", 0x5a3f7a, [0, 0.14, 0], [1.0, 0.24, 0.46]],
    ...pair((s) => ["cone", 0x5a3f7a, [s * 0.5, 0.28, 0], [0.18, 0.42, 0.16], [0, 0, -s * 0.5]]),
    ["box", 0xffd166, [0, 0.2, 0.2], [0.72, 0.03, 0.06], undefined, 0.9],
    ["cone", 0x3a2570, [-0.06, 0.5, 0], [0.5, 0.66, 0.44]],
    ["ball", 0x432a85, [-0.06, 0.8, 0], [0.4, 0.42, 0.38]],
    ["ball", INK, [-0.06, 0.78, 0.11], [0.28, 0.3, 0.2]],
    ...pair((s) => ["ball", 0xe8dcff, [-0.06 + s * 0.06, 0.79, 0.2], [0.07, 0.09, 0.04], undefined, 1.6]),
    ["tube", 0x8a6a48, [0.26, 0.58, 0.1], [0.045, 1.02, 0.045], [0, 0, -0.16]],
    ["tube", 0x8a6a48, [0.42, 1.06, 0.1], [0.035, 0.2, 0.035], [0, 0, Math.PI / 2]],
    ["gem", 0xffb866, [0.5, 0.92, 0.1], [0.18, 0.24, 0.18], undefined, 1.9],
    ["ball", 0x432a85, [0.2, 0.5, 0.12], [0.22, 0.12, 0.14]],
    ["ring", 0x9b6bff, [0, 0.04, 0], [1.1, 0.4, 0.62], undefined, 1.2],
  ],

  // 3rd century, Cindra
  "cindra-ferret": [ // a long rearing weasel whose tail is a lit fuse
    ...limb(0xb8402a, along(7, (t) => [0.05 * Math.sin(t * 5), 0.2 + 0.1 * Math.sin(t * 3) + 0.6 * t * t, -0.42 + 0.56 * Math.sin(t * 1.6)]), 0.27, 0.21), ...limb(0xffc890, [[0, 0.42, 0.2], [0.0, 0.58, 0.235], [0, 0.72, 0.24]], 0.12, 0.12), ...jaws(0xb8402a, 0xffc890, 0xffc45a, [0, 0.86, 0.22], 0.86, 1.1),
    ...pair((s) => spike(0xa82b22, [s * 0.09, 0.92, 0.18], [s * 0.17, 1.06, 0.06], 0.12, undefined, "skin")),
    ...both((s): Part[] => [...limb(0x52212a, [[s * 0.1, 0.54, 0.14], [s * 0.24, 0.46, 0.22], [s * 0.2, 0.4, 0.38]], 0.12, 0.08), ...claws(CREAM, [s * 0.2, 0.39, 0.4], 0.1, 0.8), ["ball", 0xb8402a, [s * 0.14, 0.2, -0.22], [0.18, 0.26, 0.28]], ["ball", 0x52212a, [s * 0.18, 0.045, -0.1], [0.14, 0.09, 0.26]], ...claws(CREAM, [s * 0.18, 0.04, 0.01], 0.09, 0.4)]),
    ...limb(0x692326, bend([0, 0.2, -0.42], [0.1, 0.1, -0.7], [0.36, 0.42, -0.6]), 0.13, 0.08), ...strand(0xc9a06a, bend([0.36, 0.42, -0.6], [0.56, 0.68, -0.52], [0.42, 0.94, -0.46]), 0.045, 0.04, "metal"),
    ["ball", 0xffe08a, [0.42, 0.97, -0.46], [0.1, 0.1, 0.1], undefined, 2.4], ...around(6, (a) => spike(0xffa040, [0.42 + Math.sin(a) * 0.05, 0.97 + Math.cos(a) * 0.05, -0.46], [0.42 + Math.sin(a) * 0.17, 0.97 + Math.cos(a) * 0.17, -0.44], 0.035, 2)),
  ],
  "cindra-mole": [ // a digger with steel claws as long as its arms, and lava in the cracks of its hide
    ...brute(0x772e37, 0xa83f2c, 0x52212a, 0xffc45a, 0xc8c4d0), ...both((s) => [-1, 0, 1].map((i) => spike(0xc8c4d0, [s * 0.42 + i * 0.075, 0.16, 0.28], [s * 0.4 + i * 0.12, 0.02, 0.6 - Math.abs(i) * 0.06], 0.085, undefined, "metal"))),
    spike(0xc8c4d0, [0, 0.68, 0.36], [0, 0.64, 0.6], 0.14, undefined, "metal"), ["ring", 0xffa040, [0, 0.672, 0.42], [0.13, 0.7, 0.13], [1.75, 0, 0], 1.6],
    ...both((s) => [...strand(0xff8a30, [[s * 0.2, 0.86, 0.1], [s * 0.3, 0.88, 0.04], [s * 0.36, 0.8, 0.14], [s * 0.45, 0.76, 0.08]], 0.032, 0.014, undefined, 1.9), ...strand(0xff8a30, [[s * 0.1, 0.56, 0.24], [s * 0.05, 0.48, 0.25], [s * 0.1, 0.4, 0.25]], 0.028, 0.012, undefined, 1.8)]),
    ...crest(0x451e28, [[0, 0.8, 0.04], [0, 0.82, -0.1], [0, 0.72, -0.22]], 0.26, 0.14, 0.7),
  ],
  "cindra-lynx": [ // a crouching lynx with tufted ears and lava stripes
    ["ball", 0xd9643a, [0, 0.36, -0.16], [0.48, 0.44, 0.76]],
    ["ball", 0xff8a4c, [0, 0.58, 0.24], [0.5, 0.42, 0.42]],
    ...pair((s) => ["cone", CREAM, [s * 0.24, 0.48, 0.24], [0.2, 0.26, 0.16], [Math.PI, 0, s * 0.5]]),
    ...pair((s) => ["cone", 0xd9643a, [s * 0.18, 0.86, 0.2], [0.18, 0.3, 0.1], [0, 0, -s * 0.25]]),
    ...pair((s) => ["cone", INK, [s * 0.23, 1.04, 0.2], [0.05, 0.2, 0.05], [0, 0, -s * 0.25]]),
    ...pair((s) => ["ball", 0xffd166, [s * 0.12, 0.62, 0.43], [0.12, 0.1, 0.05], undefined, 1.4]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.62, 0.46], [0.04, 0.09, 0.03]]),
    ["ball", CREAM, [0, 0.5, 0.42], [0.2, 0.15, 0.13]],
    ["ball", INK, [0, 0.54, 0.49], [0.07, 0.05, 0.04]],
    ...[-0.4, -0.2, 0].map((z): Part => ["ring", 0xffb866, [0, 0.37, z], [0.47 - Math.abs(z + 0.16) * 0.2, 0.4, 0.44], [Math.PI / 2, 0, 0], 1.3]),
    ...pair((s) => ["tube", 0xa03a2a, [s * 0.18, 0.14, 0.16], [0.14, 0.28, 0.14]]),
    ...pair((s) => ["ball", 0xa03a2a, [s * 0.22, 0.18, -0.38], [0.2, 0.34, 0.3]]),
    ["ball", INK, [0, 0.5, -0.56], [0.14, 0.18, 0.14]],
  ],
  "cindra-hyena": [ // a grinning hyena with a mane of embers
    ["ball", 0xb8743c, [0, 0.42, -0.14], [0.48, 0.48, 0.74], [-0.25, 0, 0]],
    ...([[-0.12, 0.62], [0.14, 0.5], [-0.02, 0.36]] as const).map(([x, y], i): Part => ["ball", 0x5a1a16, [x * 1.6, y, -0.2 - i * 0.08], [0.16, 0.12, 0.16]]),
    ["tube", 0xb8743c, [0, 0.64, 0.18], [0.26, 0.36, 0.26], [0.5, 0, 0]],
    ["ball", 0xd98f45, [0, 0.8, 0.28], [0.4, 0.36, 0.38]],
    ["ball", 0x5a1a16, [0, 0.72, 0.48], [0.26, 0.2, 0.26]],
    ["box", CREAM, [0, 0.67, 0.58], [0.2, 0.05, 0.08], undefined, 0.8],
    ...eyes(0.86, 0.42, 0.12, 0.09),
    ...pair((s) => ["ball", 0xb8743c, [s * 0.2, 1.0, 0.2], [0.2, 0.24, 0.08]]),
    ...[0, 1, 2, 3].map((i): Part => ["cone", i % 2 ? 0xff7a4c : 0xffb866, [0, 0.98 - i * 0.11, 0.08 - i * 0.16], [0.13, 0.34, 0.2], [-0.7, 0, 0], 1.5]),
    ...[-0.38, 0.14].flatMap((z) => pair((s) => ["tube", 0x5a1a16, [s * 0.16, 0.13, z], [0.11, 0.28, 0.11]])),
  ],
  "cindra-newt": [ // a wide salamander carrying a small catapult
    ["ball", 0x5a2430, [0, 0.24, -0.06], [0.7, 0.36, 0.94]],
    ...([[-0.2, 0.2], [0.18, -0.3], [-0.16, -0.24]] as const).map(([x, z]): Part => ["ball", 0xffb866, [x, 0.36, z], [0.18, 0.1, 0.16], undefined, 1.2]),
    ["ball", 0x7a2f38, [0, 0.38, 0.4], [0.56, 0.36, 0.42]],
    ...eyes(0.5, 0.54, 0.18, 0.12),
    ["box", 0xffb866, [0, 0.31, 0.6], [0.34, 0.03, 0.03], undefined, 1.2],
    ...pair((s) => ["box", 0xa8703c, [s * 0.18, 0.5, -0.14], [0.07, 0.3, 0.5]]),
    ["tube", 0x8a6a48, [0, 0.62, -0.08], [0.07, 0.44, 0.07], [0, 0, Math.PI / 2]],
    ["box", 0xa8703c, [0, 0.8, -0.24], [0.08, 0.56, 0.08], [-0.55, 0, 0]],
    ["ball", 0xff7a4c, [0, 1.08, -0.4], [0.3, 0.3, 0.3], undefined, 1.6],
    ["tube", 0x5a3f2a, [0, 0.98, -0.36], [0.26, 0.08, 0.26], [-0.55, 0, 0]],
    ...[-0.34, 0.22].flatMap((z) => pair((s) => ["ball", 0x3a1620, [s * 0.36, 0.09, z], [0.28, 0.16, 0.24]])),
    ["cone", 0x5a2430, [0, 0.2, -0.6], [0.24, 0.44, 0.2], [-1.7, 0, 0]],
  ],
  "cindra-wyvern": [ // a two-legged wyvern, wings wide, a star in its chest
    ["ball", 0x8a1f3a, [0, 0.46, -0.04], [0.46, 0.58, 0.48]],
    ["gem", CREAM, [0, 0.48, 0.2], [0.22, 0.26, 0.16], undefined, 2],
    ["hoop", 0xffb866, [0, 0.48, 0.22], [0.42, 0.6, 0.42], [Math.PI / 2, 0, 0], 1.6],
    ["tube", 0x8a1f3a, [0, 0.8, 0.08], [0.18, 0.4, 0.18], [0.35, 0, 0]],
    ["ball", 0xb8304a, [0, 1.0, 0.22], [0.3, 0.26, 0.4]],
    ["cone", 0xb8304a, [0, 0.96, 0.44], [0.18, 0.2, 0.14], [Math.PI / 2, 0, 0]],
    ...pair((s) => ["cone", 0xffd166, [s * 0.1, 1.17, 0.06], [0.08, 0.34, 0.08], [-0.8, 0, -s * 0.25]]),
    ...pair((s) => ["ball", 0xffd166, [s * 0.1, 1.04, 0.36], [0.08, 0.08, 0.06], undefined, 1.5]),
    ...pair((s) => ["cone", 0xff5a3c, [s * 0.5, 0.86, -0.14], [0.46, 0.8, 0.05], [0, 0, -s * 0.95]]),
    ...pair((s) => ["cone", 0xffb866, [s * 0.52, 0.62, -0.12], [0.36, 0.62, 0.04], [0, 0, -s * 1.4], 1]),
    ...pair((s) => ["tube", 0x5a1a2a, [s * 0.34, 0.92, -0.13], [0.05, 0.74, 0.05], [0, 0, -s * 0.54]]),
    ...pair((s) => ["tube", 0x8a1f3a, [s * 0.15, 0.14, 0.02], [0.14, 0.3, 0.14]]),
    ...pair((s) => ["box", 0xffd166, [s * 0.15, 0.03, 0.1], [0.18, 0.06, 0.26]]),
    ["cone", 0x8a1f3a, [0, 0.24, -0.44], [0.18, 0.66, 0.18], [-1.9, 0, 0]],
  ],

  "cindra-skull": shrink(0.95, Object.values(deathskull()).flat()).map(([shape, color, [x, y, z], ...rest]): Part => [shape, color, [x + 0.07, y, z], ...rest]), // clear of the costs. The wood around it is in `scene.ts` and `foil.ts`

  // 3rd century, Vitrix
  "vitrix-minnow": [ // a barracuda halfway through a door of its own
    ...limb(0x2f6fd8, along(7, (t) => [0.05 * Math.sin(t * 5), 0.56 + 0.05 * Math.sin(t * 3), 0.2 - 0.72 * t]), 0.3, 0.09), ["ball", 0xbfdcf8, [0, 0.48, 0.06], [0.2, 0.17, 0.5]], ["ball", 0x3a80e8, [0, 0.6, 0.28], [0.27, 0.27, 0.42]], ...limb(0x3a80e8, [[0, 0.6, 0.4], [0, 0.585, 0.68]], 0.17, 0.1), ["ball", 0x2656b8, [0, 0.475, 0.48], [0.13, 0.06, 0.4], [0.24, 0, 0], undefined, "skin"],
    ...both((s): Part[] => [0.44, 0.53, 0.62].map((z) => spike(CREAM, [s * 0.05, 0.56, z], [s * 0.052, 0.47, z + 0.015], 0.032, undefined, "bone"))), ...glare(0xfff27a, 0.65, 0.42, 0.1, 0.11), ...crest(0xff9a5c, [[0, 0.72, 0.16], [0, 0.71, 0.04], [0, 0.67, -0.1], [0, 0.63, -0.24]], 0.26, 0.1, 0.9),
    ...pair((s) => ["ball", 0x1746a8, [s * 0.24, 0.48, 0.06], [0.16, 0.36, 0.075], [-0.5, 0, -s * 1.9], undefined, "skin"]), spike(0xff9a5c, [0, 0.6, -0.5], [0.02, 0.96, -0.74], 0.15, undefined, "skin", 0.07), spike(0xff9a5c, [0, 0.58, -0.5], [-0.02, 0.24, -0.74], 0.15, undefined, "skin", 0.07), ["ring", 0x3de0d0, [0, 0.56, -0.08], [1.02, 0.5, 1.02], [1.45, 0, 0.12], 1.6],
  ],
  "vitrix-turtle": [ // a snapping turtle under a shell of grown crystal
    ["ball", 0x2058a8, [0, 0.36, -0.1], [0.78, 0.44, 0.78]], ["ball", 0x173f85, [0, 0.27, -0.08], [0.84, 0.16, 0.84]], ...([[0, 0.52, -0.08, 0, 0.4, 0.2], [0.22, 0.48, -0.02, 0.5, 0.3, 0.17], [-0.23, 0.48, -0.06, -0.5, 0.32, 0.17], [0.13, 0.5, -0.28, 0.3, 0.32, 0.16], [-0.14, 0.5, -0.27, -0.3, 0.28, 0.15], [0.05, 0.5, 0.12, 0.15, 0.24, 0.15], [0.3, 0.4, -0.2, 0.9, 0.22, 0.13], [-0.3, 0.4, -0.2, -0.9, 0.22, 0.13]] as const).map(([x, y, z, lean, high, wide], i) => spike(i % 3 ? 0x8fd8ff : 0xc8f0ff, [x, y - 0.04, z], [x + Math.sin(lean) * high, y + Math.cos(lean) * high, z - 0.08], wide, i % 3 ? undefined : 0.9, "crystal")),
    ...limb(0x5f8fc0, [[0, 0.3, 0.2], [0, 0.36, 0.38], [0, 0.44, 0.48]], 0.24, 0.22), ["ball", 0x5f8fc0, [0, 0.46, 0.5], [0.32, 0.26, 0.32]], ...horn(0xd8c890, [[0, 0.48, 0.62], [0, 0.46, 0.72], [0, 0.36, 0.76]], 0.15, 0.04), ["ball", 0x3f6fa0, [0, 0.35, 0.6], [0.18, 0.07, 0.2], [0.35, 0, 0], undefined, "skin"], ...glare(0x7ff2ff, 0.5, 0.63, 0.1, 0.11),
    ...both((s) => [0.2, -0.36].flatMap((z): Part[] => [...limb(0x3f6fa0, [[s * 0.28, 0.26, z], [s * 0.44, 0.2, z + 0.04], [s * 0.42, 0.06, z + 0.12]], 0.2, 0.15), ...claws(CREAM, [s * 0.42, 0.06, z + 0.17], 0.14, 0.35)])), ...limb(0x3f6fa0, bend([0, 0.24, -0.46], [0, 0.12, -0.7], [0.14, 0.26, -0.76], 4), 0.14, 0.06),
  ],
  "vitrix-squid": [ // a squid pulling with a beam of light
    ["cone", 0x3b6fd6, [0, 0.88, -0.1], [0.5, 0.56, 0.44]],
    ["ball", 0x3b6fd6, [0, 0.6, -0.06], [0.56, 0.44, 0.5]],
    ...pair((s) => ["cone", 0x2564b5, [s * 0.26, 0.98, -0.12], [0.24, 0.3, 0.05], [0, 0, -s * 1.1]]),
    ...eyes(0.6, 0.18, 0.15, 0.14),
    ...[-0.24, -0.08, 0.08, 0.24].map((x, i): Part => ["cone", i % 2 ? 0x6fa8ea : 0x4da3ff, [x, 0.24, i % 2 ? -0.08 : 0.04], [0.13, 0.46, 0.13], [Math.PI, 0, x * 0.8]]),
    ...pair((s) => ["tube", 0x4da3ff, [s * 0.34, 0.5, 0.16], [0.08, 0.42, 0.08], [0.9, 0, -s * 0.4]]),
    ...pair((s) => ["ring", 0x3de0d0, [s * 0.4, 0.58, 0.38], [0.24, 0.5, 0.24], [Math.PI / 2, 0, 0], 1.6]),
    ["gem", 0xfff27a, [0, 0.36, 0.5], [0.16, 0.16, 0.16], undefined, 1.5],
    ["hoop", 0x3de0d0, [0, 0.36, 0.5], [0.4, 1, 0.4], [0.4, 0, 0.3], 1.4],
  ],
  "vitrix-ray": [ // a ray spread like an umbrella, handle and all
    ["cone", 0x4da3ff, [0, 0.86, 0], [1.1, 0.34, 0.9]],
    ["tube", 0x2f7bd6, [0, 0.69, 0], [1.08, 0.04, 0.88]],
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.18, 1.0, 0.12], [0.08, 0.2, 0.08], [0.5, 0, -s * 0.3]]),
    ["ball", 0xd8f0ff, [0, 0.62, 0.12], [0.5, 0.3, 0.46]],
    ...eyes(0.64, 0.33, 0.12, 0.11),
    ["tube", 0xffd166, [0, 0.34, -0.06], [0.06, 0.6, 0.06]],
    ["ring", 0xffd166, [0.08, 0.08, -0.06], [0.24, 0.5, 0.24], [Math.PI / 2, 0, 0]],
    ...[-0.36, -0.12, 0.12, 0.36].map((x): Part => ["gem", 0x9fe0ff, [x, 0.5 - Math.abs(x) * 0.3, 0.3], [0.07, 0.13, 0.07], undefined, 1.3]),
  ],
  "vitrix-manta": [ // a giant manta with a small black hole between its horns
    ["gem", 0x1f3f8a, [0, 0.42, -0.06], [0.66, 0.36, 0.94]],
    ...pair((s) => ["cone", 0x2f55b0, [s * 0.46, 0.46, -0.1], [0.7, 0.62, 0.09], [Math.PI / 2, 0, -s * 1.25]]),
    ...pair((s) => ["cone", 0x3de0d0, [s * 0.66, 0.5, -0.12], [0.2, 0.34, 0.05], [Math.PI / 2, 0, -s * 1.25], 1.1]),
    ...pair((s) => ["cone", 0x6fa8ea, [s * 0.17, 0.52, 0.42], [0.11, 0.34, 0.11], [1.1, 0, 0]]),
    ...eyes(0.52, 0.31, 0.2, 0.11),
    ["cone", 0x1f3f8a, [0, 0.38, -0.66], [0.09, 0.66, 0.09], [-1.5, 0, 0]],
    ["ball", INK, [0, 0.9, 0.06], [0.3, 0.3, 0.3]],
    ["ring", 0xffb866, [0, 0.9, 0.06], [0.54, 0.4, 0.54], [0.5, 0, 0.25], 1.9],
    ["hoop", 0xff5fa2, [0, 0.9, 0.06], [0.74, 1, 0.74], [0.5, 0, 0.25], 1.5],
    ["ring", 0x4da3ff, [0, 0.08, 0], [0.7, 0.5, 0.7], undefined, 1.2],
  ],
  "vitrix-belt": [ // a belt with a portal for a buckle
    ["ring", 0x3a4a8a, [0, 0.46, -0.06], [1.0, 1.6, 0.7], [0.15, 0, 0]],
    ["ring", 0xffd166, [0, 0.42, 0.32], [0.56, 0.9, 0.56], [Math.PI / 2, 0, 0]],
    ["tube", 0x3de0d0, [0, 0.42, 0.32], [0.46, 0.03, 0.46], [Math.PI / 2, 0, 0], 1.3],
    ["tube", 0x2f7bd6, [0, 0.42, 0.345], [0.3, 0.03, 0.3], [Math.PI / 2, 0, 0], 1.2],
    ["tube", CREAM, [0, 0.42, 0.37], [0.13, 0.03, 0.13], [Math.PI / 2, 0, 0], 1.5],
    ...pair((s) => ["gem", 0x8fd0ff, [s * 0.4, 0.46, 0.2], [0.14, 0.18, 0.12], undefined, 1.1]),
  ],

  // 3rd century, Mosshara
  "mosshara-bee": [ // a hornet behind a sting as long as a lance
    ["ball", 0x695129, [0, 0.66, 0], [0.32, 0.32, 0.34]], ...limb(0xd8a030, bend([0, 0.6, -0.12], [0, 0.62, -0.46], [0, 0.26, -0.34], 5), 0.26, 0.2), ...[0.25, 0.55, 0.85].map((t): Part => { const p = bend([0, 0.6, -0.12], [0, 0.62, -0.46], [0, 0.26, -0.34], 20)[Math.round(t * 20)]; return ["ball", 0x453125, p, [0.29, 0.29, 0.09], [t * 2 - 0.3, 0, 0]]; }), spike(0xe8d8a0, [0, 0.24, -0.3], [0, 0.02, 0.12], 0.1, undefined, "bone"), ["ball", 0xc8ff6a, [0, 0.03, 0.1], [0.05, 0.05, 0.05], undefined, 2],
    ["ball", 0xd8a030, [0, 0.74, 0.25], [0.3, 0.27, 0.24]], ...glare(0xc8ff6a, 0.77, 0.345, 0.095, 0.17, 0.75), ...both((s): Part[] => [...horn(0x453125, bend([s * 0.06, 0.65, 0.34], [s * 0.15, 0.58, 0.44], [s * 0.02, 0.53, 0.45], 4), 0.05, 0.02), ...horn(0x453125, bend([s * 0.06, 0.86, 0.3], [s * 0.1, 1.04, 0.38], [s * 0.26, 1.02, 0.46], 4), 0.03, 0.02), spike(0x695129, [s * 0.12, 0.74, -0.04], [s * 0.3, 0.86, -0.06], 0.1),
      ["ball", 0xd8f0a8, [s * 0.4, 0.96, -0.16], [0.18, 0.72, 0.035], [-0.35, 0, -s * 0.85], undefined, "crystal"], ["ball", 0xb8e088, [s * 0.36, 0.74, -0.2], [0.14, 0.5, 0.03], [-0.4, 0, -s * 1.35], undefined, "crystal"], ...[0, 1, 2].flatMap((i) => horn(0x453125, [[s * 0.1, 0.56, 0.1 - i * 0.09], [s * 0.3, 0.52, 0.18 - i * 0.12], [s * 0.26, 0.28, 0.24 - i * 0.13]], 0.05, 0.018))]),
    ...([[0.36, 0.24, 0.2], [-0.4, 0.4, 0.1], [-0.3, 0.14, 0.2], [0.44, 0.5, -0.1]] as const).map((p, i): Part => ["ball", 0xfff27a, [...p], [0.05 + 0.02 * (i % 2), 0.05 + 0.02 * (i % 2), 0.05], undefined, 1.8]),
  ],
  "mosshara-badger": [ // a ravager with a white stripe and roots for claws
    ...brute(0x693851, 0xa83967, 0x482e3b, 0xc8ff6a, 0xc98a50), ["ball", CREAM, [0, 0.8, 0.27], [0.1, 0.2, 0.24], undefined, undefined, "skin"], ...both((s): Part[] => [...[-1, 0, 1].flatMap((i) => horn(0xb8764a, bend([s * 0.42 + i * 0.075, 0.14, 0.28], [s * 0.44 + i * 0.13, 0.12, 0.48], [s * 0.38 + i * 0.13, 0.0, 0.62], 4), 0.07, 0.015)), spike(CREAM, [s * 0.06, 0.62, 0.39], [s * 0.07, 0.72, 0.42], 0.035, undefined, "bone"), spike(0xa83a5c, [s * 0.36, 0.84, -0.02], [s * 0.5, 1.04, -0.1], 0.12), spike(0xa83a5c, [s * 0.26, 0.86, -0.12], [s * 0.34, 1.08, -0.24], 0.12)]),
    ...[-0.8, -0.4, 0, 0.4, 0.8].map((a, i): Part => ["ball", i % 2 ? 0x3fa84c : 0x4fae4a, [Math.sin(a) * 0.2, 0.92 + Math.cos(a) * 0.12, -0.06], [0.15, 0.46, 0.05], [-0.45, 0, -a]]), ...strand(0xff5f94, [[-0.08, 0.52, 0.225], [0.02, 0.46, 0.24], [-0.04, 0.38, 0.24], [0.05, 0.31, 0.225]], 0.026, 0.012, undefined, 1.5),
  ],
  "mosshara-ram": [ // a ram whose wool is a hedge, with horns of rolled fern
    ["ball", 0x3f8f4a, [0, 0.5, -0.12], [0.8, 0.64, 0.86]],
    ...([[-0.24, 0.72, 0], [0.22, 0.74, -0.14], [0, 0.76, -0.34], [-0.34, 0.5, -0.2], [0.36, 0.48, -0.06]] as const).map((p, i): Part => ["ball", i % 2 ? 0x5fd068 : 0x4fae58, [...p], [0.34, 0.3, 0.34]]),
    ["ball", 0x8a6a48, [0, 0.56, 0.36], [0.32, 0.42, 0.34]],
    ["ball", INK, [0, 0.44, 0.52], [0.12, 0.08, 0.07]],
    ...eyes(0.62, 0.5, 0.1, 0.09),
    ...pair((s) => ["ring", 0x8fdc7a, [s * 0.28, 0.66, 0.3], [0.38, 0.9, 0.38], [0, 0, Math.PI / 2]]),
    ...pair((s) => ["ball", 0xc4f0a0, [s * 0.3, 0.66, 0.3], [0.1, 0.18, 0.18]]),
    ["gem", 0xff9ac0, [0.18, 0.92, 0.06], [0.14, 0.12, 0.14]],
    ...[-0.36, 0.12].flatMap((z) => pair((s) => ["tube", 0x5a3f2a, [s * 0.2, 0.13, z], [0.13, 0.28, 0.13]])),
  ],
  "mosshara-keeper": [ // the orchard's scarecrow. At night it does the harvest itself
    ...hooded(0x69693b, 0xc98a50, 0xc8ff6a), ["ball", 0xb89058, [0, 0.86, 0.1], [0.2, 0.25, 0.15]], ...glare(0xc8ff6a, 0.89, 0.175, 0.055, 0.09), ...strand(0xc8ff6a, [[-0.07, 0.8, 0.165], [-0.035, 0.775, 0.18], [0, 0.795, 0.185], [0.035, 0.775, 0.18], [0.07, 0.8, 0.165]], 0.018, 0.018, undefined, 1.8), ["tube", 0xa87e42, [0, 0.99, 0], [0.62, 0.055, 0.58], [0.1, 0, -0.08], undefined, "cloth"], ["cone", 0xa87e42, [0.02, 1.14, -0.03], [0.34, 0.34, 0.34], [-0.2, 0, -0.15]], ["ring", 0xa8322a, [0.01, 1.03, 0], [0.33, 0.7, 0.33], [0.1, 0, -0.08]],
    ...arm(0x69693b, 0xb89058, [[0.18, 0.67, 0], [0.36, 0.56, 0.08], [0.42, 0.5, 0.24]], 0xc98a50), ...arm(0x69693b, 0xb89058, [[-0.18, 0.67, 0], [-0.36, 0.6, 0.06], [-0.38, 0.38, 0.2]], 0xc98a50), ...strand(0xa86a40, [[0.36, 0.02, 0.26], [0.47, 1.16, 0.24]], 0.045, 0.045, "metal"), ...horn(0xd8e0c8, bend([0.48, 1.13, 0.24], [0.12, 1.36, 0.36], [-0.14, 1.06, 0.44], 7), 0.09, 0.02),
    ...strand(0x80673f, [[-0.38, 0.34, 0.24], [-0.38, 0.24, 0.24]], 0.02, 0.02, "metal"), ["ball", 0xff6a4c, [-0.38, 0.16, 0.24], [0.17, 0.16, 0.17], undefined, 1.4], ["ball", 0x3fa84c, [-0.34, 0.25, 0.24], [0.13, 0.04, 0.07], [0, 0, 0.4]],
  ],
  "mosshara-elk": shrink(0.84, [ // a tall elk with lanterns in its antlers
    ["ball", 0x5a4630, [0, 0.5, -0.12], [0.46, 0.42, 0.74]],
    ["ball", 0x3f8f4a, [0, 0.62, -0.16], [0.44, 0.24, 0.62]],
    ["tube", 0x5a4630, [0, 0.68, 0.22], [0.2, 0.4, 0.22], [0.5, 0, 0]],
    ["ball", 0x7a5f40, [0, 0.84, 0.34], [0.26, 0.28, 0.42]],
    ["ball", INK, [0, 0.82, 0.55], [0.1, 0.08, 0.05]],
    ...eyes(0.9, 0.44, 0.1, 0.08),
    ...pair((s) => ["tube", 0xd8c0a0, [s * 0.22, 1.06, 0.2], [0.05, 0.42, 0.05], [0, 0, -s * 0.8]]),
    ...pair((s) => ["tube", 0xd8c0a0, [s * 0.36, 1.24, 0.2], [0.05, 0.3, 0.05], [0, 0, s * 0.1]]),
    ...pair((s) => ["tube", 0xd8c0a0, [s * 0.46, 1.16, 0.2], [0.05, 0.24, 0.05], [0, 0, -s * 1.2]]),
    ...pair((s) => ["gem", 0xffd166, [s * 0.52, 0.98, 0.2], [0.17, 0.24, 0.17], undefined, 1.8]),
    ...pair((s) => ["gem", 0x8fdc7a, [s * 0.22, 0.98, 0.24], [0.11, 0.16, 0.11], undefined, 1.4]),
    ["cone", 0x8fdc7a, [0, 0.62, 0.42], [0.16, 0.28, 0.12], [Math.PI, 0, 0]],
    ...[-0.38, 0.12].flatMap((z) => pair((s) => ["tube", 0x4a3826, [s * 0.14, 0.17, z], [0.09, 0.36, 0.09]])),
  ]),
  "mosshara-oak": [ // an old oak with spectacles, and a small copy of herself
    ["tube", 0x7a5a3c, [0, 0.4, 0], [0.5, 0.7, 0.44]],
    ["cone", 0x6a4c32, [0, 0.14, 0], [0.86, 0.34, 0.74]],
    ["ball", 0x3f8f4a, [0, 0.94, -0.06], [1.0, 0.54, 0.8]],
    ...([[-0.34, 0.86, 0.16], [0.32, 0.9, 0.18], [0, 1.14, 0]] as const).map((p): Part => ["ball", 0x5fd068, [...p], [0.42, 0.34, 0.4]]),
    ...eyes(0.56, 0.21, 0.11, 0.09),
    ...pair((s) => ["ring", 0xffd166, [s * 0.11, 0.56, 0.25], [0.2, 0.3, 0.2], [Math.PI / 2, 0, 0]]),
    ["ball", 0x6a4c32, [0, 0.45, 0.24], [0.11, 0.1, 0.12]],
    ["box", 0x4a3222, [0, 0.34, 0.225], [0.18, 0.03, 0.02]],
    ...pair((s) => ["tube", 0x6a4c32, [s * 0.34, 0.5, 0.06], [0.1, 0.38, 0.1], [0, 0, -s * 0.8]]),
    ...([[0.4, 0.74, 0.36], [-0.2, 0.8, 0.4]] as const).map((p): Part => ["ball", 0xd98f45, [...p], [0.1, 0.13, 0.1]]),
    ["tube", 0x7a5a3c, [0.48, 0.14, 0.3], [0.17, 0.26, 0.16]],
    ["ball", 0x8fdc7a, [0.48, 0.34, 0.3], [0.34, 0.22, 0.3]],
    ...eyes(0.17, 0.38, 0.045, 0.045).map(([shape, color, [x, y, z], ...rest]): Part => [shape, color, [x + 0.48, y, z], ...rest]),
  ],
  "mosshara-crown": [ // a crown of flowers
    ["ring", 0x3f8f4a, [0, 0.46, 0], [0.96, 1.5, 0.84], [0.35, 0, 0]],
    ...Array.from({ length: 8 }, (_, i): Part[] => {
      const a = (i / 8) * Math.PI * 2, x = Math.sin(a) * 0.46, z = Math.cos(a) * 0.4, y = 0.5 - z * 0.36;
      const tone = [0xff9ac0, CREAM, 0xffd166, 0xb79cff][i % 4];
      return [["ball", tone, [x, y, z], [0.28, 0.2, 0.28], [0.35, 0, 0]], ["gem", i % 4 === 2 ? 0xff7a4c : 0xffb866, [x * 1.08, y + 0.07, z * 1.12 + 0.03], [0.11, 0.11, 0.11], undefined, 1.1],
        ["ball", 0x5fd068, [Math.sin(a + 0.39) * 0.46, 0.44 - Math.cos(a + 0.39) * 0.14, Math.cos(a + 0.39) * 0.4], [0.2, 0.08, 0.14], [0.3, a, 0.3]]];
    }).flat(),
  ],

  // 3rd century, Nocthra
  "nocthra-slime": [ // a flood of ink with a mouth, and more eyes than it needs
    ["ball", 0x6c27a5, [0, 0.36, -0.06], [0.74, 0.62, 0.62]], ["ball", 0x6c27a5, [0, 0.12, 0], [1.02, 0.22, 0.86]], ...limb(0x742ab2, bend([-0.08, 0.56, -0.1], [-0.14, 0.94, -0.1], [0.16, 1.02, -0.04], 5), 0.36, 0.09), ["ball", VOID, [0, 0.33, 0.17], [0.52, 0.3, 0.22]], ["ball", 0xff5fc0, [0, 0.29, 0.24], [0.26, 0.09, 0.08], undefined, 1.4],
    ...[-0.21, -0.13, -0.045, 0.045, 0.13, 0.21].flatMap((x, i) => { const z = 0.29 - x * x * 1.6, high = 0.14 * Math.sqrt(1 - (x / 0.28) ** 2); return [spike(CREAM, [x, 0.34 + high, z], [x * 0.92, 0.34 + high - 0.13 + 0.03 * (i % 2), z + 0.02], 0.05, undefined, "bone"), spike(CREAM, [x, 0.32 - high, z], [x * 0.92, 0.32 - high + 0.1 - 0.02 * (i % 2), z + 0.02], 0.045, undefined, "bone")]; }),
    ...glare(0xff8ae0, 0.56, 0.19, 0.13, 0.15), ...([[-0.05, 0.72, 0.09, 0.07], [0.09, 0.67, 0.12, 0.05], [0.28, 0.46, 0.13, 0.055], [-0.3, 0.44, 0.13, 0.05]] as const).map(([x, y, z, r]): Part => ["ball", 0xff8ae0, [x, y, z], [r, r * 0.45, r * 0.5], [0, 0, x * 2], 2]),
    ...both((s): Part[] => [...limb(0x742ab2, bend([s * 0.28, 0.36, 0], [s * 0.68, 0.62, 0.02], [s * 0.56, 0.24, 0.34], 6), 0.19, 0.1), ...claws(0xd8c8ff, [s * 0.56, 0.22, 0.36], 0.17, 0.5)]),
  ],
  "nocthra-hedgehog": [ // it writes its curses with its own quills
    ["ball", 0x702f90, [0, 0.42, -0.08], [0.52, 0.5, 0.62]], ["ball", 0x8861a8, [0, 0.36, 0.12], [0.36, 0.32, 0.36]], ...limb(0x8861a8, [[0, 0.42, 0.24], [0, 0.42, 0.42], [0, 0.37, 0.58]], 0.27, 0.11), ["ball", VOID, [0, 0.38, 0.635], [0.06, 0.05, 0.05]], ...glare(0xff8ae0, 0.475, 0.42, 0.09, 0.12),
    ...[0, 1, 2, 3].flatMap((row) => Array.from({ length: 7 - (row % 2) }, (_, i): Part => { const n = 7 - (row % 2), a = ((i - (n - 1) / 2) / n) * 3.5, up = 0.28 - row * 0.42, d: Spot = [Math.sin(a), Math.cos(a) * Math.cos(up), Math.sin(up)], long = 0.5 + 0.06 * Math.sin(i * 2.3 + row); return spike(row === 1 && i % 2 ? 0xff8ae0 : row % 2 ? 0x7e36b2 : 0x5c228b, [d[0] * 0.2, 0.44 + d[1] * 0.19, -0.04 + d[2] * 0.22 - row * 0.03], [d[0] * long, 0.44 + d[1] * long, -0.12 + d[2] * long - row * 0.05], 0.07, row === 1 && i % 2 ? 1.6 : undefined, "bone"); })),
    ...both((s): Part[] => [...limb(0x9257b2, [[s * 0.18, 0.34, 0.16], [s * 0.3, 0.22, 0.18], [s * 0.26, 0.05, 0.28]], 0.14, 0.09), ...claws(CREAM, [s * 0.26, 0.05, 0.3], 0.13, 0.35), ["ball", 0x702f90, [s * 0.22, 0.16, -0.2], [0.2, 0.26, 0.26]], ["ball", 0x9257b2, [s * 0.25, 0.045, -0.1], [0.14, 0.09, 0.24]]]), ["hoop", 0xff8ae0, [0, 0.03, 0.04], [1.02, 1.6, 1.02], undefined, 1.7], ["hoop", 0xff8ae0, [0, 0.03, 0.04], [0.9, 1.2, 0.9], undefined, 1.4], ...around(3, (a) => strand(0xff8ae0, [[Math.sin(a) * 0.45, 0.03, 0.04 + Math.cos(a) * 0.45], [Math.sin(a + 2.094) * 0.45, 0.03, 0.04 + Math.cos(a + 2.094) * 0.45]], 0.014, 0.014, undefined, 1.6)[0]),
  ],
  "nocthra-jackal": shrink(0.86, [ // a sitting jackal with a crescent on its brow
    ["cone", 0x2a1d4f, [0, 0.36, -0.08], [0.56, 0.76, 0.6]],
    ["ball", 0x3a2570, [0, 0.5, 0.06], [0.34, 0.5, 0.34]],
    ["ball", 0x4a318f, [0, 0.82, 0.12], [0.36, 0.32, 0.36]],
    ["cone", 0x4a318f, [0, 0.77, 0.38], [0.18, 0.34, 0.16], [Math.PI / 2, 0, 0]],
    ["ball", INK, [0, 0.79, 0.55], [0.07, 0.06, 0.05]],
    ...pair((s) => ["cone", 0x2a1d4f, [s * 0.13, 1.14, 0.06], [0.16, 0.48, 0.09], [0, 0, -s * 0.12]]),
    ...pair((s) => ["cone", 0x9b6bff, [s * 0.13, 1.11, 0.1], [0.08, 0.32, 0.05], [0, 0, -s * 0.12]]),
    ...pair((s) => ["ball", 0xffb866, [s * 0.1, 0.86, 0.28], [0.1, 0.06, 0.05], [0, 0, s * 0.25], 1.6]),
    ["ring", 0xffd166, [0, 0.62, 0.1], [0.4, 0.8, 0.4], [0.2, 0, 0], 1],
    ["gem", 0x3de0d0, [0, 0.54, 0.29], [0.11, 0.15, 0.07], undefined, 1.4],
    ...pair((s) => ["tube", 0x4a318f, [s * 0.12, 0.2, 0.22], [0.11, 0.4, 0.11]]),
    ...pair((s) => ["ball", 0x4a318f, [s * 0.12, 0.04, 0.28], [0.15, 0.09, 0.2]]),
    ["cone", 0x3a2570, [0.3, 0.2, -0.3], [0.2, 0.56, 0.2], [-0.9, 0, -0.7]],
  ]),
  "nocthra-spider": [ // a spider working the strings of a small puppet
    ["ball", 0x432a85, [0, 0.76, -0.2], [0.6, 0.52, 0.56]],
    ["ball", 0x5a3aa8, [0, 0.72, 0.14], [0.4, 0.36, 0.34]],
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.09, 0.76, 0.29], [0.11, 0.13, 0.06], undefined, 1.2]),
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.17, 0.84, 0.23], [0.07, 0.07, 0.05], undefined, 1.2]),
    ...pair((s) => ["ball", INK, [s * 0.085, 0.75, 0.32], [0.05, 0.06, 0.03]]),
    ...[-1, 1].flatMap((s) => [-0.34, -0.12, 0.1].flatMap((z, i): Part[] => [
      ["tube", 0x7a52d8, [s * 0.38, 0.86, z], [0.06, 0.36, 0.06], [0, 0, s * 1.0]],
      ["tube", 0x5a3aa8, [s * 0.56, 0.48, z - 0.04 + i * 0.04], [0.05, 0.96, 0.05], [0, 0, s * 0.08]],
    ])),
    ["ball", 0xffb866, [0, 1.0, -0.22], [0.16, 0.06, 0.24]],
    ...pair((s) => ["tube", CREAM, [s * 0.1, 0.42, 0.36], [0.014, 0.44, 0.014], undefined, 0.9]),
    ["ball", 0xe0b98a, [0, 0.24, 0.36], [0.2, 0.2, 0.18]],
    ["box", 0xff5fa2, [0, 0.1, 0.36], [0.17, 0.16, 0.12]],
    ...pair((s) => ["box", 0xe0b98a, [s * 0.12, 0.15, 0.36], [0.05, 0.14, 0.05], [0, 0, s * 0.7]]),
    ...pair((s) => ["ball", INK, [s * 0.045, 0.25, 0.445], [0.035, 0.045, 0.02]]),
  ],
  "nocthra-moose": shrink(0.92, [ // a moose in a veil, with candles on its antlers
    ["ball", 0x4a3f6a, [0, 0.46, -0.14], [0.6, 0.54, 0.84]],
    ["ball", 0x5f5288, [0, 0.62, 0.24], [0.36, 0.42, 0.4]],
    ["ball", 0x8a7fae, [0, 0.5, 0.46], [0.32, 0.28, 0.32]],
    ...pair((s) => ["ball", INK, [s * 0.07, 0.53, 0.61], [0.05, 0.05, 0.03]]),
    ...eyes(0.7, 0.42, 0.13, 0.09),
    ...pair((s) => ["ball", 0x3de0d0, [s * 0.14, 0.58, 0.44], [0.05, 0.1, 0.04], undefined, 1.4]),
    ...pair((s) => ["ball", 0xb79cff, [s * 0.42, 0.98, 0.16], [0.52, 0.12, 0.3], [0, 0, s * 0.35]]),
    ...pair((s) => ["tube", 0xb79cff, [s * 0.2, 0.86, 0.18], [0.08, 0.2, 0.08], [0, 0, -s * 0.8]]),
    ...pair((s) => ["tube", CREAM, [s * 0.4, 1.12, 0.16], [0.08, 0.18, 0.08]]),
    ...pair((s) => ["cone", 0xffb866, [s * 0.4, 1.26, 0.16], [0.08, 0.15, 0.08], undefined, 1.7]),
    ["cone", 0x241a38, [0, 0.72, -0.02], [0.66, 0.5, 0.5], [-0.5, 0, 0]],
    ...[-0.4, 0.1].flatMap((z) => pair((s) => ["tube", 0x2a1d4f, [s * 0.2, 0.13, z], [0.13, 0.28, 0.13]])),
  ]),
  "nocthra-empress": [ // a moth empress, robed, crowned with stars
    ["cone", 0x3a2570, [0, 0.36, 0], [0.7, 0.74, 0.6]],
    ["cone", 0xb79cff, [0, 0.3, 0.09], [0.36, 0.6, 0.46]],
    ["ball", 0xe8dcff, [0, 0.7, 0.02], [0.46, 0.2, 0.4]],
    ["ball", 0x7a52d8, [0, 0.88, 0.06], [0.36, 0.34, 0.34]],
    ...pair((s) => ["ball", INK, [s * 0.09, 0.88, 0.21], [0.12, 0.15, 0.07]]),
    ...pair((s) => ["ball", 0xffc4dc, [s * 0.075, 0.92, 0.25], [0.04, 0.05, 0.02], undefined, 1.4]),
    ...pair((s) => ["cone", 0xffd166, [s * 0.14, 1.16, 0.06], [0.07, 0.34, 0.05], [0, 0, -s * 0.6]]),
    ...[-1, 0, 1].map((s): Part => ["gem", 0xffd166, [s * 0.12, 1.1 - Math.abs(s) * 0.05, 0.14], [0.09, 0.16, 0.07], undefined, 1.6]),
    ...pair((s) => ["ball", 0x5a3aa8, [s * 0.46, 0.8, -0.12], [0.72, 0.62, 0.05], [0, s * 0.25, s * 0.5]]),
    ...pair((s) => ["ball", 0x7a2f8a, [s * 0.38, 0.4, -0.12], [0.5, 0.54, 0.04], [0, s * 0.25, -s * 0.5]]),
    ...pair((s) => ["ring", 0xff5fa2, [s * 0.5, 0.82, -0.08], [0.28, 0.4, 0.28], [Math.PI / 2, 0, s * 0.25], 1.4]),
    ...pair((s) => ["ball", 0xffd166, [s * 0.5, 0.82, -0.08], [0.13, 0.13, 0.05], undefined, 1.5]),
    ...pair((s) => ["gem", 0x3de0d0, [s * 0.42, 0.38, -0.07], [0.12, 0.16, 0.04], undefined, 1.3]),
  ],

  // The café's own: things from the counter
  "cafe-m2": [ // it was made of burnt sugar, and broke into something sharp
    ...prowler(0xa85422, 0xd89048, 0x693823, 0xffe0f0), ...jaws(0xa85822, 0xe0a860, 0xff9ad0, [0, 0.69, 0.4], 0.95, 1.05), ...pair((s) => ["ball", 0xa85422, [s * 0.15, 0.84, 0.3], [0.19, 0.21, 0.06], [-0.2, 0, -s * 0.4]]),
    ...([[0, 0.64, 0.12, 0, 0.36, 0.13], [0.09, 0.6, 0, 0.45, 0.32, 0.11], [-0.09, 0.6, 0.02, -0.45, 0.34, 0.11], [0, 0.56, -0.12, 0.1, 0.34, 0.13], [0.09, 0.55, -0.26, 0.4, 0.28, 0.11], [-0.09, 0.55, -0.24, -0.4, 0.3, 0.11], [0, 0.56, -0.36, 0, 0.26, 0.1]] as const).map(([x, y, z, lean, high, wide], i) => spike(i % 2 ? 0xffb8e0 : 0xfff0f8, [x, y - 0.03, z], [x + Math.sin(lean) * high, y + Math.cos(lean) * high, z - high * 0.45], wide, i % 3 ? undefined : 1, "crystal")),
    ...limb(0xa85422, bend([0, 0.48, -0.42], [0.02, 0.36, -0.82], [0.2, 0.74, -0.78], 6), 0.1, 0.045), spike(0xffb8e0, [0.19, 0.7, -0.78], [0.24, 0.94, -0.7], 0.09, 1.2, "crystal"),
  ],
  "cafe-m3": [ // a guard dog of cast iron and enamel, always on the boil
    ...prowler(0x21a89f, 0x16696c, 0x1c525b), ["ball", 0x22a89f, [0, 0.47, -0.04], [0.48, 0.44, 0.62]], ...jaws(0x21a89f, 0x16696c, 0xffb050, [0, 0.72, 0.4], 1.02, 1.0), ["tube", 0xb87333, [0, 0.665, -0.05], [0.34, 0.05, 0.36], undefined, undefined, "metal"], ["ball", 0x22a89f, [0, 0.69, -0.05], [0.3, 0.12, 0.32]], ["ball", 0xb87333, [0, 0.78, -0.05], [0.1, 0.1, 0.1], undefined, undefined, "metal"],
    ...pair((s) => spike(0xb87333, [s * 0.1, 0.8, 0.34], [s * 0.18, 1.02, 0.24], 0.1, undefined, "metal")), ["ring", 0xb87333, [0, 0.62, 0.3], [0.31, 0.9, 0.31], [0.75, 0, 0], undefined, "metal"], ...around(7, (a) => spike(0xd89a50, [Math.sin(a) * 0.15, 0.62 + Math.cos(a) * 0.11, 0.3 - Math.cos(a) * 0.1], [Math.sin(a) * 0.25, 0.63 + Math.cos(a) * 0.19, 0.29 - Math.cos(a) * 0.17], 0.045, undefined, "metal")),
    ...strand(0xb87333, bend([0, 0.5, -0.32], [0, 0.42, -0.72], [0, 0.88, -0.66], 5), 0.13, 0.07, "metal"), ...beam(0xffe8c8, [[0, 0.92, -0.66], [0.07, 1.06, -0.68], [-0.05, 1.2, -0.7], [0.04, 1.38, -0.7]], 0.075, 0.01, 1.1), ...beam(0xffe8c8, [[0, 0.92, -0.66], [-0.08, 1.02, -0.66], [0, 1.12, -0.7], [-0.09, 1.22, -0.72]], 0.05, 0.01, 1), ...pair((s) => ["ball", 0xffa040, [s * 0.225, 0.46, 0.0], [0.05, 0.16, 0.2], [0, 0, s * 0.2], 1.6]), ...both((s) => [-0.06, 0, 0.06].map((z): Part => ["tube", 0x16696c, [s * 0.25, 0.46, z], [0.02, 0.2, 0.025], [0, 0, s * 0.2], undefined, "metal"])),
  ],
  "cafe-m5": [ // a ram baked in a hundred layers. The horns are the best part, and the last thing you see
    ...charger(0xb87238, 0x975028, 0x774024, 0x52311e, 0xffc45a), ...[-0.42, -0.26, -0.1, 0.06, 0.2].map((z, i): Part => ["ball", i % 2 ? 0xe0a050 : 0xc88440, [0, 0.62 + 0.05 * Math.sin(i), z], [0.6 - Math.abs(z + 0.02) * 0.45, 0.56 - Math.abs(z + 0.02) * 0.5, 0.2], [0.25, 0, 0]]),
    ...both((s): Part[] => along(9, (t) => { const a = 2.1 - t * 5.2, r = 0.27 - 0.07 * t; return [s * (0.14 + 0.34 * Math.sin(t * 1.35)), 0.68 + Math.sin(a) * r, 0.32 + Math.cos(a) * r]; }).map((p, i): Part => { const w = 0.2 * Math.sin(0.5 + (i / 9) * 2.5) + 0.03; return ["ball", i % 2 ? 0xf2b85c : 0x9a4c1e, p, [w * 0.95, w, w], undefined, undefined, "skin"]; })),
    ...crest(0xe0a050, [[0, 0.86, 0.1], [0, 0.86, -0.06], [0, 0.8, -0.22]], 0.18, 0.15, 0.6), ["ball", 0xffc45a, [0, 0.69, 0.545], [0.07, 0.09, 0.05], undefined, 1.6], spike(0x975028, [0, 0.36, 0.54], [0, 0.18, 0.5], 0.13, undefined, "skin"),
  ],
  "cafe-m6": [ // a colossus of dark chocolate and stone-cold frosting, with cherry lava between the layers
    ["tube", 0x693223, [0, 0.4, 0], [0.6, 0.22, 0.5], undefined, undefined, "ceramic"], ["tube", 0xff3f5c, [0, 0.52, 0], [0.63, 0.045, 0.52], undefined, 1.5], ["tube", 0x774024, [0, 0.65, 0], [0.74, 0.22, 0.56], undefined, undefined, "ceramic"], ["tube", 0xff3f5c, [0, 0.77, 0], [0.7, 0.045, 0.55], undefined, 1.5], ["tube", 0x693223, [0, 0.88, 0], [0.66, 0.18, 0.52], undefined, undefined, "ceramic"], ["tube", 0xf4dcc8, [0, 0.975, 0], [0.68, 0.05, 0.54], undefined, undefined, "ceramic"],
    ...around(11, (a, i) => ["ball", 0xf4dcc8, [Math.sin(a) * 0.33, 0.94 - 0.03 * (i % 3), Math.cos(a) * 0.26], [0.1, 0.17 + 0.06 * (i % 3), 0.07], undefined, undefined, "ceramic"]), ["ball", 0x693223, [0, 1.06, 0.12], [0.3, 0.28, 0.3]], ["ball", 0x693223, [0, 0.96, 0.24], [0.22, 0.14, 0.16]], ["ball", VOID, [0, 0.96, 0.31], [0.15, 0.04, 0.05], undefined, undefined, "eye"], ...glare(0xffb040, 1.07, 0.255, 0.075, 0.11),
    ...[-0.9, -0.45, 0, 0.45, 0.9].flatMap((a, i): Part[] => [["tube", 0x3aa99f, [Math.sin(a) * 0.14, 1.2 + Math.cos(a) * 0.02, 0.06], [0.05, 0.17, 0.05], [0, 0, -a * 0.5], undefined, "ceramic"], ["cone", 0xffb040, [Math.sin(a) * 0.18, 1.34 + Math.cos(a) * 0.02 + (i === 2 ? 0.02 : 0), 0.06], [0.055, 0.14, 0.055], [0, 0, -a * 0.4], 2]]),
    ...both((s): Part[] => [["ball", 0x804627, [s * 0.42, 0.84, 0], [0.34, 0.3, 0.38]], ["ball", 0xf4dcc8, [s * 0.43, 0.95, 0], [0.28, 0.12, 0.32], [0, 0, -s * 0.3], undefined, "ceramic"], ["ball", 0xc81f3c, [s * 0.44, 1.05, 0], [0.13, 0.13, 0.13], undefined, 0.5], ...limb(0x693223, [[s * 0.48, 0.74, 0.02], [s * 0.6, 0.5, 0.06], [s * 0.54, 0.24, 0.16]], 0.2, 0.19), ["ball", 0x52241b, [s * 0.54, 0.18, 0.2], [0.3, 0.28, 0.3]], ["ring", 0xff3f5c, [s * 0.565, 0.36, 0.11], [0.2, 0.7, 0.2], [0.4, 0, s * 0.15], 1.5], ...claws(0xf4dcc8, [s * 0.54, 0.16, 0.32], 0.15, 0.6), ["tube", 0x693223, [s * 0.18, 0.19, 0], [0.26, 0.26, 0.28]], ["ball", 0x52241b, [s * 0.18, 0.07, 0.06], [0.3, 0.15, 0.38]]]),
  ],

  "cafe-lotus": [ // a lotus of black glass, its petals edged with light, around a star
    ...[[9, 1.32, 0.74, 0.3], [8, 0.92, 0.7, 0.28], [7, 0.6, 0.52, 0.22]].flatMap(([count, lean, long, wide], ring) =>
      Array.from({ length: count }, (_, i): Part[] => {
        const a = ((i + ring * 0.5) / count) * Math.PI * 2;
        const at = (reach: number, up: number): [number, number, number] =>
          [-Math.sin(lean) * Math.cos(a) * reach, 0.14 + ring * 0.02 + Math.cos(lean) * reach + up, Math.sin(lean) * Math.sin(a) * reach];
        return [
          ["ball", [0x140a30, 0x1c0e44, 0x2a1466][ring], at(long * 0.56, 0), [0.07, long, wide], [0, a, lean]],
          ["ball", [0xff5fa2, 0xb56bff, 0x7fe8ff][ring], at(long * 0.575, -0.012), [0.035, long * 1.05, wide * 1.13], [0, a, lean], 1.1],
        ];
      }).flat()),
    ["gem", 0xfff3e0, [0, 0.57, 0], [0.17, 0.26, 0.17], undefined, 2.2],
    ["hoop", 0xffb866, [0, 0.3, 0], [1.5, 1.5, 1.5], [0.12, 0, 0.16], 1.6],
  ],

  // Gear
  "cindra-g": [ // a kettle that is a rocket: red glazed clay, dark metal, and fire where the tea was
    ["ball", 0xe0382c, [0, 0.52, 0], [0.68, 0.64, 0.66], undefined, undefined, "ceramic"], ["ball", 0x7a1428, [0, 0.36, 0], [0.58, 0.4, 0.56], undefined, undefined, "ceramic"],
    ["ring", 0x4a3550, [0, 0.42, 0], [0.655, 0.36, 0.635], undefined, undefined, "metal"], ["ring", 0xff4f8a, [0, 0.66, 0], [0.6, 0.1, 0.58], undefined, 1.1],
    ...around(12, (a) => ["ball", 0xffc27a, [Math.sin(a) * 0.35, 0.42, Math.cos(a) * 0.34], [0.034, 0.034, 0.034], undefined, undefined, "metal"]),
    // lid and its light
    ["tube", 0x4a3550, [0, 0.81, 0], [0.36, 0.045, 0.36], undefined, undefined, "metal"], ["ball", 0xe0382c, [0, 0.83, 0], [0.31, 0.12, 0.31], undefined, undefined, "ceramic"], ["tube", 0x4a3550, [0, 0.9, 0], [0.07, 0.06, 0.07], undefined, undefined, "metal"],
    ["ball", 0xffb45e, [0, 0.955, 0], [0.085, 0.085, 0.085], undefined, 1.7],
    // spout, open and glowing
    ...strand(0xc42c2c, [[0.26, 0.42, 0], [0.4, 0.5, 0], [0.46, 0.64, 0], [0.55, 0.76, 0]], 0.17, 0.1, "skin"), ["tube", 0x4a3550, [0.565, 0.78, 0], [0.13, 0.05, 0.13], [0, 0, -0.65], undefined, "metal"], ["ball", 0xff8a3c, [0.58, 0.8, 0], [0.09, 0.04, 0.09], [0, 0, -0.65], 2],
    // handle
    ...[[0, 1, 10, 0x4a3550, 0.055], [0.34, 0.7, 4, 0xa84a7a, 0.085]].flatMap(([from, to, steps, color, wide]) => strand(color, along(steps, (t) => { const k = from + (to - from) * t; return [-0.3 + 0.13 * k - 0.31 * Math.sin(k * Math.PI), 0.38 + 0.4 * k, 0]; }), wide, wide, "metal")),
    // a window into the fire
    ["ring", 0xffc27a, [0, 0.54, 0.315], [0.22, 0.3, 0.22], [Math.PI / 2 - 0.06, 0, 0], undefined, "metal"], ["ball", 0xff7a3c, [0, 0.54, 0.3], [0.2, 0.2, 0.06], undefined, 1.5], ["ball", 0xffe0a0, [0, 0.51, 0.325], [0.1, 0.08, 0.03], undefined, 2],
    // three fins, and engines with flames
    ...[-1, 1].flatMap((s): Part[] => [["cone", 0xff4f8a, [s * 0.3, 0.2, 0.12], [0.06, 0.34, 0.2], [0.2, 0, s * 0.35], undefined, "ceramic"], ["tube", 0x4a3550, [s * 0.18, 0.2, 0], [0.17, 0.12, 0.17], undefined, undefined, "metal"], ["ring", 0xffc27a, [s * 0.18, 0.15, 0], [0.19, 0.3, 0.19], undefined, undefined, "metal"],
      ["cone", 0xff4f6a, [s * 0.18, 0.03, 0], [0.16, 0.26, 0.16], [Math.PI, 0, 0], 1.3], ["cone", 0xffc25e, [s * 0.18, 0.07, 0], [0.095, 0.19, 0.095], [Math.PI, 0, 0], 2.2]]),
  ],
  "vitrix-g": [ // a pair of fins
    ...pair((s) => ["cone", 0x4da3ff, [s * 0.26, 0.5, 0], [0.42, 0.9, 0.1], [0, 0, -s * 0.35]]),
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.2, 0.36, 0.06], [0.2, 0.5, 0.08], [0, 0, -s * 0.35]]),
    ["ring", 0x3de0d0, [0, 0.16, 0], [0.5, 0.6, 0.5], undefined, 1.4],
  ],
  "vitrix-helm": [ // a diver's helmet in a bubble
    ["ball", 0x4da3ff, [0, 0.52, 0], [0.72, 0.7, 0.68]],
    ["tube", 0xffd166, [0, 0.18, 0], [0.6, 0.12, 0.58]],
    ["ring", 0xffd166, [0, 0.54, 0.28], [0.46, 0.7, 0.46], [Math.PI / 2, 0, 0]],
    ["ball", 0xd8f0ff, [0, 0.54, 0.24], [0.4, 0.4, 0.24]],
    ["ball", CREAM, [-0.08, 0.62, 0.36], [0.09, 0.09, 0.04], undefined, 1.2],
    ["tube", 0xffd166, [0, 0.9, 0], [0.14, 0.12, 0.14]],
    ["hoop", 0xffffff, [0, 0.52, 0], [1.02, 1, 1.02], [Math.PI / 2, 0, 0], 1.1],
    ["hoop", 0x9fe0ff, [0, 0.52, 0], [1.02, 1, 1.02], [0.4, 0, 0.4], 1.1],
  ],
  "mosshara-g": [ // a wreath of leaves and a flower
    ["ring", 0x7a5a3c, [0, 0.5, 0], [0.74, 0.9, 0.74], [Math.PI / 2, 0, 0]],
    ...Array.from({ length: 9 }, (_, i): Part => {
      const a = (i / 9) * Math.PI * 2;
      return ["ball", i % 2 ? 0x5fd068 : 0x3f8f4a, [Math.cos(a) * 0.37, 0.5 + Math.sin(a) * 0.37, 0.02], [0.26, 0.13, 0.12], [0, 0, a + 1]];
    }),
    ["gem", 0xff9ac0, [0.2, 0.2, 0.1], [0.2, 0.2, 0.16]],
  ],
  "nocthra-g": [ // a faceted shell
    ["gem", 0x432a85, [0, 0.48, 0], [0.86, 0.82, 0.5]],
    ["gem", 0x7a52d8, [0, 0.5, 0.12], [0.58, 0.56, 0.4]],
    ["gem", 0xe8dcff, [0, 0.52, 0.3], [0.16, 0.2, 0.1], undefined, 1.3],
  ],
};

const mug = (color: number, dark: number, side: number): Part[] => [
  ["tube", 0xe8dcf4, [0, 0.03, 0], [1.5, 0.07, 1.5], undefined, undefined, "ceramic"], ["ring", dark, [0, 0.06, 0], [1.34, 0.5, 1.34], undefined, undefined, "ceramic"],
  ["tube", color, [0, 0.5, 0], [0.98, 0.84, 0.98], undefined, undefined, "ceramic"], ["tube", dark, [0, 0.12, 0], [0.8, 0.12, 0.8], undefined, undefined, "ceramic"],
  ["ring", color, [0, 0.92, 0], [0.94, 0.9, 0.94], undefined, undefined, "ceramic"], ["ring", dark, [0, 0.68, 0], [1.0, 0.4, 1.0], undefined, undefined, "ceramic"],
  ["tube", 0x5a2c1c, [0, 0.905, 0], [0.88, 0.05, 0.88], undefined, undefined, "ceramic"], ["hoop", 0xe8a060, [0, 0.93, 0], [0.7, 1, 0.7], undefined, 0.5],
  ["ring", color, [side * 0.52, 0.52, 0], [0.58, 1.3, 0.58], [Math.PI / 2, 0, 0], undefined, "ceramic"],
];
/** Things on the match table that are sculpted like the creatures. `sculpt.ts` carves craters into the moon. */
export const PROPS: Record<string, Part[]> = {
  "prop-moon": [["ball", 0xc9bfe6, [0, 0, 0], [1, 1, 1], undefined, undefined, "stone"]],
  "prop-mug-pink": mug(0xf0457f, 0x8a2456, -1),
  "prop-mug-teal": mug(0x34b8b0, 0x1c6a74, 1),
};
