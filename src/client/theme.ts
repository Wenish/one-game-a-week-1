import { Text, type Graphics, type TextStyleOptions } from "pixi.js";
import { TRIGGERS, explain, keywordTerm, keywordsOn, type Card } from "../shared/cards.js";
import { PALETTE } from "./style.js";

export const COLORS = {
  space: PALETTE.void, table: PALETTE.plum, lamp: PALETTE.amber, pink: PALETTE.pink, teal: PALETTE.cyan, text: 0xf6efff,
  panel: 0x151024, line: 0x5a4580, muted: 0xb5a8cc, danger: 0xff6f7d,
  /** On a panel: something to pick, the same with the mouse over it, and a light that's off. */
  inset: 0x221839, hover: 0x33254f, off: 0x3a2e55,
  /** The main button's edge and its hovered face, and text on it. */
  lampDeep: 0x9c5a2a, lampLight: 0xffcb8f, ink: 0x1f111d,
  violet: PALETTE.violet,
  shield: 0x8fe8ff,
  /** Time is running out. Redder than their pink, so the two can't be confused. */
  alarm: 0xe3202f,
};
/** The clock turns red and pulsates below this many seconds. */
export const ALARM_SECONDS = 10;
/** Yours is always teal and theirs is always pink. */
export const sideColor = (mine: boolean) => (mine ? COLORS.teal : COLORS.pink);

/** Alegreya Sans is in `public/assets/font/`, declared in its `font.css`. */
const FONT = ["Alegreya Sans", "Trebuchet MS", "Segoe UI", "system-ui", "sans-serif"];
/** It's drawn smaller and narrower than most fonts, so every size is raised by this. */
const TYPE = 1.1;

/** Before the first text: PixiJS measures and draws a text once, so a font that comes later would never show. */
export async function loadFont(): Promise<void> {
  const all = Promise.all([600, 700, 800, 900].map((weight) => document.fonts.load(`${weight} 20px "Alegreya Sans"`)));
  await Promise.race([all.catch(() => {}), new Promise((done) => setTimeout(done, 4000))]);
}

/** A dark surface with a thin violet edge, a lighter top as if lit from above, and a faint line inside. Every panel is one. */
export function frame(g: Graphics, x: number, y: number, width: number, height: number, radius: number, { fill = COLORS.panel, line = COLORS.line, alpha = 0.92, width: thick = 1.5 } = {}): Graphics {
  const r = Math.min(radius * 0.72, height / 2);
  g.roundRect(x, y, width, height, r).fill({ color: fill, alpha }).stroke({ width: thick, color: line });
  if (width > 40 && height > 30) {
    g.roundRect(x + 3, y + 3, width - 6, height - 6, Math.max(1, r - 3)).stroke({ width: 1, color: line, alpha: 0.28 });
    g.moveTo(x + r, y + 0.5).lineTo(x + width - r, y + 0.5).stroke({ width: 1, color: 0xffffff, alpha: 0.22 });
  }
  return g;
}

export function label(text: string, size: number, options: TextStyleOptions = {}, resolution?: number): Text {
  return new Text({
    text, resolution,
    style: { fontFamily: FONT, fontSize: size * TYPE, fontWeight: "700", fill: COLORS.text, ...options },
  });
}

/** Style option for texts with keywords in them, marked with `term()`. */
export const termTags = (fill: number) => ({ k: { fill, fontWeight: "800" as const }, no: { fill: COLORS.danger, fontWeight: "800" as const } });
export const term = (name: string) => `<k>${name}</k>`;
/** When a Trick can be played, after the name of its kind. The corner of the card shows the same as a picture: `drawTiming`. */
const timing = (card: Card) => card.showdown ? `${term("Showdown Trick:")} Play it on your turn, or in a showdown on either player's turn.`
  : `${term("Trick:")} Play it on your turn, not in a showdown.`;
/** A Trick's timing at a glance, around (0, 0): a bright bolt for Showdown Tricks, a quiet clock for those that need your own turn. */
export function drawTiming(g: Graphics, showdown: boolean | undefined): Graphics {
  g.circle(0, 0, 31).fill(COLORS.panel);
  if (showdown) { return g.circle(0, 0, 27).fill(0xfff1cf).poly([5, -21, -14, 4, -2, 4, -6, 21, 14, -5, 2, -5]).fill(COLORS.ink); }
  return g.circle(0, 0, 25).fill(COLORS.hover).stroke({ width: 3, color: COLORS.muted })
    .moveTo(0, -14).lineTo(0, 1).lineTo(10, 7).stroke({ width: 4, color: COLORS.muted, cap: "round", join: "round" });
}
/** What everything on a card means, a line each. Needs `termTags`. */
export const explainText = (card: Card) => [
  ...(card.type === "trick" ? [timing(card)] : []),
  ...explain(card).map(({ name, meaning }) => `${term(`${name}:`)} ${meaning}`),
  ...(card.action?.showdown ? [`${term("Showdown Action:")} Can also be used in a showdown, on either player's turn.`] : []),
  ...(card.flavor ? [`“${card.flavor}”`] : []),
].join("\n");
/** What a worn Gear adds to that: the keywords and moments its wearer's card doesn't have. */
export function explainGear(gear: Card, wearer: Card): string {
  const known = keywordsOn(wearer).map(([keyword]) => keyword);
  const news = keywordsOn(gear).filter(([keyword]) => !known.includes(keyword)).map(([keyword, value]) => keywordTerm(keyword, value));
  if (gear.trigger && gear.trigger !== "worn" && gear.trigger !== wearer.trigger) { news.push(TRIGGERS[gear.trigger]); }
  return news.map(({ name, meaning }) => `${term(`${name}:`)} ${meaning}`).join("\n");
}
