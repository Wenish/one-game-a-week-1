import { Container, Graphics } from "pixi.js";
import { readLook } from "../shared/grading.js";
import type { HandCard } from "../shared/rules.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt } from "./cardArt.js";
import { audio } from "./sound.js";
import { COLORS, label } from "./theme.js";
import { caseFit } from "./wear.js";

const SCALE = 0.66;
const GAP = 26;
/** A finger resting this long on a card is reading it, not picking it. */
const HOLD_SECONDS = 0.3;

/** The cards from Stacked Coffee, side by side over the table. Clicking one keeps it; holding a finger on one only reads it. */
export function createChoice(art: CardArt, onPick: (id: number) => void) {
  const root = new Container({ visible: false });
  const dim = new Graphics({ eventMode: "none" });
  const title = label("Pick a card to keep", 30, { fontWeight: "900", stroke: { color: COLORS.space, width: 8 } });
  const note = label("The others go to the bottom of your deck", 18, { stroke: { color: COLORS.space, width: 6 } });
  title.anchor.set(0.5);
  note.anchor.set(0.5);
  root.addChild(dim, title, note);
  let cards: { id: number; node: Container; glow: Graphics; hovered: boolean }[] = [];
  let press: { card: string; look?: string; x: number; y: number; time: number; since: number } | null = null;

  return {
    root,
    show(looking: HandCard[]) {
      root.visible = looking.length > 0;
      if (looking.map((c) => c.id).join() === cards.map((c) => c.id).join()) { return; }
      for (const { node } of cards) { node.destroy({ children: true }); }
      press = null;
      cards = looking.map(({ id, card, look }) => {
        const node = new Container({ eventMode: "static", cursor: "pointer", scale: SCALE * 0.6 });
        const glow = new Graphics().roundRect(-CARD_WIDTH / 2 - 9, -CARD_HEIGHT / 2 - 9, CARD_WIDTH + 18, CARD_HEIGHT + 18, 32).fill(COLORS.lamp);
        const copy = readLook(look), face = art.view(card, copy);
        face.scale.set(caseFit(copy));
        node.addChild(glow, face);
        const entry = { id, node, glow, hovered: false };
        node.on("pointerover", () => { entry.hovered = true; audio.play("cardHover"); });
        node.on("pointerout", () => { entry.hovered = false; });
        node.on("pointerdown", (e) => {
          e.stopPropagation();
          press = e.pointerType === "touch" ? { card, look, x: e.global.x, y: e.global.y, time: 0, since: (e.nativeEvent as PointerEvent).timeStamp } : null;
        });
        node.on("pointertap", (e) => {
          // by the browser's clock: slow frames must not turn a tap into a hold
          const reading = press !== null && (e.nativeEvent as PointerEvent).timeStamp - press.since > HOLD_SECONDS * 1000;
          press = null;
          if (!reading) { audio.play("cardFlip"); onPick(id); }
        });
        node.on("pointerupoutside", () => { press = null; });
        root.addChild(node);
        return entry;
      });
    },
    /** The card a finger is resting on, and where the finger is. */
    reading: () => root.visible && press && press.time > HOLD_SECONDS ? press : null,
    release() { press = null; },
    tick(dt: number, size: { width: number; height: number }) {
      if (!root.visible) { return; }
      if (press) { press.time += dt; }
      const { width, height } = size;
      dim.clear().rect(0, 0, width, height).fill({ color: COLORS.space, alpha: 0.6 });
      // more than fit side by side overlap
      const step = Math.min(CARD_WIDTH * SCALE + GAP, (width - 40 - CARD_WIDTH * SCALE) / Math.max(1, cards.length - 1));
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
