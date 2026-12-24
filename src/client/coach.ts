import { Container, Graphics } from "pixi.js";
import { PALETTE } from "./style.js";
import { COLORS, frame, label } from "./theme.js";
import { Button } from "./widgets.js";

const FACE = 58;

/** Barista Bot explaining the lesson: what to do next, and a button to stop, which is always there. */
export function createCoach(onStop: () => void) {
  const root = new Container({ visible: false, eventMode: "static" });
  root.on("pointerdown", (e) => e.stopPropagation());
  const back = new Graphics();
  const face = new Container({ x: 42, y: 46 });
  const eyes = new Graphics();
  for (const s of [-1, 1]) { eyes.roundRect(s * 9 - 3, -6, 6, 12, 2).fill(COLORS.teal); }
  face.addChild(
    new Graphics().moveTo(0, -20).lineTo(0, -28).stroke({ width: 3, color: 0x6a5f90 }).circle(0, -31, 5).fill(COLORS.pink)
      .roundRect(-25, -20, 50, 38, 9).fill(0xb8b0dc).roundRect(-20, -14, 40, 26, 6).fill(PALETTE.void),
    eyes,
  );
  const text = label("", 18, { fontWeight: "700", wordWrap: true, lineHeight: 24 });
  const stop = new Button("Stop tutorial", 150, 42, "quiet", onStop);
  root.addChild(back, face, text, stop);
  let width = 250, wide = false, time = 0, hop = 0;

  function arrange() {
    // the face beside the text where there's room, else above it
    text.style.wordWrapWidth = width - (wide ? FACE + 44 : 32);
    text.position.set(wide ? FACE + 26 : 16, wide ? 16 : 74);
    const height = Math.max(text.y + text.height, wide ? 80 : 0) + 64;
    stop.position.set(width - 166, height - 54);
    frame(back.clear(), 0, 0, width, height, 22, { alpha: 0.95, line: COLORS.lamp });
    return height;
  }

  return {
    root,
    show(next: string | null) {
      root.visible = next !== null;
      if (next === null || next === text.text) { return; }
      text.text = next;
      hop = 1;
      arrange();
    },
    /** Above the main button at the right, whose top is `turnTop`, or across the top on phones, from `scoreBottom` down. */
    place(size: { width: number; height: number }, turnTop: number, scoreBottom: number) {
      const narrow = size.width < 960;
      const next = narrow ? 480 : 250;
      if (width !== next || wide !== narrow) { width = next; wide = narrow; arrange(); }
      const scale = narrow ? Math.min(1.5, (size.width - 24) / width) : 1;
      root.scale.set(scale);
      root.position.set(narrow ? (size.width - width * scale) / 2 : size.width - width - 16, narrow ? scoreBottom + 14 : Math.max(76, turnTop - 16 - back.height));
    },
    tick(dt: number) {
      time += dt;
      hop = Math.max(0, hop - dt * 2.5);
      face.y = 46 - Math.sin(hop * Math.PI) * 7;
      eyes.scale.y = time % 3.7 < 0.13 ? 0.15 : 1;
    },
  };
}
