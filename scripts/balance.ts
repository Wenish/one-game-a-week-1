// Bot against bot, every planet pair against every other: pnpm exec tsx scripts/balance.ts [games per pairing]
// One card against a Kettle Hound in its place: pnpm exec tsx scripts/balance.ts <games> <card id> [cost to try]
// Every card at once, by how much more often a random deck wins with it in: pnpm exec tsx scripts/balance.ts <games> cards
// The same again and again, making strong cards dearer and weak ones cheaper by 1 energy: pnpm exec tsx scripts/balance.ts <games> tune [rounds]
import { CARDS, PLANET_IDS, totalCost, type Card, type PlanetId } from "../src/shared/cards.js";
import { DECK_MAX, autoEnergy, buildDeck as randomDeck } from "../src/shared/collection.js";
import { playTurn } from "../src/shared/bot.js";
import { createMatch, startTurn } from "../src/shared/rules.js";

const GAMES = Number(process.argv[2] ?? 20);
const shuffle = <T>(items: T[]) => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};

/** With the café's own monsters, so they get a fair price too: starter decks are full of them. */
const buildDeck = (planets: PlanetId[]) => randomDeck(planets, Math.random, true);

/** A match between two decks, with the energy decks that suit them. */
const deal = (planets: PlanetId[][], decks: string[][], first: number) =>
  createMatch(planets, decks.map((deck) => shuffle([...deck])), first, decks.map((deck) => shuffle(autoEnergy(deck, {}))));

const pairs = PLANET_IDS.flatMap((a) => PLANET_IDS.filter((b) => b !== a).map((b) => [a, b] as PlanetId[]));

const pct = (n: number, of: number) => `${((100 * n) / of).toFixed(1)}%`;
function testCard(id: string) {
  const { planet } = CARDS[id];
  const unique = pairs.filter(([a, b]) => a < b);
  let games = 0, held = 0, heldWins = 0;
  const rate = (card: string) => {
    let won = 0;
    games = held = heldWins = 0;
    for (const mine of unique.filter((pair) => !planet || pair.includes(planet))) for (const theirs of unique) for (let n = 0; n < GAMES; n++) {
      // two copies, the most a player can have
      const deck = [...buildDeck(mine).filter((other) => other !== id).slice(0, DECK_MAX - 2), card, card];
      const match = deal([mine, theirs], [deck, buildDeck(theirs)], n % 2);
      let used = false;
      while (match.winner === -1 && match.round < 60) {
        startTurn(match);
        const had = match.sides[0].hand.filter((c) => c.card === card).length;
        playTurn(match);
        used ||= match.sides[0].hand.filter((c) => c.card === card).length < had;
      }
      games++;
      if (match.winner === 0) { won++; }
      if (used) { held++; if (match.winner === 0) { heldWins++; } }
    }
    return won / games;
  };
  const without = rate("cafe-m3"), rated = rate(id);
  console.log(`${CARDS[id].name}, cost ${CARDS[id].cost}: wins ${pct(rated, 1)} with two, ${pct(without, 1)} with Kettle Hounds instead. Played in ${pct(held, games)} of ${games} games, wins ${pct(heldWins, held)} of those`);
}

const wins: Record<string, number> = {};
const played: Record<string, number> = {};
let games = 0, firstWins = 0, rounds = 0, actions = 0, late = 0, stuck = 0;

/** Wins per copy in the deck, compared to an even match, and how many of the copies drawn were played. */
function rateAll() {
  const seen: Record<string, [number, number]> = {}, drawn: Record<string, number> = {}, kept: Record<string, number> = {};
  const unique = pairs.filter(([a, b]) => a < b);
  const count = (key: string, copies: number, won: boolean) => {
    const entry = seen[key] ??= [0, 0];
    entry[0] += copies;
    if (won) { entry[1] += copies; }
  };
  for (const a of unique) for (const b of unique) for (let n = 0; n < GAMES; n++) {
    const decks = [buildDeck(a), buildDeck(b)];
    const match = deal([a, b], decks, n % 2);
    while (match.winner === -1 && match.round < 60) { startTurn(match); playTurn(match); }
    decks.forEach((deck, seat) => {
      for (const id of deck) { drawn[id] = (drawn[id] ?? 0) + 1; }
      for (const id of match.sides[seat].deck) { drawn[id]--; }
      for (const { card } of match.sides[seat].hand) { kept[card] = (kept[card] ?? 0) + 1; }
      for (const id of deck) { count(id, 1, match.winner === seat); }
      for (const planet of [a, b][seat]) { count(planet, 1, match.winner === seat); }
    });
  }
  const rate = (key: string) => seen[key][1] / seen[key][0];
  console.log(PLANET_IDS.map((id) => `${id} ${pct(rate(id), 1)}`).join(", "));
  return Object.values(CARDS).filter(({ id }) => seen[id])
    // a whole planet that wins too much counts half, or all of its cards would jump up and down together
    .map((card) => ({ card, gain: (rate(card.id) - 0.5 - (card.planet ? (rate(card.planet) - 0.5) / 2 : 0)) * 100, copies: seen[card.id][0], used: 1 - (kept[card.id] ?? 0) / drawn[card.id] })).sort((x, y) => y.gain - x.gain);
}
const priceOf = (card: Card) => `${card.cost}+${totalCost(card) - card.cost}`;
function testAll() {
  for (const { card, gain, copies, used } of rateAll()) {
    console.log(`${gain.toFixed(1).padStart(6)}  ${card.name} (${card.planet ?? "café"} ${card.type}, ${priceOf(card)}, century ${card.century}), played ${pct(used, 1)} of ${copies}`);
  }
}

/** The most a card may be off before its price changes, and how far that goes. What bots leave in their hand says nothing about its price. */
const FAIR = 1.5, FARTHEST = 2, LEAST_USED = 0.5;
function tune(rounds: number) {
  const before = new Map(Object.values(CARDS).map((card) => [card.id, card.cost]));
  for (let i = 0; i < rounds; i++) {
    let changed = 0;
    for (const { card, gain, used } of rateAll()) {
      const by = Math.abs(gain) <= FAIR || (gain < 0 && used < LEAST_USED) ? 0 : Math.sign(gain);
      const start = before.get(card.id), cost = Math.max(1, start - FARTHEST, Math.min(start + FARTHEST, card.cost + by));
      if (cost !== card.cost) { card.cost = cost; changed++; }
    }
    console.log(`Round ${i + 1}: ${changed} changed`);
  }
  for (const card of Object.values(CARDS)) { if (card.cost !== before.get(card.id)) { console.log(`${card.id} ${before.get(card.id)} -> ${card.cost}`); } }
}

if (process.argv[3] === "cards") { testAll(); process.exit(); }
if (process.argv[3] === "tune") { tune(Number(process.argv[4] ?? 5)); testAll(); process.exit(); }
if (process.argv[3]) {
  if (process.argv[4]) { CARDS[process.argv[3]].cost = Number(process.argv[4]); }
  testCard(process.argv[3]);
  process.exit();
}

for (const a of pairs) for (const b of pairs) for (let n = 0; n < GAMES; n++) {
  const first = n % 2;
  const match = deal([a, b], [buildDeck(a), buildDeck(b)], first);
  while (match.winner === -1 && match.round < 60) {
    startTurn(match);
    actions += playTurn(match);
  }
  games++;
  if (match.winner === -1) { stuck++; continue; }
  rounds += match.round;
  if (match.round >= 15) { late++; }
  if (match.winner === first) { firstWins++; }
  [a, b].forEach((pair, seat) => {
    for (const planet of pair) {
      played[planet] = (played[planet] ?? 0) + 1;
      if (match.winner === seat) { wins[planet] = (wins[planet] ?? 0) + 1; }
    }
  });
}

console.log(`${games} games, first player wins ${pct(firstWins, games)}, ${(rounds / games).toFixed(1)} rounds, ${(actions / games).toFixed(0)} actions`);
console.log(`round 15 or later: ${pct(late, games)}, never ended: ${stuck}`);
for (const planet of PLANET_IDS) { console.log(planet, pct(wins[planet], played[planet])); }
