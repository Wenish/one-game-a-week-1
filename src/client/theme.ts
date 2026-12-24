import { Text, type TextStyleOptions } from "pixi.js";
import { explain, type Card } from "../shared/cards.js";

export const COLORS = {
  space: 0x0b1026, table: 0x3a2a3f, lamp: 0xffb866, pink: 0xff5fa2, teal: 0x3de0d0, text: 0xfff3e0,
  panel: 0x1c1530, line: 0x5b4866, muted: 0xc4b3bf, danger: 0xff7a6b,
  shield: 0x9fe0ff,
  /** Time is running out. Redder than their pink, so the two can't be confused. */
  alarm: 0xe3202f,
};
/** The clock turns red and pulsates below this many seconds. */
export const ALARM_SECONDS = 10;
/** Yours is always teal and theirs is always pink. */
export const sideColor = (mine: boolean) => (mine ? COLORS.teal : COLORS.pink);

const FONT = ["Nunito", "ui-rounded", "Quicksand", "Trebuchet MS", "Segoe UI", "system-ui", "sans-serif"];

export function label(text: string, size: number, options: TextStyleOptions = {}, resolution?: number): Text {
  return new Text({
    text, resolution,
    style: { fontFamily: FONT, fontSize: size, fontWeight: "700", fill: COLORS.text, ...options },
  });
}

/** Style option for texts with keywords in them, marked with `term()`. */
export const termTags = (fill: number) => ({ k: { fill, fontWeight: "800" as const } });
export const term = (name: string) => `<k>${name}</k>`;
/** What everything on a card means, a line each. Needs `termTags`. */
export const explainText = (card: Card) => [
  ...explain(card).map(({ name, meaning }) => `${term(`${name}:`)} ${meaning}`),
  ...(card.action?.showdown ? [`${term("Showdown Action:")} Can also be used in a showdown, on either player's turn.`] : []),
  ...(card.showdown ? [`${term("Showdown:")} Can also be played in a showdown, on either player's turn.`] : []),
  ...(card.flavor ? [`“${card.flavor}”`] : []),
].join("\n");
