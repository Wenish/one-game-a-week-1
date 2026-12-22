import assert from "assert";
import { nextAction } from "../src/shared/bot.js";
import { CARDS, CENTURIES, KEYWORDS, PLANET_IDS, TRIGGERS, abilitiesOf, buildDeck, effectText, explain, keywordsOn, type Keyword } from "../src/shared/cards.js";
import { starterDeck } from "../src/shared/collection.js";
import { DOCK, act, activeSeat, clash, createMatch, finishTurn, movesLeft, passThrough, powerOf, startTurn, whyNot, type Match } from "../src/shared/rules.js";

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
    id, owner, card, zone, order: id, bonus: 0, grown: 0, gear: "", damage: 0, tired: false, used: 0, pinned: false, ...extra,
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

  it("puts every card in a known century", () => {
    for (const card of Object.values(CARDS)) { assert.ok(CENTURIES.some(({ id }) => id === card.century), card.id); }
  });

  it("gives the second player an extra planet", () => {
    const match = createMatch([["cindra", "vitrix"], ["cindra", "vitrix"]], [buildDeck(["cindra", "vitrix"]), buildDeck(["cindra", "vitrix"])], 0);
    startTurn(match);
    assert.strictEqual(match.sides[0].energy, 1);
    assert.strictEqual(match.sides[0].hand.length, 5);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[1].energy, 2);
  });

  it("captures an empty moon, then scores it each turn it's held", () => {
    const match = table();
    const id = put(match, 0, "cindra-m1", DOCK);
    act(match, 0, { type: "move", monster: id, to: 1 });
    finishTurn(match);
    assert.strictEqual(match.sides[0].score, 1);
    assert.strictEqual(match.moons[1].holder, 0);
    startTurn(match);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].score, 2);
    finishTurn(match);
    assert.strictEqual(match.sides[0].score, 2, "keeping a moon isn't a capture");
  });

  it("fills enemies in arrival order and captures once they're gone", () => {
    const match = table();
    put(match, 0, "cindra-m4", 0, { bonus: 2 }); // 7 Power
    put(match, 1, "nocthra-m1", 0, { bonus: 1 }); // 3
    put(match, 1, "mosshara-m2", 0); // 3
    match.moons[0].holder = match.moons[0].heldAtStart = 1;
    clash(match, 0);
    finishTurn(match);
    assert.deepStrictEqual(match.monsters.map((m) => m.owner), [0]);
    assert.strictEqual(match.sides[0].score, 1);
    assert.strictEqual(match.moons[0].holder, 0);
  });

  it("lets a stronger defense hold, losing monsters from the front", () => {
    const match = table();
    put(match, 0, "nocthra-m4", 0); // 5 attack
    const front = put(match, 1, "nocthra-m1", 0); // 2
    const back = put(match, 1, "mosshara-m4", 0); // 5, takes the other 3
    match.moons[0].holder = match.moons[0].heldAtStart = 1;
    clash(match, 0);
    finishTurn(match);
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
    finishTurn(match);
    startTurn(match);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].score, 7);
    act(match, 0, { type: "move", monster: id, to: DOCK });
    finishTurn(match);
    startTurn(match);
    finishTurn(match);
    startTurn(match);
    act(match, 0, { type: "move", monster: id, to: 0 });
    finishTurn(match);
    assert.strictEqual(match.winner, 0);
    assert.strictEqual(match.winMoon, 0);
  });

  it("applies keywords", () => {
    const match = table();
    act(match, 0, { type: "play", card: give(match, 0, "cindra-m2") });
    assert.strictEqual(movesLeft(match.monsters[0]), 1, "Ambush enters ready");
    act(match, 0, { type: "play", card: give(match, 0, "vitrix-m2") });
    assert.strictEqual(movesLeft(match.monsters[1]), 0, "others enter tired");
    const crab = put(match, 1, "nocthra-m2", 0);
    assert.strictEqual(powerOf(match, find(match, crab)), 5, "Shell defends");
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(powerOf(match, find(match, crab)), 3, "Shell is off on its own turn");
    const snail = put(match, 1, "mosshara-m2", DOCK);
    for (let i = 0; i < 10; i++) { finishTurn(match); startTurn(match); }
    assert.strictEqual(find(match, snail).grown, 3);
    if (match.turn === 0) { assert.strictEqual(movesLeft(match.monsters.find((m) => m.card === "vitrix-m2")), 2, "Drift"); }
  });

  it("gives every card an effect with a trigger, keywords or neither, all of them explained", () => {
    const used = new Set<Keyword>();
    for (const card of Object.values(CARDS)) {
      assert.strictEqual(!!card.trigger, card.effect !== "", card.name);
      if (card.type === "monster" && (card.cost === 1 || !card.planet)) { assert.deepStrictEqual(explain(card), [], card.name); continue; }
      if (card.effect) { assert.match(effectText(card.effect), /^[A-Z][^{}]*\.$/, card.name); }
      assert.ok(card.trigger || abilitiesOf(card).length, card.name);
      for (const [keyword, value] of keywordsOn(card)) {
        assert.ok(KEYWORDS[keyword], `${card.name}: ${keyword}`);
        assert.ok(value > 0, card.name);
        used.add(keyword);
      }
      for (const { meaning } of explain(card)) { assert.doesNotMatch(meaning, /\bX\b/, card.name); }
    }
    assert.deepStrictEqual([...used].sort(), Object.keys(KEYWORDS).sort(), "no keyword without a card");
  });

  it("keeps the numbers printed on cards true", () => {
    const match = table();
    assert.strictEqual(effectText(CARDS["mosshara-t2"].effect), "Give 1 of your monsters Boost 2.");
    const bean = put(match, 0, "cindra-m1", DOCK);
    act(match, 0, { type: "play", card: give(match, 0, "mosshara-t2"), monster: bean });
    act(match, 0, { type: "play", card: give(match, 0, "mosshara-t2"), monster: bean });
    assert.strictEqual(powerOf(match, find(match, bean)), 6, "Boosts add up");
  });

  it("gives keywords from Gear, which don't add up with the monster's own", () => {
    const match = table();
    const ray = put(match, 0, "vitrix-m2", DOCK, { gear: "vitrix-g" });
    assert.strictEqual(movesLeft(find(match, ray)), 2);
    const crab = put(match, 1, "nocthra-m2", 0, { gear: "nocthra-g" });
    assert.strictEqual(powerOf(match, find(match, crab)), 7, "3, +2 from Gear and one Shell 2");
    act(match, 0, { type: "play", card: give(match, 0, "vitrix-m1") });
    const dewdrop = match.monsters.at(-1).id;
    assert.strictEqual(movesLeft(find(match, dewdrop)), 0);
    const events = act(match, 0, { type: "play", card: give(match, 0, "cindra-g"), monster: dewdrop });
    assert.strictEqual(movesLeft(find(match, dewdrop)), 1);
    assert.deepStrictEqual(events.at(-1), { type: "trigger", monster: dewdrop, trigger: "played", ability: "ambush" });
  });

  it("pins a monster until its owner's turn is over, and Ready doesn't undo it", () => {
    const match = table();
    const bean = put(match, 1, "cindra-m1", DOCK);
    act(match, 0, { type: "play", card: give(match, 0, "nocthra-t2"), monster: bean });
    finishTurn(match);
    startTurn(match);
    match.sides[1].energy = 9;
    assert.match(whyNot(match, 1, { type: "move", monster: bean, to: 0 }), /Pinned/);
    act(match, 1, { type: "play", card: give(match, 1, "vitrix-t3"), monster: bean });
    assert.strictEqual(movesLeft(find(match, bean)), 0);
    finishTurn(match);
    assert.strictEqual(find(match, bean).pinned, false);
  });

  it("fires attacking as the monster moves in, before anyone can respond", () => {
    const match = table();
    const golem = put(match, 0, "cindra-m4", DOCK);
    const first = put(match, 1, "nocthra-m1", 0); // 2 Power: gone before it can hit back
    put(match, 1, "cindra-m4", 0);
    const events = act(match, 0, { type: "move", monster: golem, to: 0 });
    assert.ok(match.showdown);
    assert.strictEqual(find(match, first), undefined);
    assert.strictEqual(find(match, golem).damage, 0);
    assert.deepStrictEqual(events.filter((e) => e.type === "trigger"), [{ type: "trigger", monster: golem, trigger: "attacking" }]);
  });

  it("starts a showdown on attack, then gives the turn back", () => {
    const match = table();
    const fox = put(match, 0, "cindra-m2", DOCK), bean = put(match, 0, "cindra-m1", DOCK), late = put(match, 0, "cindra-m1", DOCK);
    const stag = put(match, 1, "mosshara-m4", 0); // 5 Power: only the two together can beat it with a Trick
    const flare = give(match, 0, "cindra-t2"), trickless = give(match, 0, "vitrix-m1");
    act(match, 0, { type: "move", monster: fox, to: 0 });
    assert.strictEqual(activeSeat(match), 0, "the attacker starts with focus");
    assert.match(whyNot(match, 0, { type: "move", monster: bean, to: 1 }), /showdown/);
    assert.match(whyNot(match, 0, { type: "play", card: trickless }), /Showdown Tricks/);
    act(match, 0, { type: "move", monster: bean, to: 0 });
    act(match, 0, { type: "pass" });
    assert.ok(whyNot(match, 0, { type: "pass" }), "it's the defender's focus now");
    act(match, 1, { type: "pass" });
    assert.ok(match.showdown.done);
    clash(match, 0);
    assert.strictEqual(match.showdown, null);
    assert.strictEqual(find(match, stag), undefined);
    assert.strictEqual(match.turn, 0);
    assert.strictEqual(whyNot(match, 0, { type: "play", card: trickless }), null, "back to the normal turn");
    assert.strictEqual(whyNot(match, 0, { type: "move", monster: late, to: 1 }), null);
    assert.ok(match.sides[0].hand.some((c) => c.id === flare));
  });

  it("resolves the chain last in, first out, and passes focus after it", () => {
    const match = table();
    const fox = put(match, 0, "cindra-m2", DOCK), late = put(match, 0, "cindra-m1", DOCK);
    const snail = put(match, 1, "mosshara-m2", 0); // 3 Power, like the fox
    act(match, 0, { type: "move", monster: fox, to: 0 });
    act(match, 0, { type: "play", card: give(match, 0, "cindra-t2"), monster: snail });
    assert.strictEqual(find(match, snail).damage, 0, "it waits on the chain");
    assert.strictEqual(activeSeat(match), 1);
    act(match, 1, { type: "play", card: give(match, 1, "mosshara-t2"), monster: snail });
    assert.ok(whyNot(match, 0, { type: "move", monster: late, to: 0 }), "too late to join");
    act(match, 0, { type: "pass" });
    assert.strictEqual(powerOf(match, find(match, snail)), 5, "the response resolves first");
    assert.strictEqual(match.showdown.chain.length, 1);
    act(match, 0, { type: "pass" });
    act(match, 1, { type: "pass" });
    assert.strictEqual(find(match, snail).damage, 3);
    assert.deepStrictEqual([match.showdown.focus, match.showdown.priority], [1, 1]);
    passThrough(match);
    assert.ok(!find(match, fox) && !find(match, snail), "3 Power finishes off the damaged snail, and 5 the fox");
  });

  it("fizzles a Trick whose target left, and calls off the showdown", () => {
    const match = table();
    const fox = put(match, 0, "cindra-m2", DOCK);
    const owl = put(match, 1, "nocthra-m4", 0);
    act(match, 0, { type: "move", monster: fox, to: 0 });
    act(match, 0, { type: "play", card: give(match, 0, "vitrix-t2"), monster: owl });
    act(match, 1, { type: "pass" });
    assert.strictEqual(find(match, owl).zone, DOCK);
    assert.strictEqual(match.showdown, null, "nobody left to fight");

    const enemy = put(match, 1, "nocthra-m1", 1);
    const bean = put(match, 0, "cindra-m1", DOCK);
    act(match, 0, { type: "move", monster: bean, to: 1 });
    act(match, 0, { type: "play", card: give(match, 0, "cindra-t2"), monster: enemy });
    act(match, 1, { type: "play", card: give(match, 1, "cindra-t2"), monster: enemy });
    act(match, 0, { type: "pass" });
    assert.strictEqual(find(match, enemy), undefined);
    act(match, 0, { type: "pass" });
    const events = act(match, 1, { type: "pass" });
    assert.ok(events.some((e) => e.type === "resolve" && e.fizzled));
    assert.strictEqual(match.showdown, null);
  });

  it("fires capturing on a new moon, not on one that's kept", () => {
    const match = table();
    match.sides[0].deck = ["cindra-m1", "cindra-m1", "cindra-m1"];
    put(match, 0, "vitrix-m4", 0);
    const stag = put(match, 0, "mosshara-m4", 0);
    finishTurn(match);
    assert.strictEqual(match.sides[0].hand.length, 1);
    assert.strictEqual(powerOf(match, find(match, stag)), 6);
    match.turn = 0;
    startTurn(match);
    finishTurn(match);
    assert.strictEqual(match.sides[0].hand.length, 2, "only the turn's own draw");
    assert.strictEqual(powerOf(match, find(match, stag)), 6);
  });

  it("fires moving on every move, attacks and returns too, but not when sent away", () => {
    const match = table();
    match.sides[0].deck = ["cindra-m1", "cindra-m1", "cindra-m1"];
    const hand = match.sides[0].hand;
    const unicorn = put(match, 0, "mosshara-m4b", DOCK, { gear: "vitrix-g" }); // Drift: two moves
    const events = act(match, 0, { type: "move", monster: unicorn, to: 0 });
    assert.deepStrictEqual(events, [{ type: "trigger", monster: unicorn, trigger: "moving" }]);
    assert.strictEqual(hand.length, 1);
    act(match, 0, { type: "move", monster: unicorn, to: DOCK });
    assert.strictEqual(hand.length, 2);
    find(match, unicorn).used = 0;
    put(match, 1, "nocthra-m1", 1);
    act(match, 0, { type: "move", monster: unicorn, to: 1 });
    assert.ok(match.showdown);
    assert.strictEqual(hand.length, 3);
    match.sides[0].deck = ["cindra-m1"];
    act(match, 0, { type: "pass" });
    act(match, 1, { type: "play", card: give(match, 1, "vitrix-t2"), monster: unicorn });
    act(match, 0, { type: "pass" });
    assert.strictEqual(find(match, unicorn).zone, DOCK);
    assert.strictEqual(hand.length, 3, "Cold Gust isn't a move");
  });

  it("fires destroyed for its owner on either turn", () => {
    const match = table();
    match.sides[1].deck = ["nocthra-m1"];
    put(match, 0, "cindra-m6", 0);
    const owl = put(match, 1, "nocthra-m4", 0);
    const events = clash(match, 0);
    assert.strictEqual(match.sides[1].hand.length, 1);
    assert.ok(events.some((e) => e.type === "trigger" && e.monster === owl && e.trigger === "destroyed"));
  });

  it("lets Stacked Coffee keep one of the top three cards", () => {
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
    finishTurn(match);
    assert.deepStrictEqual(side.hand.map((c) => c.card), ["cindra-m2"]);
    assert.deepStrictEqual(side.deck, ["cindra-m1"]);
    match.turn = 0;
    side.deck = [];
    assert.match(whyNot(match, 0, { type: "play", card: give(match, 0, "cafe-t1") }), /empty/);
  });

  it("clears both moons with Dying Starlight, but not the docks", () => {
    const match = table();
    const star = { type: "play" as const, card: give(match, 0, "vitrix-star") };
    const mine = put(match, 0, "cindra-m1", DOCK), theirs = put(match, 1, "nocthra-m6", DOCK);
    assert.match(whyNot(match, 0, star), /no monsters/);
    put(match, 0, "cindra-m6", 0);
    put(match, 1, "nocthra-m2", 1, { gear: "mosshara-g", bonus: 2 }); // Shell counts too
    put(match, 1, "nocthra-m4", 1, { damage: 2 });
    match.moons[0].holder = 0;
    match.moons[1].holder = 1;
    match.sides[1].deck = ["nocthra-m1"];
    const events = act(match, 0, star);
    assert.deepStrictEqual(match.monsters.map((m) => m.id), [mine, theirs]);
    assert.deepStrictEqual(match.moons.map((moon) => moon.holder), [-1, -1]);
    assert.strictEqual(events.filter((e) => e.type === "damage").length, 3);
    assert.strictEqual(match.sides[1].hand.length, 1, "Night Owl still draws");
    assert.strictEqual(match.sides[0].energy, 20 - CARDS["vitrix-star"].cost);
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
    finishTurn(match);
    assert.strictEqual(match.winner, 0);
  });

  it("always ends when two bots play", () => {
    for (let n = 0; n < 20; n++) {
      const pairs = [[PLANET_IDS[n % 4], PLANET_IDS[(n + 1) % 4]], [PLANET_IDS[(n + 2) % 4], PLANET_IDS[(n + 3) % 4]]];
      const match = createMatch(pairs, pairs.map((pair) => (n % 3 ? buildDeck : starterDeck)(pair)), n % 2);
      while (match.winner === -1) {
        assert.ok(match.round < 25);
        startTurn(match);
        for (let action; (action = nextAction(match, activeSeat(match)));) {
          assert.strictEqual(whyNot(match, activeSeat(match), action), null);
          act(match, activeSeat(match), action);
          if (match.showdown?.done) { clash(match, match.showdown.moon); }
        }
        assert.strictEqual(match.showdown, null);
        for (const m of match.monsters) { assert.ok(CARDS[m.card]); }
        finishTurn(match);
      }
    }
  });
});
