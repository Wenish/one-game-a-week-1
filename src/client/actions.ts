import { Container, Graphics } from "pixi.js";
import { CARDS, actionPrice, effectText } from "../shared/cards.js";
import { COLORS, label, term, termTags } from "./theme.js";
import { Button } from "./widgets.js";

/** An Action to show: of the monster or its Gear, with the card it's on and why it can't be used now. */
export interface ActionRow { gear: boolean; id: string; problem: string | null; }
const WIDTH = 300;

/** What a monster and its Gear can do, next to it, each with a button that names its price. */
export function createActionPanel(onUse: (gear: boolean) => void) {
  const root = new Container({ visible: false, eventMode: "static" });
  // a press in here isn't one on the table
  root.on("pointerdown", (e) => e.stopPropagation());
  let drawn = "", height = 0;
  return {
    root,
    show(rows: ActionRow[]) {
      const key = JSON.stringify(rows);
      if (key === drawn) { return; }
      drawn = key;
      for (const node of root.removeChildren()) { node.destroy({ children: true }); }
      const back = new Graphics();
      root.addChild(back);
      let y = 14;
      for (const { gear, id, problem } of rows) {
        const { action, name } = CARDS[id];
        const text = label(`<t>${name}:</t> ${effectText(action.effect, term)}`, 17, {
          fontWeight: "600", wordWrap: true, wordWrapWidth: WIDTH - 32, lineHeight: 22,
          tagStyles: { ...termTags(COLORS.lamp), t: { fill: COLORS.lamp, fontWeight: "800" } },
        });
        text.position.set(16, y);
        y += text.height + 8;
        const button = new Button(`Use: ${actionPrice(action)}`, WIDTH - 32, 46, "quiet", () => onUse(gear));
        button.set(`Use: ${actionPrice(action)}`, problem === null);
        button.position.set(16, y);
        y += 54;
        root.addChild(text, button);
        if (problem) {
          const why = label(problem, 15, { fill: COLORS.danger, wordWrap: true, wordWrapWidth: WIDTH - 32 });
          why.position.set(16, y);
          y += why.height + 8;
          root.addChild(why);
        }
      }
      height = y + 6;
      back.roundRect(0, 0, WIDTH, height, 18).fill({ color: COLORS.panel, alpha: 0.97 }).stroke({ width: 3, color: COLORS.lamp });
    },
    /** Beside a point, inside the screen. */
    place(at: { x: number; y: number }, size: { width: number; height: number }) {
      const right = at.x + 50 + WIDTH < size.width - 12;
      root.position.set(right ? at.x + 50 : Math.max(12, at.x - 50 - WIDTH), Math.max(12, Math.min(size.height - height - 12, at.y - height / 2)));
    },
  };
}
