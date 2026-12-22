// Bot against bot, every planet pair against every other: pnpm exec tsx scripts/balance.ts [games per pairing]
// One card against a plain Teapot Pup in its place: pnpm exec tsx scripts/balance.ts <games> <card id> [cost to try]
import { CARDS, PLANET_IDS, buildDeck, type PlanetId } from "../src/shared/cards.js";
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
      const deck = [...buildDeck(mine).filter((other) => other !== id), card, card];
      const match = createMatch([mine, theirs], [shuffle(deck), shuffle(buildDeck(theirs))], n % 2);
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
  console.log(`${CARDS[id].name}, cost ${CARDS[id].cost}: wins ${pct(rated, 1)} with two, ${pct(without, 1)} with Teapot Pups instead. Played in ${pct(held, games)} of ${games} games, wins ${pct(heldWins, held)} of those`);
}

const wins: Record<string, number> = {};
const played: Record<string, number> = {};
let games = 0, firstWins = 0, rounds = 0, actions = 0, late = 0, stuck = 0;

if (process.argv[3]) {
  if (process.argv[4]) { CARDS[process.argv[3]].cost = Number(process.argv[4]); }
  testCard(process.argv[3]);
  process.exit();
}

for (const a of pairs) for (const b of pairs) for (let n = 0; n < GAMES; n++) {
  const first = n % 2;
  const match = createMatch([a, b], [shuffle(buildDeck(a)), shuffle(buildDeck(b))], first);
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
