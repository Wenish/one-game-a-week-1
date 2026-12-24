/**
 * Looks at every sculpture the way an art director would, in numbers: is it in the palette's range, does it glow only
 * where it should, is it smooth, does it fit its place on the table, does its outline say something?
 *
 *   npx tsx scripts/art/check.ts [--all]     lists what's off, and with --all everything
 *
 * The limits come from the golden assets and the 97 others at the end of the migration. Documentation/ArtDirection/QUALITY_VALIDATION.md
 * says what each one means and what to do about it.
 */
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { CARDS } from "../../src/shared/cards.js";
import { unpackModels, type ModelData } from "../../src/client/modelFile.js";
import { MODELS } from "../../src/client/parts.js";

export const LIMITS = {
  /** Mean brightness of the painted surface, 0 to 1, before any light falls on it. */
  brightness: [0.12, 0.65], saturation: [0.16, 0.9],
  /** The share of the surface that gives light: its 10% of neon. Flames, lamps and ghosts may go higher. */
  glow: [0, 0.3],
  /** Mean angle between a triangle and the smooth surface it stands for, in degrees. Flat-shaded models have 0 smoothing and score above 20. */
  facets: [0, 14],
  /** Height above the table, and how wide, in table units. A base is 0.42 wide. */
  height: [0.4, 1.75], width: [0.3, 2.0],
  /** How much of its box the front view fills. Below it's sticks, above it's a brick. */
  silhouette: [0.16, 0.86],
  points: [500, 17000],
} as const;
export type Measures = Record<keyof typeof LIMITS, number>;

export function measure({ positions: p, normals: n, colors, finishes, indices }: ModelData): Measures {
  let area = 0, bright = 0, rich = 0, glow = 0, bend = 0, smoothArea = 0;
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity], SIZE = 64;
  for (let i = 0; i < p.length; i++) { low[i % 3] = Math.min(low[i % 3], p[i]); high[i % 3] = Math.max(high[i % 3], p[i]); }
  const seen = new Uint8Array(SIZE * SIZE), wide = high[0] - low[0], tall = high[1] - low[1];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]];
    const u = [0, 1, 2].map((k) => p[b * 3 + k] - p[a * 3 + k]), v = [0, 1, 2].map((k) => p[c * 3 + k] - p[a * 3 + k]);
    const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], size = Math.hypot(...cross);
    if (!size) { continue; }
    area += size;
    const [r, g, bl] = [0, 1, 2].map((k) => colors[a * 4 + k] / 255), most = Math.max(r, g, bl);
    bright += size * (0.2126 * r + 0.7152 * g + 0.0722 * bl) ** (1 / 1.1);
    rich += size * (most ? (most - Math.min(r, g, bl)) / most : 0);
    if (finishes[a * 4] > 40) { glow += size; }
    const dot = [a, b, c].map((at) => [0, 1, 2].reduce((sum, k) => sum + n[at * 3 + k] * cross[k], 0) / size / (Math.hypot(n[at * 3], n[at * 3 + 1], n[at * 3 + 2]) || 1));
    // loops of light are too thin to show corners
    if (finishes[a * 4] < 40) { smoothArea += size; bend += size * (dot.reduce((sum, d) => sum + Math.acos(Math.min(1, Math.abs(d))), 0) / 3); }
    // fill the outline from the front, with points along the triangle
    for (let s = 0; s <= 4; s++) { for (let t = 0; t <= 4 - s; t++) {
      const x = p[a * 3] + (u[0] * s + v[0] * t) / 4, y = p[a * 3 + 1] + (u[1] * s + v[1] * t) / 4;
      seen[Math.min(SIZE - 1, Math.floor(((y - low[1]) / tall) * SIZE)) * SIZE + Math.min(SIZE - 1, Math.floor(((x - low[0]) / wide) * SIZE))] = 1;
    } }
  }
  return {
    brightness: bright / area, saturation: rich / area, glow: glow / area, facets: (bend / smoothArea) * (180 / Math.PI), height: high[1], width: wide,
    silhouette: seen.reduce((sum, x) => sum + x, 0) / seen.length, points: p.length / 3,
  };
}

export const loadAll = (file = "public/assets/models.bin") => {
  const data = gunzipSync(readFileSync(file));
  return unpackModels(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer);
};

if (process.argv[1]?.endsWith("check.ts")) {
  const models = loadAll(), all = process.argv.includes("--all");
  const rows = Object.keys(MODELS).filter((id) => models.has(id)).map((id) => ({ id, ...measure(models.get(id)) }));
  const keys = Object.keys(LIMITS) as (keyof typeof LIMITS)[];
  let off = 0;
  console.log(["id".padEnd(20), ...keys.map((key) => key.padStart(11))].join(""));
  for (const row of rows) {
    const wrong = keys.filter((key) => row[key] < LIMITS[key][0] || row[key] > LIMITS[key][1]);
    off += wrong.length ? 1 : 0;
    if (all || wrong.length) { console.log([row.id.padEnd(20), ...keys.map((key) => `${wrong.includes(key) ? "!" : ""}${row[key].toFixed(key === "points" ? 0 : 2)}`.padStart(11)), `  ${CARDS[row.id]?.name ?? ""}`].join("")); }
  }
  for (const [name, at] of [["lowest", 0], ["median", 0.5], ["highest", 1]] as const) {
    console.log([name.padEnd(20), ...keys.map((key) => { const sorted = rows.map((row) => row[key]).sort((a, b) => a - b); return sorted[Math.round((sorted.length - 1) * at)].toFixed(key === "points" ? 0 : 2).padStart(11); })].join(""));
  }
  console.log(`${rows.length} sculptures, ${off} to look at`);
}
