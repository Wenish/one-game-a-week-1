import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import type { HandCard } from "../shared/rules.js";
import { CARD_HEIGHT, CARD_WIDTH } from "./cardArt.js";
import { COLORS, label } from "./theme.js";

const SCALE = 0.66;
const GAP = 26;

/** The cards from Coffee Grounds, side by side over the table. Clicking one keeps it. */
export function createChoice(cardArt: (id: string) => Texture, onPick: (id: number) => void) {
  const root = new Container({ visible: false });
  const dim = new Graphics({ eventMode: "none" });
  const title = label("Pick a card to keep", 30, { fontWeight: "900", stroke: { color: COLORS.space, width: 8 } });
  const note = label("The others go to the bottom of your deck", 18, { stroke: { color: COLORS.space, width: 6 } });
  title.anchor.set(0.5);
  note.anchor.set(0.5);
  root.addChild(dim, title, note);
  let cards: { id: number; node: Container; glow: Graphics; hovered: boolean }[] = [];

  return {
    root,
    show(looking: HandCard[]) {
      root.visible = looking.length > 0;
      if (looking.map((c) => c.id).join() === cards.map((c) => c.id).join()) { return; }
      for (const { node } of cards) { node.destroy({ children: true }); }
      cards = looking.map(({ id, card }) => {
        const node = new Container({ eventMode: "static", cursor: "pointer", scale: SCALE * 0.6 });
        const glow = new Graphics().roundRect(-CARD_WIDTH / 2 - 9, -CARD_HEIGHT / 2 - 9, CARD_WIDTH + 18, CARD_HEIGHT + 18, 32).fill(COLORS.lamp);
        node.addChild(glow, new Sprite({ texture: cardArt(card), anchor: 0.5 }));
        const entry = { id, node, glow, hovered: false };
        node.on("pointerover", () => { entry.hovered = true; });
        node.on("pointerout", () => { entry.hovered = false; });
        node.on("pointerdown", (e) => e.stopPropagation());
        node.on("pointertap", () => onPick(id));
        root.addChild(node);
        return entry;
      });
    },
    tick(dt: number, size: { width: number; height: number }) {
      if (!root.visible) { return; }
      const { width, height } = size;
      dim.clear().rect(0, 0, width, height).fill({ color: COLORS.space, alpha: 0.6 });
      const step = CARD_WIDTH * SCALE + GAP;
      const y = height * 0.45;
      title.position.set(width / 2, y - (CARD_HEIGHT * SCALE) / 2 - 58);
      note.position.set(width / 2, title.y + 30);
      cards.forEach(({ node, glow, hovered }, i) => {
        node.position.set(width / 2 + (i - (cards.length - 1) / 2) * step, y);
        glow.visible = hovered;
        node.scale.set(node.scale.x + (SCALE * (hovered ? 1.07 : 1) - node.scale.x) * (1 - Math.exp(-14 * dt)));
      });
    },
  };
}
