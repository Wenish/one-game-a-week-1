import type { Graphics } from "pixi.js";
import type { Century } from "../shared/cards.js";

/**
 * The sign of each century, for the bottom left corner of its cards and wherever a century is picked. Drawn in one color as
 * a solid shape, because it's only about 9 pixels large on a card in the hand. A new century needs one here.
 * Each is drawn in a box from -10 to 10. `ink` is for what's cut out of it: the color behind.
 */
type Pen = {
  poly(points: number[], cut?: boolean): void;
  dot(x: number, y: number, r: number, cut?: boolean, ry?: number): void;
  line(points: number[], width: number, cut?: boolean): void;
  /** Part of a circle, in radians from the right and clockwise. */
  arc(x: number, y: number, r: number, from: number, to: number, width: number, cut?: boolean): void;
};

const SYMBOLS: Record<Century, (pen: Pen) => void> = {
  // the café opens: a mug with a moon rising out of it
  1: ({ poly, dot, line, arc }) => {
    dot(-1.6, -4.4, 5.4);
    dot(0.8, -6.2, 4.4, true);
    line([-9, 0.2, 6, 0.2], 3.4, true);
    poly([-9, 1.6, 6, 1.6, 5, 8, 3, 9.6, -6, 9.6, -8, 8]);
    arc(5.6, 4.9, 3, -1.1, 1.5, 2);
  },
  // more from the four planets: one with a ring
  2: ({ dot, line }) => {
    // the ring passes behind it at the top and in front of it at the bottom
    const ring = (from: number, to: number) => Array.from({ length: 17 }, (_, i) => {
      const a = from + ((to - from) * i) / 16, x = Math.cos(a) * 10.4, y = Math.sin(a) * 3.4;
      return [x * 0.92 + y * 0.39, y * 0.92 - x * 0.39];
    }).flat();
    line(ring(0, Math.PI * 2), 1.9);
    dot(0, 0, 7.4, true);
    dot(0, 0, 6.2);
    line(ring(0.35, Math.PI - 0.35), 4.6, true);
    line(ring(-0.1, Math.PI + 0.1), 1.9);
  },
  // Power: a cut crystal
  3: ({ poly, line }) => {
    poly([-5, -8, 5, -8, 9.6, -2.4, 0, 9.6, -9.6, -2.4]);
    line([-9.6, -2.4, 9.6, -2.4], 1.6, true);
    line([-3.6, -2.4, 0, 9.6, 3.6, -2.4, 0, -8, -3.6, -2.4], 1.6, true);
  },
  // Actions: the bell on the counter, to ring whenever you like
  4: ({ poly, dot, arc }) => {
    dot(0, -7.4, 2.4);
    poly([-8.6, 4, -8, -0.6, -5.4, -4, 0, -5.6, 5.4, -4, 8, -0.6, 8.6, 4]);
    poly([-9.8, 6, 9.8, 6, 9.8, 9.2, -9.8, 9.2]);
    arc(0, 3.4, 5.2, -2.7, -1.9, 1.6, true);
  },
  // the travellers who came with the new telescope
  5: ({ poly, line }) => {
    poly([-9.8, 0.4, 5.4, -9.6, 9.8, -3, -7.4, 4.2]);
    line([2.2, -8.6, 6.4, -1.4], 1.6, true);
    line([-1, 1, -5.6, 9.6], 2.4);
    line([-1, 1, 4.6, 9.6], 2.4);
  },
  // Tricks: a wizard's hat
  6: ({ poly, dot, line }) => {
    poly([-6.4, 5.4, -1.6, -5, 5.6, -9.8, 3.6, -4.4, 6.4, 5.4]);
    line([-6, 2.6, 6, 2.6], 1.8, true);
    dot(0, 7, 9.9, false, 2.8);
  },
  // ninjas and samurai: a throwing star
  7: ({ poly, dot }) => {
    poly([0, -10, 3.4, -3.4, 10, 0, 3.4, 3.4, 0, 10, -3.4, 3.4, -10, 0, -3.4, -3.4]);
    dot(0, 0, 2.1, true);
  },
};

/** Draws a century's sign around (x, y), `size` wide. */
export function drawSetSymbol(g: Graphics, century: Century, x: number, y: number, size: number, color: number, ink: number): Graphics {
  const k = size / 20, tone = (cut?: boolean) => (cut ? ink : color);
  const put = (points: number[]) => points.map((value, i) => (i % 2 ? y : x) + value * k);
  SYMBOLS[century]({
    poly: (points, cut) => { g.poly(put(points)).fill(tone(cut)).poly(put(points)).stroke({ width: 0.9 * k, color: tone(cut), join: "round" }); },
    dot: (cx, cy, r, cut, ry = r) => { g.ellipse(x + cx * k, y + cy * k, r * k, ry * k).fill(tone(cut)); },
    line: (points, width, cut) => { g.poly(put(points), false).stroke({ width: width * k, color: tone(cut), cap: "round", join: "round" }); },
    arc: (cx, cy, r, from, to, width, cut) => {
      g.moveTo(x + (cx + Math.cos(from) * r) * k, y + (cy + Math.sin(from) * r) * k).arc(x + cx * k, y + cy * k, r * k, from, to).stroke({ width: width * k, color: tone(cut), cap: "round" });
    },
  });
  return g;
}
