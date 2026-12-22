// Bot against bot, every planet pair against every other: pnpm exec tsx scripts/balance.ts [games per pairing]
import { PLANET_IDS, buildDeck, type PlanetId } from "../src/shared/cards.js";
import { nextAction } from "../src/shared/bot.js";
import { act, createMatch, endTurn, startTurn } from "../src/shared/rules.js";

const GAMES = Number(process.argv[2] ?? 20);
const shuffle = <T>(items: T[]) => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};

const pairs = PLANET_IDS.flatMap((a) => PLANET_IDS.filter((b) => b !== a).map((b) => [a, b] as PlanetId[]));
const wins: Record<string, number> = {};
const played: Record<string, number> = {};
let games = 0, firstWins = 0, rounds = 0, actions = 0, late = 0, stuck = 0;

for (const a of pairs) for (const b of pairs) for (let n = 0; n < GAMES; n++) {
  const first = n % 2;
  const match = createMatch([a, b], [shuffle(buildDeck(a)), shuffle(buildDeck(b))], first);
  while (match.winner === -1 && match.round < 60) {
    startTurn(match);
    for (let action; (action = nextAction(match, match.turn)); actions++) { act(match, match.turn, action); }
    endTurn(match);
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

const pct = (n: number, of: number) => `${((100 * n) / of).toFixed(1)}%`;
console.log(`${games} games, first player wins ${pct(firstWins, games)}, ${(rounds / games).toFixed(1)} rounds, ${(actions / games).toFixed(0)} actions`);
console.log(`round 15 or later: ${pct(late, games)}, never ended: ${stuck}`);
for (const planet of PLANET_IDS) { console.log(planet, pct(wins[planet], played[planet])); }
