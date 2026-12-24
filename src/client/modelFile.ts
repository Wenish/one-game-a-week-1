/** Reads `models.bin`, which `scripts/art/sculpt.ts` writes. Nothing here draws, so tests and the art checks read it too. */

/** One smooth mesh. `colors` are RGB and how open to the light each point is; `finishes` are glow, roughness, metal and rim. */
export interface ModelData { positions: Float32Array; normals: Float32Array; colors: Uint8Array; finishes: Uint8Array; indices: Uint16Array; }

/** Points and corners are stored as steps from the ones before. */
function unstep<T extends Int16Array | Uint16Array>(steps: T, stride: number): T {
  const values = steps.slice() as T;
  for (let i = stride; i < values.length; i++) { values[i] += values[i - stride]; }
  return values;
}

/** `data` is the file after unzipping. */
export function unpackModels(data: ArrayBuffer): Map<string, ModelData> {
  const models = new Map<string, ModelData>(), size = new DataView(data).getUint32(0, true), start = 4 + size;
  const head: Record<string, [at: number, points: number, indices: number, size: number]> = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size)));
  for (const [id, [at, count, corners, scale]] of Object.entries(head)) {
    let from = start + at;
    /** Everything starts at a multiple of 4. */
    const next = (bytes: number) => { const here = from; from += Math.ceil(bytes / 4) * 4; return here; };
    const positions = Float32Array.from(unstep(new Int16Array(data, next(count * 6), count * 3), 3), (x) => (x / 32767) * scale);
    const packed = new Int8Array(data, next(count * 4), count * 4), normals = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) { normals[i] = packed[Math.floor(i / 3) * 4 + (i % 3)] / 127; }
    models.set(id, {
      positions, normals, colors: new Uint8Array(data, next(count * 4), count * 4).slice(), finishes: new Uint8Array(data, next(count * 4), count * 4).slice(),
      indices: unstep(new Uint16Array(data, next(corners * 2), corners), 1),
    });
  }
  return models;
}
