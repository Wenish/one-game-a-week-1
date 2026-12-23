import { Container, Graphics } from "pixi.js";
import { readLook } from "../shared/grading.js";
import type { Showdown } from "../shared/rules.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt } from "./cardArt.js";
import { COLORS, label, sideColor } from "./theme.js";
import { caseFit } from "./wear.js";
import type { Tooltip } from "./widgets.js";

const WIDTH = 212;
const SCALE = 0.52;
/** How much of an older Trick shows behind the next one. */
const STEP = 34;

/** Who has focus and priority in a showdown, and the Tricks waiting on the chain, the next to resolve in front. */
export function createShowdownPanel(tooltip: Tooltip, art: CardArt) {
  const root = new Container({ visible: false });
  const back = new Graphics();
  const title = label("Showdown", 26, { fontWeight: "900", fill: COLORS.lamp });
  title.position.set(16, 10);
  const rows = ["Focus", "Priority"].map((name, i) => {
    const key = label(name, 16, { fill: COLORS.muted });
    const value = label("", 16, { fontWeight: "800" });
    key.position.set(16, 46 + i * 23);
    value.position.set(90, 46 + i * 23);
    root.addChild(key, value);
    return { key, value };
  });
  const cards = new Container();
  root.addChildAt(back, 0);
  root.addChild(title, cards);
  tooltip.attach(root, () => ({
    title: "Showdown",
    text: "Focus: you may play a Showdown Trick, or pass. Passing hands focus over.\nPriority: once a Trick is played, the other player may respond first. When both pass, the front Trick happens, then the next.\nWhen both pass with no Tricks waiting, the monsters clash.",
  }));
  let drawn = "", height = 0;

  return {
    root,
    /** Its lower edge, 0 while it's hidden. */
    bottom: () => root.visible ? root.y + height : 0,
    show(showdown: Showdown | null, seat: number, me: string, opponent: string) {
      root.visible = showdown !== null;
      if (!showdown) { return; }
      const { chain, focus, priority } = showdown;
      const key = [chain.map((item) => item.id).join(), focus, priority, seat, me, opponent].join("/");
      if (key === drawn) { return; }
      drawn = key;
      [focus, priority].forEach((who, i) => {
        rows[i].value.text = who === seat ? me : opponent;
        rows[i].value.style.fill = sideColor(who === seat);
      });
      for (const node of cards.removeChildren()) { node.destroy({ children: true }); }
      const top = 102;
      chain.forEach((item, i) => {
        const card = new Container({ scale: SCALE, x: (WIDTH - CARD_WIDTH * SCALE) / 2, y: top + i * STEP });
        const copy = readLook(item.look), face = art.view(item.card, copy);
        face.scale.set(caseFit(copy));
        face.position.set(CARD_WIDTH / 2, CARD_HEIGHT / 2);
        card.addChild(
          new Graphics().roundRect(-8, -8, CARD_WIDTH + 16, CARD_HEIGHT + 16, 30).fill(sideColor(item.seat === seat)),
          face,
        );
        if (item.source !== -1) {
          const tag = label("Action", 34, { fontWeight: "900", fill: COLORS.lamp, stroke: { color: COLORS.space, width: 9 } });
          tag.position.set(82, 14);
          card.addChild(tag);
        }
        cards.addChild(card);
      });
      height = chain.length === 0 ? 100 : top + (chain.length - 1) * STEP + CARD_HEIGHT * SCALE + 16;
      back.clear().roundRect(0, 0, WIDTH, height, 24).fill({ color: COLORS.panel, alpha: 0.92 }).stroke({ width: 2, color: COLORS.lamp });
    },
  };
}
