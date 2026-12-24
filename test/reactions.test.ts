import assert from "assert";
import { playTurn } from "../src/shared/bot.js";
import { CARDS, PLANET_IDS, type PlanetId } from "../src/shared/cards.js";
import { DECK_MAX, autoEnergy } from "../src/shared/collection.js";
import { PLANET_PILE } from "../src/shared/constants.js";
import {
  DOCK, act, activeSeat, clash, costOf, createMatch, finishTurn, flippedOf, passThrough, powerOf, startTurn, totalPower, whyNot, whyNotCard, type Match,
} from "../src/shared/rules.js";

/** The 6th century: Tricks that answer Tricks. */
describe("6th century", () => {
  const SET = Object.values(CARDS).filter(({ century }) => century === 6);
  let match: Match;

  /** Seat 0's turn. Both sides have one color, all its planets and lots of energy. */
  function table(mine: PlanetId = "cindra", theirs: PlanetId = "nocthra") {
    match = createMatch([[mine, mine], [theirs, theirs]], [Array(12).fill("cindra-m1"), Array(12).fill("nocthra-m1")], 0);
    startTurn(match);
    for (const side of match.sides) {
      side.pile = [];
      side.energy = 20;
      side.hand = [];
    }
  }
  const put = (owner: number, card: string, zone: number, extra = {}) => {
    const id = match.nextId++;
    match.monsters.push({
      id, owner, card, zone, order: id, bonus: 0, grown: 0, surge: 0, shielded: false, armor: 0, dazed: false, fate: 0, gear: "", damage: 0, tired: false, used: 0,
      pinned: false, acts: 0, gearActs: 0, look: "", gearLook: "", ...extra,
    });
    return id;
  };
  const find = (id: number) => match.monsters.find((m) => m.id === id);
  const power = (id: number) => powerOf(match, find(id));
  type Target = { monster?: number; moon?: number };
  const hold = (seat: number, card: string) => {
    const id = match.nextId++;
    match.sides[seat].hand.push({ id, card });
    return id;
  };
  /** Whoever's move it is plays it. */
  const play = (card: string, target: Target = {}) => {
    const seat = activeSeat(match), action = { type: "play" as const, card: hold(seat, card), ...target };
    assert.strictEqual(whyNot(match, seat, action), null, card);
    return act(match, seat, action);
  };
  const refused = (card: string, target: Target = {}) => {
    const seat = activeSeat(match), id = hold(seat, card), reason = whyNot(match, seat, { type: "play", card: id, ...target });
    match.sides[seat].hand = match.sides[seat].hand.filter((c) => c.id !== id);
    return reason ?? "";
  };
  const use = (monster: number, target?: number, gear = false) => {
    const action = { type: "activate" as const, monster, target, gear };
    assert.strictEqual(whyNot(match, activeSeat(match), action), null);
    return act(match, activeSeat(match), action);
  };
  const pass = () => act(match, activeSeat(match), { type: "pass" });
  /** Lets what was just played happen. */
  const settle = () => { pass(); };
  const attack = (id: number, to = 0) => act(match, 0, { type: "move", monster: id, to });
  const hand = (seat = 0) => match.sides[seat].hand.map(({ card }) => card);

  it("is 43 cards: mostly Tricks, at least half of each planet's for showdowns", () => {
    assert.strictEqual(SET.length, 43);
    const count = (cards: typeof SET, type: string) => cards.filter((card) => card.type === type).length;
    assert.deepStrictEqual(["trick", "monster", "gear"].map((type) => count(SET, type)), [35, 4, 4]);
    for (const planet of PLANET_IDS) {
      const cards = SET.filter((card) => card.planet === planet), tricks = cards.filter(({ type }) => type === "trick");
      assert.deepStrictEqual([count(cards, "trick"), count(cards, "monster"), count(cards, "gear")], [8, 1, 1], planet);
      assert.ok(tricks.filter(({ showdown }) => showdown).length >= 4 && tricks.filter(({ showdown }) => !showdown).length >= 2, planet);
    }
    assert.ok(SET.filter(({ type }) => type === "trick").every(({ cost }) => cost <= 4), "cheap enough to hold energy back for");
  });

  it("only allows a Trick's own timing", () => {
    table();
    const mine = put(0, "cindra-m4", DOCK), enemy = put(1, "nocthra-m6", 0);
    assert.match(refused("cindra-grease", { monster: enemy }), /only works in a showdown/);
    assert.match(refused("cindra-spit"), /only works in a showdown/);
    const theirs = hold(1, "mosshara-walnut");
    assert.match(whyNot(match, 1, { type: "play", card: theirs, monster: enemy }), /Wait for your turn/);
    attack(mine);
    assert.match(refused("cindra-sauce", { monster: enemy }), /Only Showdown Tricks/);
    assert.match(whyNot(match, 1, { type: "play", card: theirs, monster: enemy }), /Wait for them/);
    assert.match(refused("cindra-grease", { monster: enemy }), /aren't attacking/, "the attacker can't use it");
    assert.match(refused("cindra-fan", { monster: enemy }), /Pick one of your/);
    play("cindra-fan", { monster: mine });
    assert.strictEqual(find(mine).surge, 0, "it waits on the chain");
    settle();
    assert.strictEqual(find(mine).surge, 3);
  });

  it("counts Tricks for Encore, before and after on the chain, and forgets them with the turn", () => {
    table();
    const enemy = put(1, "nocthra-m6", 0), mine = put(0, "cindra-m4", DOCK);
    play("cindra-sauce", { monster: enemy });
    assert.strictEqual(find(enemy).damage, 2);
    play("cindra-sauce", { monster: enemy });
    assert.strictEqual(find(enemy).damage, 6);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].tricks, 0);
    finishTurn(match);
    startTurn(match);
    match.sides[0].energy = match.sides[1].energy = 20;
    match.sides[0].pile = match.sides[1].pile = [];
    find(mine).tired = false;
    const cards = hand().length;
    attack(mine);
    play("cindra-spit");
    play("nocthra-fright", { monster: mine });
    play("cindra-fan", { monster: mine });
    settle();
    assert.strictEqual(find(mine).surge, 3);
    pass(); // theirs resolves: their only Trick, so no Encore
    pass();
    assert.strictEqual(find(mine).bonus, -1);
    pass();
    pass();
    assert.strictEqual(find(enemy).damage, 4, "2 from Oven Golem's attack, and Hot Oil has its Encore from the Trick after it");
    assert.strictEqual(hand().length, cards);
  });

  it("takes damage with Armor, but not Destroy", () => {
    table("mosshara");
    const first = put(0, "cindra-m4", 0), second = put(0, "cindra-m2", 0);
    play("mosshara-walnut", { monster: first });
    play("mosshara-hug", { moon: 0 });
    assert.deepStrictEqual([find(first).armor, find(second).armor], [5, 2]);
    play("mosshara-behind", { monster: second });
    finishTurn(match);
    startTurn(match);
    match.sides[0].energy = 20;
    assert.strictEqual(find(second).armor, 5, "it lasts until it's used");
    const enemy = put(1, "nocthra-m6", DOCK, { bonus: 1 });
    act(match, 1, { type: "move", monster: enemy, to: 0 });
    passThrough(match);
    // 9 damage: 5 on the Armor in front and 3 on who wears it, the last one on the Armor behind
    assert.deepStrictEqual([find(second), find(first).damage, find(first).armor], [undefined, 0, 4]);
    match.monsters = match.monsters.filter((m) => m.id === first);
    act(match, 1, { type: "play", card: hold(1, "nocthra-dim"), monster: first });
    assert.deepStrictEqual([find(first).armor, power(first)], [4, 3], "no help against Weaken");
  });

  it("makes monsters harmless with Daze, until the turn ends", () => {
    table("vitrix");
    const mine = put(0, "cindra-m1", DOCK), giant = put(1, "nocthra-m6", 0);
    attack(mine);
    assert.match(refused("vitrix-freeze", { monster: put(1, "nocthra-m6", 1) }), /in this showdown/);
    play("vitrix-freeze", { monster: giant });
    settle();
    assert.strictEqual(totalPower(match, 0, 1), 0);
    assert.strictEqual(power(giant), 10, "it's as hard to destroy as before");
    passThrough(match);
    assert.deepStrictEqual([find(mine).zone, find(giant).damage], [DOCK, 2], "both stand, so the attacker goes home");
    finishTurn(match);
    assert.strictEqual(find(giant).dazed, false);
    match.turn = 0;
    match.sides[0].energy = 20;
    find(mine).used = 0;
    attack(mine);
    play("vitrix-whiteout");
    settle();
    assert.strictEqual(find(giant).dazed, true);
  });

  it("answers Tricks: stops cheap ones, and turns others around", () => {
    table("vitrix");
    const mine = put(0, "vitrix-m6", DOCK), enemy = put(1, "nocthra-m6", 0), docked = put(1, "nocthra-m2", DOCK);
    attack(mine);
    pass();
    play("nocthra-dim", { monster: mine });
    assert.match(refused("vitrix-order"), /more than 3/);
    assert.match(refused("vitrix-sender", { monster: mine }), /enemy/);
    play("vitrix-sender", { monster: docked });
    settle();
    pass();
    pass();
    assert.deepStrictEqual([find(mine).bonus, find(docked).bonus], [0, -2]);
    while (activeSeat(match) !== 1) { pass(); }
    play("nocthra-borrow", { monster: enemy });
    assert.match(refused("vitrix-sender", { monster: docked }), /aimed at one of your monsters/);
    play("vitrix-order");
    settle();
    assert.deepStrictEqual([match.showdown.chain.length, find(enemy).surge], [0, 0]);
  });

  it("repeats a Trick with Echo Chamber, but only if it still can", () => {
    table("vitrix");
    const mine = put(0, "cindra-m1", DOCK), weak = put(1, "nocthra-m1", 0), strong = put(1, "nocthra-m6", 0);
    play("vitrix-echo");
    play("vitrix-echo");
    assert.strictEqual(match.sides[0].echo, true, "it doesn't repeat itself");
    play("vitrix-wrap", { monster: mine });
    assert.deepStrictEqual([match.sides[0].echo, hand()], [false, ["cindra-m1", "cindra-m1"]]);
    play("vitrix-echo");
    match.sides[0].planets = ["cindra", "cindra"];
    match.sides[0].energies = Array(PLANET_PILE).fill("cindra-e1");
    match.sides[0].pile = [];
    const events = play("cindra-sauce", { monster: weak });
    assert.ok(!find(weak) && find(strong).damage === 0 && !events.some(({ type }) => type === "echo"), "its target is gone");
    match.sides[0].echo = true;
    attack(mine);
    play("cindra-spit");
    settle();
    assert.strictEqual(find(strong).damage, 4, "on the chain too");
  });

  it("prepares answers: Cold Brew and Hourglass make them cheaper, never free", () => {
    table("vitrix");
    const mine = put(0, "cindra-m1", 0, { gear: "vitrix-glass" }), cost = (id: string) => costOf(match, 0, CARDS[id]);
    assert.deepStrictEqual(["vitrix-whiteout", "vitrix-note", "vitrix-star", "vitrix-m2"].map(cost), [3, 1, 10, 4], "only Showdown Tricks, and at least 1");
    play("vitrix-brew");
    assert.strictEqual(cost("vitrix-whiteout"), 1);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(cost("vitrix-whiteout"), 1, "on the enemy's turn too");
    match.sides[0].energy = 1;
    const enemy = put(1, "nocthra-m6", DOCK);
    act(match, 1, { type: "move", monster: enemy, to: 0 });
    pass();
    play("vitrix-whiteout");
    assert.deepStrictEqual([match.sides[0].energy, flippedOf(match.sides[0]).length], [0, PLANET_PILE - 3], "1 energy and 2 Power, and 1 for Cold Brew");
    assert.strictEqual(cost("vitrix-whiteout"), 4, "that was the first one, and the brew is gone");
    settle();
    passThrough(match);
    assert.ok(find(mine) && find(enemy));
    finishTurn(match);
    startTurn(match);
    match.sides[0].brewed = 2;
    finishTurn(match);
    startTurn(match);
    finishTurn(match);
    startTurn(match);
    assert.strictEqual(match.sides[0].brewed, 0, "until the next turn");
  });

  it("saves monsters: into the dock with Safety Net, into the hand with Return Ticket", () => {
    table("mosshara");
    const mine = put(0, "nocthra-m4", DOCK), giant = put(1, "nocthra-m6", 0, { bonus: 5 });
    attack(mine);
    play("mosshara-net", { moon: 0 });
    settle();
    passThrough(match);
    assert.deepStrictEqual([find(mine).zone, find(mine).damage, hand().length], [DOCK, 0, 0], "it isn't destroyed, so no On Death");
    assert.ok(find(giant).damage > 0);

    table("nocthra");
    const owl = put(0, "nocthra-m4", DOCK, { look: "7g/1" });
    play("nocthra-ticket", { monster: owl });
    assert.match(refused("nocthra-ticket", { monster: owl }), /already/);
    play("nocthra-roast", { monster: owl });
    assert.strictEqual(find(owl), undefined);
    assert.deepStrictEqual(hand().sort(), ["cindra-m1", "cindra-m1", "cindra-m1", "nocthra-m4"], "On Death still works");
    assert.strictEqual(match.sides[0].hand.find((c) => c.card === "nocthra-m4").look, "7g/1");
    assert.strictEqual(match.sides[0].lost, "");
    const other = put(0, "nocthra-m1", DOCK);
    play("nocthra-ticket", { monster: other });
    finishTurn(match);
    assert.strictEqual(find(other).fate, 0, "only this turn");
  });

  it("returns cheap Tricks, never Leftovers", () => {
    table("nocthra");
    assert.match(refused("nocthra-leftovers"), /no Trick/);
    const worm = put(0, "nocthra-worm", DOCK), before = match.sides[0].energy;
    play("nocthra-loan");
    assert.strictEqual(match.sides[0].energy, before - 1 + 1 + 4, "Bookworm gives 1 back");
    play("nocthra-leftovers");
    assert.deepStrictEqual(hand(), ["nocthra-loan"]);
    assert.match(refused("nocthra-leftovers"), /can't be returned/);
    act(match, 0, { type: "play", card: match.sides[0].hand[0].id });
    use(worm);
    assert.deepStrictEqual(hand(), ["nocthra-loan"]);
    act(match, 0, { type: "play", card: match.sides[0].hand[0].id });
    assert.match(whyNot(match, 0, { type: "activate", monster: worm }), /Already used/);
    play("nocthra-dim", { monster: put(1, "nocthra-m6", 0) });
    assert.match(refused("nocthra-leftovers"), /costs more than 3/);
  });

  it("trades: Power in Shell Game, a monster for a Daze, Power for cards", () => {
    table("nocthra");
    const mine = put(0, "cindra-m1", DOCK), goat = put(0, "nocthra-m1", DOCK), giant = put(1, "mosshara-m6", 0);
    attack(mine);
    assert.match(refused("nocthra-shells", { monster: goat }), /in this showdown/);
    play("nocthra-shells", { monster: mine });
    settle();
    assert.deepStrictEqual([power(mine), power(giant), find(giant).surge], [8, 2, -6]);
    pass();
    pass();
    assert.strictEqual(match.showdown.done, true);
    clash(match, 0);
    assert.ok(find(mine) && !find(giant));
    finishTurn(match);
    assert.strictEqual(power(mine), 2, "only for this turn");

    table("nocthra");
    const brave = put(0, "cindra-m1", DOCK), given = put(0, "nocthra-m1", DOCK), big = put(1, "mosshara-m6", 0), small = put(1, "mosshara-m1", 0);
    attack(brave);
    play("nocthra-goat", { monster: given });
    settle();
    assert.deepStrictEqual([find(given), find(big).dazed, find(small).dazed], [undefined, true, false]);
    passThrough(match);
    const tough = put(0, "cindra-m4", DOCK), cards = hand().length;
    play("nocthra-oil", { monster: tough });
    assert.deepStrictEqual([power(tough), hand().length], [4, cards + 3]);
  });

  it("goes in and out through the Revolving Door", () => {
    table();
    const mine = put(0, "cindra-m1", DOCK), enemy = put(1, "nocthra-m1", 0), backup = put(1, "nocthra-m6", DOCK, { tired: true }), far = put(1, "nocthra-m1", 1);
    attack(mine);
    pass();
    assert.match(refused("cafe-door", { monster: far }), /in your dock or in this showdown/);
    play("cafe-door", { monster: backup });
    settle();
    assert.strictEqual(find(backup).zone, 0, "even a tired one can help");
    while (activeSeat(match) !== 0) { pass(); }
    play("cafe-door", { monster: mine });
    settle();
    assert.deepStrictEqual([find(mine).zone, match.showdown, find(enemy).zone], [DOCK, null, 0], "nobody attacks any more");
  });

  it("burns everything it has: Empty the Tank, Grand Finale", () => {
    table();
    const [a, b] = [put(1, "nocthra-m1", DOCK), put(1, "nocthra-m6", DOCK)];
    match.sides[0].energy = 1;
    assert.match(whyNotCard(match, 0, "cindra-tank"), /Keep some energy/);
    match.sides[0].energy = 4;
    play("cindra-tank", { monster: b });
    assert.deepStrictEqual([find(b).damage, match.sides[0].energy], [3, 0]);
    match.sides[0].energy = 20;
    match.sides[0].pile = [];
    play("cindra-fry", { monster: b });
    play("cindra-finale");
    assert.deepStrictEqual([find(a), find(b)], [undefined, undefined], "3 and 1, and then a strike at the weakest and two at the other");
  });

  it("rewards casting: the four monsters and their Gear", () => {
    table();
    const golem = put(0, "cindra-popcorn", DOCK, { gear: "cindra-wand" }), weak = put(1, "nocthra-m2", DOCK);
    put(1, "nocthra-m6", DOCK);
    play("cindra-fry", { monster: weak });
    assert.strictEqual(find(weak).damage, 2);
    assert.strictEqual(find(golem).surge, 1);
    use(golem);
    use(golem, undefined, true);
    assert.strictEqual(find(golem).surge, 4, "1 and 1, doubled");

    table("mosshara");
    const small = put(0, "cindra-m1", DOCK);
    put(0, "mosshara-elephant", DOCK);
    play("mosshara-walnut", { monster: small });
    assert.strictEqual(find(small).bonus, 1);
    const cozy = put(0, "cindra-m1", DOCK, { gear: "mosshara-cozy" });
    assert.strictEqual(power(cozy), 5);
    match.sides[0].energy = 1;
    assert.strictEqual(power(cozy), 3, "+2 only while energy is left");

    table("vitrix");
    const crane = put(0, "vitrix-crane", DOCK), fighter = put(0, "cindra-m1", DOCK), foe = put(1, "nocthra-m6", 0);
    play("vitrix-wrap", { monster: fighter });
    assert.strictEqual(find(fighter).armor, 0, "a showdown has to be on");
    attack(fighter);
    play("vitrix-note");
    assert.deepStrictEqual([find(fighter).armor, find(crane).armor], [1, 0]);
    settle();
    match.sides[0].planets = ["nocthra", "nocthra"];
    find(fighter).gear = "nocthra-hat";
    while (activeSeat(match) !== 0) { pass(); }
    play("cafe-tray", { monster: fighter });
    assert.strictEqual(find(foe).bonus, -1);
  });

  it("does something with every Trick a bot can play, and always ends", () => {
    for (const a of PLANET_IDS) for (const b of PLANET_IDS) {
      const deck = (planet: PlanetId, partner: PlanetId) => {
        const cards = SET.filter((card) => !card.planet || card.planet === planet).flatMap(({ id }) => [id, id]);
        return [...cards.slice(0, DECK_MAX - 9), ...[1, 2, 4].flatMap((n) => [planet, partner].map((p) => `${p}-m${n}`)), "cafe-m2", "cafe-m3", "cafe-m5"];
      };
      const decks = [deck(a, b), deck(b, a)];
      const game = createMatch([[a, b], [b, a]], decks, 0, decks.map((d) => autoEnergy(d, {})));
      let steps = 0;
      while (game.winner === -1 && game.round < 60) {
        startTurn(game);
        const actions = playTurn(game);
        assert.ok(actions < 80, `${actions} actions in one turn`);
        assert.ok(game.monsters.every((m) => m.armor >= 0 && !m.dazed && m.fate === 0 && m.surge === 0));
        steps++;
      }
      assert.ok(steps > 0 && game.winner !== -1, `${a} against ${b}`);
    }
  });
});
