import assert from "assert";

import { loadProfile, playerOf, updateProfile } from "../src/profiles.js";
import type { CafeRoom } from "../src/rooms/CafeRoom.js";
import { CARDS, PLANET_IDS, type PlanetId } from "../src/shared/cards.js";
import {
  BOOSTER, BOOSTER_PRICE, CARD_PRICE, COINS, COPIES, DECK_MIN, SPARE_COINS, STAMPS, SUPER_CHANCE, START_COINS, autoDeck, freshProfile, openBooster, payMatch,
  planetsOf, starterDeck, whyNotAdd, whyNotDeck, type OwnProfile,
} from "../src/shared/collection.js";
import { savePlayer } from "../src/storage.js";
import { colyseus, until } from "./server.js";

const count = (deck: string[]) => deck.reduce<Record<string, number>>((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), {});
const pairs = PLANET_IDS.flatMap((a) => PLANET_IDS.filter((b) => b !== a).map((b): PlanetId[] => [a, b]));

describe("collecting", () => {
  it("starts everyone with a playable deck of commons and coins for two boosters", () => {
    assert.strictEqual(START_COINS, BOOSTER_PRICE * 2);
    for (const pair of pairs) {
      const deck = starterDeck(pair);
      assert.ok(deck.every((id) => CARDS[id].rarity === "common"));
      assert.strictEqual(whyNotDeck(deck, count(deck)), null);
      assert.strictEqual(whyNotDeck(autoDeck(count(deck), pair), count(deck)), null);
    }
  });

  it("fills boosters with what's missing, and pays for spares less than a booster costs", () => {
    const owned: Record<string, number> = {};
    for (let i = 0; i < 120; i++) {
      const pulls = openBooster("mosshara", owned, Math.random);
      assert.deepStrictEqual(pulls.map(({ card }) => CARDS[card].rarity === "super" ? "rare" : CARDS[card].rarity), BOOSTER);
      for (const { card, coins } of pulls) {
        assert.ok(owned[card] <= COPIES);
        const missing = (c: { id: string }) => (owned[c.id] ?? 0) < COPIES;
        const others = Object.values(CARDS).filter((c) => c.rarity === CARDS[card].rarity && !c.id.startsWith("cafe-m"));
        if (coins) { assert.ok(!others.some(missing), "no third copy while something is missing"); }
        if (i < 2) { assert.ok([undefined, "mosshara"].includes(CARDS[card].planet), "its own planet first"); }
      }
    }
    assert.ok(BOOSTER.reduce((sum, rarity) => sum + SPARE_COINS[rarity], 0) < BOOSTER_PRICE);
    assert.strictEqual(Object.keys(owned).filter((id) => CARDS[id].rarity !== "super").length, Object.keys(CARDS).length - 5, "all but the café's own monsters");
  });

  it("puts a super rare in a booster with luck, until both copies are found", () => {
    const owned: Record<string, number> = {};
    const last = (random: number) => openBooster("cindra", owned, () => random).at(-1).card;
    assert.strictEqual(CARDS[last(SUPER_CHANCE)].rarity, "rare");
    assert.deepStrictEqual([last(0), last(0)], ["cafe-lotus", "cafe-lotus"]);
    assert.strictEqual(CARDS[last(0)].rarity, "rare");
    assert.strictEqual(owned["cafe-lotus"], COPIES);
  });

  it("only takes decks of owned cards, two planets and two copies", () => {
    const deck = starterDeck(["cindra", "vitrix"]);
    const owned = { ...count(deck), "nocthra-m1": 2 };
    assert.match(whyNotDeck(deck.slice(1), owned), /needs/);
    assert.match(whyNotDeck([...deck.slice(1), "cindra-m6"], owned), /own/);
    assert.match(whyNotDeck([...deck.slice(1), "nocthra-m1"], owned), /two planets/);
    assert.match(whyNotDeck([...deck, deck[0]], { ...owned, [deck[0]]: 9 }), /copies/);
    assert.ok(whyNotAdd(deck, "nocthra-m1", owned));
    assert.strictEqual(whyNotAdd(deck.slice(1), deck[0], owned), null);
  });

  it("pays for matches, once a day more, with a free booster for a full stamp card", () => {
    const profile = freshProfile();
    assert.strictEqual(payMatch(profile, true, false, "2026-12-22").firstWin, COINS.firstWin);
    assert.strictEqual(payMatch(profile, true, true, "2026-12-22").firstWin, 0);
    assert.strictEqual(profile.coins, START_COINS + COINS.win + COINS.firstWin + COINS.botWin);
    for (let i = 2; i < STAMPS; i++) { payMatch(profile, false, false, "2026-12-22"); }
    assert.strictEqual(profile.packs, 1);
    assert.strictEqual(profile.stamps, 0);
  });

  it("reads profiles saved by older versions", () => {
    const player = playerOf("an old key of 24 letters");
    savePlayer(player, { coins: 5, deck: ["gone", "cindra-m1"] });
    assert.deepStrictEqual(loadProfile(player), { ...freshProfile(), coins: 5, deck: ["cindra-m1"], account: null, discord: null });
  });
});

describe("collecting in the café", () => {
  beforeEach(async () => { await colyseus.cleanup(); });
  let people = 0;
  const known = Object.keys(CARDS);
  const newKey = () => `a secret key for tests ${people++} ${Math.random()}`;

  async function enter(key = newKey()) {
    const room = await colyseus.createRoom("lobby", {});
    const lobby = await colyseus.connectTo(room as any, { key }) as any;
    const got = { profile: null as OwnProfile, denied: [] as string[], accounts: [] as any[], seats: [] as any[] };
    lobby.onMessage("profile", (profile: OwnProfile) => { got.profile = profile; });
    lobby.onMessage("denied", (reason: string) => { got.denied.push(reason); });
    lobby.onMessage("seat", (seat: any) => { got.seats.push(seat); });
    lobby.onMessage("account", (answer: any) => { got.accounts.push(answer); if (answer.profile) { got.profile = answer.profile; } });
    lobby.send("profile");
    await until("the profile arrives", () => got.profile);
    const ask = async (type: "register" | "login" | "logout", data: object) => {
      const before = got.accounts.length;
      lobby.send(type, data);
      await until("the door answers", () => got.accounts.length > before);
      return got.accounts[before];
    };
    return { lobby, got, key, ask };
  }

  it("gives one starter deck, sells two boosters, and keeps it all for next time", async () => {
    const { lobby, got, key } = await enter();
    lobby.send("booster", { planet: "cindra", known });
    await until("no booster before the starter deck", () => got.denied.length === 1);
    lobby.send("starter", { planets: ["cindra", "cindra"] });
    lobby.send("starter", { planets: ["cindra", "nocthra"] });
    lobby.send("starter", { planets: ["vitrix", "mosshara"] });
    await until("a second one is refused", () => got.denied.length === 2);
    assert.deepStrictEqual(planetsOf(got.profile.deck), ["cindra", "nocthra"]);
    lobby.send("booster", { planet: "nonsense", known });
    for (let i = 0; i < 2; i++) {
      lobby.send("booster", { planet: "vitrix", known });
      await until("the booster is there", () => got.profile.unopened);
      lobby.send("opened", { id: got.profile.unopened.id });
      await until("it's opened", () => !got.profile.unopened);
    }
    lobby.send("booster", { planet: "vitrix", known });
    await until("two boosters are all it can pay", () => got.denied.length === 3);
    assert.ok(got.profile.coins < BOOSTER_PRICE);
    await lobby.leave();
    const again = await enter(key);
    assert.deepStrictEqual(again.got.profile, got.profile);
  });

  it("keeps a booster that's paid for until it's opened, and charges once", async () => {
    const { lobby, got, key } = await enter();
    lobby.send("starter", { planets: ["cindra", "nocthra"] });
    await until("the deck is there", () => got.profile.starter);
    lobby.send("booster", { planet: "vitrix", known: known.slice(1) });
    await until("a page that lacks a card is refused", () => got.denied.length === 1);
    assert.strictEqual(got.profile.coins, START_COINS);
    lobby.send("booster", { planet: "vitrix", known });
    await until("the booster is there", () => got.profile.unopened);
    const { unopened, coins, cards } = got.profile;
    assert.strictEqual(coins, START_COINS - BOOSTER_PRICE);
    await lobby.leave();

    const again = await enter(key);
    assert.deepStrictEqual(again.got.profile.unopened, unopened);
    again.lobby.send("booster", { planet: "cindra", known });
    again.lobby.send("opened", { id: "another" });
    again.lobby.send("starter", { planets: ["cindra", "nocthra"] });
    await until("all of it is handled", () => again.got.denied.length === 1);
    assert.deepStrictEqual(loadProfile(playerOf(key)).unopened, unopened);
    assert.deepStrictEqual(loadProfile(playerOf(key)).cards, cards);
    assert.strictEqual(loadProfile(playerOf(key)).coins, coins);
    again.lobby.send("opened", { id: unopened.id });
    await until("it's opened", () => !loadProfile(playerOf(key)).unopened);
  });

  it("sells single cards, and saves only decks of owned cards", async () => {
    const { lobby, got } = await enter();
    lobby.send("starter", { planets: ["cindra", "nocthra"] });
    await until("the deck is there", () => got.profile.starter);
    const { deck, coins } = got.profile;
    const better = [...deck.slice(0, DECK_MIN - 1), "cindra-m6"];
    lobby.send("deck", { cards: better });
    await until("a card they don't own is refused", () => got.denied.length === 1);
    lobby.send("buy", { card: "constructor" });
    lobby.send("buy", { card: "cindra-m6" });
    await until("the card is bought", () => got.profile.cards["cindra-m6"] === 1);
    assert.strictEqual(got.profile.coins, coins - CARD_PRICE.rare);
    lobby.send("deck", { cards: better });
    await until("the deck is saved", () => got.profile.deck.includes("cindra-m6"));
  });

  it("turns a guest into an account that works from another browser, and logs out", async () => {
    const name = `Tester${Date.now() % 1e6}`, password = "correct horse";
    const a = await enter();
    a.lobby.send("starter", { planets: ["cindra", "nocthra"] });
    await until("the deck is there", () => a.got.profile.starter);
    assert.ok((await a.ask("register", { name: "x", password })).error);
    assert.ok((await a.ask("register", { name, password: "short" })).error);
    const { key, profile } = await a.ask("register", { name, password });
    assert.strictEqual(profile.account, name);
    assert.ok(profile.starter, "what the guest had is still there");

    const b = await enter();
    assert.ok((await b.ask("register", { name: name.toUpperCase(), password })).error, "the name is taken");
    assert.ok((await b.ask("login", { name, password: "wrong horse" })).error);
    const login = await b.ask("login", { name: name.toLowerCase(), password });
    assert.deepStrictEqual(login.profile, profile);
    assert.notStrictEqual(login.key, key);
    assert.strictEqual((await enter(key)).got.profile.account, name, "the key logs in the next time");
    assert.ok(!JSON.stringify(b.lobby.state.toJSON()).includes(name), "nobody else sees the name");

    const out = await b.ask("logout", { key: login.key, guest: b.key });
    assert.strictEqual(out.profile.account, null);
    assert.strictEqual((await enter(login.key)).got.profile.account, null, "the old key is worth nothing");
  });

  it("stops guessing passwords", async () => {
    const { ask } = await enter();
    const data = { name: `Nobody${Date.now() % 1e6}`, password: "not this one" };
    for (let i = 0; i < 5; i++) { assert.match((await ask("login", data)).error, /match/); }
    assert.match((await ask("login", data)).error, /Wait/);
  });

  it("plays with the deck someone built, and pays when the match ends", async () => {
    const { lobby, got, key } = await enter();
    lobby.send("starter", { planets: ["vitrix", "nocthra"] });
    await until("the deck is there", () => got.profile.starter);
    lobby.send("sit", { ticket: 1 });
    await until("a seat is given", () => got.seats.length);
    const match = await colyseus.sdk.consumeSeatReservation<any>(got.seats[0].reservation);
    let deck: string[], reward: any;
    for (const type of ["hand", "events", "refused"]) { match.onMessage(type, () => {}); }
    match.onMessage("deck", (cards: string[]) => { deck = cards; });
    match.onMessage("reward", (answer: any) => { reward = answer; });
    const cafe = colyseus.getRoomById(match.roomId) as unknown as CafeRoom;
    cafe.pace = 0.002;
    cafe.state.seconds = 1;
    await until("the deck is dealt", () => deck);
    assert.deepStrictEqual(deck, [...got.profile.deck].sort());
    assert.ok(!JSON.stringify(match.state.toJSON()).includes(playerOf(key)));
    (cafe as any).actions[0] = 3; // took part
    await until("the match ends", () => {
      if (cafe.state.phase === "playing" && cafe.match.turn === 0) { match.send("endTurn"); }
      return reward;
    });
    assert.strictEqual(reward.reward.coins, COINS.botLoss);
    assert.strictEqual(reward.profile.coins, START_COINS + COINS.botLoss);
    assert.strictEqual(loadProfile(playerOf(key)).stamps, 1);
  });

  it("saves nothing when a change is refused", async () => {
    const { lobby, got, key } = await enter();
    updateProfile(playerOf(key), (profile) => { profile.starter = true; profile.coins = 10; });
    lobby.send("booster", { planet: "cindra", known });
    await until("it's refused", () => got.denied.length === 1);
    assert.strictEqual(loadProfile(playerOf(key)).coins, 10);
  });
});
