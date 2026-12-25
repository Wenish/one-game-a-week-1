import assert from "assert";

import { matches, pageMarks, pagesFor } from "../src/shared/browse.js";
import { coveredTop, shapeOf, touchZoom } from "../src/client/screen.js";
import { CARDS } from "../src/shared/cards.js";

describe("browsing cards", () => {
  it("keeps clear of Discord's bar on phones, also when Discord doesn't say how high it is", () => {
    assert.strictEqual(coveredTop(["", " 59px"]), 59); // only the page around the game's frame knows
    assert.strictEqual(coveredTop(["0px", ""]), 0);
    assert(coveredTop(["", ""]) >= 44);
  });

  it("counts pages, and always has one", () => {
    assert.deepStrictEqual([0, 1, 21, 22, 43].map((items) => pagesFor(items, 21)), [1, 1, 1, 2, 3]);
  });

  it("shows a button for every page if they fit, else the ends and those around the current one", () => {
    assert.deepStrictEqual(pageMarks(2, 4, 7), [0, 1, 2, 3]);
    assert.deepStrictEqual(pageMarks(0, 15, 7), [0, 1, 2, 3, 4, null, 14]);
    assert.deepStrictEqual(pageMarks(7, 15, 7), [0, null, 6, 7, 8, null, 14]);
    assert.deepStrictEqual(pageMarks(14, 15, 7), [0, null, 10, 11, 12, 13, 14]);
  });

  it("always has buttons for the current page and the ones beside it, and as many on every page", () => {
    for (let pages = 1; pages <= 40; pages++) {
      for (let current = 0; current < pages; current++) {
        const marks = pageMarks(current, pages, 7), numbers = marks.filter((mark) => mark !== null);
        assert.strictEqual(marks.length, Math.min(7, pages));
        assert.deepStrictEqual(numbers, [...new Set(numbers)].sort((a, b) => a - b));
        for (const near of [0, current - 1, current, current + 1, pages - 1]) {
          if (near >= 0 && near < pages) { assert(numbers.includes(near), `page ${near + 1} of ${pages}, on ${current + 1}`); }
        }
      }
    }
  });

  it("tells phones from larger screens, and makes what's touched larger there", () => {
    // the scale of the interface, as in `index.ts`
    const screen = (w: number, h: number): [number, number, number] => { const scale = Math.max(0.5, Math.min(1.7, w / 1180, h / 720)); return [w / scale, h / scale, scale]; };
    for (const [w, h] of [[320, 568], [360, 640], [430, 932]]) {
      assert.strictEqual(shapeOf(...screen(w, h)), "tall");
      assert.strictEqual(shapeOf(...screen(h, w)), "flat");
      assert(touchZoom(...screen(w, h)) > 1.3);
    }
    for (const [w, h] of [[1024, 768], [1280, 720], [2560, 1440]]) {
      assert.strictEqual(shapeOf(...screen(w, h)), "wide");
      assert.strictEqual(touchZoom(...screen(w, h)), 1);
    }
  });

  it("finds cards by name, type, rarity, planet, keyword and text, with every word typed", () => {
    const find = (typed: string) => Object.values(CARDS).filter((card) => matches(card, typed));
    assert.strictEqual(find("  ").length, Object.keys(CARDS).length);
    assert(find("cinder chick").some(({ id }) => id === "cindra-m1"));
    assert(find("CINDRA gear").length > 0 && find("cindra gear").every(({ planet, type, effect }) => (planet === "cindra" && type === "gear") || /gear/i.test(effect)));
    assert(find("super rare").every(({ rarity }) => rarity === "super"));
    assert(find("ambush").some(({ abilities }) => abilities?.ambush));
    assert.strictEqual(find("no such card").length, 0);
  });
});
