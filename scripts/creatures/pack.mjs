// Packs what texture.py made into one compressed .glb per creature: node scripts/creatures/pack.mjs <work> <out dir> <id…>
// Points are stored in steps of 1/8000 of the creature's size and places on the texture in 1/2048: finer can't be seen, only paid for. The channels are explained in Documentation/CreatureArt/3D_ASSET_PIPELINE.md.
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { Document, NodeIO, Accessor } from "@gltf-transform/core";
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const [work, out, ...ids] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
mkdirSync(out, { recursive: true });
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const STEPS = 4000;
for (const id of ids) {
  const { points, corners, islands, covered, light, value, dark } = JSON.parse(readFileSync(`${work}/${id}.json`, "utf8")), file = readFileSync(`${work}/${id}.bin`), data = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  let at = 0;
  const floats = (n) => { const a = new Float32Array(data, at, n * points); at += a.byteLength; return a; };
  const [position, normal, uv, motion, finish] = [floats(3), floats(3), floats(2), floats(4), floats(4)], index = new Uint32Array(data, at, corners).slice();
  // points in the order they're drawn: smaller, and quicker to draw
  const [remap, unique] = MeshoptEncoder.reorderMesh(index, true, true);
  const sorted = (from, size, make, to) => { const a = new make(unique * size); for (let i = 0; i < points; i++) { if (remap[i] !== 0xffffffff) { for (let k = 0; k < size; k++) { a[remap[i] * size + k] = to(from[i * size + k], k); } } } return a; };
  const low = [0, 1, 2].map((k) => position.reduce((m, x, i) => (i % 3 === k ? Math.min(m, x) : m), Infinity)), high = [0, 1, 2].map((k) => position.reduce((m, x, i) => (i % 3 === k ? Math.max(m, x) : m), -Infinity));
  const middle = low.map((a, k) => (a + high[k]) / 2), half = Math.max(...low.map((a, k) => (high[k] - a) / 2));
  const doc = new Document(), buffer = doc.createBuffer(), { VEC2, VEC3, VEC4, SCALAR } = Accessor.Type;
  const add = (type, array, normalized = false) => doc.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(buffer), byte = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255);
  const picture = (name) => doc.createTexture(name).setImage(readFileSync(`${work}/${id}-${name}.webp`)).setMimeType("image/webp");
  const material = doc.createMaterial(id).setBaseColorTexture(picture("color")).setNormalTexture(picture("detail")).setRoughnessFactor(0.6).setMetallicFactor(0);
  const prim = doc.createPrimitive().setMaterial(material).setIndices(add(SCALAR, unique < 65536 ? Uint16Array.from(index) : index))
    .setAttribute("POSITION", add(VEC3, sorted(position, 3, Int16Array, (x, k) => Math.round(((x - middle[k]) / half) * STEPS)))).setAttribute("NORMAL", add(VEC3, sorted(normal, 3, Int8Array, (x) => Math.round(x * 127)), true))
    .setAttribute("TEXCOORD_0", add(VEC2, sorted(uv, 2, Uint16Array, (x) => Math.round(Math.max(0, Math.min(1, x)) * 2048))))
    .setAttribute("COLOR_0", add(VEC4, sorted(motion, 4, Uint8Array, byte), true)).setAttribute("COLOR_1", add(VEC4, sorted(finish, 4, Uint8Array, byte), true));
  // what `pnpm creatures:check` can't see from outside
  doc.createScene().addChild(doc.createNode(id).setExtras({ islands, covered, light, value, dark }).setMesh(doc.createMesh(id).addPrimitive(prim)).setTranslation(middle).setScale([half / STEPS, half / STEPS, half / STEPS]));
  doc.createExtension(KHRMeshQuantization).setRequired(true); doc.createExtension(EXTTextureWebP).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await io.write(`${out}/${id}.glb`, doc);
  console.log(`PACKED ${id}: ${unique} points, ${corners / 3} triangles, ${(statSync(`${out}/${id}.glb`).size / 1024).toFixed(0)} KB`);
}
