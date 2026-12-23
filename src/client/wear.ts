import { Graphics } from "pixi.js";
import { PRIZED, TOP_GRADE, type Copy } from "../shared/grading.js";
import { COLORS, label } from "./theme.js";

const W = 300, H = 416;
/** Different places for the same amount of wear. */
export const WEAR_LOOKS = 6;

const PAPER = 0xf6ead6, COFFEE = 0x6b3a1c, SHADE = 0x120b1c;

/** What a grade below 10 did to a card, over its picture: each grade down adds something you can point at. */
export function drawWear(grade: number, look: number): Graphics {
  const g = new Graphics();
  let seed = grade * 7919 + look * 104729 + 17;
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed >> 8) % 10000 / 10000; };
  for (let i = 0; i < 5; i++) { random(); }
  const between = (a: number, b: number) => a + (b - a) * random();
  const lost = TOP_GRADE - grade;
  if (lost <= 0) { return g; }
  const corners = [[0, 0, 1, 1], [W, 0, -1, 1], [W, H, -1, -1], [0, H, 1, -1]];
  const first = Math.floor(random() * 4);

  // 4 and below: a coffee ring from the café
  if (lost >= 6) {
    const x = between(70, 230), y = between(90, 190), r = between(52, 66);
    g.circle(x, y, r).fill({ color: COFFEE, alpha: 0.16 }).circle(x, y, r).stroke({ width: 9, color: COFFEE, alpha: 0.62 }).arc(x, y, r + 5, 0.4, 2.6).stroke({ width: 4, color: COFFEE, alpha: 0.5 });
    if (lost >= 8) { for (let i = 0; i < 6; i++) { g.circle(x + between(-100, 100), y + between(-60, 110), between(3, 9)).fill({ color: COFFEE, alpha: 0.5 }); } }
  }
  // 1: dirt all over
  if (lost >= 9) { g.rect(0, 0, W, H).fill({ color: 0x4a3520, alpha: 0.3 }); }

  // 7 and below: scratches, short of the middle of the text
  const scratches = [0, 0, 0, 1, 3, 4, 5, 6, 8, 10][lost];
  for (let i = 0; i < scratches; i++) {
    const x = between(30, 230), y = between(60, 250), angle = between(-0.9, 0.9) + (i % 3 ? 0 : 1.2), length = between(50, 80 + lost * 9);
    const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
    g.moveTo(x + 1.5, y + 2).lineTo(x + dx + 1.5, y + dy + 2).stroke({ width: 2.5, color: SHADE, alpha: 0.5 });
    g.moveTo(x, y).lineTo(x + dx, y + dy).stroke({ width: 1.6 + lost * 0.12, color: 0xffffff, alpha: 0.8 });
  }

  // 3 and below: folded once, and once more
  for (let i = 0; i < lost - 6; i++) {
    const y = i ? between(290, 330) : between(150, 220), lean = between(-60, 60);
    const at = (x: number) => y + (lean * x) / W + Math.sin(x * 0.09 + i) * 2.5;
    const line = (off: number) => { g.moveTo(0, at(0) + off); for (let x = 25; x <= W; x += 25) { g.lineTo(x, at(x) + off); } };
    line(5); g.stroke({ width: 8, color: SHADE, alpha: 0.4 });
    line(0); g.stroke({ width: 3.5, color: PAPER, alpha: i > 1 ? 0.5 : 0.95 });
  }
  // 5 and below: a corner that was bent
  if (lost >= 5) {
    const [x, y, sx, sy] = corners[(first + 2) % 4], size = between(48, 60) + lost * 2;
    g.poly([x, y, x + sx * size, y, x, y + sy * size]).fill({ color: SHADE, alpha: 0.28 });
    g.moveTo(x + sx * size, y).lineTo(x, y + sy * size).stroke({ width: 4, color: PAPER, alpha: 0.9 });
  }

  // edges: nicks down to the paper
  const nicks = [0, 1, 4, 8, 12, 16, 20, 26, 32, 40][lost];
  for (let i = 0; i < nicks; i++) {
    const side = Math.floor(random() * 4), long = between(5, 10 + lost * 3), deep = between(2.5, 4 + lost * 0.8);
    const at = between(26, (side % 2 ? H : W) - 26 - long);
    const p = side === 0 ? [at, 0, at + long, 0, at + long * 0.6, deep] : side === 2 ? [at, H, at + long, H, at + long * 0.4, H - deep]
      : side === 1 ? [W, at, W, at + long, W - deep, at + long * 0.5] : [0, at, 0, at + long, deep, at + long * 0.6];
    g.poly(p).fill({ color: PAPER, alpha: 0.95 });
  }
  // corners: rubbed white, one on a 9, all of them from 7 on
  corners.forEach(([x, y, sx, sy], i) => {
    if ((i - first + 4) % 4 >= Math.min(4, lost * 2 - 1)) { return; }
    const size = 1 + lost * 2.8 + between(0, 3), start = 12 + size;
    // the card's corner is round, which the mask takes care of
    g.moveTo(x + sx * start, y).lineTo(x, y).lineTo(x, y + sy * start)
      .quadraticCurveTo(x + sx * (7 + size), y + sy * (7 + size), x + sx * start, y).fill({ color: PAPER, alpha: 0.95 });
  });

  // 2 and below: torn at the side, and on a 1 taped together again
  if (lost >= 8) {
    const side = look % 2, x = side ? W : 0, s = side ? -1 : 1, y = between(180, 225);
    const torn = [x, y - 13, x + s * 34, y - 5, x + s * 62, y - 9, x + s * 88, y + 3, x + s * 52, y + 9, x + s * 26, y + 7, x, y + 16];
    g.poly(torn).fill(COLORS.space).stroke({ width: 5, color: PAPER });
  }
  if (lost >= 9) {
    const x = look % 2 ? W - 62 : 62, y = 206;
    g.poly([x - 66, y - 34, x + 58, y - 52, x + 66, y - 8, x - 58, y + 12]).fill({ color: 0xf3e2a8, alpha: 0.5 }).stroke({ width: 2, color: 0xfff6d8, alpha: 0.6 });
  }
  return g;
}

/** Gold for a 10, teal for what else the cashier shows off, plain for the rest. */
export const gradeColor = (grade: number) => (grade === TOP_GRADE ? 0xffd166 : grade >= PRIZED ? COLORS.teal : 0xb9aed0);

/** How far a graded card's case sticks out on each side. */
export const CASE_EDGE = 32;
/** The clear case around a graded card, around its middle, with the grade on top. */
export function drawCase({ grade }: Copy): Graphics {
  const color = gradeColor(grade), x = -W / 2 - 13, y = -H / 2 - 13;
  const g = new Graphics();
  g.roundRect(x, y, W + 26, H + 26, 26).stroke({ width: 13, color: 0xffffff, alpha: 0.2 });
  g.roundRect(x - 5, y - 5, W + 36, H + 36, 30).stroke({ width: grade === TOP_GRADE ? 7 : 4, color });
  g.poly([-20, -H / 2, 40, -H / 2, -70, H / 2, -130, H / 2]).fill({ color: 0xffffff, alpha: grade === TOP_GRADE ? 0.12 : 0.05 });
  const width = grade === TOP_GRADE ? 156 : 92;
  g.roundRect(-width / 2, y - 15, width, 54, 16).fill(COLORS.panel).stroke({ width: 5, color });
  if (grade === TOP_GRADE) { for (const s of [-1, 1]) { g.star(s * 52, y + 12, 5, 16, 7).fill(color); } }
  const number = label(String(grade), 42, { fontWeight: "900", fill: color });
  number.anchor.set(0.5);
  number.position.set(0, y + 12);
  g.addChild(number);
  return g;
}
