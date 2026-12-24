/**
 * NEON COSMIC FANTASY in numbers: the palette, what surfaces are made of, and how a color is graded into this world.
 * It's pure data and math, so the game (`artDirection.ts`) and the tools in `scripts/art/` use the same values.
 * The reasons are in Documentation/ArtDirection/ART_DIRECTION_BIBLE.md.
 */
export const PALETTE = {
  /** The dark 65%: shadows, the void, the arena's stone and panels. */
  void: 0x11111f, space: 0x211b35, plum: 0x392444, nebula: 0x71365e,
  /** The bright 10%: only for light. Pink is theirs, cyan is yours, amber is what you can use, violet is magic. */
  pink: 0xff4fad, cyan: 0x40e5d0, violet: 0xa66bff, amber: 0xffb45e,
} as const;

/** What a surface is made of. */
export type MaterialKind = "painted" | "skin" | "ceramic" | "metal" | "crystal" | "cloth" | "eye" | "stone" | "jelly" | "bone";

/** `roughness`, `metallic` and `rim`, how much of the pink and cyan light catches its edge. `strokes` is how visible the brush is. */
export interface Finish { roughness: number; metallic: number; rim: number; strokes: number; }
export const FINISHES: Record<MaterialKind, Finish> = {
  painted: { roughness: 0.62, metallic: 0, rim: 0.22, strokes: 0.5 },
  skin: { roughness: 0.5, metallic: 0, rim: 0.8, strokes: 0.6 },
  ceramic: { roughness: 0.2, metallic: 0, rim: 0.6, strokes: 0.25 },
  metal: { roughness: 0.3, metallic: 0.75, rim: 0.7, strokes: 0.35 },
  crystal: { roughness: 0.14, metallic: 0, rim: 1, strokes: 0.2 },
  cloth: { roughness: 0.92, metallic: 0, rim: 0.4, strokes: 0.7 },
  eye: { roughness: 0.06, metallic: 0, rim: 0.35, strokes: 0 },
  stone: { roughness: 0.8, metallic: 0, rim: 0.3, strokes: 0.9 },
  /** Strokes laid on something: they never melt into it. */
  bone: { roughness: 0.6, metallic: 0, rim: 0.4, strokes: 0.8 },
  // clear flesh: a rim above 1 tells the sculptures' shader that light comes from inside
  jelly: { roughness: 0.14, metallic: 0, rim: 2, strokes: 0.2 },
};

/** The small lights in the skin of a planet's creatures. Café creatures glow like a lamp. */
export const GLOW: Record<string, number> = { cindra: 0xff8a3c, vitrix: 0x5ff0ff, mosshara: 0xb4ff6a, nocthra: 0xff6ae0, cafe: 0xffb45e };

const channels = (color: number) => [(color >> 16) & 255, (color >> 8) & 255, color & 255];
export const mixColor = (a: number, b: number, t: number) => {
  const to = channels(b);
  return channels(a).reduce((out, c, i) => (out << 8) | Math.round(c + (to[i] - c) * t), 0);
};

/**
 * Moves an authored color into this world: darker, richer, and with a little plum in it, so creatures from every
 * planet share one light. White things turn a cool lavender. Hues stay, because they tell the planets apart.
 */
export function grade(color: number): number {
  const c = channels(color).map((x) => x / 255);
  const high = Math.max(...c), low = Math.min(...c), saturation = high ? (high - low) / high : 0;
  const value = Math.pow(high, 1.25) * 0.84;
  const rich = c.map((x) => (high ? high - (high - x) * (1 + 0.22 * (1 - saturation) * saturation * 4) : 0)).map((x) => (Math.max(0, x) / (high || 1)) * value);
  const out = rich.reduce((sum, x) => (sum << 8) | Math.round(x * 255), 0);
  return mixColor(out, saturation < 0.2 ? 0x8f7fc0 : PALETTE.plum, saturation < 0.2 ? 0.24 : 0.1);
}
