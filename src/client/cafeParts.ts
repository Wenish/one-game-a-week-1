/**
 * What stands in the café, as lists of simple parts like the creatures in `parts.ts`. `scripts/art/sculpt.ts` makes one
 * smooth prop out of each list, so the whole room is a handful of meshes. Its layout is `src/shared/lobby.ts`.
 */
import { SPOUTS } from "../shared/lobby.js";
import { CREAM, INK, bareTree, deathskull, eyes, pair, skullet, strand, type Part } from "./parts.js";
import { PALETTE } from "./style.js";

const COLORS = { lamp: PALETTE.amber, pink: PALETTE.pink, teal: PALETTE.cyan, danger: 0xff6f7d };
const WOOD = 0x5a3352, DARK = 0x2a1f3d, IRON = 0x4a3f66;

/** Barista Bot: the cashier, and whoever sits down when nobody else does. */
const BARISTA: Part[] = [
  ["box", 0xa8a0d0, [0, 0.3, 0], [0.38, 0.36, 0.3], undefined, undefined, "metal"],
  ["box", 0x8a4a5a, [0, 0.27, 0.155], [0.3, 0.3, 0.02]],
  ["box", COLORS.lamp, [0, 0.45, 0.165], [0.12, 0.05, 0.03]],
  ["tube", 0x6a5f90, [0, 0.51, 0], [0.12, 0.08, 0.12], undefined, undefined, "metal"],
  ["box", 0xb8b0dc, [0, 0.7, 0], [0.46, 0.34, 0.36], undefined, undefined, "metal"],
  ["box", INK, [0, 0.7, 0.18], [0.36, 0.22, 0.02]],
  ...pair((s) => ["box", COLORS.teal, [s * 0.09, 0.71, 0.195], [0.06, 0.1, 0.01], undefined, 1.6]),
  ...pair((s) => ["ball", 0x6a5f90, [s * 0.25, 0.3, 0.05], [0.12, 0.28, 0.14], [0, 0, s * 0.3], undefined, "metal"]),
  ["tube", 0x6a5f90, [0, 0.92, 0], [0.03, 0.12, 0.03], undefined, undefined, "metal"],
  ["ball", COLORS.pink, [0, 1.0, 0], [0.09, 0.09, 0.09], undefined, 1.6],
];

/** The grading counter's expert: an owl with a loupe, who has seen every card there is. */
const EXPERT: Part[] = [
  ["ball", 0x6a45c8, [0, 0.42, 0], [0.56, 0.72, 0.48]], ["ball", 0xc8b0e8, [0, 0.36, 0.1], [0.38, 0.5, 0.34]], ["ball", 0x1f8a80, [0, 0.57, 0.23], [0.2, 0.1, 0.09], undefined, undefined, "cloth"], ...pair((s): Part => ["ball", 0x1f8a80, [s * 0.09, 0.57, 0.23], [0.14, 0.13, 0.07], undefined, undefined, "cloth"]),
  ["ball", 0x6a45c8, [0, 0.84, 0], [0.6, 0.48, 0.5]], ...pair((s) => ["cone", 0x4a2fa0, [s * 0.2, 1.08, 0], [0.16, 0.26, 0.14], [0, 0, -s * 0.4]]), ...pair((s) => ["ball", 0x4a2fa0, [s * 0.29, 0.42, 0.02], [0.14, 0.46, 0.3], [0, 0, s * 0.18]]),
  ...eyes(0.87, 0.215, 0.13, 0.2), ["cone", COLORS.lamp, [0, 0.78, 0.28], [0.09, 0.13, 0.1], [Math.PI, 0, 0], undefined, "ceramic"],
  ["ring", 0xffc25e, [0.13, 0.87, 0.28], [0.27, 0.3, 0.27], [Math.PI / 2, 0, 0], undefined, "metal"], ["tube", 0xffc25e, [0.28, 0.77, 0.25], [0.03, 0.18, 0.03], [0, 0, 0.6], undefined, "metal"],
];
/** The grading counter around its middle: a lens on an arm, a press for the cases, and its sign on the wall. */
const GRADING: Part[] = [
  ["box", WOOD, [0, 0.33, 0], [2.5, 0.66, 0.7]],
  ...Array.from({ length: 5 }, (_, i): Part => ["box", 0x4a3a78, [i * 0.48 - 0.96, 0.33, 0.36], [0.38, 0.5, 0.03]]),
  ["box", 0x4a3560, [0, 0.69, 0], [2.7, 0.08, 0.86], undefined, undefined, "ceramic"],
  ["box", COLORS.teal, [0, 0.62, 0.42], [2.6, 0.03, 0.03], undefined, 1.6],
  // a card under the lens
  ["box", 0x241a38, [-0.75, 0.745, 0.08], [0.56, 0.03, 0.56]],
  ["box", CREAM, [-0.75, 0.77, 0.08], [0.28, 0.02, 0.4]],
  ["box", COLORS.pink, [-0.75, 0.785, 0.02], [0.2, 0.01, 0.18], undefined, 0.7],
  ["tube", 0x6a5f90, [-1.14, 1.0, -0.12], [0.06, 0.56, 0.06], undefined, undefined, "metal"],
  ["tube", 0x6a5f90, [-0.98, 1.24, -0.04], [0.05, 0.38, 0.05], [0.35, 0, -1.2], undefined, "metal"],
  ["ring", COLORS.teal, [-0.75, 1.16, 0.08], [0.42, 0.7, 0.42], [0.35, 0, 0], 1.3],
  // the press
  ["box", 0xc9462f, [0.92, 0.82, -0.06], [0.5, 0.18, 0.44], undefined, undefined, "ceramic"],
  ["box", 0xc9462f, [0.92, 1.2, -0.06], [0.5, 0.14, 0.44], undefined, undefined, "ceramic"],
  ...pair((s) => ["tube", 0xa8a0d0, [0.92 + s * 0.2, 1.02, -0.18], [0.06, 0.3, 0.06], undefined, undefined, "metal"]),
  ["box", 0xa8a0d0, [0.92, 1.07, 0.02], [0.28, 0.14, 0.26], undefined, undefined, "metal"],
  ["tube", COLORS.lamp, [0.92, 1.34, -0.06], [0.1, 0.16, 0.1], undefined, 0.8],
  // the sign: a card with a star
  ["box", 0x241a38, [0, 2.1, -1.2], [0.62, 0.84, 0.06]],
  ...pair((s) => ["box", COLORS.teal, [s * 0.32, 2.1, -1.18], [0.04, 0.9, 0.06], undefined, 1.6]),
  ...pair((s) => ["box", COLORS.teal, [0, 2.1 + s * 0.43, -1.18], [0.68, 0.04, 0.06], undefined, 1.6]),
  ...[0, 1, 2, 3, 4].map((i): Part => ["cone", 0xffd166, [Math.sin(i * Math.PI * 0.4) * 0.12, 2.1 + Math.cos(i * Math.PI * 0.4) * 0.12, -1.15], [0.15, 0.2, 0.04], [0, 0, -i * Math.PI * 0.4], 1.3]),
];

/** The coffee machine around its middle, on the counter: two spouts over a drip tray, cups to warm on top, and beans. */
const STEEL = 0xa8a0d0, CHROME = 0x7a6fa0, RED = 0xb8283a, BEAN = 0x4a2618;
const MACHINE: Part[] = [
  ["box", INK, [0, 0.755, -0.02], [1.14, 0.05, 0.62]],
  ["box", RED, [0, 0.8, 0.02], [1.18, 0.08, 0.6], undefined, undefined, "ceramic"],
  // the drip tray
  ["box", INK, [0, 0.845, 0.2], [1.02, 0.02, 0.24]],
  ...Array.from({ length: 13 }, (_, i): Part => ["box", STEEL, [i * 0.08 - 0.48, 0.856, 0.2], [0.03, 0.014, 0.23], undefined, undefined, "metal"]),
  // the back, and the head that hangs over the tray
  ["box", STEEL, [0, 1.02, -0.12], [1.02, 0.4, 0.32], undefined, undefined, "metal"],
  ...pair((s) => ["box", RED, [s * 0.56, 1.06, -0.1], [0.07, 0.5, 0.42], undefined, undefined, "ceramic"]),
  ["box", RED, [0, 1.32, -0.06], [1.18, 0.2, 0.46], undefined, undefined, "ceramic"],
  ["box", COLORS.lamp, [0, 1.225, 0.175], [1.12, 0.02, 0.02], undefined, 1.4],
  // a pressure gauge between two pairs of buttons
  ["tube", CREAM, [0, 1.325, 0.18], [0.16, 0.03, 0.16], [Math.PI / 2, 0, 0]],
  ["ring", CHROME, [0, 1.325, 0.195], [0.17, 0.6, 0.17], [Math.PI / 2, 0, 0], undefined, "metal"],
  ["box", COLORS.danger, [0.02, 1.345, 0.2], [0.015, 0.07, 0.01], [0, 0, -0.6]],
  ...SPOUTS.flatMap((x) => pair((s) => ["ball", s > 0 ? COLORS.teal : COLORS.pink, [x + s * 0.06, 1.325, 0.175], [0.07, 0.07, 0.04], undefined, 1.2])),
  // each spout: the group, the filter holder with its black handle, and two little pipes
  ...SPOUTS.flatMap((x): Part[] => [
    ["tube", CHROME, [x, 1.2, 0.2], [0.2, 0.08, 0.2], undefined, undefined, "metal"],
    ["tube", STEEL, [x, 1.155, 0.24], [0.17, 0.05, 0.17], undefined, undefined, "metal"],
    ["tube", INK, [x + 0.09, 1.15, 0.4], [0.055, 0.2, 0.055], [Math.PI / 2, 0, -0.4]],
    ...pair((s) => ["tube", CHROME, [x + s * 0.025, 1.125, 0.32], [0.025, 0.05, 0.025], undefined, undefined, "metal"]),
  ]),
  // steam wands
  ...pair((s) => ["tube", STEEL, [s * 0.54, 1.06, 0.26], [0.03, 0.34, 0.03], [-0.25, 0, s * 0.12], undefined, "metal"]),
  ...pair((s) => ["ball", INK, [s * 0.54, 1.25, 0.2], [0.08, 0.08, 0.08]]),
  // cups upside down on top, inside a rail
  ["box", STEEL, [0, 1.43, -0.06], [1.14, 0.03, 0.44], undefined, undefined, "metal"],
  ["box", CHROME, [-0.16, 1.5, 0.14], [0.8, 0.02, 0.02], undefined, undefined, "metal"],
  ...[-0.55, 0.23].map((x): Part => ["tube", CHROME, [x, 1.47, 0.14], [0.02, 0.08, 0.02], undefined, undefined, "metal"]),
  ...Array.from({ length: 8 }, (_, i): Part => ["cone", i % 3 ? CREAM : 0xff9ac0, [(i % 4) * 0.19 - 0.45, 1.51, i < 4 ? 0.02 : -0.18], [0.16, 0.22, 0.16]]),
  ...Array.from({ length: 8 }, (_, i): Part => ["tube", i % 3 ? CREAM : 0xff9ac0, [(i % 4) * 0.19 - 0.45, 1.5, i < 4 ? 0.02 : -0.18], [0.13, 0.11, 0.13]]),
  // the beans
  ["cone", CHROME, [0.4, 1.5, -0.06], [0.3, 0.2, 0.3], [Math.PI, 0, 0], undefined, "metal"],
  ["tube", BEAN, [0.4, 1.62, -0.06], [0.28, 0.16, 0.28]],
  ...Array.from({ length: 7 }, (_, i): Part => ["ball", i % 2 ? 0x6b3a1c : BEAN, [0.4 + Math.cos(i * 2.4) * 0.028 * i / 2, 1.7, -0.06 + Math.sin(i * 2.4) * 0.028 * i / 2], [0.09, 0.06, 0.06], [0, i, 0]]),
  ["ring", STEEL, [0.4, 1.7, -0.06], [0.3, 0.4, 0.3], undefined, undefined, "metal"],
];

/** The trash can around its middle: a neon rim, a dark opening, and a cup as its sign. */
const TRASH: Part[] = [
  ["tube", 0x3a2c50, [0, 0.03, 0], [0.46, 0.06, 0.46]],
  ["tube", 0x3aa99f, [0, 0.33, 0], [0.42, 0.56, 0.42], undefined, undefined, "ceramic"],
  ...[0.18, 0.5].map((y): Part => ["tube", 0x2c8079, [0, y, 0], [0.44, 0.04, 0.44], undefined, undefined, "ceramic"]),
  ["ring", IRON, [0, 0.62, 0], [0.41, 0.6, 0.41], undefined, undefined, "metal"], ["hoop", COLORS.teal, [0, 0.655, 0], [0.42, 1.6, 0.42], undefined, 2],
  ["tube", INK, [0, 0.61, 0], [0.36, 0.03, 0.36]],
  ["tube", CREAM, [0, 0.33, 0.2], [0.13, 0.13, 0.05]],
  ["ring", CREAM, [0.08, 0.34, 0.21], [0.09, 0.4, 0.09], [Math.PI / 2, 0, 0]],
];
/** The cleaning robot, a small trash can on wheels. Its upper half is a lid that opens as a mouth, hinged at the back. */
const ROBOT_BODY: Part[] = [
  ["box", 0xa8a0d0, [0, 0.17, 0], [0.38, 0.18, 0.36], undefined, undefined, "metal"],
  ["box", INK, [0, 0.262, 0], [0.32, 0.01, 0.3]],
  ["box", COLORS.lamp, [0, 0.13, 0.182], [0.24, 0.03, 0.01], undefined, 1.3],
  ...[-0.13, 0, 0.13].map((x): Part => ["cone", CREAM, [x, 0.275, 0.16], [0.07, 0.06, 0.04]]),
  ...pair((s) => ["tube", INK, [s * 0.2, 0.08, 0], [0.16, 0.06, 0.16], [0, 0, Math.PI / 2]]),
  ...pair((s) => ["tube", COLORS.pink, [s * 0.235, 0.08, 0], [0.07, 0.01, 0.07], [0, 0, Math.PI / 2], 1]),
];
export const ROBOT_HINGE = { y: 0.27, z: -0.17 };
const ROBOT_LID: Part[] = [
  ["box", 0x3aa99f, [0, 0.09, 0.17], [0.4, 0.17, 0.38], undefined, undefined, "ceramic"],
  ["box", INK, [0, 0.002, 0.17], [0.32, 0.01, 0.3]],
  ...pair((s) => ["box", INK, [s * 0.09, 0.12, 0.362], [0.13, 0.11, 0.01]]),
  ...pair((s) => ["box", COLORS.lamp, [s * 0.09, 0.12, 0.37], [0.06, 0.07, 0.01], undefined, 1.6]),
  ["tube", 0x8a7a99, [0.12, 0.22, 0.08], [0.02, 0.12, 0.02]],
  ["ball", COLORS.pink, [0.12, 0.29, 0.08], [0.07, 0.07, 0.07], undefined, 1.6],
];
/** The mat it waits on. */
const ROBOT_MAT: Part[] = [
  ["box", 0x241a38, [0, 0.01, 0], [0.7, 0.02, 0.64]],
  ...pair((s) => ["box", COLORS.teal, [s * 0.35, 0.015, 0], [0.02, 0.03, 0.66], undefined, 1.4]),
];
/** A table with its two seats: dark polished stone with a line of light around it, and a match laid out on top. */
const TABLE: Part[] = [
  ["tube", 0x3a2a52, [0, 0.43, 0], [0.96, 0.05, 0.96], undefined, undefined, "ceramic"], ["tube", IRON, [0, 0.392, 0], [0.9, 0.035, 0.9], undefined, undefined, "metal"], ["hoop", COLORS.lamp, [0, 0.43, 0], [0.965, 1.1, 0.965], undefined, 1.8],
  ["cone", IRON, [0, 0.27, 0], [0.34, 0.26, 0.34], [Math.PI, 0, 0], undefined, "metal"], ["tube", IRON, [0, 0.2, 0], [0.1, 0.36, 0.1], undefined, undefined, "metal"], ["cone", IRON, [0, 0.07, 0], [0.56, 0.16, 0.56], undefined, undefined, "metal"], ["ring", 0xc08a4a, [0, 0.2, 0], [0.12, 0.4, 0.12], undefined, undefined, "metal"],
  // the two moons everyone plays for, and a mug for each side
  ["hoop", 0x8a6ae0, [0, 0.458, 0], [0.68, 0.5, 0.68], undefined, 0.8],
  ...pair((s) => ["ball", 0xb0a6cc, [0, 0.5, s * 0.17], [0.15, 0.14, 0.15], undefined, undefined, "stone"]), ...[-1, 1].flatMap((s): Part[] => ([[0.03, 0.04, 0.05], [-0.04, 0.05, 0.02], [0.0, 0.06, -0.03]] as const).map(([x, y, z]): Part => ["ball", 0x6a6090, [x, 0.5 + y, s * 0.17 + z], [0.045, 0.025, 0.045], undefined, undefined, "stone"])),
  ...[-1, 1].flatMap((s): Part[] => { const c = s > 0 ? 0x1f8a80 : 0xb8347a; return [["tube", c, [s * 0.3, 0.51, 0.2], [0.09, 0.11, 0.09], undefined, undefined, "ceramic"], ["ball", 0x2a120e, [s * 0.3, 0.563, 0.2], [0.075, 0.01, 0.075], undefined, undefined, "ceramic"], ["ring", c, [s * 0.352, 0.51, 0.2], [0.06, 0.3, 0.06], [Math.PI / 2, 0, 0], undefined, "ceramic"], ["tube", c, [s * 0.3, 0.458, 0.2], [0.14, 0.01, 0.14], undefined, undefined, "ceramic"]]; }),
  // stools
  ...[-1, 1].flatMap((s): Part[] => [["ball", 0x7a2f5a, [s * 0.78, 0.23, 0], [0.39, 0.13, 0.39], undefined, undefined, "cloth"], ["ring", 0xc08a4a, [s * 0.78, 0.205, 0], [0.36, 0.36, 0.36], undefined, undefined, "metal"], ["tube", IRON, [s * 0.78, 0.1, 0], [0.07, 0.2, 0.07], undefined, undefined, "metal"], ["cone", IRON, [s * 0.78, 0.03, 0], [0.26, 0.06, 0.26], undefined, undefined, "metal"]]),
];
/** A board with a neon frame, on a foot. */
const board = (color: number): Part[] => [
  ["tube", IRON, [0, 0.4, 0], [0.06, 0.8, 0.06], undefined, undefined, "metal"], ["cone", IRON, [0, 0.05, 0], [0.4, 0.1, 0.4], undefined, undefined, "metal"],
  ["box", 0x241a38, [0, 1.12, 0], [0.6, 0.76, 0.06]],
  ...pair((s) => ["box", color, [s * 0.31, 1.12, 0.02], [0.03, 0.8, 0.06], undefined, 1.6]), ...pair((s) => ["box", color, [0, 1.12 + s * 0.39, 0.02], [0.65, 0.03, 0.06], undefined, 1.6]),
];
/** The sign behind the tutorial table: a question mark in neon. */
const LESSON_SIGN: Part[] = [
  ...board(COLORS.teal),
  // over the top and down to the middle, then the dot
  ...Array.from({ length: 13 }, (_, i): Part => { const a = Math.PI - (i / 12) * Math.PI * 1.35; return ["ball", 0xffd166, [Math.cos(a) * 0.13, 1.23 + Math.sin(a) * 0.13, 0.05], [0.07, 0.07, 0.05], undefined, 1.5]; }),
  ...[[0.03, 1.09], [0.005, 1.055], [0, 1.01]].map(([x, y]): Part => ["ball", 0xffd166, [x, y, 0.05], [0.07, 0.07, 0.05], undefined, 1.5]),
  ["ball", 0xffd166, [0, 0.88, 0.05], [0.09, 0.09, 0.05], undefined, 1.5],
];
/** The one behind the advanced table: an exclamation mark, thick at the top. */
const TACTICS_SIGN: Part[] = [
  ...board(COLORS.pink),
  ...Array.from({ length: 9 }, (_, i): Part => { const w = 0.115 - i * 0.006; return ["ball", 0xffd166, [0, 1.38 - i * 0.042, 0.05], [w, w, 0.05], undefined, 1.5]; }),
  ["ball", 0xffd166, [0, 0.88, 0.05], [0.1, 0.1, 0.05], undefined, 1.5],
];
/** What the bot at the advanced table wears: a scholar's cap with a golden tassel. */
const SCHOLAR_CAP: Part[] = [
  ["tube", 0x2c2148, [0, 0.05, 0], [0.34, 0.1, 0.32], undefined, undefined, "ceramic"],
  ["box", 0x3a2c5c, [0, 0.115, 0], [0.56, 0.035, 0.56], [0, Math.PI / 4, 0], undefined, "ceramic"],
  ["ball", 0xffd166, [0, 0.145, 0], [0.06, 0.04, 0.06], undefined, undefined, "metal"],
  ["box", 0xffd166, [0.15, 0.14, 0.05], [0.32, 0.015, 0.02], [0, -0.3, 0], undefined, "metal"],
  ["cone", 0xffd166, [0.31, 0.06, 0.1], [0.07, 0.17, 0.07], undefined, undefined, "metal"],
];
/** A plant from Mosshara: long leaves out of a glazed pot, with lights at their tips. */
const plant = (x: number, z: number): Part[] => [
  ["cone", 0x7a2f5a, [x, 0.2, z], [0.5, 0.62, 0.5], [Math.PI, 0, 0], undefined, "ceramic"], ["ring", 0xc08a4a, [x, 0.38, z], [0.42, 0.5, 0.42], undefined, undefined, "metal"], ["ball", 0x2a1a24, [x, 0.38, z], [0.4, 0.08, 0.4]],
  ...Array.from({ length: 11 }, (_, i) => i).flatMap((i): Part[] => {
    const a = i * 2.4, tall = 0.5 + ((i * 7) % 5) * 0.11, out = 0.16 + ((i * 3) % 4) * 0.075, at = (t: number): [number, number, number] => [x + Math.sin(a) * out * (t * 1.9 - 0.2 * t * t), 0.36 + tall * (t - 0.36 * t * t * (out * 3.4)), z + Math.cos(a) * out * (t * 1.9 - 0.2 * t * t)];
    return [...strand(i % 3 ? 0x2f8a5a : 0x5fb84a, [at(0), at(0.33), at(0.66), at(1)], 0.13, 0.05, "cloth"), ...(i % 2 ? [["ball", i % 4 === 1 ? 0xff7ad8 : 0xb4ff6a, at(1.04), [0.055, 0.055, 0.055], undefined, 1.6] as Part] : [])];
  }),
];
/** A long seat with buttons and two cushions. */
const bench = (x: number): Part[] => [
  ["box", 0x5a2a52, [x, 0.24, -3.7], [2.6, 0.2, 0.7], undefined, undefined, "cloth"], ["box", 0x6a3060, [x, 0.6, -4.08], [2.6, 0.6, 0.18], undefined, undefined, "cloth"], ["box", IRON, [x, 0.08, -3.7], [2.5, 0.12, 0.6], undefined, undefined, "metal"], ["box", 0xc08a4a, [x, 0.905, -4.08], [2.62, 0.03, 0.2], undefined, undefined, "metal"],
  ...Array.from({ length: 6 }, (_, i): Part => ["ball", 0xc08a4a, [x - 1.05 + i * 0.42, 0.62, -3.985], [0.05, 0.05, 0.03], undefined, undefined, "metal"]), ...pair((s) => ["ball", 0x6a3060, [x + s * 1.28, 0.42, -3.74], [0.2, 0.3, 0.72], undefined, undefined, "cloth"]),
  ...pair((s) => ["ball", s > 0 ? 0xc8783c : 0x1f8a80, [x + s * 0.8, 0.54, -3.84], [0.44, 0.42, 0.2], [-0.25, 0, s * 0.12], undefined, "cloth"]),
];
/** The heights of the shelf's boards. */
export const SHELVES = [0.66, 1.2, 1.74];
/** Everything that never moves. */
const ROOM: Part[] = [
  // the floor itself is a painting: see createLobby
  ["box", 0x2a1f3d, [0, -0.115, 0.1], [14.8, 0.2, 9.2]], ["box", COLORS.teal, [0, -0.03, 4.71], [14.8, 0.05, 0.03], undefined, 1.6], ...pair((s): Part => ["box", COLORS.pink, [s * 7.41, -0.03, 0.1], [0.03, 0.05, 9.2], undefined, 1.4]),
  // the window wall: low sill, posts and neon
  ["box", DARK, [0, 0.35, -4.4], [14.8, 0.7, 0.16]],
  ["box", COLORS.pink, [0, 0.72, -4.36], [14.8, 0.03, 0.05], undefined, 1.6],
  ["box", DARK, [0, 3.0, -4.4], [14.8, 0.2, 0.16]],
  ["box", COLORS.teal, [0, 2.88, -4.36], [14.8, 0.03, 0.05], undefined, 1.6],
  ...[-7.3, -3.6, 3.6, 7.3].map((x): Part => ["box", DARK, [x, 1.5, -4.4], [0.16, 3, 0.16], undefined, undefined, "metal"]),
  ...bench(5.4), ...plant(-3.6, -3.7), ...plant(3.6, -3.7),
  // the counter
  ["box", WOOD, [0, 0.33, -3], [5.2, 0.66, 0.7], undefined, undefined, "painted"],
  ...Array.from({ length: 9 }, (_, i): Part => ["box", 0x6a3a5a, [i * 0.56 - 2.24, 0.33, -2.64], [0.44, 0.5, 0.04]]),
  ["box", 0x4a3560, [0, 0.69, -3], [5.4, 0.08, 0.86], undefined, undefined, "ceramic"],
  ["box", COLORS.lamp, [0, 0.62, -2.58], [5.3, 0.03, 0.03], undefined, 1.6],
  // register
  ["box", 0x1f8a80, [0.62, 0.84, -2.95], [0.4, 0.2, 0.32], undefined, undefined, "ceramic"], ...[0, 1, 2, 3, 4, 5].map((i): Part => ["ball", i ? 0xe8d8f0 : 0xff4fad, [0.5 + (i % 3) * 0.12, 0.945, -2.83 + (i > 2 ? 0.05 : -0.01)], [0.06, 0.03, 0.04], undefined, undefined, "ceramic"]),
  ["box", INK, [0.62, 1.02, -3.02], [0.34, 0.2, 0.06], [-0.3, 0, 0]],
  ["box", COLORS.lamp, [0.62, 1.03, -2.98], [0.26, 0.12, 0.02], [-0.3, 0, 0], 1.2],
  // cakes
  ["tube", CREAM, [1.55, 0.77, -2.95], [0.5, 0.05, 0.5]],
  ["tube", 0x6e3a2c, [1.55, 0.88, -2.95], [0.36, 0.18, 0.36]],
  ["tube", 0xff9ac0, [1.55, 0.98, -2.95], [0.38, 0.05, 0.38]],
  ["ball", 0xff5a3c, [1.55, 1.05, -2.95], [0.1, 0.1, 0.1]],
  ["tube", CREAM, [2.2, 0.77, -2.95], [0.44, 0.05, 0.44]],
  ...[0, 1, 2].map((i): Part => ["ring", i % 2 ? 0xff9ac0 : 0xe0a35a, [2.2 + Math.cos(i * 2.1) * 0.1, 0.83 + i * 0.03, -2.95 + Math.sin(i * 2.1) * 0.1], [0.18, 0.5, 0.18]]),
  // the shelf behind the counter: boosters on top, single cards below
  ["box", 0x33233f, [0, 1.36, -4.3], [5.5, 1.5, 0.05]],
  ...pair((s) => ["box", WOOD, [s * 2.78, 1.36, -4.14], [0.08, 1.56, 0.36], undefined, undefined, "painted"]),
  ...SHELVES.flatMap((y): Part[] => [["box", 0x5a4068, [0, y - 0.03, -4.14], [5.5, 0.06, 0.36]], ["box", COLORS.lamp, [0, y - 0.03, -3.95], [5.5, 0.025, 0.02], undefined, 1.3]]),
  // hanging sign: a moon in a cup
  ["ring", IRON, [0, 2.35, -4.22], [0.86, 0.5, 0.86], [Math.PI / 2, 0, 0], undefined, "metal"], ["hoop", COLORS.lamp, [0, 2.35, -4.18], [0.84, 2.6, 0.84], [Math.PI / 2, 0, 0], 2], ["hoop", COLORS.pink, [0, 2.35, -4.18], [0.7, 1.6, 0.7], [Math.PI / 2, 0, 0], 1.6],
  ...Array.from({ length: 15 }, (_, i): Part => { const a = 0.9 + (i / 14) * 4.3, w = 0.05 + 0.13 * Math.sin((i / 14) * Math.PI); return ["ball", 0xffe0b0, [Math.cos(a) * 0.2, 2.35 + Math.sin(a) * 0.2, -4.2], [w, w, 0.08], undefined, 1.5]; }),
  ["tube", IRON, [0, 2.83, -4.22], [0.03, 0.2, 0.03], undefined, undefined, "metal"],
];


/** An engine's glow, at the back of a ship. */
const flame = (color: number, x: number, y: number, z: number, length: number, width: number): Part =>
  ["cone", color, [x - length / 2, y, z], [width, length, width], [0, 0, Math.PI / 2], 1.6];
const SIDE: [number, number, number] = [0, 0, Math.PI / 2];

/** The ships outside the window, about 1 long and flying towards +X. The flames flicker, so they stay apart from the hull. */
export const SHIPS: { hull: Part[]; flames: Part[] }[] = [
  { // a donut saucer
    hull: [
      ["tube", 0xb8743a, [0, 0, 0], [0.9, 0.14, 0.9]],
      ["tube", 0xd84f8e, [0, 0.08, 0], [0.8, 0.08, 0.8], undefined, undefined, "ceramic"],
      ["ball", COLORS.teal, [0, 0.14, 0], [0.38, 0.4, 0.38], undefined, 0.8],
      ...Array.from({ length: 9 }, (_, i): Part => ["box", [CREAM, 0x4da3ff, 0xffd166][i % 3], [Math.cos(i * 0.7) * 0.3, 0.13, Math.sin(i * 0.7) * 0.3], [0.09, 0.03, 0.03], [0, i * 2, 0]]),
      ...Array.from({ length: 8 }, (_, i): Part => ["ball", COLORS.lamp, [Math.cos(i * 0.785) * 0.45, -0.01, Math.sin(i * 0.785) * 0.45], [0.07, 0.07, 0.07], undefined, 1.6]),
    ],
    flames: [],
  },
  { // a small rocket
    hull: [
      ["tube", 0xb8b0dc, [0, 0, 0], [0.3, 0.56, 0.3], SIDE, undefined, "metal"],
      ["cone", 0xc23a78, [0.4, 0, 0], [0.3, 0.26, 0.3], [0, 0, -Math.PI / 2], undefined, "ceramic"],
      ["tube", COLORS.pink, [-0.12, 0, 0], [0.315, 0.04, 0.315], SIDE, 1.2],
      ["tube", IRON, [-0.32, 0, 0], [0.22, 0.1, 0.22], SIDE, undefined, "metal"],
      ...pair((s) => ["box", 0xc23a78, [-0.26, 0, s * 0.2], [0.22, 0.04, 0.2], [0, s * 0.5, 0], undefined, "ceramic"]),
      ["box", 0xc23a78, [-0.26, 0.2, 0], [0.22, 0.2, 0.04], [0, 0, 0.5], undefined, "ceramic"],
      ...pair((s) => ["ball", COLORS.teal, [0.13, 0.05, s * 0.13], [0.13, 0.13, 0.07], undefined, 1.3]),
    ],
    flames: [flame(COLORS.lamp, -0.37, 0, 0, 0.3, 0.17)],
  },
  { // a freighter with crates of beans
    hull: [
      ["box", IRON, [-0.04, -0.09, 0], [0.86, 0.07, 0.2], undefined, undefined, "metal"],
      ["box", 0xb8b0dc, [0.38, 0.03, 0], [0.18, 0.2, 0.24], undefined, undefined, "metal"],
      ["box", COLORS.lamp, [0.44, 0.07, 0], [0.08, 0.07, 0.25], undefined, 1.4],
      ...[0xc8452f, 0x3f9f58, 0x3470c8].map((color, i): Part => ["box", color, [0.17 - i * 0.2, 0.04, 0], [0.17, 0.2, 0.22]]),
      ["box", DARK, [-0.42, 0, 0], [0.14, 0.24, 0.26], undefined, undefined, "metal"],
    ],
    flames: pair((s) => flame(COLORS.teal, -0.49, 0, s * 0.07, 0.22, 0.1)),
  },
  { // a teapot that tugs along
    hull: [
      ["ball", 0x2c9a98, [0, 0, 0], [0.56, 0.44, 0.5], undefined, undefined, "ceramic"],
      ["tube", 0x6a5f90, [0, 0.19, 0], [0.3, 0.05, 0.3], undefined, undefined, "metal"],
      ["ball", COLORS.pink, [0, 0.25, 0], [0.09, 0.09, 0.09], undefined, 1.4],
      ["tube", 0x2c9a98, [0.34, 0.06, 0], [0.09, 0.3, 0.09], [0, 0, -0.9], undefined, "ceramic"],
      ["ring", 0x6a5f90, [-0.3, 0.02, 0], [0.28, 0.5, 0.28], [Math.PI / 2, 0, 0], undefined, "metal"],
      ...[-0.1, 0.1].flatMap((x) => pair((s) => ["ball", COLORS.lamp, [x, 0.04, s * 0.23], [0.1, 0.1, 0.06], undefined, 1.3])),
    ],
    flames: [flame(COLORS.lamp, -0.26, -0.14, 0, 0.32, 0.13)],
  },
];

const SKULL = deathskull(0.001);

/** By the name of their sculpture. Those in `ROOM_SOFT` are creatures: their parts melt together. */
export const ROOM_PROPS: Record<string, Part[]> = {
  "room-barista": BARISTA, "room-expert": EXPERT, "room-grading": GRADING, "room-machine": MACHINE, "room-trash": TRASH, "room-robot": ROBOT_BODY, "room-lid": ROBOT_LID, "room-mat": ROBOT_MAT, "room-lesson": LESSON_SIGN, "room-tactics": TACTICS_SIGN, "room-cap": SCHOLAR_CAP, "room-table": TABLE, "room": ROOM,
  ...Object.fromEntries(SHIPS.map(({ hull }, i) => [`ship-${i}`, hull])),
  // what Deathskull in Space Wood brings along
  "swarm-head": SKULL.head, "swarm-jaw": SKULL.jaw, "swarm-skullet": skullet(), "swarm-tree-0": bareTree(-1), "swarm-tree-1": bareTree(1),
};
export const ROOM_SOFT = ["room-expert", "swarm-head", "swarm-jaw", "swarm-tree-0", "swarm-tree-1"];
