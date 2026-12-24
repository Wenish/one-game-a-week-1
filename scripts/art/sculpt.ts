/**
 * Melts a creature's parts (src/client/parts.ts) into one sculpture. Balls, cones, tubes and big boxes become a signed
 * distance field in which neighbours flow into each other; its surface is then meshed. Small, hard and glowing parts
 * are added on top as smooth shapes of their own, so eyes and lamps stay crisp. The same creature comes out every time.
 *
 *   pnpm art:models            all monsters for the game -> public/assets/models.bin
 *   tsx scripts/art/sculpt.ts --ply <dir> <cells> [id...]    finer ones for the card painter
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { CARDS } from "../../src/shared/cards.js";
import { CREAM, INK, MODELS, PROPS, type Part } from "../../src/client/parts.js";
import { FINISHES, GLOW, PALETTE, grade, type MaterialKind } from "../../src/client/style.js";
import { ROOM_PROPS, ROOM_SOFT } from "../../src/client/cafeParts.js";
import { SCENES } from "./scenes.js";

type V3 = [number, number, number];
export interface Sculpture { positions: number[]; normals: number[]; /** sRGB, then how open it is to the sky. */ colors: number[]; /** Glow / 4, roughness, metallic, rim / 2. */ finish: number[]; indices: number[]; }

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Also goes down, with a > b. */
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = (c: number): V3 => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];

/** Euler XYZ as the engine turns things: M = Rx * Ry * Rz. */
function matrix([x, y, z]: V3): number[] {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, -c * f, d, a * f + b * e * d, a * e - b * f * d, -b * c, b * f - a * e * d, b * e + a * f * d, a * c];
}
const turn = (m: number[], [x, y, z]: V3): V3 => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

interface Lump { distance: (x: number, y: number, z: number) => number; color: V3; finish: number[]; blend: number; at: V3; reach: number; }

const kindOf = ([shape, color, , size, , , kind]: Part): MaterialKind =>
  kind ?? (shape === "gem" ? "crystal" : color === INK && shape === "ball" && (Math.max(...size) < 0.22 || size[0] < 0.32 && size[1] > size[0] * 1.2) ? "eye" : shape === "box" || shape === "ring" ? "painted" : "skin");
const finishOf = (part: Part) => { const f = FINISHES[kindOf(part)]; return [(part[5] ?? 0) / 4, f.roughness, f.metallic, f.rim / 2]; };
const colorOf = (part: Part) => (part[5] || kindOf(part) === "eye" ? part[1] : grade(part[1]));

/** Whether a part melts into its neighbours. */
function melts(part: Part): boolean {
  const [shape, , , [w, h, d], , glow] = part, thin = Math.min(w, h, d), kind = kindOf(part);
  if (glow || kind === "eye" || kind === "crystal" || kind === "metal" || kind === "bone" || kind === "ceramic" && shape !== "ball") { return false; }
  if (part[6] === "skin" || kind === "jelly") { return true; }
  if (shape === "ball") { return thin > 0.055 && Math.max(w, h, d) > 0.12; }
  if (shape === "cone") { return thin > 0.05; }
  if (shape === "tube") { return Math.min(w, d) > 0.07 && h > 0.12; }
  return shape === "box" && thin > 0.13;
}

function lump(part: Part): Lump {
  const [shape, , at, [w, h, d], rotation] = part, m = matrix(rotation ?? [0, 0, 0]), rx = w / 2, ry = h / 2, rz = d / 2, thin = Math.min(w, h, d);
  const flat = Math.min(rx, rz);
  const local: Record<string, (x: number, y: number, z: number) => number> = {
    ball: (x, y, z) => { const k = Math.hypot(x / rx, y / ry, z / rz), g = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return g < 1e-6 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / g; },
    tube: (x, y, z) => { const r = 0.3 * Math.min(flat, ry), a = (Math.hypot(x / rx, z / rz) - 1) * flat + r, b = Math.abs(y) - ry + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; },
    // a cone swells a little on its way to the tip, like a horn or an ear
    cone: (x, y, z) => { const t = clamp(0.5 - y / h, 0.0, 1), wide = Math.pow(t, 0.82) * 0.94 + 0.06, a = (Math.hypot(x / rx, z / rz) - wide) * flat, lean = h / Math.hypot(h, flat); return Math.max(a * lean, Math.abs(y) - ry); },
    box: (x, y, z) => { const r = 0.26 * thin, a = Math.abs(x) - rx + r, b = Math.abs(y) - ry + r, c = Math.abs(z) - rz + r; return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) - r; },
  };
  const f = local[shape];
  return {
    distance: (px, py, pz) => { const x = px - at[0], y = py - at[1], z = pz - at[2]; return f(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z); },
    color: rgb(colorOf(part)), finish: finishOf(part), blend: shape === "box" ? 0.022 : clamp(0.42 * thin, 0.02, 0.085), at, reach: Math.hypot(rx, ry, rz),
  };
}

/** What's taken out of a sculpture: bowls with a raised rim, like where something hit the moon. */
const CRATERS: Record<string, [direction: V3, wide: number][]> = {
  "prop-moon": ([[[0.3, 0.8, 0.5], 0.2], [[-0.5, 0.75, 0.42], 0.15], [[-0.1, 0.98, -0.3], 0.13], [[0.75, 0.55, 0.1], 0.13], [[0.05, 0.55, 0.85], 0.12], [[-0.85, 0.45, -0.1], 0.14], [[0.55, 0.65, -0.55], 0.16], [[-0.45, 0.4, 0.8], 0.08],
    [[0.6, 0.3, 0.75], 0.09], [[-0.55, 0.7, -0.5], 0.1], [[0, 0.3, -0.95], 0.13], [[0.12, 0.99, 0.12], 0.07], [[-0.2, 0.85, 0.55], 0.06], [[0.9, 0.25, -0.35], 0.1], [[-0.95, 0.15, 0.35], 0.09]] as [V3, number][]).map(([d, w]) => [d.map((x) => x / Math.hypot(...d)) as V3, w]),
};
function carve(id: string, x: number, y: number, z: number): number {
  const holes = CRATERS[id];
  if (!holes) { return 0; }
  const long = Math.hypot(x, y, z) || 1;
  let deep = 0.006 * Math.sin(x * 17 + Math.sin(y * 13) * 2) * Math.sin(z * 15 + y * 9);
  for (const [[a, b, c], wide] of holes) {
    const away = Math.hypot(x / long - a, y / long - b, z / long - c) / wide;
    if (away < 1.6) { deep += wide * 0.32 * (smooth(1.02, 0.35, away) - 0.42 * Math.exp(-(((away - 1.08) / 0.2) ** 2))); }
  }
  return deep;
}

/** Meshes the melted parts with surface nets, then pulls every point onto the true surface. */
function melt(id: string, lumps: Lump[], cells: number, out: Sculpture) {
  if (!lumps.length) { return () => 1; }
  const near = (list: Lump[], x: number, y: number, z: number) => {
    let sum = 1e3;
    for (const l of list) {
      const d = l.distance(x, y, z), k = l.blend, h = Math.max(k - Math.abs(sum - d), 0) / k;
      sum = Math.min(sum, d) - h * h * k * 0.25;
    }
    return sum + carve(id, x, y, z);
  };
  const field = (x: number, y: number, z: number) => near(lumps, x, y, z);
  const low: V3 = [1e3, 1e3, 1e3], high: V3 = [-1e3, -1e3, -1e3];
  for (const l of lumps) { for (let i = 0; i < 3; i++) { low[i] = Math.min(low[i], l.at[i] - l.reach); high[i] = Math.max(high[i], l.at[i] + l.reach); } }
  const cell = Math.max(high[0] - low[0], high[1] - low[1], high[2] - low[2]) / cells, pad = 2 * cell;
  const n = low.map((a, i) => Math.ceil((high[i] - a + 2 * pad) / cell) + 1), o = low.map((a) => a - pad);
  const grid = new Float32Array(n[0] * n[1] * n[2]).fill(1), index = (x: number, y: number, z: number) => x + n[0] * (y + n[1] * z);
  // in blocks, so empty space and the inside cost nothing
  const B = 6, half = B * cell * 0.5, far = half * 1.75 + 0.1;
  for (let bz = 0; bz < n[2]; bz += B) { for (let by = 0; by < n[1]; by += B) { for (let bx = 0; bx < n[0]; bx += B) {
    const c: V3 = [o[0] + bx * cell + half, o[1] + by * cell + half, o[2] + bz * cell + half], d = field(...c);
    const close = Math.abs(d) < far * 2.5 + 0.25 ? lumps.filter((l) => l.distance(...c) < far * 3 + 0.35) : null;
    for (let z = bz; z < Math.min(bz + B, n[2]); z++) { for (let y = by; y < Math.min(by + B, n[1]); y++) { for (let x = bx; x < Math.min(bx + B, n[0]); x++) {
      grid[index(x, y, z)] = close ? near(close, o[0] + x * cell, o[1] + y * cell, o[2] + z * cell) : d;
    } } }
  } } }
  const at = new Int32Array(grid.length).fill(-1), e = cell * 0.35;
  for (let z = 0; z < n[2] - 1; z++) { for (let y = 0; y < n[1] - 1; y++) { for (let x = 0; x < n[0] - 1; x++) {
    let count = 0, sx = 0, sy = 0, sz = 0;
    const corner = (i: number) => grid[index(x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2))];
    for (let a = 0; a < 8; a++) { for (const bit of [1, 2, 4]) {
      if (a & bit) { continue; }
      const p = corner(a), q = corner(a | bit);
      if (p < 0 === q < 0) { continue; }
      const t = p / (p - q);
      sx += (a & 1) + (bit === 1 ? t : 0); sy += ((a >> 1) & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0); count++;
    } }
    if (!count) { continue; }
    let p: V3 = [o[0] + (x + sx / count) * cell, o[1] + (y + sy / count) * cell, o[2] + (z + sz / count) * cell], g: V3 = [0, 1, 0];
    for (let step = 0; step < 3; step++) {
      g = [field(p[0] + e, p[1], p[2]) - field(p[0] - e, p[1], p[2]), field(p[0], p[1] + e, p[2]) - field(p[0], p[1] - e, p[2]), field(p[0], p[1], p[2] + e) - field(p[0], p[1], p[2] - e)];
      const long = Math.hypot(...g) || 1;
      g = [g[0] / long, g[1] / long, g[2] / long];
      const d = clamp(field(...p), -cell * 0.5, cell * 0.5);
      p = [p[0] - g[0] * d, p[1] - g[1] * d, p[2] - g[2] * d];
    }
    at[index(x, y, z)] = out.positions.length / 3;
    const color: V3 = [0, 0, 0], finish = [0, 0, 0, 0];
    let total = 0;
    const depths = lumps.map((l) => l.distance(...p)), least = Math.min(...depths);
    lumps.forEach((l, i) => {
      const w = Math.exp(-(depths[i] - least) / 0.007);
      if (w < 0.01) { return; }
      total += w;
      for (let k = 0; k < 3; k++) { color[k] += l.color[k] * w; }
      for (let k = 0; k < 4; k++) { finish[k] += l.finish[k] * w; }
    });
    out.positions.push(...p); out.normals.push(...g);
    out.colors.push(color[0] / total, color[1] / total, color[2] / total, 1);
    out.finish.push(...finish.map((v) => v / total));
  } } }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { out.indices.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d])); };
  for (let z = 1; z < n[2] - 1; z++) { for (let y = 1; y < n[1] - 1; y++) { for (let x = 1; x < n[0] - 1; x++) {
    const here = grid[index(x, y, z)] < 0;
    if (here !== grid[index(x + 1, y, z)] < 0) { quad(at[index(x, y - 1, z - 1)], at[index(x, y, z - 1)], at[index(x, y, z)], at[index(x, y - 1, z)], !here); }
    if (here !== grid[index(x, y + 1, z)] < 0) { quad(at[index(x - 1, y, z - 1)], at[index(x - 1, y, z)], at[index(x, y, z)], at[index(x, y, z - 1)], !here); }
    if (here !== grid[index(x, y, z + 1)] < 0) { quad(at[index(x - 1, y - 1, z)], at[index(x, y - 1, z)], at[index(x, y, z)], at[index(x - 1, y, z)], !here); }
  } } }
  return field;
}

/** A shape turned around its axis from [radius, height] points, with smooth normals except where `sharp`. */
function lathe(profile: [number, number][], around: number) {
  const points: V3[] = [], normals: V3[] = [], indices: number[] = [];
  profile.forEach(([r, y], i) => {
    const [r0, y0] = profile[Math.max(0, i - 1)], [r1, y1] = profile[Math.min(profile.length - 1, i + 1)], long = Math.hypot(y1 - y0, r1 - r0) || 1;
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2;
      points.push([Math.sin(a) * r, y, Math.cos(a) * r]);
      normals.push([(Math.sin(a) * (y0 - y1)) / -long, (r0 - r1) / long, (Math.cos(a) * (y0 - y1)) / -long]);
      if (i < profile.length - 1) { const k = i * around + j, l = i * around + ((j + 1) % around); indices.push(k, l, l + around, k, l + around, k + around); }
    }
  });
  return { points, normals, indices };
}

/** An eye looks at you: a dark ball with a glowing iris in its planet's color, brighter below, around a deep pupil. */
const isEye = ([shape, color, , [w, h]]: Part) => shape === "ball" && color === INK && w < 0.32 && h > w * 1.2;
const IRIS: [across: number, iris: number][] = [[0, 0], [0.3, 0], [0.4, 0.75], [0.58, 1], [0.7, 0.6], [0.77, 0], [0.92, 0], [1, 0]];
function eye(part: Part, light: number, fine: number, out: Sculpture) {
  const [, , at, [w, h, d], rotation] = part, m = matrix(rotation ?? [0, 0, 0]), start = out.positions.length / 3, n = Math.round(16 * fine), dark = rgb(INK), glow = rgb(light), rings = [...IRIS, [0.8, 0], [0, 0]];
  rings.forEach(([r, iris], i) => {
    const deep = Math.sqrt(1 - r * r) * (i < IRIS.length ? 1 : -1);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2, x = Math.sin(a) * r, y = Math.cos(a) * r, bright = iris * (0.8 - 0.4 * y), p = turn(m, [(x * w) / 2, (y * h) / 2, (deep * d) / 2]), g = turn(m, [x / w, y / h, deep / d]), long = Math.hypot(...g) || 1;
      out.positions.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]); out.normals.push(g[0] / long, g[1] / long, g[2] / long);
      out.colors.push(...dark.map((c, k) => c * 0.6 + (glow[k] - c * 0.6) * Math.min(1, bright * 1.2)), 1);
      out.finish.push((bright * 1.3) / 4, FINISHES.eye.roughness, 0, FINISHES.eye.rim / 2);
      if (i < rings.length - 1) { const k = start + i * n + j, l = start + i * n + ((j + 1) % n); out.indices.push(k, l + n, k + n, k, l, l + n); }
    }
  });
}

/** A part as a smooth shape of its own, with rounded edges. */
function solid(part: Part, fine: number) {
  const [shape, , , [w, h, d]] = part, long = Math.max(w, h, d), small = long < 0.12, around = Math.round((long < 0.05 ? 6 : small ? 10 : 16) * fine);
  const arc = (cx: number, cy: number, r: number, from: number, to: number, steps: number, sx = 1, sy = 1) =>
    Array.from({ length: steps + 1 }, (_, i): [number, number] => { const a = from + ((to - from) * i) / steps; return [(cx + Math.cos(a) * r) * sx, (cy + Math.sin(a) * r) * sy]; });
  if (shape === "ball") { return lathe(arc(0, 0, 0.5, -Math.PI / 2, Math.PI / 2, Math.round((long < 0.05 ? 4 : small ? 6 : 10) * fine)), around); }
  if (shape === "tube") {
    const flat = Math.min(w, d), r = Math.min(0.12 * flat, 0.4 * h, 0.03), rr = r / flat, ry = r / h, turnIn = (cy: number, from: number, to: number) => arc(0, 0, 1, from, to, 3).map(([x, y]): [number, number] => [0.5 - rr + x * rr, cy + y * ry]);
    return lathe([[0, -0.5], ...turnIn(-0.5 + ry, -Math.PI / 2, 0), ...turnIn(0.5 - ry, 0, Math.PI / 2), [0, 0.5]], around);
  }
  if (shape === "cone") { return lathe([[0, -0.5], [0.46, -0.5], [0.5, -0.47], ...[0.75, 0.5, 0.25, 0.1].map((t): [number, number] => [0.5 * Math.pow(t, 0.85), 0.5 - t]), [0.03, 0.47], [0, 0.5]], around); }
  if (shape === "ring" || shape === "hoop") {
    const tube = shape === "ring" ? 0.07 : 0.012, across = Math.round((shape === "ring" ? 7 : 4) * fine), long = Math.round((Math.max(w, d) < 0.3 ? 18 : 34) * fine), points: V3[] = [], normals: V3[] = [], indices: number[] = [];
    for (let i = 0; i < long; i++) { for (let j = 0; j < across; j++) {
      const a = (i / long) * Math.PI * 2, b = (j / across) * Math.PI * 2, r = 0.5 + Math.cos(b) * tube;
      points.push([Math.sin(a) * r, Math.sin(b) * tube, Math.cos(a) * r]); normals.push([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]);
      const k = i * across + j, l = i * across + ((j + 1) % across), i2 = ((i + 1) % long) * across; indices.push(k, i2 + j, i2 + ((j + 1) % across), k, i2 + ((j + 1) % across), l);
    } }
    return { points, normals, indices };
  }
  const points: V3[] = [], normals: V3[] = [], indices: number[] = [];
  if (shape === "gem") {
    const t = (1 + Math.sqrt(5)) / 2, v: V3[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    for (const face of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) {
      const p = face.map((i) => v[i].map((x) => (x / Math.hypot(1, t)) * 0.5) as V3), middle = [0, 1, 2].map((i) => p[0][i] + p[1][i] + p[2][i]) as V3, long = Math.hypot(...middle);
      for (const q of p) { indices.push(points.length); points.push(q); normals.push(middle.map((x) => x / long) as V3); }
    }
    return { points, normals, indices };
  }
  // a box with rounded edges: each side is a grid bent around the corners
  const r = Math.min(0.24 * Math.min(w, h, d), 0.03), size: V3 = [w, h, d], N = fine > 1.5 ? 9 : 3;
  for (let axis = 0; axis < 3; axis++) { for (const side of [-1, 1]) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3, from = points.length;
    // all but the middle strip lies within the rounding
    const step = (i: number, s: number) => { const half = (N - 1) / 2; return i <= half ? -s / 2 + (r * i) / half : s / 2 - (r * (N - i)) / half; };
    for (let i = 0; i <= N; i++) { for (let j = 0; j <= N; j++) {
      const p: V3 = [0, 0, 0];
      p[axis] = (side * size[axis]) / 2; p[u] = step(i, size[u]); p[v] = step(j, size[v]);
      const core = p.map((x, k) => clamp(x, -size[k] / 2 + r, size[k] / 2 - r)) as V3, off = p.map((x, k) => x - core[k]) as V3, long = Math.hypot(...off) || 1, normal = off.map((x) => x / long) as V3;
      points.push(core.map((x, k) => (x + normal[k] * r) / size[k]) as V3); normals.push(normal.map((x, k) => x * size[k]) as V3);
      if (i < N && j < N) { const k = from + i * (N + 1) + j, l = k + N + 1; indices.push(...(side > 0 ? [k, l, l + 1, k, l + 1, k + 1] : [k, l + 1, l, k, k + 1, l + 1])); }
    } }
  } }
  return { points, normals, indices };
}

function add(part: Part, fine: number, out: Sculpture, alive = true) {
  const [, , at, size, rotation] = part, m = matrix(rotation ?? [0, 0, 0]), shape = solid(part, fine), start = out.positions.length / 3, color = rgb(colorOf(part)), finish = finishOf(part);
  const burns = alive && part[5] && (part[0] === "cone" || part[0] === "ball") && size[1] > 1.6 * Math.min(size[0], size[2]) && size[1] > 0.16, root = rgb(grade(part[1])).map((c) => c * 0.8);
  shape.points.forEach((p, i) => {
    const q = turn(m, [p[0] * size[0], p[1] * size[1], p[2] * size[2]]), k = shape.normals[i], g = turn(m, [k[0] / size[0], k[1] / size[1], k[2] / size[2]]), long = Math.hypot(...g) || 1;
    out.positions.push(q[0] + at[0], q[1] + at[1], q[2] + at[2]); out.normals.push(g[0] / long, g[1] / long, g[2] / long);
    // a creature's horns, flames and feathers of light are painted at the root and burn at the tip
    const t = burns ? smooth(-0.42, 0.42, p[1]) : 1;
    out.colors.push(...color.map((c, k) => root[k] + (c - root[k]) * t), 1); out.finish.push(finish[0] * t ** 1.5, ...finish.slice(1));
  });
  out.indices.push(...shape.indices.map((i) => i + start));
}

/** Takes the links of `strand(..., "bone")` that follow each other, and pulls one smooth ribbon of paint through them. The rest is returned. */
function pull(parts: Part[], out: Sculpture): Part[] {
  const ends = ([, , at, [w, h], rotation]: Part) => [-1, 1].map((s) => { const o = turn(matrix(rotation ?? [0, 0, 0]), [0, s * (h - w * 1.1) / 2, 0]); return [at[0] + o[0], at[1] + o[1], at[2] + o[2]] as V3; });
  const link = (p: Part) => p[6] === "bone" && p[0] === "ball" && p[4] !== undefined, far = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const chains: Part[][] = [];
  for (const part of parts.filter(link)) {
    const last = chains.at(-1)?.at(-1);
    // the width varies along a stroke, so ends only nearly meet
    if (last && last[1] === part[1] && far(ends(last)[1], ends(part)[0]) < part[3][0] * 0.5) { chains.at(-1).push(part); } else { chains.push([part]); }
  }
  const AROUND = 10;
  for (const chain of chains) {
    const path = [ends(chain[0])[0], ...chain.map((p) => ends(p)[1])], size = (i: number) => chain[Math.max(0, Math.min(chain.length - 1, i))][3], start = out.positions.length / 3;
    const color = rgb(colorOf(chain[0])), finish = finishOf(chain[0]), loop = far(path[0], path.at(-1)) < 0.02;
    // round ends: the first and last points again, further out and thinner
    const along = path.map((p, i) => { const a = path[i - 1] ?? (loop ? path.at(-2) : p), b = path[i + 1] ?? (loop ? path[1] : p), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], long = Math.hypot(...d) || 1; return d.map((x) => x / long) as V3; });
    const rings = path.map((p, i) => ({ p, t: along[i], k: 1 }));
    if (!loop) { for (const [k, out] of [[0.8, 0.3], [0.45, 0.45], [0.02, 0.5]]) { for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : path.length - 1, w = size(i)[0], ring = { p: path[i].map((x, n) => x + along[i][n] * s * w * out) as V3, t: along[i], k };
      if (s < 0) { rings.unshift(ring); } else { rings.push(ring); }
    } } }
    rings.forEach(({ p, t, k }, i) => {
      const [w, , d] = size(i - (loop ? 0 : 3)), flat = Math.hypot(t[0], t[1]) || 1, side: V3 = [t[1] / flat, -t[0] / flat, 0], up: V3 = [side[1] * t[2], -side[0] * t[2], side[0] * t[1] - side[1] * t[0]];
      for (let j = 0; j < AROUND; j++) {
        const a = (j / AROUND) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = [0, 1, 2].map((x) => side[x] * c / w + up[x] * s / d), long = Math.hypot(...n) || 1;
        out.positions.push(...p.map((x, m) => x + (side[m] * c * w + up[m] * s * d) * 0.5 * k)); out.normals.push(...n.map((x) => x / long)); out.colors.push(...color, 1); out.finish.push(...finish);
        if (i < rings.length - 1) { const u = start + i * AROUND + j, v = start + i * AROUND + ((j + 1) % AROUND); out.indices.push(u, v + AROUND, v, u, u + AROUND, v + AROUND); }
      }
    });
  }
  return parts.filter((p) => !link(p));
}

/** Small lights along both flanks of the largest soft part: every creature of a planet has them. */
function freckles(parts: Part[], glow: number, field: (x: number, y: number, z: number) => number): Part[] {
  const body = parts.filter((p) => melts(p) && p[0] === "ball").sort((a, b) => b[3][0] * b[3][1] * b[3][2] - a[3][0] * a[3][1] * a[3][2])[0];
  if (!body) { return []; }
  const [, , [x, y, z], [w, h, d]] = body, dots: Part[] = [];
  for (const side of [-1, 1]) { for (let i = 0; i < 5; i++) {
    const a = 0.7 + i * 0.4, up = 0.28 + 0.3 * Math.sin(i * 1.1), n: V3 = [side * Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)];
    // out along the ray until it leaves the skin
    let t = 0;
    while (t < 0.7 && field(x + n[0] * t, y + n[1] * t, z + n[2] * t) < 0) { t += 0.01; }
    const p: V3 = [x + n[0] * t, y + n[1] * t, z + n[2] * t], size = 0.018 + 0.016 * Math.abs(Math.sin(i * 2.1)) * Math.min(1, (w + h + d) / 1.8);
    // not in a face, and not on something hard that's in the way
    if (t >= 0.7 || Math.hypot(p[0] - x, p[1] - y, p[2] - z) > Math.max(w, h, d) * 0.62) { continue; }
    dots.push(["ball", glow, p, [size, size, size], undefined, 1.1]);
  } }
  return dots;
}

/**
 * What a sculptor would do with the simple parts before starting: a flat triangle becomes a wing of overlapping blades,
 * a rough lump loses its facets (only things of `crystal` or light keep them), and a white eye gets an iris.
 */
function refine(parts: Part[], id: string): Part[] {
  const creature = id in MODELS, built = id in ROOM_PROPS || id in PROPS;
  const pale = (p: Part) => (p[1] === 0xe8dcff || p[1] === CREAM) && p[5] >= 0.9 && p[5] <= 1.2 && Math.max(...p[3]) < 0.3, isPupil = (p: Part) => p[0] === "ball" && p[1] === INK && p[3][0] < 0.14;
  const over = (a: Part, b: Part) => Math.hypot(a[2][0] - b[2][0], a[2][1] - b[2][1], a[2][2] - b[2][2]) < 0.085 && b[3][0] < a[3][0];
  const whites = parts.filter((p) => pale(p) && parts.some((q) => isPupil(q) && over(p, q)));
  return parts.filter((p) => !isPupil(p) || !whites.some((w) => over(w, p))).flatMap((part): Part[] => {
    const [shape, color, at, [w, h, d], rotation = [0, 0, 0], glow, kind] = part;
    if (whites.includes(part)) {
      const wide = w * 1.08;
      return [["ball", INK, at, [wide, wide * 1.22, wide * 0.6]], ["ball", CREAM, [at[0] + wide * 0.18, at[1] + wide * 0.32, at[2] + wide * 0.26], [wide * 0.3, wide * 0.3, wide * 0.16], undefined, 1]];
    }
    // a lamp is round, and a fat band of light becomes two fine loops with sparks running between them
    if (shape === "gem" && glow && !built) { return [["ball", color, at, [w * 0.86, h * 0.86, d * 0.86], rotation, glow, kind]]; }
    if (shape === "ring" && glow && creature && Math.max(w, d) > 0.3) {
      const m = matrix(rotation), beads = Math.round(5 + Math.max(w, d) * 4);
      return [["hoop", color, at, [w * 1.03, 1.5, d * 1.03], rotation, glow * 1.15], ["hoop", color, at, [w * 0.86, 1, d * 0.86], rotation, glow],
        ...Array.from({ length: beads }, (_, i): Part => { const a = (i + 0.3 * Math.sin(i * 4)) / beads * Math.PI * 2, o = turn(m, [Math.sin(a) * w * 0.47, 0, Math.cos(a) * d * 0.47]), size = 0.022 + 0.016 * Math.abs(Math.sin(i * 2.3)); return ["ball", color, [at[0] + o[0], at[1] + o[1], at[2] + o[2]], [size, size, size], undefined, glow * 1.2]; })];
    }
    if (shape === "gem" && !glow && kind !== "crystal") { return [["ball", color, at, [w * 0.94, h * 0.94, d * 0.94], rotation, undefined, kind ?? "skin"]]; }
    if (shape === "cone" && d < 0.095 && w >= 0.2 && d < w * 0.34) {
      const [x, y, z] = rotation, foot = turn(matrix([x, y, z]), [0, -h / 2, 0]);
      return [-2, -1, 0, 1, 2].map((i): Part => {
        const lean = i * 0.5 * Math.atan2(w * 0.8, h) , long = h * (1.02 - 0.07 * i * i), r: V3 = [x, y, z + lean], out = turn(matrix(r), [0, long / 2, 0]);
        return ["ball", color, [at[0] + foot[0] + out[0], at[1] + foot[1] + out[1], at[2] + foot[2] + out[2]], [w * 0.36, long, Math.max(0.045, d * 0.8)], r, glow, glow ? undefined : "skin"];
      });
    }
    return [part];
  });
}

export function sculpt(id: string, source: Part[], cells: number, fine: number): Sculpture {
  const parts = refine(source, id);
  const out: Sculpture = { positions: [], normals: [], colors: [], finish: [], indices: [] };
  // furniture is built, not grown: its parts stay apart
  const grown = !(id in ROOM_PROPS) || ROOM_SOFT.includes(id), soft = grown ? parts.filter(melts) : [], field = melt(id, soft.map(lump), cells, out);
  const planet = id.split("-")[0], card = CARDS[id];
  const dots = card?.type === "monster" && id !== "cindra-skull" ? freckles(parts, GLOW[planet] ?? GLOW.cafe, field) : [];
  for (const part of pull([...parts.filter((p) => !grown || !melts(p)), ...dots], out)) { if (isEye(part)) { eye(part, GLOW[planet] ?? GLOW.cafe, fine, out); } else { add(part, fine, out, !(id in SCENES)); } }
  // how open each point is: to the parts around it, and to the light from above
  const hard = parts.filter((p) => !p[5] && Math.min(...p[3]) > 0.05 && p[0] !== "ring" && p[0] !== "hoop").map((p) => lump(p[0] === "gem" ? ["ball", ...p.slice(1)] as unknown as Part : p));
  const all = (x: number, y: number, z: number) => hard.reduce((d, l) => Math.min(d, l.distance(x, y, z)), Math.max(0.02, y + 0.06));
  const low = Math.min(...out.positions.filter((_, i) => i % 3 === 1)), high = Math.max(...out.positions.filter((_, i) => i % 3 === 1)), plum = rgb(PALETTE.plum);
  for (let i = 0; i < out.positions.length / 3; i++) {
    const [x, y, z] = out.positions.slice(i * 3, i * 3 + 3), [a, b, c] = out.normals.slice(i * 3, i * 3 + 3);
    let open = 1;
    for (const [reach, weight] of [[0.03, 2.6], [0.08, 1.5], [0.16, 0.9]]) { open -= weight * Math.max(0, reach - all(x + a * reach, y + b * reach, z + c * reach)); }
    out.colors[i * 4 + 3] = clamp(open, 0.12);
    if (out.finish[i * 4] > 0 || out.finish[i * 4 + 1] < 0.1) { continue; }
    // painted light: feet and hollows sink into plum, crowns lift
    const up = id in PROPS || id in ROOM_PROPS ? 1 : smooth(low, low + (high - low) * 0.55, y), lift = 1 + 0.16 * Math.max(0, b), sink = (1 - up) * 0.42 + (1 - clamp(open)) * 0.35;
    for (let k = 0; k < 3; k++) { out.colors[i * 4 + k] = clamp(out.colors[i * 4 + k] * lift * (1 - sink) + plum[k] * sink * 0.75); }
  }
  return out;
}
/** Those with thin limbs or a leading role are meshed finer than the rest. */
const FINER: Record<string, number> = {
  "vitrix-m4": 58, "vitrix-heron": 60, "cindra-g": 50, "cindra-skull": 44,
  ...Object.fromEntries(["cindra-stoat", "cindra-m2", "cindra-match", "vitrix-penguin", "vitrix-hermit", "vitrix-octopus", "mosshara-capybara", "mosshara-yak", "mosshara-sloth", "mosshara-cub", "mosshara-squirrel", "mosshara-newt", "mosshara-keeper", "nocthra-vole", "nocthra-rat", "nocthra-possum", "nocthra-magpie", "cafe-m2", "cafe-barista"].map((id) => [id, 54])),
  "mosshara-rabbit": 64, "vitrix-minnow": 60,
};
/** Cells along the longest side of everyone else. `check.ts` says who needs more (its `facets`). */
const CELLS = 42;
export const MONSTERS = Object.values(CARDS).filter((card) => card.type === "monster").map((card) => card.id);

const steps = <T extends Int16Array | Uint16Array>(values: T, stride: number): T => values.map((x, i) => (i < stride ? x : x - values[i - stride])) as T;

/** All sculptures in one gzipped file: a line of JSON, then for each points, normals, colors, finishes and indices. */
function pack(models: Record<string, Sculpture>): Buffer {
  const chunks: Buffer[] = [], head: Record<string, number[]> = {};
  let at = 0;
  const push = (data: ArrayBufferView) => { const b = Buffer.from(data.buffer, data.byteOffset, data.byteLength), full = Buffer.alloc(Math.ceil(b.length / 4) * 4); b.copy(full); chunks.push(full); at += full.length; };
  for (const [id, m] of Object.entries(models)) {
    const count = m.positions.length / 3;
    if (count > 65535) { throw new Error(`${id} has too many points`); }
    const size = m.positions.reduce((most, x) => Math.max(most, Math.abs(x)), 0);
    head[id] = [at, count, m.indices.length, Number(size.toFixed(4))];
    // points and corners as steps from the ones before, which are close by: that packs a third smaller
    push(steps(Int16Array.from(m.positions, (x) => Math.round(clamp(x / size, -1, 1) * 32767)), 3));
    push(Int8Array.from({ length: count * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.round(m.normals[(i >> 2) * 3 + (i % 4)] * 127))));
    push(Uint8Array.from(m.colors, (x) => Math.round(clamp(x) * 255)));
    push(Uint8Array.from(m.finish, (x) => Math.round(clamp(x) * 255)));
    push(steps(Uint16Array.from(m.indices), 1));
  }
  const json = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4), text = Buffer.alloc(Math.ceil(json.length / 4) * 4, " ");
  json.copy(text); size.writeUInt32LE(text.length);
  return gzipSync(Buffer.concat([size, text, ...chunks]), { level: 9 });
}

/** Blender reads these: colors and finishes are attributes of each point. */
function ply(m: Sculpture): Buffer {
  const count = m.positions.length / 3, names = ["x", "y", "z", "nx", "ny", "nz", "r", "g", "b", "open", "glow", "rough", "metal", "rim"];
  const head = Buffer.from(`ply\nformat binary_little_endian 1.0\nelement vertex ${count}\n${names.map((n) => `property float ${n}`).join("\n")}\nelement face ${m.indices.length / 3}\nproperty list uchar int vertex_indices\nend_header\n`);
  const points = new Float32Array(count * 14);
  for (let i = 0; i < count; i++) { points.set([...m.positions.slice(i * 3, i * 3 + 3), ...m.normals.slice(i * 3, i * 3 + 3), ...m.colors.slice(i * 4, i * 4 + 4), ...m.finish.slice(i * 4, i * 4 + 4)], i * 14); }
  const faces = Buffer.alloc((m.indices.length / 3) * 13);
  for (let i = 0; i < m.indices.length / 3; i++) { faces[i * 13] = 3; for (let k = 0; k < 3; k++) { faces.writeInt32LE(m.indices[i * 3 + k], i * 13 + 1 + k * 4); } }
  return Buffer.concat([head, Buffer.from(points.buffer), faces]);
}

if (process.argv[1]?.endsWith("sculpt.ts")) {
  const [flag, dir, cells, ...only] = process.argv.slice(2);
  if (flag === "--ply") {
    mkdirSync(dir, { recursive: true });
    const sources: Record<string, Part[]> = { ...MODELS, ...SCENES };
    for (const id of only.length ? only : Object.keys(sources)) { if (sources[id]) { writeFileSync(`${dir}/${id}.ply`, ply(sculpt(id, sources[id], Number(cells), 2))); } }
  } else {
    const models = Object.fromEntries([...[...MONSTERS, "cindra-g"].map((id) => [id, sculpt(id, MODELS[id], FINER[id] ?? CELLS, FINER[id] ? 1.2 : 1)]), ...Object.entries(PROPS).map(([id, parts]) => [id, sculpt(id, parts, 46, 2)]), ...Object.entries(ROOM_PROPS).map(([id, parts]) => [id, sculpt(id, parts, 36, 1.1)])]), data = pack(models);
    writeFileSync("public/assets/models.bin", data);
    const sizes = Object.values(models).map((m) => m.positions.length / 3);
    console.log(`${MONSTERS.length} monsters, ${Math.round(data.length / 1024)} KB, ${Math.round(sizes.reduce((a, b) => a + b) / sizes.length)} points on average, ${Math.max(...sizes)} at most`);
  }
}
