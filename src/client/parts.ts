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

const EARS: Record<string, Part[]> = {
  none: [],
  round: pair((s) => ["ball", 0, [s * 0.21, 0.9, 0.06], [0.18, 0.18, 0.1]]),
  point: pair((s) => ["cone", 0, [s * 0.17, 0.95, 0.08], [0.18, 0.3, 0.1], [0, 0, -s * 0.2]]),
  long: pair((s) => ["ball", 0, [s * 0.12, 1.06, 0.04], [0.13, 0.46, 0.09], [0, 0, -s * 0.15]]),
};
/** A four-legged animal of the 4th century: its fur, belly and paws, its ears, then what makes it special. */
const beast = (fur: number, belly: number, paws: number, ears: keyof typeof EARS, ...rest: Part[]): Part[] => [
  ["ball", fur, [0, 0.34, -0.06], [0.58, 0.52, 0.66]], ["ball", belly, [0, 0.29, 0.1], [0.42, 0.38, 0.42]], ["ball", fur, [0, 0.7, 0.12], [0.5, 0.42, 0.44]],
  ["ball", belly, [0, 0.61, 0.3], [0.25, 0.18, 0.16]], ["ball", INK, [0, 0.65, 0.38], [0.08, 0.06, 0.05]], ...eyes(0.75, 0.31, 0.13, 0.09),
  ...EARS[ears].map(([shape, , ...place]): Part => [shape, fur, ...place]), ...pair((s) => ["ball", paws, [s * 0.18, 0.06, 0.14], [0.2, 0.13, 0.28]]), ...rest,
];
/** The same for birds, with a beak and wings. */
const bird = (coat: number, belly: number, wing: number, ...rest: Part[]): Part[] => [
  ["ball", coat, [0, 0.38, -0.04], [0.54, 0.62, 0.54]], ["ball", belly, [0, 0.34, 0.1], [0.38, 0.46, 0.36]], ["ball", coat, [0, 0.78, 0.06], [0.4, 0.38, 0.38]],
  ["cone", 0xffb866, [0, 0.74, 0.3], [0.13, 0.24, 0.1], [Math.PI / 2, 0, 0]], ...eyes(0.82, 0.22, 0.11, 0.09),
  ...pair((s) => ["ball", wing, [s * 0.29, 0.4, -0.04], [0.12, 0.44, 0.38], [0, 0, s * 0.25]]), ...pair((s) => ["box", 0xffb866, [s * 0.12, 0.03, 0.1], [0.15, 0.05, 0.22]]), ...rest,
];
const tail = (color: number, glow?: number): Part => ["cone", color, [0, 0.26, -0.48], [0.18, 0.5, 0.18], [-1.7, 0, 0], glow];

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
  "cindra-gecko": beast(0xff7a4c, 0xffd9a8, 0x8a2a1e, "none", tail(0xff7a4c), ["tube", INK, [0, 0.02, 0], [1.05, 0.05, 1.0]], ["ring", 0xffb866, [0, 0.05, 0], [1.0, 0.4, 0.95], undefined, 1.4], ["ball", 0xd9432c, [0, 0.62, -0.22], [0.16, 0.1, 0.16]], ["ball", 0xd9432c, [0.16, 0.56, -0.26], [0.12, 0.1, 0.12]]),
  "cindra-wombat": beast(0x9a5a48, 0xe0a08a, 0x5a1a16, "round", ["box", 0x8a2a1e, [0.42, 0.42, 0.16], [0.1, 0.4, 0.34], [0, 0, -0.2]], ["box", 0xe0b98a, [0.52, 0.44, 0.16], [0.08, 0.46, 0.38], [0, 0, -0.2]], ["cone", 0xffb866, [0.46, 0.3, 0.44], [0.14, 0.34, 0.14], [1.6, 0, 0], 1.6]),
  "cindra-crab": [
    ["ball", 0xd9432c, [0, 0.34, 0], [0.76, 0.46, 0.56]], ...pair((s) => ["gem", 0xff7a4c, [s * 0.5, 0.6, 0.14], [0.3, 0.34, 0.2]]), ...pair((s) => ["tube", 0x8a2a1e, [s * 0.4, 0.42, 0.1], [0.1, 0.3, 0.1], [0, 0, -s * 0.7]]), ...eyes(0.46, 0.27, 0.15, 0.13),
    ...[-0.2, 0.05].flatMap((z) => pair((s) => ["cone", 0x8a2a1e, [s * 0.32, 0.1, z], [0.1, 0.26, 0.1], [Math.PI, 0, s * 0.5]])), ...[-0.18, 0, 0.18].map((x): Part => ["tube", x ? 0xff5fa2 : 0xffd166, [x, 0.72, -0.08], [0.14, 0.4, 0.14]]), ...[-0.18, 0, 0.18].map((x): Part => ["gem", 0xffd166, [x, 1.0, -0.08], [0.1, 0.16, 0.1], undefined, 1.7]),
  ],
  "cindra-goat": beast(0xe0b98a, CREAM, 0x5a1a16, "round", ...pair((s): Part => ["cone", 0xffb866, [s * 0.15, 1.04, 0], [0.13, 0.42, 0.13], [-0.4, 0, -s * 0.3], 1.5]), ["cone", 0xe0b98a, [0, 0.44, 0.34], [0.13, 0.26, 0.1], [Math.PI, 0, 0]], ...[-0.1, 0.1].map((x): Part => ["tube", 0x7a5a3c, [x, 0.66, -0.26], [0.12, 0.6, 0.12], [0, 0, Math.PI / 2]])),
  "cindra-stoat": beast(0xc9563a, CREAM, 0x5a1a16, "round", tail(INK), ...pair((s): Part => ["tube", 0x7a5a3c, [0.42 + s * 0.09, 0.72, 0.14], [0.06, 0.34, 0.06], [0, 0, -s * 0.5]]), ["tube", 0x7a5a3c, [0.42, 0.42, 0.14], [0.07, 0.4, 0.07]], ["ball", 0xff7a4c, [0.42, 0.92, 0.14], [0.2, 0.2, 0.2], undefined, 1.6]),
  "cindra-buffalo": beast(0x6e2f28, 0xb8644c, 0x3a1620, "none", ["ball", 0x5a1a16, [0, 0.58, -0.2], [0.72, 0.56, 0.56]], ...pair((s): Part => ["cone", CREAM, [s * 0.34, 0.92, 0.1], [0.13, 0.4, 0.13], [0, 0, -s * 0.8]]), ...[-0.18, 0, 0.18].map((x): Part => ["cone", 0xffb866, [x, 0.98 - Math.abs(x) * 0.6, -0.2], [0.2, 0.44, 0.2], [0, 0, -x], 1.6])),
  "cindra-hydra": [
    ["ball", 0xa8281e, [0, 0.3, -0.08], [0.8, 0.52, 0.76]], ["ball", 0xffb866, [0, 0.26, 0.14], [0.46, 0.32, 0.36], undefined, 1.2], tail(0x7a1f1a),
    ...[-1, 0, 1].flatMap((s): Part[] => [["tube", 0xc9382a, [s * 0.25, 0.62, 0.02], [0.17, 0.5, 0.17], [0.15, 0, -s * 0.45]], ["ball", 0xff5a3c, [s * 0.38, 0.9 + (s ? 0 : 0.1), 0.12], [0.3, 0.26, 0.38]], ...eyes(0.96 + (s ? 0 : 0.1), 0.27, 0.08, 0.07).map(([a, b, [x, y, z], ...r]): Part => [a, b, [x + s * 0.38, y, z], ...r]), ["cone", 0xffd166, [s * 0.38, 1.1 + (s ? 0 : 0.1), 0], [0.09, 0.24, 0.09], [-0.5, 0, 0], 1.3]]),
    ...pair((s) => ["ball", 0x5a1a16, [s * 0.3, 0.08, 0.18], [0.24, 0.16, 0.32]]),
  ],
  "vitrix-penguin": bird(0x2564b5, CREAM, 0x1f3f8a, ["ring", 0xff9ac0, [0, 0.36, 0], [0.92, 1.4, 0.86]], ["tube", 0xe0b98a, [0.46, 0.6, 0.16], [0.05, 0.9, 0.05], [0, 0, -0.2]], ["ball", 0xffd166, [0.55, 1.04, 0.16], [0.2, 0.3, 0.06]]),
  "vitrix-walrus": beast(0x6f8fc0, 0xd8f0ff, 0x3f6fb4, "none", ...pair((s): Part => ["cone", CREAM, [s * 0.08, 0.44, 0.38], [0.07, 0.28, 0.07], [Math.PI, 0, 0]]), ["cone", 0xff5a3c, [0, 1.0, 0.04], [0.34, 0.3, 0.34]], ["ball", 0xfff27a, [0, 1.18, 0.04], [0.14, 0.14, 0.14], undefined, 1.8], ["ring", CREAM, [0, 0.92, 0.06], [0.42, 0.8, 0.42]]),
  "vitrix-dolphin": [
    ["ball", 0x4da3ff, [0, 0.52, 0], [0.5, 0.5, 0.88]], ["ball", 0xd8f0ff, [0, 0.43, 0.08], [0.42, 0.34, 0.74]], ["cone", 0x4da3ff, [0, 0.5, 0.5], [0.18, 0.34, 0.16], [Math.PI / 2, 0, 0]], ["cone", 0x2f7bd6, [0, 0.84, -0.06], [0.08, 0.34, 0.3], [-0.4, 0, 0]], ...pair((s) => ["cone", 0x2f7bd6, [s * 0.3, 0.38, 0.06], [0.16, 0.34, 0.06], [0, 0, s * 2]]),
    ...pair((s) => ["cone", 0x2f7bd6, [s * 0.15, 0.5, -0.5], [0.2, 0.32, 0.06], [-1.5, 0, s * 0.6]]), ...eyes(0.6, 0.34, 0.17, 0.1), ...[0.3, 0.5, 0.7].map((r, i): Part => ["hoop", 0x3de0d0, [0, 0.12 + i * 0.02, 0.2], [r * 1.5, 1, r * 1.5], undefined, 1.4]),
  ],
  "vitrix-puffin": bird(0x1f3f8a, CREAM, 0x1f3f8a, ["ball", CREAM, [0, 0.76, 0.14], [0.36, 0.3, 0.28]], ["cone", 0xff7a4c, [0, 0.73, 0.36], [0.18, 0.28, 0.12], [Math.PI / 2, 0, 0]], ...eyes(0.82, 0.27, 0.12, 0.09), ...[0.5, 0.7].map((z, i): Part => ["hoop", 0x8fe8ff, [0, 0.72, z], [0.26 + i * 0.2, 1, 0.26 + i * 0.2], [Math.PI / 2, 0, 0], 1.4])),
  "vitrix-hermit": [
    ["ball", 0xff9a6c, [0, 0.22, 0.2], [0.62, 0.36, 0.5]], ...pair((s) => ["gem", 0xff7a4c, [s * 0.42, 0.3, 0.38], [0.28, 0.3, 0.2]]), ...pair((s) => ["tube", 0xff9a6c, [s * 0.12, 0.44, 0.34], [0.05, 0.2, 0.05]]), ...eyes(0.56, 0.36, 0.12, 0.13), ...pair((s) => ["cone", 0xd9643a, [s * 0.3, 0.08, 0.08], [0.1, 0.22, 0.1], [Math.PI, 0, s * 0.5]]),
    ...[0, 1, 2].map((i): Part => ["tube", i % 2 ? 0xff5a3c : CREAM, [0, 0.36 + i * 0.2, -0.16], [0.5 - i * 0.07, 0.2, 0.5 - i * 0.07]]), ["tube", 0xfff27a, [0, 0.96, -0.16], [0.26, 0.16, 0.26], undefined, 1.9], ["cone", 0x2564b5, [0, 1.12, -0.16], [0.4, 0.2, 0.4]],
  ],
  "vitrix-octopus": [
    ["ball", 0x4f7fe0, [0, 0.72, 0], [0.7, 0.66, 0.62]], ...eyes(0.66, 0.28, 0.17, 0.12), ...[-2.4, -1.5, -0.7, 0.7, 1.5, 2.4].map((a): Part => ["ball", 0x2f55b0, [Math.sin(a) * 0.36, 0.2, Math.cos(a) * 0.3], [0.2, 0.42, 0.2], [Math.cos(a) * -0.5, 0, Math.sin(a) * 0.5]]),
    ["tube", 0xffd166, [0, 0.36, 0.4], [0.4, 0.07, 0.4], [Math.PI / 2, 0, 0]], ["tube", CREAM, [0, 0.36, 0.44], [0.32, 0.04, 0.32], [Math.PI / 2, 0, 0], 0.8], ["box", INK, [0, 0.41, 0.47], [0.03, 0.12, 0.02]], ["box", INK, [0.05, 0.36, 0.47], [0.11, 0.03, 0.02]], ["hoop", 0x3de0d0, [0, 0.8, 0], [1.1, 1.4, 1.1], [0.3, 0, 0.3], 1.5],
  ],
  "vitrix-narwhal": [
    ["ball", 0x3f6fb4, [0, 0.42, -0.04], [0.78, 0.62, 0.9]], ["ball", 0xd8f0ff, [0, 0.3, 0.1], [0.62, 0.42, 0.72]], ...eyes(0.5, 0.36, 0.24, 0.11), ["cone", 0xfff3e0, [0, 0.84, 0.44], [0.13, 0.66, 0.13], [0.6, 0, 0], 1.1], ...pair((s) => ["cone", 0x2564b5, [s * 0.46, 0.28, 0.02], [0.2, 0.36, 0.07], [0, 0, s * 2]]), ...pair((s) => ["cone", 0x2564b5, [s * 0.16, 0.68, -0.5], [0.22, 0.36, 0.08], [0, 0, -s * 0.9]]),
    ...[0.3, 0.46, 0.62].map((r, i): Part => ["hoop", 0x3de0d0, [0, 0.96 + i * 0.05, 0.54 + i * 0.03], [r, 1, r], [0.6, 0, 0], 1.6]),
  ],
  "mosshara-wren": bird(0x9a7a50, CREAM, 0x5fd068, ["cone", 0x5fd068, [0, 0.46, -0.36], [0.16, 0.4, 0.08], [-0.7, 0, 0]], ["tube", 0x3aa99f, [0.44, 0.34, 0.2], [0.3, 0.28, 0.3]], ["tube", 0x3aa99f, [0.6, 0.42, 0.34], [0.06, 0.3, 0.06], [0.9, 0, -0.5]], ["ring", 0x3aa99f, [0.34, 0.5, 0.2], [0.26, 0.6, 0.26], [Math.PI / 2, 0, 0]], ["gem", 0x8fe8ff, [0.66, 0.32, 0.46], [0.08, 0.13, 0.08], undefined, 1.4]),
  "mosshara-capybara": beast(0xa8703c, 0xd8b890, 0x6e4630, "round", ["ball", 0xa8703c, [0, 0.62, 0.28], [0.34, 0.26, 0.3]], ["ball", INK, [0, 0.68, 0.42], [0.13, 0.07, 0.05]], ["tube", CREAM, [0, 0.99, 0.08], [0.26, 0.2, 0.26]], ["tube", 0x4a2a1c, [0, 1.09, 0.08], [0.2, 0.02, 0.2]], ["ball", CREAM, [0.03, 1.11, 0.1], [0.09, 0.05, 0.09]]),
  "mosshara-rabbit": beast(0xe6d2c4, CREAM, 0xc4a898, "long", ["cone", 0xd9417a, [0.3, 0.3, 0.32], [0.24, 0.42, 0.24], [Math.PI, 0, 0.2]], ["ball", 0xff7ab0, [0.28, 0.46, 0.32], [0.26, 0.2, 0.26]], ...pair((s): Part => ["ball", 0x5fd068, [0.28 + s * 0.07, 0.66, 0.32], [0.09, 0.26, 0.05], [0, 0, -s * 0.3]]), ["ball", CREAM, [0, 0.34, -0.42], [0.2, 0.2, 0.2]]),
  "mosshara-goose": bird(CREAM, 0xffffff, 0xe6d2c4, ["tube", CREAM, [0, 0.66, 0.04], [0.24, 0.3, 0.24]], ["cone", 0xffd98a, [0, 1.02, 0.02], [0.5, 0.2, 0.5]], ["tube", 0x5fd068, [0, 0.96, 0.02], [0.4, 0.05, 0.4]], ["gem", 0xff9ac0, [0.2, 1.0, 0.16], [0.13, 0.13, 0.13]], ["box", 0x5fd068, [0, 0.58, 0.14], [0.34, 0.08, 0.28]]),
  "mosshara-hive": beast(0x8a6a48, 0xd8b890, 0x5a4630, "round", ...[0, 1, 2].map((i): Part => ["tube", i % 2 ? 0xe0a35a : 0xffd166, [0, 0.62 + i * 0.13, -0.32], [0.46 - i * 0.09, 0.14, 0.46 - i * 0.09]]), ...([[-0.46, 0.8, 0.1], [0.48, 0.96, -0.1], [0.4, 0.5, 0.3]] as const).map((p): Part => ["gem", 0xfff27a, [...p], [0.11, 0.09, 0.12], undefined, 1.3])),
  "mosshara-yak": beast(0x3f6f3a, 0x8fdc7a, 0x4a3826, "none", ["ball", 0x2f5530, [0, 0.46, -0.16], [0.86, 0.66, 0.74]], ...pair((s): Part => ["cone", 0xe0c090, [s * 0.36, 0.96, 0.08], [0.12, 0.46, 0.12], [0, 0, -s * 0.6]]), ["ball", 0x5fd068, [0, 0.9, 0.12], [0.46, 0.2, 0.36]], ...[-0.3, 0, 0.3].map((x): Part => ["cone", 0x5fd068, [x, 0.84 - Math.abs(x) * 0.3, -0.24], [0.14, 0.3, 0.14], [-0.4, 0, -x * 1.5]])),
  "mosshara-sloth": beast(0x9a8a60, 0xe0d0a8, 0x5a4630, "none", ...pair((s): Part => ["ball", 0x5a4630, [s * 0.14, 0.73, 0.28], [0.17, 0.11, 0.08], [0, 0, -s * 0.4]]), ...eyes(0.75, 0.33, 0.13, 0.08), ["ball", 0x3f8f4a, [0, 0.92, 0], [0.44, 0.14, 0.4]], ["ball", 0xbfeaff, [0.42, 0.34, 0.2], [0.34, 0.42, 0.34]], ["ring", 0xffd166, [0.42, 0.16, 0.2], [0.36, 0.8, 0.36]], ["ball", 0x8fdc7a, [0.42, 0.54, 0.24], [0.22, 0.2, 0.2]], ["gem", 0xff9ac0, [0.42, 0.7, 0.24], [0.13, 0.13, 0.13], undefined, 1.2]),
  "nocthra-rat": beast(0x6a5f8a, 0xb7a8d0, 0xff9ac0, "round", tail(0xff9ac0), ["tube", CREAM, [0, 1.02, 0.08], [0.16, 0.26, 0.16]], ["ball", CREAM, [0, 0.91, 0.08], [0.26, 0.07, 0.26]], ["cone", 0xffb866, [0, 1.24, 0.08], [0.11, 0.2, 0.11], undefined, 1.8]),
  "nocthra-possum": beast(0x8a7fae, CREAM, 0x432a85, "round", tail(0xff9ac0), ["box", 0x5a3f7a, [0, 0.2, 0.42], [0.74, 0.28, 0.16]], ...[-0.2, 0, 0.2].map((x): Part => ["ball", 0xffd166, [x, 0.38, 0.42], [0.16, 0.16, 0.08], undefined, 1.1]), ["ring", 0x3de0d0, [0.13, 0.76, 0.34], [0.2, 0.4, 0.2], [Math.PI / 2, 0, 0], 1.1]),
  "nocthra-hen": bird(0x4a318f, 0xb79cff, 0x3a2570, ...[-0.06, 0.05, 0.16].map((z): Part => ["cone", 0xd9417a, [0, 1.0, z - 0.04], [0.08, 0.2, 0.12]]), ["ball", 0xd9417a, [0, 0.62, 0.28], [0.1, 0.16, 0.07]], ...[-1, 0, 1].map((a): Part => ["cone", 0x9b6bff, [a * 0.14, 0.62, -0.34], [0.14, 0.5, 0.08], [-0.6, 0, -a * 0.5]]), ["ball", 0x3de0d0, [0.42, 0.2, 0.24], [0.26, 0.32, 0.26], undefined, 1.2]),
  "nocthra-gopher": beast(0x7a6a8a, 0xd8c8e8, 0x432a85, "round", ["ball", 0x2a1d4f, [0, 0.03, 0], [1.1, 0.2, 1.0]], ["tube", 0x8a6a48, [0.44, 0.52, 0.12], [0.05, 0.8, 0.05], [0, 0, -0.1]], ["box", 0x9aa4c0, [0.41, 0.2, 0.12], [0.22, 0.26, 0.05]], ["box", 0xb7a8d0, [-0.42, 0.34, -0.14], [0.3, 0.46, 0.1]], ["ball", 0xb7a8d0, [-0.42, 0.56, -0.14], [0.3, 0.24, 0.1]]),
  "nocthra-sheep": beast(0x3a2570, 0x5a3aa8, 0x241545, "round", ...([[0, 0.5, -0.2, 0.7], [-0.26, 0.42, -0.02, 0.4], [0.26, 0.42, -0.02, 0.4], [0, 0.94, 0.04, 0.34]] as const).map(([x, y, z, r]): Part => ["ball", 0xe8dcff, [x, y, z], [r, r * 0.8, r]]), ["cone", 0x9b6bff, [0.08, 1.16, 0], [0.32, 0.4, 0.32], [0, 0, -0.5]], ["ball", 0xffd166, [0.28, 1.24, 0], [0.12, 0.12, 0.12], undefined, 1.4]),
  "nocthra-vole": beast(0x5a2f6a, 0xd8a8d0, 0x2a1d4f, "round", tail(0x5a2f6a), ["cone", 0xd9222f, [0, 0.44, -0.18], [0.92, 0.7, 0.6]], ...pair((s): Part => ["cone", 0xd9222f, [s * 0.24, 0.66, -0.06], [0.2, 0.34, 0.08], [0, 0, -s * 0.5]]), ...pair((s): Part => ["cone", CREAM, [s * 0.05, 0.52, 0.38], [0.05, 0.12, 0.05], [Math.PI, 0, 0]])),
  "nocthra-magpie": bird(0x1f1838, CREAM, 0x4a318f, ["cone", 0x3de0d0, [0, 0.3, -0.44], [0.14, 0.7, 0.08], [-1.9, 0, 0]], ["tube", INK, [0, 1.0, 0.04], [0.46, 0.04, 0.46]], ["tube", INK, [0, 1.14, 0.04], [0.3, 0.26, 0.3]], ["tube", 0xff5fa2, [0, 1.05, 0.04], [0.32, 0.06, 0.32]], ["ring", 0xffd166, [0.11, 0.83, 0.26], [0.18, 0.4, 0.18], [Math.PI / 2, 0, 0], 1.2], ["gem", 0x3de0d0, [0, 0.46, 0.32], [0.16, 0.2, 0.1], undefined, 1.6]),
  "cafe-barista": beast(0xc9563a, CREAM, 0x4a2028, "point", tail(0xd98f45), ...pair((s): Part => ["ball", CREAM, [s * 0.18, 0.68, 0.26], [0.16, 0.18, 0.12]]), ["box", 0x3aa99f, [0, 0.28, 0.3], [0.36, 0.34, 0.05]], ["box", 0x3aa99f, [0, 0.93, 0.18], [0.36, 0.08, 0.28]], ["tube", CREAM, [0.4, 0.42, 0.28], [0.2, 0.2, 0.2]], ["tube", 0x4a2a1c, [0.4, 0.52, 0.28], [0.16, 0.02, 0.16]], ["cone", CREAM, [0.4, 0.66, 0.28], [0.07, 0.2, 0.07], undefined, 0.8]),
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
  "cindra-m1": [ // a coffee bean with a flame on top
    ["ball", 0xb8432c, [0, 0.38, 0], [0.62, 0.74, 0.55]],
    ["box", 0x6e2018, [0, 0.62, 0.17], [0.05, 0.3, 0.18], [-0.5, 0, 0.15]],
    ["cone", 0xffb866, [0, 0.88, 0], [0.24, 0.38, 0.24], [0, 0, 0.15], 1.6],
    ...eyes(0.4, 0.26, 0.13),
    ...pair((s) => ["ball", 0x6e2018, [s * 0.15, 0.05, 0.05], [0.18, 0.12, 0.26]]),
  ],
  "cindra-m2": [ // a fox with big ears and a burning tail
    ["ball", 0xff5a3c, [0, 0.3, -0.05], [0.46, 0.44, 0.66]],
    ["ball", 0xff7a4c, [0, 0.6, 0.22], [0.5, 0.42, 0.42]],
    ["cone", CREAM, [0, 0.53, 0.46], [0.2, 0.26, 0.18], [Math.PI / 2, 0, 0]],
    ["ball", INK, [0, 0.54, 0.59], [0.07, 0.06, 0.06]],
    ...pair((s) => ["cone", 0xff5a3c, [s * 0.17, 0.88, 0.18], [0.2, 0.36, 0.12], [0, 0, -s * 0.2]]),
    ...eyes(0.65, 0.4, 0.13, 0.08),
    ...pair((s) => ["tube", 0x6e2018, [s * 0.14, 0.09, 0.14], [0.12, 0.2, 0.12]]),
    ["cone", 0xffb866, [0.12, 0.6, -0.42], [0.3, 0.66, 0.3], [-0.5, 0, -0.3], 1.5],
  ],
  "cindra-m4": [ // a boxy toaster with toast horns
    ["box", 0xc9462f, [0, 0.42, 0], [0.76, 0.52, 0.5]],
    ["box", 0x8a2a1e, [0, 0.7, 0], [0.66, 0.06, 0.4]],
    ...pair((s) => ["box", 0xe0a35a, [s * 0.17, 0.83, 0], [0.26, 0.3, 0.09], [0, 0, -s * 0.12]]),
    ["box", 0xffb866, [0, 0.27, 0.26], [0.42, 0.08, 0.03], undefined, 1.6],
    ...eyes(0.5, 0.26, 0.18, 0.12),
    ...pair((s) => ["box", 0x8a2a1e, [s * 0.48, 0.36, 0.08], [0.16, 0.36, 0.2]]),
    ...pair((s) => ["box", 0x5a1a16, [s * 0.2, 0.08, 0], [0.22, 0.16, 0.32]]),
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
  "vitrix-m1": [ // a droplet
    ["ball", 0x4da3ff, [0, 0.34, 0], [0.62, 0.62, 0.58]],
    ["cone", 0x4da3ff, [0, 0.74, 0], [0.42, 0.46, 0.42]],
    ["ball", 0xd8f0ff, [-0.16, 0.48, 0.2], [0.12, 0.16, 0.08], undefined, 1],
    ...eyes(0.32, 0.27, 0.12),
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
  "vitrix-m6": [ // a whale with a spout
    ["ball", 0x3b86e0, [0, 0.42, 0], [0.86, 0.66, 0.92]],
    ["ball", 0xd8f0ff, [0, 0.28, 0.14], [0.7, 0.44, 0.74]],
    ...pair((s) => ["cone", 0x2564b5, [s * 0.5, 0.3, 0.05], [0.24, 0.42, 0.08], [0, 0, s * 2.0]]),
    ["tube", 0x2564b5, [0, 0.62, -0.46], [0.16, 0.4, 0.16], [-0.7, 0, 0]],
    ...pair((s) => ["cone", 0x2564b5, [s * 0.16, 0.84, -0.56], [0.22, 0.36, 0.08], [0, 0, -s * 0.9]]),
    ["cone", 0x8fe8ff, [0, 0.86, 0.05], [0.16, 0.26, 0.16], [Math.PI, 0, 0], 1.2],
    ...eyes(0.5, 0.42, 0.24, 0.1),
  ],

  // Mosshara: leafy greens and bark
  "mosshara-m1": [ // a sprout with two leaves
    ["ball", 0x8fdc7a, [0, 0.32, 0], [0.56, 0.56, 0.52]],
    ["tube", 0x3f8f4a, [0, 0.68, 0], [0.07, 0.24, 0.07]],
    ...pair((s) => ["ball", 0x5fd068, [s * 0.2, 0.86, 0], [0.4, 0.1, 0.22], [0, 0, s * 0.5]]),
    ...eyes(0.34, 0.24, 0.12),
    ...pair((s) => ["ball", 0x3f8f4a, [s * 0.13, 0.04, 0.05], [0.17, 0.11, 0.22]]),
  ],
  "mosshara-m2": [ // a snail under a mossy spiral shell
    ["ball", 0xd8c890, [0, 0.14, 0.08], [0.36, 0.24, 0.92]],
    ["ball", 0x3f8f4a, [0, 0.46, -0.12], [0.52, 0.64, 0.64]],
    ...pair((s) => ["ring", 0x8fdc7a, [s * 0.2, 0.46, -0.12], [0.38, 0.6, 0.38], [0, 0, Math.PI / 2]]),
    ["ball", 0xd8c890, [0, 0.32, 0.44], [0.3, 0.32, 0.26]],
    ...pair((s) => ["tube", 0xd8c890, [s * 0.09, 0.54, 0.48], [0.05, 0.24, 0.05], [0.15, 0, -s * 0.25]]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.68, 0.5], [0.11, 0.11, 0.11]]),
    ["ball", 0xff9ac0, [0.05, 0.8, -0.1], [0.13, 0.1, 0.13]],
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
  "nocthra-m1": [ // an ink blot with a curl
    ["ball", 0x6a45c0, [0, 0.3, 0], [0.64, 0.56, 0.56]],
    ["cone", 0x6a45c0, [0.06, 0.68, 0], [0.34, 0.44, 0.34], [0, 0, -0.35]],
    ["ball", 0x9b6bff, [0.18, 0.84, 0], [0.16, 0.16, 0.16]],
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.13, 0.34, 0.25], [0.13, 0.17, 0.07], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.33, 0.285], [0.06, 0.08, 0.04]]),
  ],
  "nocthra-m2": [ // a crab with raised claws
    ["ball", 0x7a52d8, [0, 0.32, 0], [0.7, 0.42, 0.52]],
    ...pair((s) => ["tube", 0x5a3aa8, [s * 0.4, 0.44, 0.12], [0.1, 0.3, 0.1], [0, 0, -s * 0.7]]),
    ...pair((s) => ["gem", 0x9b6bff, [s * 0.48, 0.68, 0.16], [0.28, 0.34, 0.2], [0, 0, -s * 0.3]]),
    ...[-1, 1].flatMap((s) => [-0.12, 0.06].map((z): Part =>
      ["cone", 0x5a3aa8, [s * 0.32, 0.1, z], [0.1, 0.28, 0.1], [Math.PI, 0, s * 0.5]])),
    ...pair((s) => ["tube", 0x7a52d8, [s * 0.12, 0.56, 0.12], [0.05, 0.18, 0.05]]),
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.12, 0.68, 0.13], [0.13, 0.13, 0.13], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.68, 0.19], [0.06, 0.07, 0.04]]),
  ],
  "nocthra-m4": [ // a round owl
    ["ball", 0x5a3aa8, [0, 0.42, 0], [0.62, 0.76, 0.56]],
    ["ball", 0xb79cff, [0, 0.32, 0.12], [0.42, 0.48, 0.4]],
    ...pair((s) => ["cone", 0x5a3aa8, [s * 0.2, 0.86, 0.02], [0.18, 0.28, 0.12], [0, 0, -s * 0.35]]),
    ...pair((s) => ["tube", 0xe8dcff, [s * 0.14, 0.62, 0.25], [0.25, 0.06, 0.25], [Math.PI / 2, 0, 0], 1]),
    ...pair((s) => ["ball", INK, [s * 0.14, 0.62, 0.29], [0.11, 0.13, 0.06]]),
    ["cone", 0xffb866, [0, 0.52, 0.32], [0.09, 0.14, 0.09], [2.2, 0, 0]],
    ...pair((s) => ["ball", 0x432a85, [s * 0.32, 0.4, -0.02], [0.14, 0.52, 0.4], [0, 0, s * 0.2]]),
    ...pair((s) => ["ball", 0xffb866, [s * 0.12, 0.04, 0.12], [0.14, 0.08, 0.2]]),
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
  "cindra-match": [ // a matchstick with its head on fire
    ["box", 0xe0b98a, [0, 0.32, 0], [0.26, 0.56, 0.24]],
    ["ball", 0xd9432c, [0, 0.68, 0], [0.46, 0.44, 0.42]],
    ["cone", 0xffb866, [0, 0.98, 0], [0.3, 0.46, 0.3], [0, 0, 0.12], 1.6],
    ["cone", 0xff7a4c, [0.15, 0.88, 0], [0.16, 0.3, 0.16], [0, 0, -0.4], 1.4],
    ...eyes(0.68, 0.2, 0.1, 0.09),
    ...pair((s) => ["tube", 0xe0b98a, [s * 0.2, 0.4, 0.04], [0.07, 0.28, 0.07], [0, 0, s * 0.9]]),
    ...pair((s) => ["ball", 0x6e2018, [s * 0.11, 0.04, 0.05], [0.16, 0.1, 0.22]]),
  ],
  "cindra-toad": [ // a wide toad with popcorn popping out of its back
    ["ball", 0xd9432c, [0, 0.3, 0], [0.86, 0.52, 0.7]],
    ["ball", 0xffb27a, [0, 0.22, 0.14], [0.64, 0.34, 0.5]],
    ...pair((s) => ["ball", 0xff5a3c, [s * 0.22, 0.58, 0.16], [0.26, 0.26, 0.24]]),
    ...eyes(0.6, 0.27, 0.22, 0.12),
    ["box", 0x6e2018, [0, 0.3, 0.38], [0.36, 0.03, 0.03]],
    ...([[-0.2, 0.62, -0.16, 0.24], [0.04, 0.7, -0.2, 0.28], [0.26, 0.6, -0.18, 0.22], [0.1, 0.94, -0.12, 0.17], [-0.24, 0.9, -0.05, 0.14]] as const)
      .map(([x, y, z, r]): Part => ["gem", CREAM, [x, y, z], [r, r * 0.9, r], [x * 3, y, 0]]),
    ...pair((s) => ["ball", 0x8a2a1e, [s * 0.36, 0.08, 0.16], [0.28, 0.14, 0.34]]),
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
  "vitrix-shrimp": [ // a curled shrimp with crackling feelers
    ...[0, 1, 2, 3].map((i): Part => {
      const a = i * 0.75;
      return ["ball", i % 2 ? 0x8fd0ff : 0x4da3ff, [0, 0.46 - Math.cos(a) * 0.24 + 0.16, 0.14 - Math.sin(a) * 0.3], [0.44 - i * 0.05, 0.34 - i * 0.03, 0.34]];
    }),
    ["ball", 0x4da3ff, [0, 0.4, 0.2], [0.46, 0.46, 0.42]],
    ...[-1, 0, 1].map((s): Part => ["cone", 0x2f7bd6, [s * 0.12, 0.98, 0.1], [0.14, 0.26, 0.06], [0.5, 0, -s * 0.6]]),
    ...pair((s) => ["tube", 0xfff27a, [s * 0.2, 0.7, 0.34], [0.03, 0.46, 0.03], [0.5, 0, -s * 0.6], 1.5]),
    ...eyes(0.44, 0.39, 0.13, 0.11),
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.14, 0.1, 0.12], [0.08, 0.24, 0.08], [Math.PI, 0, 0]]),
  ],
  "vitrix-seal": [ // a seal balancing a bubble on its nose
    ["ball", 0x5f8fd0, [0, 0.26, -0.12], [0.6, 0.46, 0.84]],
    ["ball", 0x6fa8ea, [0, 0.5, 0.18], [0.46, 0.5, 0.44]],
    ["ball", 0xd8f0ff, [0, 0.42, 0.36], [0.28, 0.2, 0.18]],
    ["ball", INK, [0, 0.48, 0.46], [0.1, 0.07, 0.06]],
    ...eyes(0.58, 0.36, 0.13, 0.11),
    ["ball", 0xbfeaff, [0, 0.86, 0.36], [0.3, 0.3, 0.3]],
    ["hoop", 0xffffff, [0, 0.86, 0.36], [0.38, 0.6, 0.38], [0.5, 0, 0.3], 1.1],
    ...pair((s) => ["cone", 0x3f6fb4, [s * 0.38, 0.14, 0.16], [0.2, 0.4, 0.08], [0.2, 0, s * 1.9]]),
    ...pair((s) => ["cone", 0x3f6fb4, [s * 0.13, 0.16, -0.58], [0.18, 0.34, 0.07], [-1.6, 0, -s * 0.4]]),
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
  "mosshara-cub": [ // a bear cub with a clover on its head
    ["ball", 0x8a6a48, [0, 0.26, -0.02], [0.52, 0.46, 0.46]],
    ["ball", 0xa8845c, [0, 0.6, 0.06], [0.54, 0.46, 0.46]],
    ...pair((s) => ["ball", 0x8a6a48, [s * 0.22, 0.8, 0.02], [0.18, 0.18, 0.1]]),
    ["ball", CREAM, [0, 0.52, 0.27], [0.22, 0.16, 0.12]],
    ["ball", INK, [0, 0.56, 0.33], [0.08, 0.06, 0.05]],
    ...eyes(0.64, 0.27, 0.13, 0.09),
    ["tube", 0x3f8f4a, [0, 0.88, 0.06], [0.04, 0.16, 0.04]],
    ...[0, 1, 2].map((i): Part => ["ball", 0x5fd068, [Math.sin(i * 2.09) * 0.11, 0.98 + Math.cos(i * 2.09) * 0.1, 0.06], [0.18, 0.18, 0.07]]),
    ...pair((s) => ["ball", 0x8a6a48, [s * 0.16, 0.06, 0.12], [0.2, 0.14, 0.24]]),
  ],
  "mosshara-slug": [ // a slug under a heap of compost
    ["ball", 0xb8c86a, [0, 0.12, 0.04], [0.42, 0.22, 0.98]],
    ["ball", 0xb8c86a, [0, 0.3, 0.4], [0.3, 0.36, 0.28]],
    ["cone", 0x5a3f2a, [0, 0.44, -0.12], [0.62, 0.56, 0.64]],
    ["box", 0xff9ac0, [0.18, 0.4, 0.06], [0.14, 0.05, 0.12], [0.4, 0.5, -0.8]],
    ["ball", 0xff7a4c, [-0.16, 0.36, 0.1], [0.13, 0.13, 0.1]],
    ["box", CREAM, [-0.06, 0.6, 0.02], [0.14, 0.12, 0.05], [0.3, 0.4, 0.4]],
    ["tube", 0x3f8f4a, [0.02, 0.8, -0.12], [0.05, 0.24, 0.05]],
    ...pair((s) => ["ball", 0x5fd068, [0.02 + s * 0.13, 0.93, -0.12], [0.26, 0.07, 0.15], [0, 0, s * 0.5]]),
    ...pair((s) => ["tube", 0xb8c86a, [s * 0.09, 0.54, 0.44], [0.05, 0.22, 0.05], [0.15, 0, -s * 0.25]]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.66, 0.46], [0.11, 0.11, 0.11]]),
  ],
  "mosshara-squirrel": [ // a squirrel with an acorn, and a tail of leaves
    ["ball", 0xb8743c, [0, 0.32, 0], [0.42, 0.5, 0.42]],
    ["ball", CREAM, [0, 0.3, 0.12], [0.28, 0.36, 0.24]],
    ["ball", 0xc98a4c, [0, 0.66, 0.08], [0.42, 0.38, 0.4]],
    ...pair((s) => ["cone", 0xb8743c, [s * 0.14, 0.88, 0.04], [0.12, 0.22, 0.08], [0, 0, -s * 0.2]]),
    ...eyes(0.69, 0.25, 0.11, 0.09),
    ["ball", INK, [0, 0.62, 0.29], [0.06, 0.05, 0.05]],
    ["ball", 0x3f8f4a, [0, 0.38, -0.34], [0.38, 0.5, 0.32]],
    ["ball", 0x5fd068, [0, 0.72, -0.42], [0.42, 0.46, 0.34]],
    ["ball", 0x8fdc7a, [0, 0.98, -0.3], [0.3, 0.28, 0.28]],
    ["ball", 0xd98f45, [0, 0.34, 0.3], [0.2, 0.24, 0.18]],
    ["tube", 0x5a3f2a, [0, 0.45, 0.3], [0.22, 0.07, 0.2]],
    ...pair((s) => ["ball", 0xb8743c, [s * 0.14, 0.36, 0.24], [0.12, 0.12, 0.2]]),
    ...pair((s) => ["ball", 0xb8743c, [s * 0.15, 0.06, 0.1], [0.18, 0.12, 0.28]]),
  ],
  "mosshara-newt": [ // a newt under a leaf umbrella
    ["ball", 0x3fae8a, [0, 0.28, -0.04], [0.44, 0.44, 0.46]],
    ["ball", 0xffd166, [0, 0.26, 0.1], [0.3, 0.32, 0.26]],
    ["ball", 0x4fc89c, [0, 0.6, 0.08], [0.52, 0.36, 0.44]],
    ...eyes(0.66, 0.27, 0.16, 0.1),
    ["cone", 0x3fae8a, [0, 0.12, -0.42], [0.18, 0.5, 0.14], [-1.8, 0, 0]],
    ["tube", 0x3f8f4a, [0.32, 0.66, 0.12], [0.04, 0.76, 0.04], [0, 0, 0.1]],
    ["cone", 0x5fd068, [0.24, 1.04, 0.1], [0.86, 0.22, 0.78], [0, 0, 0.1]],
    ["ball", 0x8fdc7a, [0.23, 1.16, 0.1], [0.09, 0.09, 0.09]],
    ["ball", 0x4fc89c, [0.29, 0.42, 0.14], [0.14, 0.12, 0.14]],
    ...([[-0.36, 0.78, 0.1], [-0.42, 0.44, -0.04], [0.5, 0.6, 0.2]] as const).map((p): Part => ["cone", 0x8fe8ff, [...p], [0.07, 0.14, 0.07], undefined, 1.2]),
    ...pair((s) => ["ball", 0x3fae8a, [s * 0.17, 0.05, 0.1], [0.2, 0.1, 0.26]]),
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
  "cindra-ferret": [ // a long ferret with a lit fuse for a tail
    ["ball", 0xc9563a, [0, 0.26, -0.16], [0.36, 0.36, 0.72]],
    ["tube", 0xc9563a, [0, 0.44, 0.14], [0.26, 0.42, 0.26], [0.3, 0, 0]],
    ["ball", 0xff8a5c, [0, 0.7, 0.24], [0.4, 0.34, 0.42]],
    ["ball", 0x5a1a16, [0, 0.74, 0.36], [0.37, 0.13, 0.2]],
    ["ball", CREAM, [0, 0.63, 0.42], [0.18, 0.14, 0.16]],
    ["ball", INK, [0, 0.66, 0.51], [0.07, 0.06, 0.05]],
    ...pair((s) => ["ball", CREAM, [s * 0.11, 0.75, 0.45], [0.09, 0.1, 0.05], undefined, 1]),
    ...pair((s) => ["ball", 0xc9563a, [s * 0.16, 0.88, 0.18], [0.14, 0.14, 0.08]]),
    ["tube", 0xe0b98a, [0, 0.52, -0.52], [0.06, 0.5, 0.06], [-0.3, 0, 0]],
    ["gem", 0xffd166, [0, 0.82, -0.6], [0.22, 0.28, 0.22], undefined, 1.8],
    ...[-0.36, 0.06].flatMap((z) => pair((s) => ["tube", 0x5a1a16, [s * 0.12, 0.07, z], [0.1, 0.16, 0.1]])),
  ],
  "cindra-mole": [ // a mole coming out of cracked rock, with a glowing nose
    ...[0, 1, 2, 3, 4, 5].map((i): Part => ["gem", i % 2 ? 0x4a2028 : 0x6e2018, [Math.sin(i * 1.05) * 0.38, 0.1, Math.cos(i * 1.05) * 0.34], [0.32, 0.26, 0.3], [0, i, 0.2]]),
    ["ring", 0xffb866, [0, 0.12, 0], [0.62, 0.5, 0.58], undefined, 1.4],
    ["ball", 0x7a2f38, [0, 0.46, 0], [0.6, 0.76, 0.54]],
    ["cone", 0xffb27a, [0, 0.54, 0.34], [0.26, 0.34, 0.24], [Math.PI / 2, 0, 0]],
    ["ball", 0xff7a4c, [0, 0.54, 0.52], [0.14, 0.14, 0.14], undefined, 1.6],
    ...eyes(0.68, 0.21, 0.13, 0.08),
    ["tube", 0xffd166, [0, 0.82, 0], [0.5, 0.12, 0.48]],
    ["ball", 0xffd166, [0, 0.86, 0], [0.44, 0.26, 0.42]],
    ["ball", CREAM, [0, 0.9, 0.2], [0.13, 0.13, 0.1], undefined, 1.8],
    ...pair((s) => ["ball", 0xffb27a, [s * 0.34, 0.34, 0.24], [0.24, 0.2, 0.14]]),
    ...pair((s) => ["cone", CREAM, [s * 0.36, 0.3, 0.36], [0.12, 0.2, 0.06], [2, 0, 0]]),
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
  "vitrix-minnow": [ // a small fish halfway through a portal
    ["ring", 0x3de0d0, [0, 0.52, -0.1], [0.84, 0.8, 0.9], [Math.PI / 2, 0, 0], 1.6],
    ["tube", 0x10264a, [0, 0.52, -0.12], [0.72, 0.02, 0.78], [Math.PI / 2, 0, 0]],
    ["ball", 0x4da3ff, [0, 0.52, 0.16], [0.4, 0.42, 0.62]],
    ["ball", 0xd8f0ff, [0, 0.44, 0.2], [0.32, 0.26, 0.52]],
    ["cone", 0xffd166, [0, 0.76, 0.08], [0.06, 0.24, 0.26], [-0.4, 0, 0]],
    ...pair((s) => ["cone", 0xffd166, [s * 0.24, 0.48, 0.12], [0.16, 0.24, 0.05], [0, 0, s * 1.9]]),
    ...eyes(0.58, 0.41, 0.13, 0.12),
    ["ball", 0x2f7bd6, [0, 0.46, 0.47], [0.1, 0.06, 0.04]],
  ],
  "vitrix-turtle": [ // a turtle whose shell is a big lens
    ["ball", 0x3f6fb4, [0, 0.24, -0.04], [0.76, 0.3, 0.8]],
    ["ball", 0xbfeaff, [0, 0.42, -0.06], [0.66, 0.5, 0.68]],
    ["ring", 0xffd166, [0, 0.36, -0.06], [0.78, 0.7, 0.8]],
    ["ball", CREAM, [-0.13, 0.58, 0.08], [0.18, 0.1, 0.12], [0.5, 0, 0.4], 1.1],
    ["ball", 0x6fa8ea, [0, 0.42, 0.44], [0.34, 0.34, 0.32]],
    ...eyes(0.47, 0.56, 0.1, 0.1),
    ...pair((s) => ["ball", 0x6fa8ea, [s * 0.36, 0.1, 0.24], [0.28, 0.12, 0.2], [0, -s * 0.5, 0]]),
    ...pair((s) => ["ball", 0x6fa8ea, [s * 0.32, 0.09, -0.34], [0.22, 0.1, 0.18]]),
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
  "mosshara-bee": [ // a round bee dusted with pollen
    ["ball", 0xffd166, [0, 0.48, -0.06], [0.56, 0.54, 0.7]],
    ...[-0.26, -0.06].map((z): Part => ["ring", 0x5a3f2a, [0, 0.48, z], [0.52 - Math.abs(z + 0.06) * 0.4, 1.1, 0.5 - Math.abs(z + 0.06) * 0.4], [Math.PI / 2, 0, 0]]),
    ["ball", 0xffe2a0, [0, 0.54, 0.26], [0.44, 0.4, 0.34]],
    ...eyes(0.56, 0.41, 0.12, 0.12),
    ...pair((s) => ["ball", 0xe8fff0, [s * 0.28, 0.86, -0.1], [0.44, 0.08, 0.28], [0, 0, s * 0.6]]),
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.1, 0.8, 0.3], [0.03, 0.22, 0.03], [0.3, 0, -s * 0.3]]),
    ...pair((s) => ["ball", 0x5fd068, [s * 0.14, 0.92, 0.33], [0.09, 0.09, 0.09]]),
    ...pair((s) => ["ball", 0xffb866, [s * 0.18, 0.2, 0.06], [0.17, 0.17, 0.17], undefined, 1.2]),
    ["cone", 0x5a3f2a, [0, 0.42, -0.44], [0.12, 0.2, 0.12], [-1.8, 0, 0]],
    ...([[-0.44, 0.3, 0.1], [0.46, 0.5, -0.2], [0.36, 0.16, 0.2]] as const).map((p): Part => ["gem", 0xfff27a, [...p], [0.06, 0.06, 0.06], undefined, 1.5]),
  ],
  "mosshara-badger": [ // a badger that is mostly beetroot
    ["ball", 0x9a2f5f, [0, 0.36, -0.04], [0.68, 0.62, 0.66]],
    ["cone", 0x9a2f5f, [0, 0.1, -0.34], [0.2, 0.46, 0.2], [-2, 0, 0]],
    ["ball", CREAM, [0, 0.62, 0.2], [0.44, 0.38, 0.42]],
    ...pair((s) => ["box", 0x4a2a3c, [s * 0.12, 0.7, 0.24], [0.1, 0.2, 0.36], [0.35, 0, 0]]),
    ["ball", INK, [0, 0.58, 0.42], [0.1, 0.08, 0.07]],
    ...pair((s) => ["ball", CREAM, [s * 0.12, 0.68, 0.4], [0.07, 0.08, 0.05], undefined, 1.2]),
    ...pair((s) => ["ball", 0x4a2a3c, [s * 0.2, 0.8, 0.12], [0.13, 0.13, 0.08]]),
    ...[-1, 0, 1].map((s): Part => ["ball", s ? 0x5fd068 : 0x8fdc7a, [s * 0.16, 1.02, -0.02], [0.18, 0.44, 0.07], [-0.2, 0, -s * 0.5]]),
    ...[-1, 0, 1].map((s): Part => ["tube", 0xd9417a, [s * 0.08, 0.84, 0], [0.05, 0.2, 0.05], [0, 0, -s * 0.5]]),
    ...pair((s) => ["ball", 0x4a2a3c, [s * 0.32, 0.24, 0.24], [0.18, 0.22, 0.24]]),
    ...pair((s) => ["ball", 0x4a2a3c, [s * 0.18, 0.05, 0.12], [0.2, 0.11, 0.28]]),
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
  "mosshara-keeper": [ // an otter in a straw hat with a basket of apples
    ["ball", 0x8a5a3c, [0, 0.36, 0], [0.46, 0.64, 0.44]],
    ["ball", 0xd8b890, [0, 0.34, 0.12], [0.32, 0.46, 0.26]],
    ["ball", 0x9a6a48, [0, 0.74, 0.06], [0.46, 0.38, 0.4]],
    ["ball", 0xd8b890, [0, 0.67, 0.22], [0.26, 0.18, 0.16]],
    ["ball", INK, [0, 0.71, 0.31], [0.09, 0.07, 0.05]],
    ...eyes(0.8, 0.23, 0.12, 0.09),
    ["tube", 0xffd98a, [0, 0.93, 0.02], [0.8, 0.04, 0.76]],
    ["tube", 0xffd98a, [0, 1.01, 0.02], [0.4, 0.16, 0.38]],
    ["tube", 0x5fd068, [0, 0.965, 0.02], [0.42, 0.05, 0.4]],
    ["cone", 0x8a5a3c, [0, 0.1, -0.4], [0.2, 0.56, 0.12], [-1.8, 0, 0]],
    ["tube", 0xa8743c, [0, 0.28, 0.36], [0.42, 0.2, 0.3]],
    ...([[-0.1, 0.42, 0.36], [0.1, 0.42, 0.4], [0, 0.45, 0.3]] as const).map((p, i): Part => ["ball", i === 1 ? 0x8fdc7a : 0xd9432c, [...p], [0.17, 0.17, 0.17]]),
    ...pair((s) => ["ball", 0x8a5a3c, [s * 0.24, 0.36, 0.24], [0.13, 0.16, 0.3], [0.3, 0, 0]]),
    ...pair((s) => ["ball", 0x6e4630, [s * 0.15, 0.05, 0.1], [0.2, 0.1, 0.3]]),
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
  "nocthra-slime": [ // a puddle of ink with a smaller blot inside
    ["ball", 0x3a2570, [0, 0.12, 0], [0.96, 0.24, 0.86]],
    ["ball", 0x5a3aa8, [0, 0.36, 0], [0.7, 0.62, 0.62]],
    ["ball", 0x7a52d8, [-0.14, 0.62, 0.02], [0.34, 0.28, 0.32]],
    ["ball", 0xe8dcff, [-0.19, 0.54, 0.24], [0.12, 0.16, 0.06], [0, 0, 0.4], 0.9],
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.14, 0.38, 0.28], [0.15, 0.18, 0.07], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.13, 0.37, 0.315], [0.07, 0.09, 0.04]]),
    ["ball", INK, [0, 0.23, 0.31], [0.16, 0.05, 0.04]],
    ["ball", 0x7a52d8, [0.42, 0.18, 0.2], [0.22, 0.22, 0.2]],
    ["cone", 0x7a52d8, [0.44, 0.32, 0.2], [0.12, 0.18, 0.12], [0, 0, -0.3]],
  ],
  "nocthra-hedgehog": [ // a hedgehog in a witch's hat, with candles between its spines
    ["ball", 0x3a2570, [0, 0.36, -0.12], [0.7, 0.6, 0.72]],
    ...Array.from({ length: 9 }, (_, i): Part => {
      const a = (i % 3 - 1) * 0.75, back = -0.35 - Math.floor(i / 3) * 0.55;
      return ["cone", i % 2 ? 0x9b6bff : 0x5a3aa8, [Math.sin(a) * 0.34, 0.4 + Math.cos(a) * 0.3 * Math.cos(back), -0.12 + Math.sin(back) * 0.34], [0.14, 0.34, 0.14], [back, 0, -a]];
    }),
    ["ball", 0xd8c8e8, [0, 0.36, 0.2], [0.46, 0.42, 0.36]],
    ["cone", 0xd8c8e8, [0, 0.33, 0.42], [0.16, 0.22, 0.14], [Math.PI / 2, 0, 0]],
    ["ball", INK, [0, 0.34, 0.54], [0.08, 0.07, 0.07]],
    ...eyes(0.42, 0.36, 0.12, 0.1),
    ["tube", 0x241a38, [0, 0.62, 0.14], [0.62, 0.04, 0.56], [0.2, 0, 0]],
    ["cone", 0x241a38, [0.02, 0.86, 0.08], [0.36, 0.5, 0.34], [-0.1, 0, -0.15]],
    ["tube", 0x3de0d0, [0, 0.67, 0.13], [0.38, 0.06, 0.36], [0.1, 0, -0.05], 1.1],
    ...pair((s) => ["ball", 0x8a7fae, [s * 0.16, 0.05, 0.12], [0.18, 0.11, 0.26]]),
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
  "cafe-m2": [ // a mouse of sugar cubes
    ["box", CREAM, [0, 0.26, -0.04], [0.52, 0.44, 0.56]],
    ["box", 0xffe2bd, [0, 0.6, 0.12], [0.44, 0.36, 0.4]],
    ...pair((s) => ["tube", CREAM, [s * 0.24, 0.86, 0.06], [0.3, 0.07, 0.3], [Math.PI / 2, 0, 0]]),
    ...pair((s) => ["tube", 0xff9ac0, [s * 0.24, 0.86, 0.1], [0.18, 0.05, 0.18], [Math.PI / 2, 0, 0]]),
    ["ball", 0xff9ac0, [0, 0.56, 0.34], [0.1, 0.08, 0.08]],
    ...eyes(0.66, 0.32, 0.12, 0.09),
    ["cone", 0xff9ac0, [0.1, 0.24, -0.52], [0.07, 0.5, 0.07], [-1.2, 0, 0.3]],
  ],
  "cafe-m3": [ // a teapot puppy: the spout is its snout, the handle its tail
    ["ball", 0x3aa99f, [0, 0.42, -0.04], [0.74, 0.64, 0.7]],
    ["tube", CREAM, [0, 0.72, -0.04], [0.42, 0.06, 0.42]],
    ["ball", 0xffb866, [0, 0.82, -0.04], [0.16, 0.16, 0.16]],
    ["tube", 0x3aa99f, [0, 0.44, 0.4], [0.2, 0.3, 0.2], [1.1, 0, 0]],
    ["ball", INK, [0, 0.51, 0.55], [0.13, 0.1, 0.1]],
    ["ring", CREAM, [0, 0.46, -0.44], [0.36, 0.7, 0.4], [0, 0, Math.PI / 2]],
    ...pair((s) => ["ball", 0x23776f, [s * 0.35, 0.56, 0.1], [0.14, 0.42, 0.24], [0, 0, s * 0.3]]),
    ...eyes(0.6, 0.29, 0.15, 0.1),
    ...[-0.24, 0.16].flatMap((z) => pair((s) => ["tube", 0x23776f, [s * 0.2, 0.08, z], [0.16, 0.18, 0.16]])),
  ],
  "cafe-m5": [ // a woolly bread ram with croissant horns
    ["ball", 0xe0a35a, [0, 0.46, -0.08], [0.72, 0.56, 0.84]],
    ...[-0.36, -0.12, 0.12].map((z): Part => ["ring", 0xb87333, [0, 0.46, z], [0.66 - Math.abs(z + 0.1) * 0.5, 0.9, 0.54], [Math.PI / 2, 0, 0]]),
    ["ball", CREAM, [0, 0.62, 0.36], [0.38, 0.42, 0.36]],
    ...pair((s) => ["ball", 0xd98f45, [s * 0.24, 0.82, 0.28], [0.3, 0.26, 0.28]]),
    ...pair((s) => ["ball", 0xe0a35a, [s * 0.4, 0.7, 0.32], [0.24, 0.26, 0.24]]),
    ...pair((s) => ["cone", 0xb87333, [s * 0.44, 0.52, 0.42], [0.18, 0.28, 0.18], [Math.PI * 0.9, 0, s * 0.3]]),
    ...eyes(0.66, 0.51, 0.11, 0.09),
    ["ball", INK, [0, 0.53, 0.54], [0.1, 0.07, 0.06]],
    ...[-0.32, 0.16].flatMap((z) => pair((s) => ["tube", 0x8a5a2c, [s * 0.2, 0.12, z], [0.14, 0.26, 0.14]])),
  ],
  "cafe-m6": [ // a walking layer cake with a candle
    ["tube", 0x6e4030, [0, 0.24, 0], [0.9, 0.24, 0.8]],
    ["tube", CREAM, [0, 0.38, 0], [0.94, 0.07, 0.84]],
    ["tube", 0xff9ac0, [0, 0.52, 0], [0.74, 0.24, 0.66]],
    ["tube", CREAM, [0, 0.66, 0], [0.78, 0.07, 0.7]],
    ["tube", 0x6e4030, [0, 0.77, 0], [0.5, 0.18, 0.46]],
    ["ball", 0xd9432c, [0.17, 0.9, 0.1], [0.14, 0.14, 0.14]],
    ["tube", 0x3de0d0, [0, 0.96, 0], [0.09, 0.24, 0.09]],
    ["cone", 0xffb866, [0, 1.15, 0], [0.12, 0.2, 0.12], undefined, 1.7],
    ...eyes(0.54, 0.34, 0.15, 0.12),
    ...pair((s) => ["ball", 0x6e4030, [s * 0.54, 0.4, 0.1], [0.24, 0.34, 0.26]]),
    ...pair((s) => ["box", 0x4a2a1c, [s * 0.22, 0.07, 0.06], [0.26, 0.15, 0.38]]),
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
