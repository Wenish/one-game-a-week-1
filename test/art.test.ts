import assert from "assert";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

import { CREATURES } from "../src/client/creatureList.js";
import { ROOM_PROPS } from "../src/client/cafeParts.js";
import { unpackModels } from "../src/client/modelFile.js";
import { PROPS } from "../src/client/parts.js";
import { CARDS } from "../src/shared/cards.js";

const ASSETS = "public/assets";
const sizeOf = (folder: string): number => readdirSync(folder, { withFileTypes: true })
  .reduce((sum, file) => sum + (file.isDirectory() ? sizeOf(join(folder, file.name)) : statSync(join(folder, file.name)).size), 0);

/** What makes the art direction visible has to be there for every card, also for ones added later. See Documentation/ArtDirection. */
describe("art", () => {
  const data = gunzipSync(readFileSync(join(ASSETS, "models.bin")));
  const models = unpackModels(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer);

  it("has a sculpture for every monster and everything on the table and in the café (pnpm art:models, pnpm creatures)", () => {
    const wanted = [...Object.values(CARDS).filter(({ type }) => type === "monster").map(({ id }) => id), ...Object.keys(PROPS), ...Object.keys(ROOM_PROPS)];
    assert.deepStrictEqual(wanted.filter((id) => !models.has(id) && !CREATURES.has(id)), []);
    for (const [id, { positions, indices }] of models) {
      assert.ok(positions.length > 0 && positions.every(Number.isFinite), `${id} has broken points`);
      assert.ok(indices.every((i) => i < positions.length / 3), `${id} has a corner without a point`);
    }
  });

  it("keeps monsters light enough for a full table", () => {
    const heavy = Object.values(CARDS).filter(({ id, type }) => type === "monster" && models.has(id) && models.get(id).positions.length / 3 > 17_000);
    assert.deepStrictEqual(heavy.map(({ id }) => id), []);
  });

  it("has a complete, light file for every creature made by pnpm creatures (Documentation/CreatureArt)", () => {
    const folder = join(ASSETS, "creatures"), files = readdirSync(folder).map((file) => file.replace(".glb", ""));
    assert.deepStrictEqual(files.sort(), [...CREATURES].sort());
    assert.deepStrictEqual(readdirSync("scripts/creatures/roster").filter((file) => file.endsWith(".py")).map((file) => file.replace(".py", "")).sort(), files);
    for (const id of files) {
      const file = readFileSync(join(folder, `${id}.glb`));
      assert.strictEqual(file.toString("latin1", 0, 4), "glTF", id);
      assert.strictEqual(file.readUInt32LE(8), file.length, `${id} is cut off`);
      const { accessors, meshes, images } = JSON.parse(file.toString("utf8", 20, 20 + file.readUInt32LE(12))), [{ attributes }] = meshes[0].primitives;
      assert.deepStrictEqual([meshes.length, meshes[0].primitives.length, images.length], [1, 1, 2], `${id} is one mesh with two pictures`);
      assert.deepStrictEqual(["POSITION", "NORMAL", "TEXCOORD_0", "COLOR_0", "COLOR_1"].filter((name) => !(name in attributes)), [], id);
      assert.ok(accessors[attributes.POSITION].count <= 6000, `${id} has ${accessors[attributes.POSITION].count} points`);
      assert.ok(file.length <= 120 * 1024, `${id} is ${Math.round(file.length / 1024)} KB`);
    }
  });

  it("has a painting for every card, in layers for rares (CARD_ILLUSTRATION_GUIDE.md)", () => {
    const missing = Object.values(CARDS).flatMap(({ id, rarity }) =>
      (rarity === "rare" || rarity === "super" ? ["", "-z", "-back"] : [""]).map((layer) => `${id}${layer}.webp`)).filter((file) => !existsSync(join(ASSETS, "cards", file)));
    assert.deepStrictEqual(missing, []);
  });

  it("stays under 20 MB, so the game loads quickly", () => {
    assert.ok(sizeOf(ASSETS) < 20 * 1024 * 1024, `${(sizeOf(ASSETS) / 1024 / 1024).toFixed(1)} MB`);
  });
});
