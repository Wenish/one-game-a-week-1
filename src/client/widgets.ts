import { Container, Graphics, type Text } from "pixi.js";
import { audio } from "./sound.js";
import { COLORS, label } from "./theme.js";

export interface Tip { title: string; text: string; }

/** One tooltip for the whole game: rules live here, so screens stay short. */
export function createTooltip(layer: Container, bounds: () => { width: number; height: number }) {
  const root = new Container({ visible: false, eventMode: "none" });
  const back = new Graphics();
  const title = label("", 19, { fill: COLORS.lamp, fontWeight: "800" });
  const body = label("", 16, { fontWeight: "600", wordWrap: true, wordWrapWidth: 300, lineHeight: 22 });
  title.position.set(16, 12);
  body.position.set(16, 40);
  root.addChild(back, title, body);
  layer.addChild(root);
  let owner: Container | null = null;

  const hide = () => { owner = null; root.visible = false; };
  return {
    attach(target: Container, tip: () => Tip | null) {
      target.eventMode = "static";
      target.on("pointerover", () => {
        const content = tip();
        if (!content) { return; }
        owner = target;
        title.text = content.title;
        body.text = content.text;
        const width = Math.max(title.width, body.width) + 32;
        const height = body.height + 54;
        back.clear().roundRect(0, 0, width, height, 14).fill({ color: COLORS.panel, alpha: 0.97 }).stroke({ width: 2, color: COLORS.line });
        const box = target.getBounds();
        const topLeft = layer.toLocal({ x: box.x, y: box.y });
        const bottomRight = layer.toLocal({ x: box.x + box.width, y: box.y + box.height });
        const { width: w } = bounds();
        const below = topLeft.y - height - 10 < 8;
        root.position.set(
          Math.max(12, Math.min(w - width - 12, (topLeft.x + bottomRight.x - width) / 2)),
          below ? bottomRight.y + 10 : topLeft.y - height - 10,
        );
        root.visible = true;
      });
      target.on("pointerout", () => { if (owner === target) { hide(); } });
    },
    hide,
  };
}
export type Tooltip = ReturnType<typeof createTooltip>;

/** Primary is the one thing to do on a screen. Everything else is quiet. */
export type ButtonKind = "primary" | "quiet";

export class Button extends Container {
  private back = new Graphics();
  private text: Text;
  private hovered = false;
  private kind: ButtonKind;
  enabled = true;

  constructor(text: string, private w: number, private h: number, kind: ButtonKind, onPress: () => void) {
    super();
    this.kind = kind;
    this.text = label(text, kind === "primary" ? h * 0.42 : h * 0.38, { fontWeight: "800" });
    this.text.anchor.set(0.5);
    this.text.position.set(w / 2, h / 2);
    this.addChild(this.back, this.text);
    this.eventMode = "static";
    this.on("pointerover", () => { this.hovered = true; this.redraw(); if (this.enabled) { audio.play("hover"); } });
    this.on("pointerout", () => { this.hovered = false; this.redraw(); });
    this.on("pointerdown", (e) => e.stopPropagation());
    this.on("pointertap", () => { audio.play(this.enabled ? "click" : "error"); if (this.enabled) { onPress(); } });
    this.fit();
    this.redraw();
  }

  private fit() {
    this.text.scale.set(1);
    this.text.scale.set(Math.min(1, (this.w - 28) / this.text.width));
  }

  resize(width: number) {
    if (this.w === width) { return; }
    this.w = width;
    this.text.x = width / 2;
    this.fit();
    this.redraw();
  }

  set(text: string, enabled = true, kind = this.kind) {
    if (this.text.text === text && this.enabled === enabled && this.kind === kind) { return; }
    this.text.text = text;
    this.fit();
    this.enabled = enabled;
    this.kind = kind;
    this.redraw();
  }

  private redraw() {
    const { back, w, h, enabled, hovered } = this;
    const primary = this.kind === "primary" && enabled;
    this.cursor = enabled ? "pointer" : "default";
    this.text.style.fill = primary ? 0x2a1a20 : enabled ? COLORS.text : COLORS.muted;
    back.clear();
    if (primary) {
      back.roundRect(0, 4, w, h, h * 0.36).fill(0x9a6230);
      back.roundRect(0, hovered ? 1 : 0, w, h, h * 0.36).fill(hovered ? 0xffcb8c : COLORS.lamp);
    } else {
      back.roundRect(0, 0, w, h, h * 0.36).fill({ color: hovered && enabled ? 0x3a2c50 : COLORS.panel, alpha: 0.88 })
        .stroke({ width: 2, color: COLORS.line });
    }
  }
}

/** Opens the volumes. */
export function soundButton(size: number, onPress: () => void): Button {
  const button = new Button("", size, size, "quiet", onPress);
  button.addChild(new Graphics({ x: size / 2 - 2, y: size / 2 }).poly([-11, -4, -6, -4, 0, -10, 0, 10, -6, 4, -11, 4]).fill(COLORS.text)
    .arc(1, 0, 6, -0.9, 0.9).stroke({ width: 2.5, color: COLORS.text, cap: "round" })
    .moveTo(1 + 11 * Math.cos(0.9), -11 * Math.sin(0.9)).arc(1, 0, 11, -0.9, 0.9).stroke({ width: 2.5, color: COLORS.text, cap: "round" }));
  return button;
}

export function panel(width: number, height: number): Graphics {
  return new Graphics().roundRect(0, 0, width, height, 24).fill({ color: COLORS.panel, alpha: 0.92 }).stroke({ width: 2, color: COLORS.line });
}
