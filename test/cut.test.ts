import assert from "assert";

import { split, through, type Dot } from "../src/client/cut.js";

/** Of an outline, whichever way around it goes. */
const area = (dots: Dot[]) => Math.abs(dots.reduce((sum, a, i) => { const b = dots[(i + 1) % dots.length]; return sum + a.x * b.y - b.x * a.y; }, 0)) / 2;

describe("cutting a booster open", () => {
  it("finds the part of a swipe that goes through it", () => {
    assert.deepStrictEqual(through({ x: -200, y: 0 }, { x: 200, y: 0 }, 250, 350), [{ x: -125, y: 0 }, { x: 125, y: 0 }]);
    assert.deepStrictEqual(through({ x: -200, y: 10 }, { x: 0, y: 10 }, 250, 350), [{ x: -125, y: 10 }, { x: 0, y: 10 }], "it can end inside");
    assert.strictEqual(through({ x: -200, y: 200 }, { x: 200, y: 200 }, 250, 350), null, "past it");
    assert.strictEqual(through({ x: -300, y: 0 }, { x: -200, y: 0 }, 250, 350), null, "not there yet");
    assert.strictEqual(through({ x: 5, y: 5 }, { x: 5, y: 5 }, 250, 350, true), null, "a tap isn't a swipe");
  });

  it("leaves two pieces that make up the whole, whichever way it's cut", () => {
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2, x = Math.cos(angle * 3) * 70, y = Math.sin(angle * 5) * 90;
      const { pieces, normal, edge } = split({ x, y }, { x: x + Math.cos(angle), y: y + Math.sin(angle) }, 250, 350, 6, () => (i * 0.37) % 1);
      const [first, second] = pieces.map(area);
      assert.ok(Math.abs(first + second - 250 * 350) < 1, `${first} and ${second} at ${i * 5} degrees`);
      const beside = (piece: Dot[]) => piece.slice(edge.length).reduce((sum, dot) => sum + (dot.x - x) * normal.x + (dot.y - y) * normal.y, 0);
      assert.ok(beside(pieces[0]) <= 0 && beside(pieces[1]) >= 0, `the pieces are on their sides at ${i * 5} degrees`);
    }
  });
});
