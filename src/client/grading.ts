import { Container, Graphics } from "pixi.js";
import { sellPrice } from "../shared/collection.js";
import { PRIZED, TOP_GRADE, gradeName } from "../shared/grading.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt } from "./cardArt.js";
import { audio } from "./sound.js";
import { COLORS, label } from "./theme.js";
import { gradeColor } from "./wear.js";
import { touchZoom } from "./screen.js";
import { Button } from "./widgets.js";

/** What the server answers: the copy, what it was and what it is now. */
export interface Graded { card: string; id: number; from: number; grade: number; }

/** Seconds for the lens to pass, for each lamp up to what the card looks like, to hold the breath, and for each lamp of luck. */
const SCAN = 1.3, LAMP = 0.13, HOLD = 0.9, LUCK = 0.6;
const LAMP_GAP = 46;

interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: number; }

/** The moment a card gets its grade: ten lamps light up one by one, and maybe go on. */
export function createGrading(art: CardArt) {
  const root = new Container({ visible: false, eventMode: "static" });
  root.on("pointerdown", (e) => e.stopPropagation());
  const dim = new Graphics();
  const title = label("", 34, { fontWeight: "900" });
  title.anchor.set(0.5);
  const detail = label("", 19, { align: "center", lineHeight: 26 });
  detail.anchor.set(0.5, 0);
  const skip = label(matchMedia("(pointer: coarse)").matches ? "Tap to see the grade right away" : "Click to see the grade right away", 16, { fill: COLORS.muted });
  skip.anchor.set(0.5);
  const rays = new Graphics();
  const view = art.view();
  const beam = new Graphics();
  const lamps = new Graphics();
  const sparks = new Graphics({ eventMode: "none" });
  const done = new Button("Done", 220, 58, "primary", hide);
  root.addChild(dim, title, rays, view, beam, lamps, detail, skip, sparks, done);

  let result: Graded = null;
  let time = 0, lit = 0, settled = true, flash = 0;
  let size = { width: 1280, height: 720 }, scale = 0.7, pixels = 1;
  let flying: Spark[] = [];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const lampAt = (i: number) => ({ x: size.width / 2 + (i - 4.5) * LAMP_GAP, y: view.y + (CARD_HEIGHT / 2) * scale + 48 });
  function burst(x: number, y: number, color: number, count: number, force: number) {
    for (let i = 0; i < (calm ? count / 4 : count); i++) {
      const angle = Math.random() * Math.PI * 2, speed = force * (0.3 + Math.random());
      flying.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.6 + Math.random() * 0.5, color: Math.random() < 0.4 ? COLORS.text : color });
    }
  }
  /** When the lamps that luck adds start, whether there are any or not. */
  const luckAt = () => SCAN + result.from * LAMP + HOLD;
  function reached(): number {
    if (time < luckAt()) { return Math.max(0, Math.min(result.from, Math.floor((time - SCAN) / LAMP))); }
    return Math.min(result.grade, result.from + 1 + Math.floor((time - luckAt()) / LUCK));
  }
  function finish() {
    settled = true;
    audio.play("gradeCase");
    const { card, id, from, grade } = result;
    lit = grade;
    const copy = { id, grade, graded: true };
    view.show(card, copy);
    title.text = `Grade ${grade}: ${gradeName(grade)}${grade >= PRIZED ? "!" : ""}`;
    title.style.fill = gradeColor(grade);
    detail.text = `${grade > from ? `Better than it looked: up from ${from}!` : "Just what it looked like."} It keeps this grade forever\nThe cashier pays ${sellPrice(card, copy)} coins for it`;
    done.visible = true;
    skip.visible = false;
    layout(size.width, size.height);
    flash = 1;
    burst(view.x, view.y, gradeColor(grade), grade === TOP_GRADE ? 200 : grade >= PRIZED ? 90 : 24, grade === TOP_GRADE ? 900 : 460);
  }
  function hide() { root.visible = false; }
  // anywhere, because on a phone the card is most of the screen
  root.on("pointertap", () => { if (!settled) { finish(); } });

  // nothing shines through, because the screen below knows the grade already
  function layout(width: number, height: number, perUnit = pixels) {
    size = { width, height };
    pixels = perUnit;
    if (!root.visible) { return; }
    dim.clear().rect(0, 0, width, height).fill(COLORS.space);
    const zoom = touchZoom(width, height, perUnit);
    scale = Math.min(0.95 * zoom, (width * 0.76) / CARD_WIDTH, (height - 340 * zoom) / CARD_HEIGHT);
    title.position.set(width / 2, 50);
    view.position.set(width / 2, 108 + (CARD_HEIGHT / 2) * scale);
    detail.position.set(width / 2, lampAt(0).y + 34);
    detail.scale.set(1);
    detail.scale.set(Math.min(zoom, (width - 32) / detail.width));
    for (const each of [skip, done]) { each.scale.set(zoom); }
    done.position.set(width / 2 - 110 * zoom, height - 78 * zoom);
    skip.position.set(width / 2, height - 49 * zoom);
  }

  return {
    root,
    isOpen: () => root.visible,
    show(next: Graded) {
      result = next;
      time = lit = flash = 0;
      settled = false;
      flying = [];
      view.show(next.card, { id: next.id, grade: next.from, graded: false });
      title.text = "Let's have a look…";
      title.style.fill = COLORS.text;
      detail.text = "";
      done.visible = false;
      skip.visible = true;
      root.visible = true;
      audio.play("gradeScan", { delay: 0.2 });
      layout(size.width, size.height);
    },
    /** What Space and Escape do: straight to the grade, then close. */
    press() { if (settled) { hide(); } else { finish(); } },
    layout,
    tick(dt: number) {
      if (!root.visible) { return; }
      time += dt;
      if (!settled) {
        const now = reached();
        if (now > lit) {
          lit = now;
          const lamp = lampAt(lit - 1), lucky = lit > result.from;
          burst(lamp.x, lamp.y, gradeColor(lit), lucky ? 50 : 5, lucky ? 420 : 130);
          if (lucky) { title.text = "It's even better!"; } else if (lit === result.from) { title.text = "And…"; }
        }
        if (time > luckAt() + (result.grade - result.from) * LUCK) { finish(); }
      }
      flash = Math.max(0, flash - dt * 2);
      const w = CARD_WIDTH * scale, h = CARD_HEIGHT * scale;
      view.scale.set(scale * (1 + (calm ? 0 : Math.sin(flash * Math.PI) * 0.08)));
      beam.clear();
      if (!settled && time < SCAN) {
        const y = view.y - (h / 2) * Math.cos((time / SCAN) * Math.PI * 2);
        beam.rect(view.x - w / 2 - 14, y - 16, w + 28, 32).fill({ color: COLORS.teal, alpha: 0.2 }).rect(view.x - w / 2 - 14, y - 2, w + 28, 4).fill(COLORS.teal);
      }
      lamps.clear();
      for (let i = 0; i < TOP_GRADE; i++) {
        const { x, y } = lampAt(i), on = i < lit, color = gradeColor(i + 1);
        if (on) { lamps.circle(x, y, 19).fill({ color, alpha: 0.25 }); }
        if (i === TOP_GRADE - 1) { lamps.star(x, y, 5, 17, 8); } else { lamps.circle(x, y, 11); }
        lamps.fill(on ? color : COLORS.inset).stroke({ width: 2, color: on ? COLORS.text : COLORS.line });
      }
      rays.clear();
      if (settled && result.grade >= PRIZED) {
        const reach = h * 0.95;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + (calm ? 0 : time * 0.25);
          rays.poly([view.x, view.y, view.x + Math.cos(a - 0.09) * reach, view.y + Math.sin(a - 0.09) * reach, view.x + Math.cos(a + 0.09) * reach, view.y + Math.sin(a + 0.09) * reach]);
        }
        rays.fill({ color: gradeColor(result.grade), alpha: result.grade === TOP_GRADE ? 0.45 : 0.22 });
      }
      sparks.clear();
      flying = flying.filter((s) => (s.life -= dt) > 0);
      for (const s of flying) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;
        s.vx *= 1 - 1.5 * dt;
        sparks.star(s.x, s.y, 4, 8, 2.5).fill({ color: s.color, alpha: Math.min(1, s.life * 2.5) });
      }
    },
  };
}
