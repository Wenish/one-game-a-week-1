/**
 * The creatures of the game, one file each in `assets/creatures/`, made by `pnpm creatures` (scripts/creatures). A file is loaded
 * when its creature is first needed, or before, with `preload()`. How they're made: Documentation/CreatureArt/3D_ASSET_PIPELINE.md.
 */
import { Geometry3D, Mesh3D, getAttributeData, type Container3D, type Material3D, type Scene3DSource } from "@pixi/3d";
import { Assets, type Texture } from "pixi.js";
import { creatureSkin, creatureMotion } from "./artDirection.js";
import { CREATURES } from "./creatureList.js";

interface Creature { geometry: Geometry3D; material: Material3D; }
const loading = new Map<string, Promise<Creature>>();
export const isCreature = (id: string) => CREATURES.has(id);

/** The points as they were sculpted: the file has them squeezed into 16 bits. */
function unpack(source: Scene3DSource): Creature {
  const { position = [0, 0, 0], scale = [1, 1, 1] } = source._descriptor.nodes.find(({ geometry }) => geometry !== undefined), [[packed]] = source.geometries;
  const positions = getAttributeData(packed, "aPosition", 3).map((v, i) => v * scale[0] + position[i % 3]);
  const bytes = (name: string) => Uint8Array.from(getAttributeData(packed, name, 4), (v) => Math.round(v * 255));
  const normals = getAttributeData(packed, "aNormal", 3), uvs = getAttributeData(packed, "aUV", 2).map((v) => v / 2048), colors = bytes("aColor"), finish = bytes("aColor1"), indices = packed.indexBuffer.data as Uint16Array;
  // the ink around it: the same skin again, inside out, which the shader makes a little bigger. Only clear and glowing things go without.
  const count = positions.length / 3, inked: number[] = [], twice = <T extends Float32Array | Uint8Array>(a: T): T => { const b = new (a.constructor as any)(a.length * 2); b.set(a); b.set(a, a.length); return b; };
  for (let i = 0; i < indices.length; i += 3) { if (finish[indices[i] * 4 + 3] < 40) { inked.push(indices[i] + count, indices[i + 2] + count, indices[i + 1] + count); } }
  const finishes = twice(finish);
  for (let i = 0; i < count; i++) { finishes[i * 4 + 3] = finish[i * 4 + 3] < 40 ? 0 : finish[i * 4 + 3]; finishes[(count + i) * 4 + 3] = 2; }
  const geometry = new Geometry3D({
    positions: twice(positions as Float32Array), normals: twice(normals as Float32Array), uvs: twice(uvs as Float32Array), colors: twice(colors), colors1: finishes, indices: Uint16Array.from([...indices, ...inked]), extraBits: [creatureMotion],
  });
  const { baseColor, normal } = (source.materials[0] as any).textures as Record<string, Texture>;
  return { geometry, material: creatureSkin(baseColor, normal) };
}

/** Loads a creature once. A file that can't be loaded is tried again the next time. */
export function loadCreature(id: string): Promise<Creature> {
  if (!loading.has(id)) {
    loading.set(id, Assets.load<Scene3DSource>(new URL(`assets/creatures/${id}.glb`, document.baseURI).href).then(unpack).catch((err) => { loading.delete(id); throw err; }));
  }
  return loading.get(id);
}
/** Gets these ready while there's time. */
export const preload = (ids: Iterable<string>) => { for (const id of new Set(ids)) { if (isCreature(id)) { loadCreature(id).catch(() => {}); } } };

/** Puts the creature into `model`, now or as soon as it's here. Rejects if its file can't be loaded. */
export async function fill(model: Container3D, id: string): Promise<void> {
  const { geometry, material } = await loadCreature(id);
  if (!model.destroyed) { model.addChild(new Mesh3D({ geometry, material })); }
}
