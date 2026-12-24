/**
 * What the pictures of Tricks show, built like the creatures from parts (see `src/client/parts.ts`): about 1 unit
 * tall, facing +Z. Only `paint.py` uses them, so they can have as many parts as they need. Each keeps the idea of the
 * card's first drawing, because players know a card by its picture.
 */
import { CREAM, INK, MODELS, along, around, eyes, pair, strand, type Part } from "../../src/client/parts.js";

type V3 = [number, number, number];
const TAU = Math.PI * 2;
const GOLD = 0xffc25e, IRON = 0x4a3f66, PAPER = 0xf0dcc0, WOOD = 0x8a5a3c;

/** Parts moved, scaled and turned around the y axis. */
const put = (parts: Part[], [x, y, z]: V3, s = 1, turn = 0): Part[] => parts.map(([shape, color, [a, b, c], [w, h, d], r = [0, 0, 0], ...rest]): Part => {
  const cos = Math.cos(turn), sin = Math.sin(turn);
  // turning an already turned part only works for upright ones, which is all that's needed here
  return [shape, color, [x + (a * cos + c * sin) * s, y + b * s, z + (c * cos - a * sin) * s], [w * s, h * s, d * s], r[0] || r[2] ? r : [0, r[1] + turn, 0], ...rest];
});
const flame = (x: number, y: number, z: number, s = 1, color = 0xff4f3c, core = 0xffc25e): Part[] => [
  ["ball", color, [x, y + 0.1 * s, z], [0.2 * s, 0.24 * s, 0.2 * s], undefined, 1.3], ["cone", color, [x, y + 0.26 * s, z], [0.18 * s, 0.34 * s, 0.18 * s], [0, 0, 0.08], 1.3], ["cone", color, [x + 0.07 * s, y + 0.2 * s, z], [0.09 * s, 0.24 * s, 0.09 * s], [0, 0, -0.3], 1.2],
  ["ball", core, [x, y + 0.09 * s, z + 0.05 * s], [0.12 * s, 0.17 * s, 0.12 * s], undefined, 2.4],
];
const cup = (x: number, y: number, z: number, s: number, color: number, inside = 0x2a120e, glow?: number): Part[] => [
  ["ball", color, [x, y + 0.17 * s, z], [0.36 * s, 0.34 * s, 0.36 * s], undefined, undefined, "ceramic"], ["tube", color, [x, y + 0.27 * s, z], [0.36 * s, 0.24 * s, 0.36 * s], undefined, undefined, "ceramic"], ["ring", color, [x, y + 0.385 * s, z], [0.335 * s, 0.4 * s, 0.335 * s], undefined, undefined, "ceramic"],
  ["ball", inside, [x, y + 0.37 * s, z], [0.31 * s, 0.05 * s, 0.31 * s], undefined, glow, glow ? undefined : "ceramic"], ["ring", color, [x + 0.2 * s, y + 0.24 * s, z], [0.2 * s, 0.4 * s, 0.17 * s], [Math.PI / 2, 0, 0], undefined, "ceramic"], ["tube", color, [x, y + 0.015 * s, z], [0.56 * s, 0.03 * s, 0.56 * s], undefined, undefined, "ceramic"],
];
const moon = (x: number, y: number, z: number, r: number, color = 0xb0a6cc, dark = 0x6a6090): Part[] => [
  ["ball", color, [x, y, z], [r * 2, r * 2, r * 2], undefined, undefined, "stone"],
  ...([[0.3, 0.45, 0.84, 0.5], [-0.5, 0.2, 0.82, 0.36], [0.1, -0.35, 0.9, 0.42], [0.72, -0.1, 0.66, 0.26], [-0.25, 0.75, 0.6, 0.3], [-0.6, -0.42, 0.66, 0.24]] as const).map(([a, b, c, w]): Part => ["ball", dark, [x + a * r * 0.96, y + b * r * 0.96, z + c * r * 0.96], [r * w, r * w, r * 0.16], [-b, a, 0], undefined, "stone"]),
];
const sprout = (x: number, y: number, z: number, s = 1): Part[] => [
  ...strand(0x2f8a4a, [[x, y, z], [x + 0.02 * s, y + 0.14 * s, z], [x, y + 0.28 * s, z]], 0.05 * s, 0.035 * s, "cloth"),
  ["ball", 0x5fd068, [x - 0.11 * s, y + 0.32 * s, z], [0.24 * s, 0.05 * s, 0.13 * s], [0, 0, -0.45]], ["ball", 0x8fdc7a, [x + 0.11 * s, y + 0.34 * s, z], [0.24 * s, 0.05 * s, 0.13 * s], [0, 0, 0.45]], ["ball", 0xd8ff8a, [x, y + 0.33 * s, z + 0.02], [0.045 * s, 0.045 * s, 0.045 * s], undefined, 2],
];
const sparks = (color: number, points: [number, number, number, number][], glow = 2): Part[] => points.map(([x, y, z, r]): Part => ["gem", color, [x, y, z], [r, r * 1.5, r], undefined, glow]);
const star = (color: number, [x, y, z]: V3, r: number, glow: number, rays = 8, thin = 0.16): Part[] => Array.from({ length: rays }, (_, i): Part => {
  const a = (i / rays) * TAU, long = r * (i % 2 ? 0.62 : 1);
  return ["cone", color, [x + Math.sin(a) * long * 0.5, y + Math.cos(a) * long * 0.5, z], [r * thin * 1.4, long, r * thin * 1.4], [0, 0, -a], glow];
});
const candle = (x: number, z: number, h: number): Part[] => [["tube", 0xd8c4b0, [x, h / 2, z], [0.09, h, 0.09]], ["cone", GOLD, [x, h + 0.07, z], [0.06, 0.14, 0.06], undefined, 2.4], ["ball", 0xff8a3c, [x, h + 0.03, z], [0.06, 0.06, 0.06], undefined, 1.6]];
const heart = (color: number, x: number, y: number, z: number, s: number, glow?: number): Part[] => [...pair((k): Part => ["ball", color, [x + k * 0.1 * s, y + 0.06 * s, z], [0.24 * s, 0.24 * s, 0.14 * s], undefined, glow]), ["cone", color, [x, y - 0.1 * s, z], [0.36 * s, 0.32 * s, 0.13 * s], [Math.PI, 0, 0], glow]];
/** An arrow of light around `center`, from angle to angle, in the plane of the picture. */
const sweep = (color: number, [x, y, z]: V3, r: number, from: number, to: number, wide = 0.05, glow = 1.5, tilt = 0): Part[] => {
  const line = along(14, (t) => { const a = from + (to - from) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + Math.sin(a) * r * tilt]; }), end = line[14], dir = to > from ? to + Math.PI / 2 : to - Math.PI / 2;
  return [...strand(color, line, wide * 0.3, wide, undefined, glow), ["cone", color, [end[0] + Math.cos(dir) * wide, end[1] + Math.sin(dir) * wide, end[2]], [wide * 3.2, wide * 4, wide * 1.4], [0, 0, dir - Math.PI / 2], glow]];
};
const cloud = (color: number, x: number, y: number, z: number, s: number): Part[] => [[-0.34, 0, 0, 0.34], [-0.1, 0.1, 0.04, 0.46], [0.18, 0.08, -0.02, 0.42], [0.4, -0.02, 0.02, 0.3], [0.02, -0.08, 0.1, 0.4]].map(([a, b, c, r]): Part => ["ball", color, [x + a * s, y + b * s, z + c * s], [r * s, r * s * 0.8, r * s]]);

export const SCENES: Record<string, Part[]> = {
  // --- Cindra ---
  "cindra-t2": [ // a shot of fire: a burning comet that breaks out of its own flash
    ["ball", 0xffe0a0, [0.12, 0.62, 0.16], [0.34, 0.34, 0.34], undefined, 2.6], ...star(0xff5a3c, [0.12, 0.62, 0.02], 0.62, 1.2, 12, 0.13), ...star(0xffc25e, [0.12, 0.62, 0.06], 0.42, 1.9, 9, 0.15),
    ...strand(0xff4f3c, [[0.0, 0.54, 0], [-0.2, 0.42, -0.06], [-0.42, 0.26, -0.12], [-0.6, 0.06, -0.2]], 0.26, 0.05, undefined, 1.1), ...strand(0xffc25e, [[0.0, 0.56, 0.06], [-0.2, 0.44, 0], [-0.4, 0.28, -0.08]], 0.13, 0.03, undefined, 1.9),
    ...sparks(0xff8a3c, [[-0.3, 0.7, 0.1, 0.06], [-0.46, 0.5, 0.1, 0.045], [0.5, 0.2, 0.1, 0.05], [-0.1, 0.14, 0.2, 0.05]]),
  ],
  "cindra-t3": [ // lava thrown up out of a broken crater
    ...around(9, (a, i) => ["ball", i % 2 ? 0x5a2430 : 0x3a1620, [Math.sin(a) * 0.52, 0.12 + (i % 3) * 0.04, Math.cos(a) * 0.42], [0.34, 0.36 + (i % 3) * 0.08, 0.3], [0.2, a, 0.1], undefined, "stone"]),
    ["ball", 0xff5a2c, [0, 0.2, 0], [0.9, 0.12, 0.72], undefined, 1.4], ["ball", 0xffc25e, [0, 0.24, 0.04], [0.5, 0.08, 0.4], undefined, 2],
    ...([[-0.24, 0.5, 0.16], [0.04, 0.82, 0.24], [0.3, 0.56, 0.15], [0.14, 0.36, 0.1]] as const).flatMap(([x, y, r]): Part[] => [["ball", 0xff5a2c, [x, y, 0.05], [r, r, r], undefined, 1.3], ["cone", 0xff5a2c, [x, y + r * 0.7, 0.05], [r * 0.8, r * 1.1, r * 0.8], undefined, 1.3], ["ball", 0xffe0a0, [x, y, 0.05 + r * 0.32], [r * 0.5, r * 0.5, r * 0.4], undefined, 2.4]]),
    ...strand(0xff5a2c, [[-0.1, 0.2, 0], [-0.08, 0.45, 0.03], [0.02, 0.7, 0.05]], 0.16, 0.05, undefined, 1.3), ...strand(0xff7a3c, [[0.1, 0.2, 0], [0.22, 0.36, 0.03], [0.29, 0.5, 0.05]], 0.12, 0.04, undefined, 1.4), ...strand(0xff5a2c, [[0.1, 0.24, 0.34], [0.14, 0.14, 0.52], [0.2, 0.04, 0.7]], 0.16, 0.22, undefined, 1.4),
  ],
  "cindra-heat": [ // a gauge whose needle has left the scale
    ["tube", 0x5a2430, [0, 0.52, 0], [0.94, 0.2, 0.94], [Math.PI / 2, 0, 0], undefined, "metal"], ["ring", GOLD, [0, 0.52, 0.1], [0.92, 0.9, 0.92], [Math.PI / 2, 0, 0], undefined, "metal"], ["tube", 0xd8b8a0, [0, 0.52, 0.09], [0.8, 0.04, 0.8], [Math.PI / 2, 0, 0], undefined, "ceramic"],
    ...Array.from({ length: 11 }, (_, i): Part => { const a = 2.5 - i * 0.4; return ["box", i > 6 ? 0xff4f3c : INK, [Math.cos(a) * 0.31, 0.52 + Math.sin(a) * 0.31, 0.125], [0.035, 0.1, 0.02], [0, 0, a - Math.PI / 2], i > 6 ? 1.8 : undefined, "metal"]; }),
    ["box", 0xff4f3c, [0.13, 0.42, 0.15], [0.05, 0.38, 0.03], [0, 0, -2.2], 1.2], ["ball", INK, [0, 0.52, 0.15], [0.12, 0.12, 0.08], undefined, undefined, "metal"], ...around(8, (a) => ["ball", GOLD, [Math.sin(a) * 0.43, 0.52 + Math.cos(a) * 0.43, 0.13], [0.05, 0.05, 0.05], undefined, undefined, "metal"]),
    ["tube", 0x4a3550, [0, 0.06, -0.02], [0.2, 0.16, 0.2], undefined, undefined, "metal"], ...flame(0.34, 0.82, -0.06, 1), ...flame(-0.36, 0.78, -0.1, 0.7), ...flame(0.02, 0.96, -0.12, 0.8),
  ],
  "cindra-rain": [ // a cloud of smoke that rains embers
    ...cloud(0x6a3448, 0, 0.88, 0, 1.15), ...cloud(0x4a2438, 0.06, 0.82, -0.2, 1.2),
    ...([[-0.44, 0.44], [-0.2, 0.24], [0.04, 0.48], [0.26, 0.2], [0.46, 0.46], [-0.36, 0.08], [0.1, 0.06]] as const).flatMap(([x, y], i): Part[] => [["ball", 0xffc25e, [x, y, (i % 3) * 0.14 - 0.1], [0.09, 0.09, 0.09], undefined, 2.4], ["cone", 0xff5a3c, [x + 0.03, y + 0.13, (i % 3) * 0.14 - 0.1], [0.1, 0.26, 0.1], [0, 0, -0.2], 1.3]]),
    ["ball", 0xff7a3c, [-0.1, 0.74, 0.1], [0.4, 0.1, 0.3], undefined, 0.8],
  ],
  "cindra-bite": [ // a cookie with one bite left, still hot
    ["tube", 0xb8743c, [-0.04, 0.5, 0], [0.86, 0.18, 0.86], [Math.PI / 2, 0, 0]], ["ball", 0xd89a5a, [-0.04, 0.5, 0.06], [0.78, 0.78, 0.16]],
    ...([[-0.24, 0.62], [-0.12, 0.34], [-0.3, 0.42], [-0.04, 0.74], [0.02, 0.22], [-0.06, 0.52]] as const).map(([x, y]): Part => ["ball", 0x3a1a16, [x, y, 0.13], [0.12, 0.12, 0.08], undefined, undefined, "ceramic"]),
    // the bite: dark, with teeth marks glowing at its edge
    ...([[0.36, 0.76, 0.15], [0.24, 0.6, 0.13], [0.24, 0.4, 0.13], [0.34, 0.24, 0.14]] as const).flatMap(([x, y, r]): Part[] => [["ball", 0x241020, [x + 0.05, y, 0.05], [r * 2.2, r * 2.2, 0.34], undefined, undefined, "cloth"], ["ring", 0xff7a3c, [x + 0.05, y, 0.21], [r * 1.9, 0.2, r * 1.9], [Math.PI / 2, 0, 0], 1.5]]),
    ...sparks(0xffb45e, [[0.5, 0.5, 0.2, 0.05], [0.58, 0.36, 0.16, 0.04], [0.54, 0.66, 0.18, 0.04]]), ["ball", 0xb8743c, [0.34, 0.05, 0.2], [0.16, 0.1, 0.14]], ["ball", 0xb8743c, [0.1, 0.03, 0.3], [0.08, 0.06, 0.08]],
  ],
  "cindra-meteor": [ // a small meteor that has burned through a trouser pocket
    ["ball", 0x3a5a8a, [-0.04, 0.2, 0], [0.96, 0.52, 0.4], undefined, undefined, "cloth"], ["box", 0x5a7fb0, [-0.04, 0.42, 0.12], [0.86, 0.12, 0.2], undefined, undefined, "cloth"], ...Array.from({ length: 8 }, (_, i): Part => ["ball", GOLD, [-0.4 + i * 0.105, 0.42, 0.225], [0.05, 0.02, 0.02], undefined, undefined, "metal"]),
    ["ball", 0x5a2430, [0.04, 0.66, 0.04], [0.46, 0.46, 0.46], undefined, undefined, "stone"], ["ball", 0x3a1620, [-0.08, 0.74, 0.2], [0.14, 0.14, 0.1], undefined, undefined, "stone"], ["ball", 0x3a1620, [0.14, 0.6, 0.22], [0.1, 0.1, 0.08], undefined, undefined, "stone"],
    ...strand(0xff8a3c, [[-0.12, 0.6, 0.24], [0.0, 0.66, 0.27], [0.06, 0.78, 0.22]], 0.025, 0.02, undefined, 2), ...strand(0xff8a3c, [[0.02, 0.5, 0.25], [0.12, 0.7, 0.24]], 0.02, 0.02, undefined, 2),
    ...strand(0xff4f3c, [[0.12, 0.76, -0.04], [0.3, 0.94, -0.1], [0.52, 1.12, -0.2]], 0.36, 0.06, undefined, 1.1), ...strand(0xffc25e, [[0.12, 0.76, 0.02], [0.28, 0.92, -0.04], [0.42, 1.04, -0.1]], 0.18, 0.04, undefined, 1.8),
  ],
  "cindra-flash": [...flame(0, 0.1, 0, 2.4), ...flame(-0.42, 0.04, 0.12, 1.3), ...flame(0.42, 0.04, 0.12, 1.3), ...flame(0.2, 0.02, 0.36, 0.8), ...around(7, (a) => ["ball", 0x3a1620, [Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.36], [0.26, 0.16, 0.22], undefined, undefined, "stone"]), ...sparks(0xffc25e, [[-0.34, 0.86, 0, 0.05], [0.36, 0.94, 0, 0.06], [0.18, 1.1, 0, 0.04]])],
  "cindra-back": [ // an iron oven whose fire comes out to meet you
    ["box", 0x4a2438, [0, 0.52, -0.2], [1.06, 1.0, 0.5], undefined, undefined, "metal"], ["box", 0x180a12, [0, 0.42, 0.055], [0.8, 0.62, 0.03]], ["ring", GOLD, [0, 0.42, 0.07], [0.86, 0.5, 0.66], [Math.PI / 2, 0, 0], undefined, "metal"], ...[-0.34, -0.12, 0.12, 0.34].map((x): Part => ["tube", GOLD, [x, 0.9, 0.07], [0.12, 0.06, 0.12], [Math.PI / 2, 0, 0], undefined, "metal"]),
    ["ball", 0xffe0a0, [0, 0.4, 0.14], [0.3, 0.3, 0.3], undefined, 2.5], ...star(0xff5a3c, [0, 0.4, 0.16], 0.62, 1.2, 11, 0.16), ...star(0xffc25e, [0, 0.4, 0.2], 0.4, 1.9, 9, 0.18), ...strand(0xff4f3c, [[0.1, 0.4, 0.2], [0.3, 0.56, 0.4], [0.44, 0.86, 0.5]], 0.24, 0.04, undefined, 1.2), ...strand(0xff4f3c, [[-0.1, 0.4, 0.2], [-0.34, 0.44, 0.42], [-0.56, 0.66, 0.5]], 0.22, 0.04, undefined, 1.2),
    ["box", 0x6a3448, [0, 0.04, 0.3], [0.86, 0.06, 0.44], [0.1, 0, 0], undefined, "metal"],
  ],
  "cindra-chain": [ // three bombs on one fuse, and the first is already gone
    ...star(0xff5a3c, [-0.4, 0.62, 0], 0.46, 1.2, 12, 0.15), ...star(0xffc25e, [-0.4, 0.62, 0.06], 0.3, 2, 9, 0.18), ["ball", 0xffe0a0, [-0.4, 0.62, 0.08], [0.2, 0.2, 0.2], undefined, 2.6],
    ["ball", 0x3a2038, [0.1, 0.32, 0.06], [0.56, 0.56, 0.56], undefined, undefined, "metal"], ["tube", GOLD, [0.16, 0.62, 0.06], [0.16, 0.08, 0.16], [0, 0, -0.2], undefined, "metal"], ["ball", 0x3a2038, [0.56, 0.2, 0.2], [0.36, 0.36, 0.36], undefined, undefined, "metal"], ["tube", GOLD, [0.6, 0.4, 0.2], [0.11, 0.06, 0.11], [0, 0, -0.2], undefined, "metal"],
    ...strand(0xc89a6a, [[-0.34, 0.6, 0.04], [-0.14, 0.86, 0.02], [0.08, 0.84, 0.04], [0.17, 0.64, 0.06]], 0.035, 0.035, "cloth"), ...strand(0xc89a6a, [[0.17, 0.64, 0.06], [0.36, 0.76, 0.1], [0.54, 0.66, 0.16], [0.6, 0.42, 0.2]], 0.03, 0.03, "cloth"), ...sparks(0xffc25e, [[-0.02, 0.9, 0.06, 0.07], [0.1, 0.86, 0.08, 0.06], [-0.12, 0.3, 0.3, 0.05], [0.36, 0.96, 0, 0.05]]),
    ["ring", 0xff7a3c, [0.1, 0.32, 0.06], [0.56, 0.1, 0.56], undefined, 1],
  ],
  "cindra-double": [...put(cup(0, 0, 0, 1.15, 0xc42c2c, 0xff7a3c, 1.6), [-0.33, 0, 0.1], 1, 2.6), ...put(cup(0, 0, 0, 1.15, 0xa8204a, 0xff7a3c, 1.6), [0.33, 0, 0], 1), ...flame(-0.33, 0.42, 0.1, 1.35), ...flame(0.33, 0.42, 0, 1.7), ...([[0, 0.02, 0.44], [0.14, 0.02, 0.5], [-0.62, 0.02, 0.3]] as V3[]).map((p): Part => ["ball", 0x3a1a16, p, [0.09, 0.06, 0.06], undefined, undefined, "ceramic"])],
  // --- Vitrix ---
  "vitrix-t2": [ // wind you can see, with ice in it
    ...([[0.86, 0.5, 0xbfeaff, 0.13], [0.58, 0.68, 0x7fd0ff, 0.17], [0.28, 0.42, 0x40e5d0, 0.12]] as const).flatMap(([y, x, color, w]): Part[] => { const line = along(20, (t) => { if (t < 0.55) { return [-0.75 + (t / 0.55) * (0.75 + x * 0.5), y + 0.04 * Math.sin(t * 9), 0.12 * Math.sin(t * 6)]; } const a = ((t - 0.55) / 0.45) * 5.2, r = 0.19 * (1 - (t - 0.55) * 1.3); return [x * 0.5 + Math.sin(a) * r, y + 0.19 - Math.cos(a) * r - 0.0, 0.03]; }); return strand(color, line, w * 0.35, w * 0.7, "jelly"); }),
    ...([[-0.4, 0.72], [0.0, 0.42], [0.5, 0.24], [-0.56, 0.4], [0.62, 0.74], [-0.2, 1.0], [0.1, 0.12]] as const).flatMap(([x, y], i) => sparks(0xd8f8ff, [[x, y, (i % 3) * 0.16 - 0.1, 0.05 + (i % 3) * 0.015]], 1.6)),
  ],
  "vitrix-t3": [ // two winds that turn into each other around a star
    ...sweep(0x5fb8ff, [0, 0.55, 0], 0.46, -1.2, 1.35, 0.11, 1.2), ...sweep(0x40e5d0, [0, 0.55, 0], 0.46, 1.94, 4.49, 0.11, 1.2), ...star(0xfff3e0, [0, 0.55, 0.05], 0.3, 2.2, 8, 0.2), ["ball", 0xffe0a0, [0, 0.55, 0.05], [0.14, 0.14, 0.14], undefined, 2.6],
    ...([[0.24, 0.55, 0x2f6fd8], [-0.24, 0.55, 0x1f8a9e]] as const).map(([x, y, c]): Part => ["ball", c, [x, y, -0.12], [0.5, 0.86, 0.1], undefined, undefined, "jelly"]), ...sparks(0xbfeaff, [[-0.6, 0.9, 0, 0.05], [0.62, 0.2, 0, 0.06], [0.5, 1.02, 0, 0.04], [-0.5, 0.1, 0.1, 0.05]]),
  ],
  "vitrix-star": [ // a star going out over two moons that crack in its light
    ["ball", 0xd8f0ff, [0, 0.8, 0], [0.34, 0.34, 0.34], undefined, 2.6], ...star(0x6fc8ff, [0, 0.8, -0.03], 0.74, 1.4, 8, 0.09), ...star(0xd8f0ff, [0, 0.8, 0], 0.46, 2.2, 4, 0.1), ["hoop", 0x5fb8ff, [0, 0.8, 0], [0.8, 2.4, 0.8], [Math.PI / 2 - 0.4, 0.3, 0], 1.6],
    ...moon(-0.44, 0.24, 0.12, 0.27), ...moon(0.44, 0.24, 0.12, 0.27), ...[-1, 1].flatMap((s): Part[] => strand(0x8fe0ff, [[s * 0.4, 0.5, 0.2], [s * 0.36, 0.38, 0.36], [s * 0.45, 0.28, 0.395], [s * 0.38, 0.16, 0.38], [s * 0.44, 0.06, 0.32]], 0.035, 0.02, undefined, 2.2)),
    ...[-1, 1].flatMap((s): Part[] => [["ball", 0xb0a6cc, [s * 0.76, 0.5, 0.1], [0.11, 0.09, 0.1], undefined, undefined, "stone"], ["ball", 0x6a6090, [s * 0.82, 0.32, 0.2], [0.07, 0.07, 0.07], undefined, undefined, "stone"], ["ball", 0xb0a6cc, [s * 0.66, 0.62, 0], [0.06, 0.06, 0.06], undefined, undefined, "stone"]]),
  ],
  "vitrix-slip": [ // a folded paper bird that rides its own wind
    ["cone", 0xe0e8ff, [0.0, 0.66, 0.1], [0.5, 0.9, 0.05], [0.3, 0.2, 1.2], undefined, "cloth"], ["cone", 0x9ab4e8, [0.06, 0.58, 0.02], [0.3, 0.84, 0.06], [-0.5, 0.2, 1.3], undefined, "cloth"], ["cone", 0xc0d0f8, [0.1, 0.52, 0.12], [0.16, 0.7, 0.12], [0, 0, 1.42], undefined, "cloth"],
    ...sweep(0x40e5d0, [0.05, 0.52, -0.06], 0.52, 0.5, -3.6, 0.075, 1.4, 0.3), ...sweep(0x7fd0ff, [0.05, 0.5, -0.02], 0.36, 0.1, -3.1, 0.05, 1.5, 0.3), ...sparks(0xd8f8ff, [[0.5, 0.86, 0.1, 0.05], [-0.56, 0.3, 0.1, 0.04], [0.3, 0.1, 0.2, 0.05]]),
  ],
  "vitrix-wrap": [...cup(0, 0.2, 0, 1.15, 0xe0e8ff, 0x3a1a16), ...around(9, (a, i) => ["ball", 0x5fb8ff, [Math.sin(a) * 0.4, 0.26 + (i % 3) * 0.24, Math.cos(a) * 0.38 - 0.06], [0.3, 0.3, 0.3], undefined, undefined, "jelly"]), ...around(6, (a) => ["ball", 0x7fd8ff, [Math.sin(a + 0.4) * 0.3, 0.05, Math.cos(a + 0.4) * 0.3], [0.28, 0.22, 0.28], undefined, undefined, "jelly"]), ...sparks(0xd8f8ff, [[0.36, 0.94, 0.1, 0.05], [-0.44, 0.9, 0.1, 0.04]]), ["ball", 0x7fd8ff, [0.32, 0.98, -0.1], [0.2, 0.2, 0.2], undefined, undefined, "jelly"]],
  "vitrix-zero": [ // a snowflake as tall as a door, over a frozen dock
    ...Array.from({ length: 6 }, (_, i) => i).flatMap((i): Part[] => { const a = (i / 6) * TAU, c = Math.sin(a), s = Math.cos(a), p = (r: number, b = 0): V3 => [Math.sin(a + b) * r, 0.68 + Math.cos(a + b) * r, 0]; return [...strand(0xbfeaff, [p(0.05), p(0.44)], 0.07, 0.04, undefined, 1.2), ...strand(0x5fc8ff, [p(0.24), p(0.36, 0.42)], 0.045, 0.02, undefined, 1.4), ...strand(0x5fc8ff, [p(0.24), p(0.36, -0.42)], 0.045, 0.02, undefined, 1.4), ["gem", 0xd8f8ff, [c * 0.47, 0.68 + s * 0.47, 0], [0.08, 0.1, 0.06], undefined, 1.9]]; }),
    ["gem", 0x40e5d0, [0, 0.68, 0.03], [0.18, 0.18, 0.12], undefined, 1.8], ["box", 0x4a6fb0, [0, 0.1, 0.05], [1.3, 0.12, 0.5], undefined, undefined, "crystal"], ...[-0.54, -0.32, -0.08, 0.16, 0.38, 0.56].map((x, i): Part => ["cone", 0xa8dcff, [x, -0.04, 0.28], [0.1, 0.16 + (i % 3) * 0.08, 0.1], [Math.PI, 0, 0], undefined, "crystal"]), ...[-0.5, 0.52].map((x): Part => ["cone", 0x8fc8ff, [x, 0.34, 0], [0.16, 0.46, 0.16], undefined, undefined, "crystal"]),
  ],
  "vitrix-swap": [...moon(-0.4, 0.52, 0, 0.3), ...moon(0.4, 0.56, 0, 0.3, 0x4a7fe0, 0x24408f), ...sweep(0x40e5d0, [0, 0.54, 0.02], 0.62, 2.5, 0.72, 0.075, 1.6, 0.2), ...sweep(0xff4fad, [0, 0.54, 0.02], 0.62, -0.64, -2.42, 0.075, 1.6, 0.2), ...sparks(0xfff3e0, [[0, 0.56, 0.1, 0.07], [0, 0.9, 0, 0.04], [0, 0.2, 0, 0.04]])],
  "vitrix-check": [ // a ticket kept dry under a sulking cloud
    ...cloud(0x6a86c8, 0, 0.9, -0.02, 1.0), ...eyes(0.88, 0.24, 0.12, 0.09), ["box", GOLD, [0, 0.36, 0.1], [0.7, 0.4, 0.04], [0.06, 0, 0.1], undefined, "cloth"], ...pair((s): Part => ["ball", 0x101a3a, [s * 0.35, 0.36 + s * 0.035, 0.1], [0.14, 0.14, 0.08], undefined, undefined, "cloth"]), ...sweep(0x2f55d8, [0, 0.36, 0.14], 0.12, 2.4, -1.9, 0.035, 1.5), 
    ...([[-0.5, 0.5], [0.52, 0.56], [-0.58, 0.2], [0.6, 0.24], [-0.36, 0.04], [0.4, 0.02], [0.02, 0.62], [-0.2, 0.64]] as const).flatMap(([x, y]): Part[] => [["ball", 0x5fd8ff, [x, y, 0.06], [0.07, 0.08, 0.07], undefined, 1.4], ["cone", 0x5fd8ff, [x, y + 0.07, 0.06], [0.06, 0.12, 0.06], undefined, 1.4]]),
  ],
  "vitrix-charts": [ // a star chart unrolled, its constellation standing up out of the paper
    ["box", 0x24408f, [0, 0.42, 0], [1.1, 0.72, 0.04], [-0.35, 0, 0], undefined, "cloth"], ["box", 0x40e5d0, [0, 0.77, -0.105], [1.08, 0.015, 0.02], [-0.35, 0, 0], 1], ["box", 0x40e5d0, [0, 0.09, 0.145], [1.08, 0.015, 0.02], [-0.35, 0, 0], 1], ...pair((s) => ["tube", PAPER, [s * 0.57, 0.42, 0.02], [0.13, 0.84, 0.13], [-0.35, 0, 0], undefined, "cloth"]), ...[-1, 1].flatMap((s) => pair((k): Part => ["ball", GOLD, [s * 0.57, 0.42 + k * 0.42, 0.02 - k * 0.15], [0.12, 0.1, 0.12], undefined, undefined, "metal"])),
    ...(() => { const p: V3[] = [[-0.36, 0.3, 0.16], [-0.2, 0.58, 0.1], [0.04, 0.48, 0.2], [0.2, 0.72, 0.08], [0.36, 0.38, 0.16], [0.1, 0.24, 0.22]]; return [...strand(0x5ff0ff, p, 0.018, 0.018, undefined, 1.6), ...p.flatMap((q, i): Part[] => [["gem", i % 2 ? 0xffc25e : 0xd8f8ff, q, [0.1, 0.12, 0.1], undefined, 2.2]])]; })(),
  ],
  "vitrix-tide": [ // a wave that curls over an empty dock
    ...along(9, (t) => [-0.62 + 0.62 * t * 1.1, 0.12 + 0.72 * t ** 1.4, -0.1]).map(([x, y], i): Part => ["ball", i % 2 ? 0x2a5fd0 : 0x1f7ac0, [x, y * 0.62, -0.06], [0.44, 0.34 + y * 0.72, 0.56], [0, 0, -0.3], undefined, "jelly"]), ...strand(0x2f7ae0, along(8, (t) => { const a = 2.3 - t * 3.4; return [0.18 + Math.cos(a) * 0.3, 0.68 + Math.sin(a) * 0.28, 0]; }), 0.4, 0.13, "jelly"),
    ...Array.from({ length: 12 }, (_, i): Part => { const a = 2.2 - i * 0.29; return ["ball", 0xd8f8ff, [0.18 + Math.cos(a) * (0.4 - i * 0.012), 0.7 + Math.sin(a) * 0.38, 0.12 * Math.sin(i * 2)], [0.1 - (i % 3) * 0.02, 0.1 - (i % 3) * 0.02, 0.1], undefined, 0.9]; }), ["ball", 0x1f55b0, [0.2, 0.06, 0.05], [1.4, 0.22, 0.7], undefined, undefined, "jelly"],
    ["box", WOOD, [0.52, 0.18, 0.2], [0.36, 0.05, 0.26], [0, 0.2, 0.12]], ...pair((s) => ["tube", WOOD, [0.52 + s * 0.13, 0.1, 0.24], [0.06, 0.26, 0.06]]), ...sparks(0x8ff0ff, [[0.5, 0.86, 0.1, 0.05], [0.62, 0.62, 0.1, 0.04], [0.3, 1.1, 0, 0.05]]),
  ],
  "vitrix-null": [ // a dish that catches a signal and gives silence back
    ["cone", IRON, [-0.1, 0.16, -0.06], [0.46, 0.4, 0.46], undefined, undefined, "metal"], ["ball", 0xa8b8e8, [-0.1, 0.56, 0], [0.86, 0.86, 0.24], [-0.35, 0.5, 0], undefined, "ceramic"], ["ball", 0x24386e, [-0.05, 0.585, 0.085], [0.72, 0.72, 0.2], [-0.35, 0.5, 0], undefined, "ceramic"], ["ring", 0x40e5d0, [-0.055, 0.575, 0.08], [0.76, 0.3, 0.76], [Math.PI / 2 - 0.35, 0, -0.5], 1.2],
    ...strand(IRON, [[-0.06, 0.58, 0.12], [0.1, 0.72, 0.42]], 0.045, 0.03, "metal"), ["ball", 0x40e5d0, [0.11, 0.73, 0.44], [0.13, 0.13, 0.13], undefined, 2.2], ...[0.22, 0.36, 0.5].map((r, i): Part => ["hoop", 0xff4fad, [0.3 + i * 0.1, 0.84 + i * 0.05, 0.4], [r, 2.6, r], [Math.PI / 2 - 0.3, 0, -0.9], 1.7 - i * 0.35]),
    ...strand(0x40e5d0, [[0.02, 1.08, 0.4], [0.7, 0.5, 0.42]], 0.05, 0.05, undefined, 1.8),
  ],
  "vitrix-prints": [ // the drawing of a machine that's already getting up
    ["box", 0x1f4ab0, [0, 0.5, -0.06], [1.12, 0.82, 0.04], [-0.12, 0, 0], undefined, "cloth"], ...[-0.4, -0.2, 0, 0.2, 0.4].map((x): Part => ["box", 0x5fb8ff, [x, 0.5, -0.032], [0.008, 0.8, 0.01], [-0.12, 0, 0], 0.7]), ...[-0.26, -0.06, 0.14, 0.34].map((y): Part => ["box", 0x5fb8ff, [0, 0.45 + y, -0.032 - y * 0.12], [1.1, 0.008, 0.01], [-0.12, 0, 0], 0.7]),
    ["box", 0x7fa0e8, [0, 0.42, 0.1], [0.36, 0.32, 0.22], undefined, undefined, "metal"], ["box", 0x7fa0e8, [0, 0.72, 0.11], [0.28, 0.2, 0.2], undefined, undefined, "metal"], ...eyes(0.73, 0.21, 0.07, 0.075), ["ball", 0x40e5d0, [0, 0.42, 0.21], [0.11, 0.11, 0.05], undefined, 1.8], ...[-1, 1].flatMap((s) => strand(0x5a78c0, [[s * 0.2, 0.52, 0.1], [s * 0.34, 0.4, 0.14], [s * 0.32, 0.24, 0.26]], 0.08, 0.06, "metal")),
    ...strand(GOLD, [[0.32, 0.12, 0.36], [0.62, 0.62, 0.2]], 0.075, 0.075, "metal"), ["cone", PAPER, [0.29, 0.07, 0.376], [0.075, 0.13, 0.075], [2.9, 0, -0.55]], ["ball", 0xff4fad, [0.64, 0.655, 0.19], [0.09, 0.09, 0.09]],
  ],
  // --- Mosshara ---
  "mosshara-t2": [["ball", 0x4a3034, [0, 0.1, 0], [1.1, 0.34, 0.86]], ["ball", 0x6a4438, [0.08, 0.2, 0.06], [0.72, 0.2, 0.56]], ...sprout(0, 0.24, 0.05, 2.1), ...sprout(-0.34, 0.18, 0.18, 0.9), ...sprout(0.36, 0.18, 0.14, 1.05), ...[-0.3, 0.1, 0.34].map((x, i): Part => ["ball", 0xb4ff6a, [x, 0.2 + (i % 2) * 0.03, 0.34 - i * 0.05], [0.05, 0.05, 0.05], undefined, 2]), ...pair((s): Part => ["cone", 0xc8ff8a, [s * 0.4, 0.86, -0.06], [0.14, 0.2, 0.06], undefined, 1.5]), ...pair((s): Part => ["box", 0xc8ff8a, [s * 0.4, 0.7, -0.06], [0.05, 0.16, 0.04], undefined, 1.5])],
  "mosshara-t3": [ // a moon that has come into bloom, glowing at its heart
    ...[[10, 0.5, 0.34, 0xc8408a], [8, 0.36, 0.3, 0xff7ab8], [6, 0.22, 0.24, 0xffb8d8]].flatMap(([n, r, s, c], k) => around(n, (a) => ["ball", c, [Math.sin(a + k * 0.3) * r, 0.56 + Math.cos(a + k * 0.3) * r, -0.12 + k * 0.08], [s * 0.72, s * 1.25, 0.09], [0, 0, -a - k * 0.3], undefined, "cloth"])),
    ["ball", 0x5fb868, [0, 0.56, 0.12], [0.36, 0.36, 0.3], undefined, undefined, "stone"], ["ball", 0x2f7a3c, [-0.07, 0.62, 0.23], [0.12, 0.12, 0.06]], ["ball", 0x2f7a3c, [0.08, 0.5, 0.23], [0.09, 0.09, 0.06]], ["hoop", 0xffe0a0, [0, 0.56, 0.12], [0.86, 2, 0.86], [0.42, 0, -0.2], 1.6], ...sparks(0xffe08a, [[-0.5, 1.0, 0.1, 0.05], [0.56, 0.9, 0.1, 0.06], [0.44, 0.12, 0.2, 0.05], [-0.56, 0.2, 0.1, 0.05]]), ...strand(0x2f8a4a, [[0, 0.2, -0.16], [-0.04, 0.0, -0.12]], 0.1, 0.12, "cloth"),
  ],
  "mosshara-party": [ // tea and cake under a string of flags
    ["tube", WOOD, [0, 0.2, 0], [0.13, 0.4, 0.13]], ["tube", WOOD, [0, 0.03, 0], [0.5, 0.06, 0.5]], ["tube", 0xb87f4c, [0, 0.38, 0], [1.1, 0.06, 0.74]], ["tube", 0x5fb868, [0, 0.415, 0], [0.9, 0.02, 0.6], undefined, undefined, "cloth"], ...cup(-0.3, 0.42, 0.08, 0.62, 0xff8ab8),
    ["tube", 0xc87a4a, [0.18, 0.5, 0.0], [0.36, 0.14, 0.36]], ["tube", 0xffd8e8, [0.18, 0.585, 0.0], [0.38, 0.05, 0.38], undefined, undefined, "ceramic"], ["ball", 0xff4f6a, [0.18, 0.65, 0.0], [0.1, 0.1, 0.1], undefined, undefined, "ceramic"], ...strand(PAPER, along(10, (t) => [-0.66 + 1.32 * t, 1.1 - 0.22 * Math.sin(t * Math.PI), -0.16]), 0.018, 0.018, "cloth"),
    ...[0xff4fad, 0xffc25e, 0x40e5d0, 0xa66bff, 0xffc25e, 0xff4fad].map((c, i): Part => { const t = (i + 0.5) / 6; return ["cone", c, [-0.66 + 1.32 * t, 1.02 - 0.22 * Math.sin(t * Math.PI), -0.16], [0.17, 0.2, 0.1], [Math.PI, 0, 0], undefined, "cloth"]; }), ...sparks(0xffe08a, [[-0.5, 0.78, -0.2, 0.05], [0.5, 0.8, -0.2, 0.05], [0, 0.82, 0.1, 0.04]]),
  ],
  "mosshara-seeds": [["ball", 0x6a4438, [0, 0.34, 0], [0.64, 0.66, 0.6]], ["ball", 0x4a3034, [0, 0.58, 0], [0.4, 0.24, 0.38]], ["ring", 0xb4ff6a, [0, 0.36, 0], [0.62, 0.16, 0.58], [0.3, 0, 0.2], 1.4], ...strand(0xd8b08a, [[0, 0.64, 0], [0.06, 0.78, 0], [0.0, 0.9, 0.02]], 0.05, 0.035, "cloth"), ...star(0xffc25e, [0, 0.96, 0.02], 0.2, 1.8, 8, 0.2), ["ball", 0xfff3e0, [0, 0.96, 0.04], [0.08, 0.08, 0.08], undefined, 2.5], ...put(MODELS["mosshara-m1"], [-0.58, 0.42, 0.06], 0.42), ...put(MODELS["mosshara-m1"], [0.58, 0.5, -0.02], 0.42), ...strand(0xb4ff6a, [[-0.3, 0.42, 0.05], [-0.42, 0.42, 0.05]], 0.04, 0.02, undefined, 1.4), ...strand(0xb4ff6a, [[0.3, 0.46, 0], [0.42, 0.52, 0]], 0.04, 0.02, undefined, 1.4)],
  "mosshara-regrow": [ // a cut stump that grows again, and its rings make a heart
    ["tube", 0x7a4c3c, [0, 0.2, 0], [0.86, 0.44, 0.8]], ...around(6, (a) => ["cone", 0x6a4034, [Math.sin(a) * 0.42, 0.06, Math.cos(a) * 0.38], [0.26, 0.3, 0.24]]), ["tube", 0xd8a878, [0, 0.42, 0], [0.76, 0.04, 0.7]], ["ring", 0x9a6a48, [0, 0.44, 0], [0.56, 0.1, 0.52]], ["ring", 0x9a6a48, [0, 0.44, 0], [0.38, 0.1, 0.35]], ...heart(0xff4fad, 0, 0.3, 0.42, 0.95, 1.7),
    ...sprout(-0.2, 0.42, 0.02, 1.3), ...sprout(0.06, 0.42, -0.08, 1.9), ...sprout(0.28, 0.42, 0.06, 1.1), ...[-0.44, 0.46].map((x): Part => ["ball", 0x5fb868, [x, 0.06, 0.3], [0.3, 0.16, 0.26]]),
  ],
  "mosshara-path": [ // stepping stones from one moon to the other
    ...moon(-0.5, 0.78, -0.3, 0.26), ...moon(0.52, 0.86, -0.4, 0.22), ...along(8, (t) => [-0.5 + 1.02 * t, 0.42 - 0.38 * Math.sin(t * Math.PI), -0.2 + 0.5 * Math.sin(t * Math.PI)]).map((p, i): Part => ["ball", i % 2 ? 0xa89cc8 : 0x8478a8, p as V3, [0.2, 0.07, 0.17], undefined, undefined, "stone"]),
    ...along(8, (t) => [-0.5 + 1.02 * t, 0.4 - 0.38 * Math.sin(t * Math.PI), -0.2 + 0.5 * Math.sin(t * Math.PI)]).map((p): Part => ["ball", 0xb4ff6a, [p[0], p[1] - 0.02, p[2]], [0.13, 0.05, 0.1], undefined, 1.2]), ...sprout(-0.5, 1.02, -0.3, 0.8), ...sprout(0.52, 1.06, -0.4, 0.8), ...put(MODELS["mosshara-m1"], [0.02, 0.08, 0.3], 0.34),
  ],
  "mosshara-bloom": [ // a flower far too large for its pot
    ["cone", 0xc86a3c, [0, 0.12, 0], [0.42, 0.5, 0.42], [Math.PI, 0, 0], undefined, "ceramic"], ["ring", 0xe08a4a, [0, 0.27, 0], [0.38, 0.7, 0.38], undefined, undefined, "ceramic"], ...strand(0x2f8a4a, [[0, 0.24, 0], [0.04, 0.4, 0], [0, 0.6, 0.02]], 0.1, 0.09, "skin"), ...pair((s): Part => ["ball", 0x4fb85a, [s * 0.22, 0.4, 0.02], [0.36, 0.06, 0.18], [0, 0, s * 0.5]]),
    ...[[11, 0.5, 0.42, 0xb8347a], [9, 0.36, 0.36, 0xff5fa8], [6, 0.2, 0.28, 0xffa8d0]].flatMap(([n, r, s, c], k) => around(n, (a) => ["ball", c, [Math.sin(a + k * 0.25) * r, 0.8 + Math.cos(a + k * 0.25) * r * 0.86, 0.02 + k * 0.07], [s * 0.68, s * 1.15, 0.09], [0.1, 0, -a - k * 0.25], undefined, "cloth"])), ["ball", 0xffc25e, [0, 0.8, 0.24], [0.24, 0.24, 0.14], undefined, 1.7], ...sparks(0xffe08a, [[-0.6, 1.1, 0.1, 0.05], [0.62, 0.56, 0.2, 0.05], [0.3, 0.3, 0.3, 0.04]]),
  ],
  "mosshara-feast": [ // a basket too full to carry
    ["cone", 0x9a6438, [0, 0.16, 0], [1.02, 0.86, 0.84], [Math.PI, 0, 0], undefined, "cloth"], ["ring", 0xc88a4a, [0, 0.4, 0], [0.98, 0.9, 0.8], undefined, undefined, "cloth"], ["ring", 0x7a4a2c, [0, 0.22, 0], [0.78, 0.4, 0.64], undefined, undefined, "cloth"], ...strand(0xc88a4a, along(10, (t) => { const a = Math.PI * t; return [Math.cos(a) * 0.46, 0.4 + Math.sin(a) * 0.62, -0.1]; }), 0.06, 0.06, "cloth"),
    ["ball", 0xd8382c, [-0.3, 0.54, 0.1], [0.34, 0.32, 0.32], undefined, undefined, "ceramic"], ["ball", 0xff8a3c, [0.04, 0.6, 0.06], [0.44, 0.36, 0.42]], ["ball", 0x8a2f7a, [0.34, 0.54, 0.12], [0.32, 0.32, 0.3], undefined, undefined, "ceramic"], ["ball", 0xffc25e, [0.14, 0.82, -0.06], [0.26, 0.26, 0.26], undefined, undefined, "ceramic"], ["ball", 0x5fb868, [-0.16, 0.78, -0.08], [0.28, 0.26, 0.28]], ...sprout(0.04, 0.76, 0.06, 0.6), ...sprout(-0.3, 0.68, 0.1, 0.45), ...sparks(0xffe08a, [[-0.5, 0.9, 0.1, 0.05], [0.54, 0.86, 0.1, 0.05]]),
    ...pair((s): Part => ["ball", 0xb4ff6a, [s * 0.5, 0.06, 0.34], [0.1, 0.1, 0.1], undefined, 1.4]),
  ],
  // --- Nocthra ---
  "nocthra-t2": [ // a crescent asleep
    ...along(16, (t) => { const a = 0.9 + t * 4.3; return [-0.02 + Math.cos(a) * 0.4, 0.55 + Math.sin(a) * 0.42, 0]; }).map((p, i): Part => { const w = 0.09 + 0.25 * Math.sin((i / 16) * Math.PI); return ["ball", 0xc8b0ff, p as V3, [w, w, w * 0.9]]; }), ...strand(INK, [[-0.36, 0.62, 0.15], [-0.3, 0.585, 0.17], [-0.235, 0.62, 0.15]], 0.025, 0.025, "metal"), ["ball", 0xff8ad0, [-0.36, 0.5, 0.13], [0.08, 0.05, 0.03], undefined, 0.8],
    ...([[0.12, 0.62, 0.2], [0.38, 0.86, 0.15], [0.58, 1.08, 0.11]] as const).flatMap(([x, y, s]): Part[] => [...strand(0xff8ae0, [[x - s / 2, y + s / 2, 0.06], [x + s / 2, y + s / 2, 0.06], [x - s / 2, y - s / 2, 0.06], [x + s / 2, y - s / 2, 0.06]], s * 0.2, s * 0.2, undefined, 1.7)]), ["ball", 0x5a3aa8, [0, 0.06, 0], [1.1, 0.18, 0.6]], ["ball", 0x6a4fc8, [0.4, 0.12, 0.08], [0.5, 0.2, 0.4]], ["ball", 0x4a318f, [-0.42, 0.1, 0.1], [0.5, 0.18, 0.4]],
  ],
  "nocthra-t3": [ // a small figure, and the shadow it throws under an eclipse
    ["ball", 0x0e0818, [0, 0.86, -0.4], [0.62, 0.62, 0.1], undefined, undefined, "cloth"], ["ring", 0xffb45e, [0, 0.86, -0.38], [0.64, 0.5, 0.64], [Math.PI / 2, 0, 0], 2.2], ["ball", 0x7a52d8, [0, 0.2, 0.05], [0.24, 0.36, 0.22]], ["ball", 0x7a52d8, [0, 0.44, 0.06], [0.24, 0.24, 0.22]], ...eyes(0.45, 0.16, 0.055, 0.05), ...pair((s): Part => ["cone", 0x7a52d8, [s * 0.08, 0.59, 0.05], [0.09, 0.16, 0.06], [0, 0, -s * 0.2]]),
    ["ball", 0x2a1658, [0, 0.62, -0.26], [0.66, 0.96, 0.12]], ["ball", 0x2a1658, [0, 1.0, -0.26], [0.5, 0.46, 0.12]], ...pair((s): Part => ["cone", 0x2a1658, [s * 0.17, 1.28, -0.26], [0.17, 0.32, 0.1], [0, 0, -s * 0.22]]), ...pair((s): Part => ["ball", 0xff5fd0, [s * 0.11, 1.03, -0.185], [0.1, 0.05, 0.03], [0, 0, s * 0.3], 2.2]), ...[-1, 1].flatMap((s) => strand(0x2a1658, [[s * 0.26, 0.74, -0.24], [s * 0.52, 0.62, -0.1], [s * 0.6, 0.36, 0.08]], 0.16, 0.05, "skin")),
  ],
  "nocthra-roast": [ // coffee as black as night, and what rises from it
    ...cup(0, 0, 0, 1.6, 0x6a4fc8, 0x0e0616), ...strand(0xb48aff, [[-0.06, 0.62, 0], [-0.12, 0.76, 0.02], [0.02, 0.92, 0.02], [0.03, 1.02, 0.02]], 0.12, 0.34, "jelly"), ["ball", 0xb48aff, [0.03, 1.06, 0.02], [0.4, 0.4, 0.34], undefined, undefined, "jelly"], ...strand(0xb48aff, [[-0.13, 0.96, 0.04], [-0.3, 0.88, 0.1]], 0.1, 0.05, "jelly"), ...strand(0xb48aff, [[0.18, 0.96, 0.04], [0.34, 0.9, 0.1]], 0.1, 0.05, "jelly"), ...eyes(1.08, 0.18, 0.08, 0.095), ["ball", INK, [0.03, 0.95, 0.19], [0.07, 0.06, 0.04]], ["ring", 0xff4fad, [0, 0.42, 0], [0.58, 0.12, 0.58], undefined, 1.1],
  ],
  "nocthra-dim": [ // a hanging lamp, almost out, and the hand on its cord
    ["tube", IRON, [0, 1.14, 0], [0.035, 0.36, 0.035], undefined, undefined, "metal"], ["cone", 0x6a4fc8, [0, 0.86, 0], [0.86, 0.4, 0.86], undefined, undefined, "ceramic"], ["ring", GOLD, [0, 0.67, 0], [0.82, 0.3, 0.82], undefined, undefined, "metal"], ["ball", 0xff8a3c, [0, 0.62, 0], [0.18, 0.2, 0.18], undefined, 1.5], ["ball", 0x4a3550, [0, 0.7, 0], [0.12, 0.1, 0.12], undefined, undefined, "metal"],
    ...strand(PAPER, [[0.3, 0.68, 0.16], [0.31, 0.46, 0.18]], 0.018, 0.018, "cloth"), ["ball", GOLD, [0.31, 0.43, 0.18], [0.07, 0.09, 0.07], undefined, undefined, "metal"], ...strand(0x2a1658, [[0.6, 0.02, 0.1], [0.5, 0.2, 0.14], [0.38, 0.34, 0.17]], 0.2, 0.13, "skin"), ...[-0.05, 0.0, 0.05].flatMap((o, i) => strand(0x2a1658, [[0.38 + o, 0.33, 0.18], [0.31 + o, 0.42 + i * 0.015, 0.22], [0.29 + o * 0.6, 0.38, 0.23]], 0.055, 0.03, "skin")),
    ["ball", 0xff8a3c, [0, 0.03, 0], [0.66, 0.02, 0.5], undefined, 0.5],
  ],
  "nocthra-echo": [ // a paw print that answers from the dark
    ...[0.5, 0.8, 1.12].map((r, i): Part => ["hoop", 0xa66bff, [0, 0.54, -0.06 - i * 0.06], [r, 2.6, r], [Math.PI / 2, 0, 0], 1.7 - i * 0.4]), ["ball", 0x8a6ae8, [0, 0.42, 0.04], [0.36, 0.3, 0.16], undefined, undefined, "jelly"], ...([[-0.24, 0.58], [-0.09, 0.72], [0.09, 0.72], [0.24, 0.58]] as const).map(([x, y]): Part => ["ball", 0x8a6ae8, [x, y, 0.04], [0.14, 0.18, 0.12], [0, 0, -x * 0.9], undefined, "jelly"]),
    ["ball", 0xff8ae0, [0, 0.42, 0.115], [0.2, 0.15, 0.05], undefined, 1.4], ...([[-0.24, 0.58], [-0.09, 0.72], [0.09, 0.72], [0.24, 0.58]] as const).map(([x, y]): Part => ["ball", 0xff8ae0, [x, y, 0.1], [0.07, 0.09, 0.03], undefined, 1.4]), ...sparks(0xd8b8ff, [[-0.5, 0.86, 0.1, 0.05], [0.5, 0.24, 0.1, 0.05]]),
  ],
  "nocthra-invite": [ // a letter sealed with a moon, opening by itself
    ["box", 0x5a3ab8, [0, 0.36, 0], [0.98, 0.62, 0.08], [-0.1, 0, 0], undefined, "cloth"], ["box", PAPER, [0, 0.68, -0.03], [0.8, 0.62, 0.03], [-0.1, 0, 0], undefined, "cloth"], ["cone", 0x7a52d8, [0, 0.38, 0.05], [0.98, 0.38, 0.08], [Math.PI - 0.1, 0, 0], undefined, "cloth"], ...strand(0xffc25e, [[-0.48, 0.67, 0.02], [0, 0.32, 0.1], [0.48, 0.67, 0.02]], 0.018, 0.018, undefined, 1), 
    ["tube", 0xc82a6a, [0, 0.33, 0.12], [0.24, 0.06, 0.24], [Math.PI / 2, 0, 0], undefined, "ceramic"], ["ball", 0xff5fa8, [0, 0.33, 0.15], [0.15, 0.15, 0.05], undefined, 1.2], ["ball", 0xc82a6a, [0.04, 0.35, 0.165], [0.12, 0.12, 0.05], undefined, undefined, "ceramic"], ...along(9, (t) => { const a = 1.0 + t * 4.1; return [Math.cos(a) * 0.12, 0.82 + Math.sin(a) * 0.12, 0.0]; }).map((p, i): Part => ["ball", 0xa66bff, p as V3, [0.03 + 0.05 * Math.sin((i / 9) * Math.PI), 0.03 + 0.05 * Math.sin((i / 9) * Math.PI), 0.03], undefined, 1.8]), ...sparks(0xffc8f0, [[-0.5, 0.96, 0.1, 0.05], [0.54, 0.86, 0.1, 0.06], [0.2, 1.12, 0, 0.04]]),
  ],
  "nocthra-bargain": [ // a scroll, signed, and a feather that burns cold
    ["box", 0xd8c4d8, [-0.1, 0.52, 0], [0.66, 0.84, 0.035], [-0.14, 0.1, 0], undefined, "cloth"], ...[0.94, 0.1].map((y): Part => ["tube", 0x9a80c8, [-0.1, y, y > 0.5 ? -0.05 : 0.06], [0.12, 0.8, 0.12], [0, 0, Math.PI / 2], undefined, "cloth"]), ...[0.78, 0.68, 0.58, 0.48].map((y, i): Part => ["box", 0x5a4a78, [-0.14 + (i % 2) * 0.03, y, 0.03 - (y - 0.5) * 0.14], [0.44 - (i % 3) * 0.06, 0.022, 0.012], [-0.14, 0.1, 0]]), ...strand(0xff2f7a, [[-0.34, 0.28, 0.07], [-0.24, 0.36, 0.06], [-0.18, 0.26, 0.07], [-0.08, 0.34, 0.06], [0.04, 0.28, 0.07]], 0.028, 0.02, undefined, 1.6),
    ...strand(0x9a80c8, [[0.1, 0.28, 0.12], [0.34, 0.6, 0.16], [0.52, 0.94, 0.1]], 0.03, 0.02, "metal"), ...Array.from({ length: 8 }, (_, i): Part => ["ball", i % 2 ? 0x4a2fa0 : 0x6a45d0, [0.25 + i * 0.036, 0.5 + i * 0.06, 0.15 - i * 0.008], [0.2 - Math.abs(i - 3) * 0.018, 0.05, 0.1], [0, 0, 0.5], undefined, "cloth"]), ...flame(0.54, 0.92, 0.1, 0.8, 0x2fd8c8, 0xd8fff0),
  ],
  "nocthra-creep": [ // hands of shadow closing over a moon
    ...moon(0, 0.6, -0.08, 0.42), ...[-1, 1].flatMap((s): Part[] => [["ball", 0x1c0f3a, [s * 0.52, 0.2, 0.12], [0.34, 0.44, 0.26]], ...strand(0x1c0f3a, [[s * 0.66, -0.05, 0.1], [s * 0.54, 0.2, 0.12]], 0.24, 0.3, "skin"), ...([[0.5, 0.36, 0.44, 0.72, 0.2, 0.9], [0.44, 0.34, 0.36, 0.6, 0.12, 0.68], [0.4, 0.26, 0.3, 0.44, 0.08, 0.48], [0.38, 0.14, 0.26, 0.24, 0.08, 0.26]] as const).flatMap(([a, b, c, d, e, f], i) => [...strand(0x1c0f3a, [[s * a, b, 0.18], [s * c, d, 0.36], [s * e, f, 0.36]], 0.13 - i * 0.008, 0.04, "skin"), ["ball", 0xff4fd0, [s * e, f, 0.375], [0.035, 0.035, 0.035], undefined, 1.6] as Part])]),
    ...pair((s): Part => ["ball", 0xffb45e, [s * 0.09, 0.1, 0.34], [0.1, 0.055, 0.04], [0, 0, s * 0.3], 2.2]), ["ball", 0x1c0f3a, [0, 0.06, 0.18], [0.5, 0.32, 0.3]],
  ],
  "nocthra-pact": [ // an eclipse poured into a cup
    ["ball", 0x0e0818, [0, 0.98, -0.1], [0.44, 0.44, 0.14], undefined, undefined, "cloth"], ["ring", 0xffb45e, [0, 0.98, -0.08], [0.46, 0.5, 0.46], [Math.PI / 2, 0, 0], 2.2], ...strand(0xffc25e, [[0, 0.78, -0.04], [0.01, 0.6, 0], [0, 0.44, 0]], 0.1, 0.16, undefined, 1.9),
    ["ball", 0x6a45d0, [0, 0.38, 0], [0.66, 0.4, 0.6], undefined, undefined, "metal"], ["ring", 0xffc25e, [0, 0.46, 0], [0.62, 0.5, 0.57], undefined, undefined, "metal"], ["ball", 0xffc25e, [0, 0.46, 0], [0.56, 0.05, 0.52], undefined, 1.7], ["tube", 0x6a45d0, [0, 0.14, 0], [0.1, 0.2, 0.1], undefined, undefined, "metal"], ["cone", 0x6a45d0, [0, 0.05, 0], [0.4, 0.12, 0.4], undefined, undefined, "metal"],
    ...([[-0.5, 0.62, 0x4da3ff], [0.52, 0.56, 0x5fd068], [-0.4, 0.96, 0xff5a3c]] as const).map(([x, y, c]): Part => ["ball", c, [x, y, 0.06], [0.14, 0.14, 0.14], undefined, 1.4]),
  ],
  "nocthra-eclipse": [ // the sun is gone, and two still stand
    ["ball", 0x0a0614, [0, 0.78, -0.3], [0.78, 0.78, 0.16], undefined, undefined, "cloth"], ["ring", 0xffd8a0, [0, 0.78, -0.28], [0.8, 0.5, 0.8], [Math.PI / 2, 0, 0], 2.6], ...star(0xff4fad, [0, 0.78, -0.42], 0.86, 1, 24, 0.06), ...star(0xffb45e, [0, 0.78, -0.4], 0.66, 1.3, 20, 0.07), ["ball", 0x3a2570, [0, -0.02, 0.05], [1.5, 0.32, 0.8]],
    ...([[-0.32, 0x1f8a80], [0.32, 0xb8347a]] as const).flatMap(([x, c]): Part[] => [["ball", c, [x, 0.24, 0.14], [0.2, 0.32, 0.18]], ["ball", c, [x, 0.44, 0.15], [0.21, 0.2, 0.19]], ...pair((s): Part => ["cone", c, [x + s * 0.06, 0.56, 0.14], [0.08, 0.14, 0.06], [0, 0, -s * 0.2]])]), ...eyes(0.45, 0.24, 0.05, 0.042).map(([a, b, [x, y, z], ...r]): Part => [a, b, [x - 0.32, y, z], ...r]), ...eyes(0.45, 0.24, 0.05, 0.042).map(([a, b, [x, y, z], ...r]): Part => [a, b, [x + 0.32, y, z], ...r]),
  ],
  "nocthra-seance": [ // a ghost called up by candles
    ["ball", 0x3a2570, [0, 0.03, 0], [1.3, 0.12, 0.9]], ["hoop", 0x40e5d0, [0, 0.1, 0], [0.96, 2.4, 0.68], undefined, 1.7], ["ball", 0xa88af0, [0, 0.74, 0], [0.46, 0.5, 0.4], undefined, undefined, "jelly"], ["ball", 0xa88af0, [0, 0.52, 0], [0.42, 0.46, 0.36], undefined, undefined, "jelly"], ...strand(0xa88af0, [[0, 0.4, 0], [0.06, 0.26, 0.02], [-0.04, 0.12, 0.02]], 0.34, 0.08, "jelly"), ...[-1, 1].flatMap((s) => strand(0xa88af0, [[s * 0.18, 0.56, 0.04], [s * 0.36, 0.64, 0.14], [s * 0.44, 0.76, 0.16]], 0.13, 0.05, "jelly")),
    ...eyes(0.78, 0.185, 0.095, 0.11), ["ball", INK, [0, 0.64, 0.19], [0.08, 0.1, 0.05]], ...candle(-0.56, 0.12, 0.3), ...candle(-0.36, 0.32, 0.2), ...candle(0.36, 0.32, 0.22), ...candle(0.56, 0.1, 0.34), ...candle(-0.4, -0.22, 0.26), ...candle(0.42, -0.22, 0.28),
  ],
  // --- Café ---
  "cafe-t1": [ // three cups in a tower, a galaxy turning in the top one
    ...cup(0, 0, 0, 1.12, 0x2a9e94), ...cup(0.02, 0.42, 0, 0.98, 0xc8406a), ...cup(-0.01, 0.79, 0, 0.9, 0xe0a04a, 0x1a0c2a), ...Array.from({ length: 22 }, (_, i): Part => { const a = i * 0.52, r = 0.13 * (1 - i / 24); return ["ball", i % 3 ? 0xffc25e : 0xff8ae0, [-0.01 + Math.cos(a) * r, 1.13 + i * 0.012, Math.sin(a) * r], [0.03, 0.02, 0.03], undefined, 2]; }), ...sparks(0xfff3e0, [[0.12, 1.36, 0.02, 0.05], [-0.16, 1.28, 0.04, 0.04], [0.02, 1.48, 0, 0.035]]),
    ...([[0.46, 0.02, 0.3], [0.54, 0.02, 0.16], [-0.48, 0.02, 0.28]] as V3[]).map((p): Part => ["ball", 0x3a1a16, p, [0.1, 0.06, 0.07], undefined, undefined, "ceramic"]),
  ],
  "cafe-dose": [ // a potion poured into a crying giant's head, in a sea that curls around his scream
    ["ball", 0x6a2f78, [0, 0.5, 0], [0.62, 0.66, 0.56]], ["cone", 0x6a2f78, [0.03, 0.9, -0.02], [0.44, 0.5, 0.42], [0, 0, -0.06]], ["ball", 0x5a2768, [0, 0.26, 0.06], [0.52, 0.44, 0.48]], ["ball", 0x1a0410, [0, 0.24, 0.27], [0.3, 0.32, 0.12], undefined, undefined, "cloth"], ["ball", 0xff2f5a, [0, 0.16, 0.29], [0.2, 0.12, 0.08], undefined, 0.8],
    ...[-0.09, -0.03, 0.03, 0.09].flatMap((x): Part[] => [["ball", 0xe8d86a, [x, 0.375, 0.31], [0.052, 0.075, 0.04], undefined, undefined, "ceramic"], ["ball", 0xb8c84a, [x, 0.1, 0.31], [0.05, 0.065, 0.04], undefined, undefined, "ceramic"]]), ["ball", 0x8a4a92, [0, 0.49, 0.3], [0.15, 0.16, 0.12]], ...pair((s): Part => ["ball", 0xffd8f0, [s * 0.14, 0.61, 0.235], [0.16, 0.09, 0.06], [0, 0, s * 0.25], 1.5]), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i): Part => ["cone", i ? 0xff6a2c : 0xffc25e, [s * (0.2 + i * 0.05), 0.71 + i * 0.03, 0.21 - i * 0.03], [0.07, 0.24, 0.05], [0, 0, -s * (1.1 - i * 0.18)], 1.4])),
    ...[-1, 1].flatMap((s) => strand(0xffc25e, [[s * 0.14, 0.57, 0.27], [s * 0.18, 0.42, 0.29], [s * 0.2, 0.26, 0.27], [s * 0.26, 0.08, 0.28]], 0.03, 0.045, undefined, 1.8)), ...strand(0xff3fa8, [[0.24, 1.3, 0.02], [0.12, 1.24, 0], [0.05, 1.1, -0.02]], 0.05, 0.07, undefined, 2),
    ["ball", 0xff3fa8, [0.4, 1.36, 0.02], [0.26, 0.2, 0.24], undefined, 1.4], ["ball", 0xe0d8ff, [0.4, 1.4, 0], [0.32, 0.32, 0.3], undefined, undefined, "jelly"], ...strand(0xd88ab0, [[0.74, 1.5, -0.06], [0.58, 1.52, 0.0], [0.46, 1.5, 0.14]], 0.14, 0.06, "skin"), ...strand(0xd88ab0, [[0.6, 1.5, 0], [0.56, 1.36, 0.12], [0.44, 1.3, 0.17]], 0.09, 0.05, "skin"),
    ...[[-0.62, 0.12, 0.1, 0.3, 1], [0.62, 0.12, 0.06, 0.32, -1], [-0.4, 0.04, 0.36, 0.22, 1], [0.42, 0.03, 0.36, 0.22, -1]].flatMap(([x, y, z, r, s]) => [["ball", 0x24408f, [x, y - 0.08, z - 0.04], [r * 2, r * 1.6, r * 1.2]] as Part, ...strand(0x4a86e8, along(16, (t) => { const a = 0.4 + t * 6.6, k = r * (1 - t * 0.85); return [x + s * Math.cos(a) * k, y + Math.sin(a) * k + 0.05, z + r * 0.35 + t * 0.08]; }), 0.09, 0.03, "skin")]),
  ],
};
