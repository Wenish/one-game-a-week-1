import assert from "assert";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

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

  it("has a sculpture for every monster and everything on the table and in the café (pnpm art:models)", () => {
    const wanted = [...Object.values(CARDS).filter(({ type }) => type === "monster").map(({ id }) => id), ...Object.keys(PROPS), ...Object.keys(ROOM_PROPS)];
    assert.deepStrictEqual(wanted.filter((id) => !models.has(id)), []);
    for (const [id, { positions, indices }] of models) {
      assert.ok(positions.length > 0 && positions.every(Number.isFinite), `${id} has broken points`);
      assert.ok(indices.every((i) => i < positions.length / 3), `${id} has a corner without a point`);
    }
  });

  it("keeps monsters light enough for a full table", () => {
    const heavy = Object.values(CARDS).filter(({ id, type }) => type === "monster" && models.get(id).positions.length / 3 > 17_000);
    assert.deepStrictEqual(heavy.map(({ id }) => id), []);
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
