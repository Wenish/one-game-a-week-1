import assert from "assert";
import { nextAction } from "../src/shared/bot.js";
import { CARDS, PLANET_IDS, buildDeck } from "../src/shared/cards.js";
import { DOCK, act, createMatch, endTurn, movesLeft, powerOf, startTurn, whyNot, type Match } from "../src/shared/rules.js";

/** A match on seat 0's turn with plenty of energy and empty hands. */
function table(): Match {
  const match = createMatch([["cindra", "vitrix"], ["mosshara", "nocthra"]], [[], []], 0);
  startTurn(match);
  match.sides[0].energy = 20;
  match.sides[1].energy = 20;
  return match;
}

function put(match: Match, owner: number, card: string, zone: number, extra = {}) {
  const id = match.nextId++;
  match.monsters.push({
    id, owner, card, zone, order: id, bonus: 0, grown: 0, gear: "", damage: 0, tired: false, used: 0, hushed: false, ...extra,
  });
  return id;
}

function give(match: Match, seat: number, card: string) {
  const id = match.nextId++;
  match.sides[seat].hand.push({ id, card });
  return id;
}

const find = (match: Match, id: number) => match.monsters.find((m) => m.id === id);

describe("rules", () => {
  it("builds 25-card decks with at most two copies", () => {
    for (const a of PLANET_IDS) for (const b of PLANET_IDS) {
      if (a === b) { continue; }
      const deck = buildDeck([a, b]);
      assert.strictEqual(deck.length, 25);
      for (const id of deck) { assert.ok(deck.filter((other) => other === id).length <= 2); }
      assert.strictEqual(deck.filter((id) => id === "cafe-t1").length, 1);
    }
  });

  it("gives the second player an extra planet", () => {
    const match = createMatch([["cindra", "vitrix"], ["cindra", "vitrix"]], [buildDeck(["cindra", "vitrix"]), buildDeck(["cindra", "vitrix"])], 0);
    startTurn(match);
    assert.strictEqual(match.sides[0].energy, 1);
    assert.strictEqual(match.sides[0].hand.length, 5);
    endTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[1].energy, 2);
  });

  it("captures an empty moon, then scores it each turn it's held", () => {
    const match = table();
    const id = put(match, 0, "cindra-m1", DOCK);
    act(match, 0, { type: "move", monster: id, to: 1 });
    endTurn(match);
    assert.strictEqual(match.sides[0].score, 1);
    assert.strictEqual(match.moons[1].holder, 0);
    startTurn(match);
    endTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].score, 2);
    endTurn(match);
    assert.strictEqual(match.sides[0].score, 2, "keeping a moon isn't a capture");
  });

  it("fills enemies in arrival order and captures once they're gone", () => {
    const match = table();
    put(match, 0, "cindra-m4", 0, { bonus: 2 }); // 7 Power
    put(match, 1, "nocthra-m1", 0, { bonus: 1 }); // 3
    put(match, 1, "mosshara-m2", 0); // 3
    match.moons[0].holder = match.moons[0].heldAtStart = 1;
    endTurn(match);
    assert.deepStrictEqual(match.monsters.map((m) => m.owner), [0]);
    assert.strictEqual(match.sides[0].score, 1);
    assert.strictEqual(match.moons[0].holder, 0);
  });

  it("lets a stronger defense hold, losing monsters from the front", () => {
    const match = table();
    put(match, 0, "cindra-m4", 0); // 5 attack
    const front = put(match, 1, "nocthra-m1", 0); // 2
    const back = put(match, 1, "mosshara-m4", 0); // 5, takes the other 3
    match.moons[0].holder = match.moons[0].heldAtStart = 1;
    endTurn(match);
    assert.strictEqual(find(match, front), undefined);
    assert.deepStrictEqual(match.monsters.map((m) => m.id), [back]);
    assert.strictEqual(find(match, back).damage, 0, "survivors heal");
    assert.strictEqual(match.moons[0].holder, 1);
    assert.strictEqual(match.sides[0].score, 0);
  });

  it("only lets the eighth point come from a capture", () => {
    const match = table();
    match.sides[0].score = 7;
    const id = put(match, 0, "cindra-m1", 0);
    match.moons[0].holder = match.moons[0].heldAtStart = 0;
    endTurn(match);
    startTurn(match);
    endTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].score, 7);
    act(match, 0, { type: "move", monster: id, to: DOCK });
    endTurn(match);
    startTurn(match);
    endTurn(match);
    startTurn(match);
    act(match, 0, { type: "move", monster: id, to: 0 });
    endTurn(match);
    assert.strictEqual(match.winner, 0);
    assert.strictEqual(match.winMoon, 0);
  });

  it("applies keywords", () => {
    const match = table();
    act(match, 0, { type: "play", card: give(match, 0, "cindra-m2") });
    assert.strictEqual(movesLeft(match.monsters[0]), 1, "Rush enters ready");
    act(match, 0, { type: "play", card: give(match, 0, "vitrix-m2") });
    assert.strictEqual(movesLeft(match.monsters[1]), 0, "others enter tired");
    const crab = put(match, 1, "nocthra-m2", 0);
    assert.strictEqual(powerOf(match, find(match, crab)), 5, "Shell defends");
    endTurn(match);
    startTurn(match);
    assert.strictEqual(powerOf(match, find(match, crab)), 3, "Shell is off on its own turn");
    const snail = put(match, 1, "mosshara-m2", DOCK);
    for (let i = 0; i < 10; i++) { endTurn(match); startTurn(match); }
    assert.strictEqual(find(match, snail).grown, 3);
    if (match.turn === 0) { assert.strictEqual(movesLeft(match.monsters.find((m) => m.card === "vitrix-m2")), 2, "Drift"); }
  });

  it("lets Coffee Grounds keep one of the top three cards", () => {
    const match = table();
    const side = match.sides[0];
    side.deck = ["cindra-m1", "cindra-m2", "cindra-m4", "cindra-m6"]; // the last is the top
    act(match, 0, { type: "play", card: give(match, 0, "cafe-t1") });
    assert.strictEqual(side.energy, 19);
    assert.deepStrictEqual(side.looking.map((c) => c.card), ["cindra-m6", "cindra-m4", "cindra-m2"]);
    const monster = put(match, 0, "cindra-m1", DOCK);
    assert.match(whyNot(match, 0, { type: "move", monster, to: 0 }), /Pick/);
    assert.ok(whyNot(match, 0, { type: "pick", card: 999 }));
    const pick = { type: "pick" as const, card: side.looking[1].id };
    assert.strictEqual(whyNot(match, 0, pick), null);
    act(match, 0, pick);
    assert.deepStrictEqual(side.hand.map((c) => c.card), ["cindra-m4"]);
    assert.deepStrictEqual(side.deck, ["cindra-m2", "cindra-m6", "cindra-m1"]);
    assert.strictEqual(whyNot(match, 0, { type: "move", monster, to: 0 }), null);
  });

  it("keeps the top card when the turn ends before a pick, and needs a deck", () => {
    const match = table();
    const side = match.sides[0];
    side.deck = ["cindra-m1", "cindra-m2"];
    act(match, 0, { type: "play", card: give(match, 0, "cafe-t1") });
    endTurn(match);
    assert.deepStrictEqual(side.hand.map((c) => c.card), ["cindra-m2"]);
    assert.deepStrictEqual(side.deck, ["cindra-m1"]);
    match.turn = 0;
    side.deck = [];
    assert.match(whyNot(match, 0, { type: "play", card: give(match, 0, "cafe-t1") }), /empty/);
  });

  it("explains what isn't allowed", () => {
    const match = table();
    const mine = put(match, 0, "cindra-m1", DOCK);
    const enemy = put(match, 1, "nocthra-m1", DOCK);
    const flare = give(match, 0, "cindra-t2");
    const gust = give(match, 0, "vitrix-t2");
    assert.ok(whyNot(match, 0, { type: "play", card: flare, monster: mine }));
    assert.strictEqual(whyNot(match, 0, { type: "play", card: flare, monster: enemy }), null);
    assert.ok(whyNot(match, 0, { type: "play", card: gust, monster: enemy }), "it's in its dock already");
    assert.ok(whyNot(match, 1, { type: "move", monster: enemy, to: 0 }), "not their turn");
    assert.ok(whyNot(match, 0, { type: "move", monster: mine, to: 5 }));
    match.sides[0].energy = 1;
    assert.match(whyNot(match, 0, { type: "play", card: flare, monster: enemy }), /energy/);
  });

  it("breaks a tie after round 15 by Power on the moons", () => {
    const match = table();
    match.round = 15;
    match.turn = 1;
    match.sides[0].score = match.sides[1].score = 7;
    put(match, 0, "cindra-m6", 0);
    put(match, 1, "nocthra-m1", 1);
    match.moons[0].holder = match.moons[0].heldAtStart = 0;
    match.moons[1].holder = match.moons[1].heldAtStart = 1;
    endTurn(match);
    assert.strictEqual(match.winner, 0);
  });

  it("always ends when two bots play", () => {
    for (let n = 0; n < 20; n++) {
      const pairs = [[PLANET_IDS[n % 4], PLANET_IDS[(n + 1) % 4]], [PLANET_IDS[(n + 2) % 4], PLANET_IDS[(n + 3) % 4]]];
      const match = createMatch(pairs, pairs.map(buildDeck), n % 2);
      while (match.winner === -1) {
        assert.ok(match.round < 25);
        startTurn(match);
        for (let action; (action = nextAction(match, match.turn));) {
          assert.strictEqual(whyNot(match, match.turn, action), null);
          act(match, match.turn, action);
        }
        for (const m of match.monsters) { assert.ok(CARDS[m.card]); }
        endTurn(match);
      }
    }
  });
});
