import assert from "assert";
import { loadPlayer, savePlayer } from "../src/storage.js";

describe("storage", () => {
  it("returns what was saved last, and nothing for a new player", () => {
    assert.strictEqual(loadPlayer("ana"), undefined);
    savePlayer("ana", { coins: 1 });
    savePlayer("ana", { coins: 2 });
    assert.deepStrictEqual(loadPlayer("ana"), { coins: 2 });
  });
});
