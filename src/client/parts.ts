/**
 * What things on the table and Deathskull's swarm are made of, as lists of simple parts, and helpers for making such lists.
 * `cafeParts.ts` has the café's. It's pure data, read by two makers (see Documentation/ArtDirection/CREATURE_DESIGN_GUIDE.md):
 *   scripts/art/sculpt.ts    melts the parts into one smooth model
 *   src/client/models.ts     draws parts as they are, for small things that move one by one
 * Creatures aren't here but in scripts/creatures.
 */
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
