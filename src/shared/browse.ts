import { PLANETS, effectText, keywordName, keywordsOn, type Card } from "./cards.js";

/** How many pages it takes, with at least one. */
export const pagesFor = (items: number, perPage: number) => Math.max(1, Math.ceil(items / perPage));

/**
 * The page buttons to show: all of them if there's room for `most`, else the first, the last and those around the
 * current one, with null for each gap. There are always as many, so the buttons stay where they are as you go through.
 */
export function pageMarks(current: number, pages: number, most: number): (number | null)[] {
  if (pages <= most) { return Array.from({ length: pages }, (_, i) => i); }
  const inner = most - 4; // without the two ends and the two gaps
  const from = Math.max(2, Math.min(pages - 2 - inner, current - Math.floor(inner / 2)));
  const middle = Array.from({ length: inner }, (_, i) => from + i);
  return [0, from === 2 ? 1 : null, ...middle, from + inner === pages - 2 ? pages - 2 : null, pages - 1];
}

/** All words someone could look for on a card. */
const wordsOn = (card: Card) => [
  card.name, card.type, card.rarity === "super" ? "super rare" : card.rarity, card.planet ? PLANETS[card.planet].name : "café cafe",
  ...(card.showdown || card.action?.showdown ? ["showdown"] : []), effectText(card.effect), effectText(card.action?.effect ?? ""),
  ...keywordsOn(card).map(([keyword, value]) => keywordName(keyword, value)),
].join(" ").toLowerCase();

/** Whether a card has every word of what was typed: in its name, type, rarity, planet, keywords or text. */
export function matches(card: Card, typed: string): boolean {
  const looked = typed.toLowerCase().split(/\s+/).filter(Boolean);
  if (!looked.length) { return true; }
  const words = wordsOn(card);
  return looked.every((word) => words.includes(word));
}
