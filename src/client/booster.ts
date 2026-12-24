import { Container, FillGradient, Graphics } from "pixi.js";
import { CARDS, PLANETS, PLANET_IDS, colorOf } from "../shared/cards.js";
import type { BoosterKind, Pull } from "../shared/collection.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt } from "./cardArt.js";
import { drawPlanet } from "./menu.js";
import { audio } from "./sound.js";
import { PALETTE, mixColor } from "./style.js";
import { COLORS, label } from "./theme.js";
import { shapeOf, touchZoom } from "./screen.js";
import { Button } from "./widgets.js";

const PACK = { width: 250, height: 350 };
const FLIP_SECONDS = 0.38;
/** The glow around a super rare. */
const VOID = COLORS.violet;

const packColor = (kind: BoosterKind) => (kind === "energy" ? COLORS.lamp : PLANETS[kind].color);

const nights = new Map<number, FillGradient>();
/** Deep space that glows in one color towards the horizon. */
function night(color: number): FillGradient {
  if (!nights.has(color)) {
    nights.set(color, new FillGradient({
      type: "linear", start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local",
      colorStops: [[0, PALETTE.void], [0.45, mixColor(PALETTE.space, color, 0.22)], [0.78, mixColor(PALETTE.plum, color, 0.55)], [1, mixColor(PALETTE.void, color, 0.2)]].map(([offset, tone]) => ({ offset, color: tone })),
    }));
  }
  return nights.get(color);
}

/** A booster's wrapper, around its middle. */
export function drawPack(g: Graphics, kind: BoosterKind, scale = 1) {
  const color = packColor(kind);
  const w = PACK.width * scale, h = PACK.height * scale, crimp = 22 * scale;
  g.roundRect(-w / 2, -h / 2, w, h, 10 * scale).fill(COLORS.inset);
  g.rect(-w / 2, -h / 2 + crimp, w, h - crimp * 2).fill(night(color));
  // rocks at the bottom, lit from behind
  g.poly([-125, 153, -125, 92, -104, 70, -82, 96, -58, 84, -34, 112, 4, 122, 40, 104, 62, 78, 88, 98, 108, 64, 125, 86, 125, 153].map((v) => v * scale)).fill({ color: PALETTE.void, alpha: 0.82 });
  g.moveTo(-125 * scale, 92 * scale);
  for (const [x, y] of [[-104, 70], [-82, 96], [-58, 84], [-34, 112], [4, 122], [40, 104], [62, 78], [88, 98], [108, 64], [125, 86]]) { g.lineTo(x * scale, y * scale); }
  g.stroke({ width: 2 * scale, color, alpha: 0.7 });
  g.roundRect(-w / 2, -h / 2, w, h, 10 * scale).stroke({ width: 4 * scale, color });
  for (const y of [-h / 2 + crimp / 2, h / 2 - crimp / 2]) {
    for (let x = -w / 2 + 10 * scale; x < w / 2 - 4 * scale; x += 11 * scale) { g.rect(x, y - crimp * 0.32, 4 * scale, crimp * 0.64).fill({ color, alpha: 0.8 }); }
  }
  for (const [x, y, r] of [[-86, -96, 4], [78, -112, 6], [96, 40, 4], [-94, 62, 6], [-46, 118, 4], [60, 108, 5]]) { g.star(x * scale, y * scale, 4, r * 2 * scale, r * 0.7 * scale).fill(COLORS.text); }
  if (kind === "energy") {
    // all four planets around a spark
    g.circle(0, -8 * scale, 64 * scale).stroke({ width: 4 * scale, color, alpha: 0.7 });
    g.star(0, -8 * scale, 4, 46 * scale, 15 * scale).fill(color).star(0, -8 * scale, 4, 24 * scale, 9 * scale).fill(COLORS.text);
    PLANET_IDS.forEach((id, i) => drawPlanet(g, id, [-46, 46, -46, 46][i] * scale, ([-46, -46, 46, 46][i] - 8) * scale, 25 * scale, 4 * scale));
  } else {
    drawPlanet(g, kind, 0, -8 * scale, 66 * scale, 9 * scale);
  }
  g.poly([-w / 2 + 26 * scale, -h / 2 + crimp, -w / 2 + 66 * scale, -h / 2 + crimp, w / 2 - 80 * scale, h / 2 - crimp, w / 2 - 120 * scale, h / 2 - crimp]).fill({ color: 0xffffff, alpha: 0.09 });
}

/** Where the two circles of the crescent on a card back meet, and the angles they meet at. */
const MOON = { x: 48.06, y: 56.27, out: 0.864, in: 1.326 };
function cardBack(kind: BoosterKind, glow: number | null) {
  const g = new Graphics();
  if (glow !== null) { for (let i = 3; i > 0; i--) { g.roundRect(-CARD_WIDTH / 2 - i * 9, -CARD_HEIGHT / 2 - i * 9, CARD_WIDTH + i * 18, CARD_HEIGHT + i * 18, 24 + i * 9).fill({ color: glow, alpha: 0.2 }); } }
  g.roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24).fill(night(COLORS.violet)).stroke({ width: 7, color: packColor(kind), alignment: 1 });
  for (const [x, y, r] of [[-92, -140, 4], [84, -118, 6], [104, 62, 4], [-100, 88, 6], [-42, 146, 4], [66, 132, 5]]) { g.star(x, y, 4, r * 2, r * 0.6).fill({ color: COLORS.text, alpha: 0.7 }); }
  g.roundRect(-CARD_WIDTH / 2 + 24, -CARD_HEIGHT / 2 + 24, CARD_WIDTH - 48, CARD_HEIGHT - 48, 14).stroke({ width: 3, color: COLORS.line });
  for (const [r, alpha] of [[116, 0.05], [98, 0.08], [84, 0.12]]) { g.circle(0, 0, r).fill({ color: COLORS.lamp, alpha }); }
  g.moveTo(MOON.x, -MOON.y).arc(0, 0, 74, -MOON.out, MOON.out, true).arc(34, 0, 58, MOON.in, -MOON.in).fill(COLORS.lamp).star(40, 0, 5, 20, 9).fill(COLORS.lamp);
  return g;
}

interface Slot { card: string; root: Container; back: Graphics; front: Container; badge: Container; flip: number; turned: boolean; hovered: boolean; }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: number; size: number; }

/** Opening a booster: tear the pack, then turn its cards over one by one, the rare last. */
export function createBooster(art: CardArt, actions: { again(kind: BoosterKind): void; turned(): void; done(): void }) {
  const root = new Container({ visible: false, eventMode: "static" });
  root.on("pointerdown", (e) => e.stopPropagation());
  const dim = new Graphics();
  const title = label("", 32, { fontWeight: "900" });
  title.anchor.set(0.5);
  const rays = new Graphics({ visible: false });
  const pack = new Graphics({ eventMode: "static", cursor: "pointer" });
  const cards = new Container();
  const sparks = new Graphics({ eventMode: "none" });
  const again = new Button("Open another", 260, 60, "primary", () => { if (kind) { actions.again(kind); } });
  const done = new Button("Done", 180, 48, "quiet", () => { hide(); actions.done(); });
  root.addChild(dim, title, rays, pack, cards, sparks, again, done);

  let kind: BoosterKind | null = null;
  let slots: Slot[] = [];
  let flying: Spark[] = [];
  let sealed = true;
  let more = false;
  let time = 0;
  /** Counts down from 1 as the wrapper bursts. */
  let tear = 0;
  let size = { width: 1280, height: 720 }, pixels = 1;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function burst(x: number, y: number, color: number, count: number, force: number) {
    for (let i = 0; i < (calm ? count / 4 : count); i++) {
      const angle = Math.random() * Math.PI * 2, speed = force * (0.3 + Math.random());
      flying.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.6 + Math.random() * 0.5, color: Math.random() < 0.4 ? COLORS.text : color, size: 2 + Math.random() * 5 });
    }
  }
  function open() {
    if (!sealed) { return; }
    sealed = false;
    tear = 1;
    audio.play("foilRip");
    burst(size.width / 2, size.height * 0.46, packColor(kind), 60, 420);
    title.text = "Turn them over";
  }
  function turn(slot: Slot) {
    if (slot.turned) { return; }
    slot.turned = true;
    const { rarity } = CARDS[slot.card];
    audio.play("cardFlip");
    if (rarity !== "common") { audio.play(rarity === "super" ? "revealSuper" : rarity === "rare" ? "revealRare" : "revealUncommon", { delay: FLIP_SECONDS / 2 }); }
    const color = rarity === "common" ? COLORS.text : rarity === "super" ? VOID : colorOf(CARDS[slot.card]);
    if (rarity === "super") { title.text = "A super rare!"; burst(slot.root.x, slot.root.y, COLORS.lamp, 160, 900); }
    burst(slot.root.x, slot.root.y, color, rarity === "super" ? 160 : rarity === "rare" ? 90 : rarity === "uncommon" ? 26 : 8, rarity === "super" || rarity === "rare" ? 560 : 260);
    if (slots.every((s) => s.turned)) {
      if (rarity !== "super") { title.text = "Yours! Does one look good enough to be graded?"; }
      actions.turned();
      buttons();
    }
  }
  function buttons() {
    const all = !sealed && slots.every((s) => s.turned);
    again.visible = all && more;
    done.visible = all;
    done.set("Done", true, more ? "quiet" : "primary");
    layout(size.width, size.height);
  }
  function hide() { root.visible = false; }
  function fitTitle() { title.scale.set(1); title.scale.set(Math.min(1, (size.width - 32) / title.width)); }
  pack.on("pointertap", open);

  function layout(width: number, height: number, scale = pixels) {
    size = { width, height };
    pixels = scale;
    if (!root.visible) { return; }
    dim.clear().rect(0, 0, width, height).fill({ color: COLORS.space, alpha: 0.86 });
    title.position.set(width / 2, Math.max(36, height * 0.09));
    pack.position.set(width / 2, height * 0.46);
    // all in a row, or three over two (two over one) where it's narrow
    const top = Math.ceil(slots.length / 2);
    const rows = width > height ? [slots.length] : [top, slots.length - top];
    const room = height * 0.7 - 20;
    const fit = Math.min(0.72, (width - 40) / rows[0] / (CARD_WIDTH + 26), room / rows.length / (CARD_HEIGHT + 60));
    let i = 0;
    rows.forEach((count, row) => {
      for (let n = 0; n < count; n++, i++) {
        const slot = slots[i];
        if (!slot) { continue; }
        slot.root.scale.set(fit);
        slot.root.position.set(width / 2 + (n - (count - 1) / 2) * (CARD_WIDTH + 26) * fit, height * 0.46 + (row - (rows.length - 1) / 2) * (CARD_HEIGHT + 60) * fit);
      }
    });
    const zoom = touchZoom(width, height, scale);
    for (const button of [again, done]) { button.scale.set(zoom); }
    // beside each other where there's no height for both
    const beside = shapeOf(width, height, scale) === "flat" && again.visible;
    again.position.set(width / 2 - (beside ? 226 : 130) * zoom, height - (beside ? 72 : 128) * zoom);
    done.position.set(width / 2 + (beside ? 46 : -90) * zoom, height - (beside ? 66 : 60) * zoom);
    fitTitle();
  }

  return {
    root,
    isOpen: () => root.visible,
    show(from: BoosterKind, pulls: Pull[], owned: Record<string, number>, canOpenMore: boolean) {
      for (const child of cards.removeChildren()) { child.destroy({ children: true }); }
      kind = from;
      more = canOpenMore;
      sealed = true;
      flying = [];
      tear = 0;
      title.text = from === "energy" ? "Energy booster" : `${PLANETS[from].name} booster`;
      pack.clear();
      drawPack(pack, from);
      slots = pulls.map(({ card, coins, copy: pulled }, i) => {
        const node = new Container({ eventMode: "static", cursor: "pointer" });
        const { rarity } = CARDS[card];
        const back = cardBack(from, rarity === "super" ? VOID : rarity === "rare" ? COLORS.lamp : null);
        const front = new Container({ visible: false });
        front.addChild(art.view(card, pulled));
        const badge = new Container({ visible: false, position: { x: 0, y: CARD_HEIGHT / 2 + 26 } });
        // the same card can come twice in one booster
        const copy = (owned[card] ?? 0) - pulls.slice(i + 1).filter((later) => later.card === card && !later.coins).length;
        const text = label(coins ? `Spare: +${coins} coins` : copy > 1 ? `Copy ${copy}` : "New!", 30, { fontWeight: "900", fill: coins ? COLORS.lamp : copy > 1 ? COLORS.text : COLORS.teal });
        text.anchor.set(0.5);
        badge.addChild(new Graphics().roundRect(-text.width / 2 - 20, -24, text.width + 40, 48, 24).fill(COLORS.panel).stroke({ width: 3, color: COLORS.line }), text);
        node.addChild(back, front, badge);
        const slot: Slot = { card, root: node, back, front, badge, flip: 0, turned: false, hovered: false };
        node.on("pointertap", () => turn(slot));
        node.on("pointerover", () => { slot.hovered = true; if (slot.turned) { cards.setChildIndex(node, slots.length - 1); } });
        node.on("pointerout", () => { slot.hovered = false; });
        cards.addChild(node);
        return slot;
      });
      root.visible = true;
      buttons();
      layout(size.width, size.height);
    },
    hide,
    /** What Space does: open it, turn the next card, then the main button. */
    press() {
      if (sealed) { return open(); }
      const next = slots.find((s) => !s.turned);
      if (next) { turn(next); } else if (more) { actions.again(kind); } else { hide(); actions.done(); }
    },
    layout,
    tick(dt: number) {
      if (!root.visible) { return; }
      time += dt;
      tear = Math.max(0, tear - dt * 3.5);
      pack.visible = sealed || tear > 0;
      pack.alpha = sealed ? 1 : tear;
      pack.scale.set(sealed ? 1 + Math.sin(time * 3) * (calm ? 0 : 0.015) : 1 + (1 - tear) * 0.5);
      pack.rotation = sealed && !calm ? Math.sin(time * 1.7) * 0.025 : 0;
      cards.visible = !sealed;
      cards.alpha = 1 - tear;
      rays.visible = false;
      for (const slot of slots) {
        if (slot.turned) { slot.flip = Math.min(1, slot.flip + dt / FLIP_SECONDS); }
        const { flip, front, back, badge, root: node } = slot;
        const wide = Math.abs(Math.cos(flip * Math.PI));
        front.visible = flip > 0.5;
        back.visible = !front.visible;
        const grown = slot.hovered ? 1.05 : 1;
        front.scale.set(Math.max(0.02, wide) * grown, grown);
        back.scale.set(Math.max(0.02, wide) * grown, grown);
        badge.visible = flip === 1;
        const { rarity } = CARDS[slot.card];
        if (front.visible && (rarity === "rare" || rarity === "super")) {
          rays.visible = true;
          rays.clear();
          const reach = CARD_HEIGHT * node.scale.y * 1.15;
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2 + (calm ? 0 : time * 0.25);
            rays.poly([node.x, node.y, node.x + Math.cos(a - 0.09) * reach, node.y + Math.sin(a - 0.09) * reach, node.x + Math.cos(a + 0.09) * reach, node.y + Math.sin(a + 0.09) * reach]);
          }
          rays.fill({ color: rarity === "super" ? VOID : colorOf(CARDS[slot.card]), alpha: rarity === "super" ? 0.45 : 0.26 });
        }
      }
      sparks.clear();
      flying = flying.filter((s) => (s.life -= dt) > 0);
      for (const s of flying) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;
        s.vx *= 1 - 1.5 * dt;
        sparks.star(s.x, s.y, 4, s.size * 1.6, s.size * 0.5).fill({ color: s.color, alpha: Math.min(1, s.life * 2.5) });
      }
    },
  };
}
