import { Container, Graphics } from "pixi.js";
import { KEYWORDS, PLANETS, PLANET_IDS, ruleText, type PlanetId } from "../shared/cards.js";
import { COLORS, label } from "./theme.js";
import { Button, panel, type Tooltip } from "./widgets.js";

const TILE = { width: 172, height: 188, gap: 16 };

function drawPlanet(g: Graphics, id: PlanetId, x: number, y: number, r: number) {
  const { color } = PLANETS[id];
  g.circle(x, y, r).fill(color);
  g.ellipse(x - r * 0.05, y - r * 0.3, r * 0.82, r * 0.14).fill({ color: 0xffffff, alpha: 0.28 });
  g.ellipse(x + r * 0.1, y + r * 0.28, r * 0.84, r * 0.17).fill({ color: 0x000000, alpha: 0.18 });
  g.circle(x - r * 0.38, y - r * 0.42, r * 0.15).fill({ color: 0xffffff, alpha: 0.65 });
  if (id === "vitrix" || id === "nocthra") {
    g.ellipse(x, y, r * 1.45, r * 0.32).stroke({ width: 4, color: 0xfff3e0, alpha: 0.7 });
  }
}

/** Title, planet picker and Play; then the short wait for an opponent. */
export function createMenu(tooltip: Tooltip, onPlay: (planets: PlanetId[]) => void, onCancel: () => void) {
  const root = new Container();
  const title = label("Moonhold Café", 74, { fontWeight: "900", dropShadow: { color: COLORS.pink, blur: 18, distance: 0, alpha: 0.9 } });
  title.anchor.set(0.5);
  const tagline = label("Capture two moons over coffee. First to 8 points wins.", 21, { fontWeight: "600", dropShadow: { color: 0x000000, blur: 6, distance: 0, alpha: 0.8 } });
  tagline.anchor.set(0.5);
  root.addChild(title, tagline);

  // --- picking planets ---
  let picked: PlanetId[] = [];
  const picker = new Container();
  const width = TILE.width * 4 + TILE.gap * 3 + 48;
  const heading = label("Pick two planets for your deck", 19, { fill: COLORS.muted });
  heading.anchor.set(0.5);
  heading.position.set(width / 2, 30);
  picker.addChild(panel(width, 366), heading);
  const play = new Button("Play", 300, 68, "primary", () => onPlay(picked));
  play.position.set(width / 2 - 150, 268);

  const tiles = PLANET_IDS.map((id, i) => {
    const tile = new Container({ cursor: "pointer" });
    const back = new Graphics();
    const art = new Graphics();
    drawPlanet(art, id, TILE.width / 2, 66, 42);
    const name = label(PLANETS[id].name, 22, { fontWeight: "800" });
    const keyword = label(KEYWORDS[PLANETS[id].keyword].name, 16, { fill: COLORS.muted });
    for (const [text, y] of [[name, 134], [keyword, 161]] as const) {
      text.anchor.set(0.5);
      text.position.set(TILE.width / 2, y);
    }
    tile.addChild(back, art, name, keyword);
    tile.position.set(24 + i * (TILE.width + TILE.gap), 56);
    tooltip.attach(tile, () => {
      const { name, style, keyword } = PLANETS[id];
      return { title: name, text: `${style}\n${KEYWORDS[keyword].name}. ${ruleText(KEYWORDS[keyword])}` };
    });
    tile.on("pointertap", () => {
      picked = picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id].slice(-2);
      redraw();
    });
    picker.addChild(tile);
    return { id, back };
  });
  picker.addChild(play);

  function redraw() {
    for (const { id, back } of tiles) {
      const on = picked.includes(id);
      back.clear().roundRect(0, 0, TILE.width, TILE.height, 18)
        .fill({ color: on ? PLANETS[id].color : 0x2a2040, alpha: on ? 0.3 : 0.9 })
        .stroke({ width: on ? 4 : 2, color: on ? PLANETS[id].color : COLORS.line });
    }
    play.set(picked.length === 2 ? "Play" : picked.length === 1 ? "Play + a random one" : "Play a random pair");
  }
  redraw();

  // --- waiting ---
  const waiting = new Container({ visible: false });
  const status = label("", 28, { fontWeight: "800" });
  const detail = label("", 18, { fill: COLORS.muted });
  for (const [text, y] of [[status, 56], [detail, 98]] as const) {
    text.anchor.set(0.5);
    text.position.set(230, y);
  }
  const cancel = new Button("Cancel", 150, 48, "quiet", onCancel);
  cancel.position.set(155, 134);
  waiting.addChild(panel(460, 210), status, detail, cancel);
  root.addChild(picker, waiting);

  return {
    root,
    /** The primary action, for Enter and Space. */
    press: () => { if (picker.visible) { onPlay(picked); } },
    showPicker() { picker.visible = true; waiting.visible = false; },
    showWaiting(heading: string, text: string) {
      picker.visible = false;
      waiting.visible = true;
      status.text = heading;
      detail.text = text;
      tooltip.hide();
    },
    layout(w: number, h: number) {
      title.position.set(w / 2, h * 0.16);
      tagline.position.set(w / 2, h * 0.16 + 60);
      const fit = Math.min(1, (w - 24) / width);
      picker.scale.set(fit);
      picker.position.set((w - width * fit) / 2, Math.min(h - 366 * fit - 24, h * 0.42));
      waiting.position.set((w - 460) / 2, h * 0.5);
      title.scale.set(Math.min(1, (w - 40) / 560));
      tagline.scale.set(Math.min(1, (w - 40) / 560));
    },
  };
}
