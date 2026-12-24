import { DirectionalLight, View3D, type Container3D } from "@pixi/3d";
import { Container, FillGradient, Graphics, Mesh, Point, RenderTexture, Sprite, Texture, type Application } from "pixi.js";
import { CARDS, PLANETS, TRIGGERS, abilitiesOf, effectText, keywordName, recycled, type Card } from "../shared/cards.js";
import { TOP_GRADE, WEAR_LOOKS, type Copy } from "../shared/grading.js";
import { LEAN, createFoil, foilGeometry, hasFoil } from "./foil.js";
import { buildModel, hasModel } from "./models.js";
import { COLORS, label, term, termTags } from "./theme.js";
import { drawCase, drawWear } from "./wear.js";

/** Card pictures are drawn once at this size, then shown at any scale. */
export const CARD_WIDTH = 300;
export const CARD_HEIGHT = 416;

const mix = (a: number, b: number, t: number) =>
  [16, 8, 0].reduce((out, shift) => {
    const from = (a >> shift) & 255;
    return out | (Math.round(from + (((b >> shift) & 255) - from) * t) << shift);
  }, 0);

const gradient = (colors: number[], diagonal = false) => new FillGradient({
  type: "linear", start: { x: 0, y: 0 }, end: { x: diagonal ? 1 : 0, y: 1 }, textureSpace: "local",
  colorStops: colors.map((color, i) => ({ offset: i / (colors.length - 1), color })),
});

/** What each trick shows: layered shapes around (0, 0), about 160 wide. */
const TRICK_ART: Record<string, (g: Graphics) => void> = {
  "cindra-t2": (g) => {
    g.star(0, 0, 9, 78, 40).fill(0xff5a3c).star(0, 0, 9, 54, 28, 0.3).fill(0xffb866).circle(0, 0, 20).fill(0xfff3e0);
  },
  "cindra-t3": (g) => {
    g.ellipse(0, 52, 92, 26).fill(0x8a2a1e).ellipse(0, 48, 76, 18).fill(0xff5a3c).ellipse(-8, 46, 44, 9).fill(0xffb866);
    for (const [x, y, r] of [[-44, -8, 17], [2, -46, 24], [46, -14, 14], [20, 10, 10]]) {
      g.moveTo(x, y - r * 2.1).quadraticCurveTo(x + r * 1.5, y, x, y + r).quadraticCurveTo(x - r * 1.5, y, x, y - r * 2.1).fill(0xff7a4c);
      g.circle(x, y - 1, r * 0.4).fill(0xfff3e0);
    }
  },
  "vitrix-t2": (g) => {
    for (const [y, w, c] of [[-38, 76, 0xd8f0ff], [0, 96, 0x8fd0ff], [38, 62, 0x4da3ff]]) {
      g.moveTo(-80, y).lineTo(w - 50, y).arc(w - 50, y - 17, 17, Math.PI / 2, -Math.PI, true).stroke({ width: 13, color: c, cap: "round" });
    }
  },
  "vitrix-t3": (g) => {
    for (const [s, c] of [[-1, 0x8fd0ff], [1, 0x3de0d0]]) {
      g.arc(0, 0, 60, s > 0 ? -1.2 : 1.94, s > 0 ? 1.2 : 4.34).stroke({ width: 15, color: c, cap: "round" });
      g.poly([s * 22 - 24, s * 56, s * 22 + 24, s * 34, s * 22 + 20, s * 80]).fill(c);
    }
    g.star(0, 0, 4, 32, 11).fill(0xfff3e0);
  },
  "vitrix-star": (g) => { // a star going out in one last flash, over two moons that crack in its light
    g.poly([-10, -30, 10, -30, 78, 56, 26, 56]).fill({ color: 0x8fd0ff, alpha: 0.4 }).poly([-10, -30, 10, -30, -26, 56, -78, 56]).fill({ color: 0x8fd0ff, alpha: 0.4 });
    g.star(0, -34, 8, 62, 17, Math.PI / 8).fill(0x4da3ff).star(0, -34, 4, 86, 15).fill(0xd8f0ff).circle(0, -34, 25).fill(0x8fd0ff).circle(0, -34, 18).fill(0xfff3e0);
    for (const s of [-1, 1]) {
      g.circle(s * 52, 58, 30).fill(0x6f7fae).circle(s * 49, 54, 25).fill(0xcfc4d8).circle(s * 60, 66, 5).fill(0xa79bb5);
      g.poly([s * 40, 26, s * 48, 44, s * 41, 54, s * 54, 88, s * 50, 58, s * 57, 46, s * 49, 27]).fill(0x0b1026);
      g.poly([s * 84, 24, s * 94, 30, s * 86, 38]).fill(0xcfc4d8).poly([s * 88, 50, s * 95, 56, s * 87, 60]).fill(0xa79bb5);
    }
  },
  "mosshara-t2": (g) => {
    g.ellipse(0, 54, 84, 24).fill(0x5a3f2a).ellipse(0, 46, 66, 15).fill(0x7a5a3c);
    g.roundRect(-7, -34, 14, 82, 7).fill(0x3f8f4a);
    g.ellipse(-32, -14, 32, 14).fill(0x5fd068).ellipse(32, -32, 32, 14).fill(0x8fdc7a);
    g.poly([0, -92, 25, -56, -25, -56]).fill(0xfff3e0);
  },
  "mosshara-t3": (g) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.circle(Math.cos(a) * 46, Math.sin(a) * 46, 28).fill(i % 2 ? 0xff9ac0 : 0xffc4dc);
    }
    g.circle(0, 0, 36).fill(0x5fd068).circle(-9, -9, 9).fill(0x8fdc7a).circle(12, 9, 6).fill(0x3f8f4a);
    g.ellipse(0, 0, 62, 13).stroke({ width: 5, color: 0xfff3e0 });
  },
  "nocthra-t2": (g) => {
    g.circle(0, 0, 66).fill(0xe8dcff).circle(27, -17, 56).fill(0x3a2570);
    for (const [x, y, s] of [[22, -12, 23], [48, -42, 17], [4, 24, 14]]) {
      g.poly([x - s, y - s, x + s, y - s, x - s, y + s, x + s, y + s], false).stroke({ width: 7, color: 0xfff3e0, join: "round", cap: "round" });
    }
  },
  "cafe-t1": (g) => {
    g.circle(0, 0, 90).fill(0xe6d2c4).circle(0, 0, 80).fill(0xfff3e0);
    g.roundRect(54, -11, 52, 22, 11).fill(0x3de0d0).circle(0, 0, 63).fill(0x3de0d0).circle(0, 0, 54).fill(0x4a2a1c);
    g.circle(-6, 0, 33).fill(0xffb866).circle(9, -7, 28).fill(0x4a2a1c);
    g.star(16, -8, 5, 13, 6).fill(0xfff3e0).star(32, 18, 4, 8, 3).fill(0xffb866).star(2, -40, 4, 7, 3).fill(0xffb866);
    for (const [x, y, r] of [[-34, -28, 4], [-22, -38, 3], [-40, 10, 3], [22, 34, 4], [6, 42, 3], [38, -16, 3]]) { g.circle(x, y, r).fill(0x24120c); }
  },
  "nocthra-t3": (g) => {
    g.circle(0, -20, 54).fill(0xffb866).circle(0, -20, 47).fill(0x1a1326);
    g.poly([-46, 8, 46, 8, 92, 80, -92, 80]).fill({ color: 0x0d0918, alpha: 0.8 });
    g.poly([-20, 8, 20, 8, 44, 80, -44, 80]).fill(0x6a45c0);
  },
  "cindra-heat": (g) => { // a gauge far in the red
    g.circle(0, 0, 80).fill(0x6e2018).circle(0, 0, 68).fill(0xfff3e0);
    g.moveTo(0, 0).arc(0, 0, 60, Math.PI * 0.85, Math.PI * 1.6).lineTo(0, 0).fill(0xffd9a8).moveTo(0, 0).arc(0, 0, 60, Math.PI * 1.6, Math.PI * 2.15).lineTo(0, 0).fill(0xff5a3c);
    g.circle(0, 0, 36).fill(0xfff3e0).moveTo(-8, 10).lineTo(46, -16).stroke({ width: 10, color: 0x2a1a20, cap: "round" }).circle(0, 6, 13).fill(0x2a1a20);
    g.star(66, -58, 7, 30, 15).fill(0xffb866).star(-72, 50, 6, 20, 10).fill(0xff7a4c);
  },
  "cindra-rain": (g) => { // embers falling out of a cloud of smoke
    for (const [x, y, r] of [[-50, -44, 28], [-14, -58, 36], [30, -50, 32], [60, -36, 22]]) { g.circle(x, y, r).fill(0x7a3a3c); }
    g.roundRect(-76, -46, 156, 32, 16).fill(0x7a3a3c);
    for (const [x, y, s] of [[-58, 14, 1], [-24, 40, 1.2], [10, 8, 0.9], [40, 48, 1.1], [66, 12, 0.8], [-52, 70, 0.8], [8, 78, 0.8]]) {
      g.poly([x - 7 * s, y, x + 7 * s, y, x + 13 * s, y - 34 * s]).fill({ color: 0xff7a4c, alpha: 0.75 }).circle(x, y, 10 * s).fill(0xff5a3c).circle(x - 1, y + 1, 5.5 * s).fill(0xffd166);
    }
  },
  "cindra-bite": (g) => { // a cookie that's almost gone
    g.circle(0, 0, 74).fill(0xb8743c).circle(-3, -4, 65).fill(0xe0a35a);
    for (const [x, y] of [[-40, -18], [-16, 30], [-34, 40], [-6, -40], [14, 52]]) { g.circle(x, y, 9).fill(0x4a2a1c); }
    for (const [x, y, r] of [[66, -44, 30], [42, -18, 26], [48, 18, 28], [70, 46, 26]]) { g.circle(x, y, r).fill(0x8a2a1e); }
    for (const [x, y, s] of [[34, -58, 1], [18, -8, 1], [26, 34, 0.9]]) { g.poly([x - 9 * s, y - 13 * s, x + 14 * s, y, x - 9 * s, y + 13 * s]).fill(0xfff3e0); }
    g.circle(64, 0, 6).fill(0xe0a35a).circle(78, 18, 4).fill(0xe0a35a).circle(80, -16, 5).fill(0xffb866);
  },
  "vitrix-slip": (g) => { // a paper plane turning back in its own wind
    g.arc(4, 6, 58, -0.5, 3.4).stroke({ width: 13, color: 0x8fd0ff, cap: "round" }).arc(4, 6, 38, 0.1, 2.9).stroke({ width: 8, color: 0x3de0d0, cap: "round" });
    g.poly([-84, 4, -10, -78, 24, -14]).fill(0xfff3e0).poly([-84, 4, 24, -14, -26, 22]).fill(0xbfd8f0).poly([-40, -6, 24, -14, -26, 22]).fill(0x8fb4dc);
  },
  "vitrix-wrap": (g) => { // a teacup safe in bubble wrap
    g.roundRect(-78, -74, 156, 148, 26).fill({ color: 0x8fd0ff, alpha: 0.45 });
    g.roundRect(34, -14, 34, 34, 15).stroke({ width: 9, color: 0xfff3e0 }).roundRect(-42, -28, 80, 66, 18).fill(0xfff3e0).ellipse(-2, -26, 38, 9).fill(0x6e4030);
    for (let y = -56; y <= 56; y += 28) { for (let x = -60; x <= 60; x += 30) { g.circle(x, y, 12).fill({ color: 0xd8f0ff, alpha: 0.38 }).circle(x - 4, y - 4, 3.5).fill({ color: 0xffffff, alpha: 0.9 }); } }
  },
  "vitrix-zero": (g) => { // a snowflake over a frozen dock
    g.roundRect(-88, 40, 176, 34, 10).fill(0x2f7bd6).roundRect(-88, 40, 176, 14, 7).fill(0xd8f0ff);
    for (const x of [-66, -30, 12, 50, 74]) { g.poly([x - 9, 52, x + 9, 52, x, 84]).fill(0xbfeaff); }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), y = -20;
      g.moveTo(0, y).lineTo(c * 62, y + s * 62).stroke({ width: 10, color: 0xfff3e0, cap: "round" });
      for (const b of [-0.45, 0.45]) { g.moveTo(c * 34, y + s * 34).lineTo(Math.cos(a + b) * 54, y + Math.sin(a + b) * 54).stroke({ width: 8, color: 0x8fd0ff, cap: "round" }); }
    }
    g.circle(0, -20, 12).fill(0x3de0d0);
  },
  "vitrix-swap": (g) => { // two moons trading places
    for (const s of [-1, 1]) {
      const from = s > 0 ? -2.6 : 0.54, to = s > 0 ? -0.62 : 2.52;
      g.arc(0, 0, 66, from, to).stroke({ width: 12, color: s > 0 ? 0x3de0d0 : 0xff5fa2, cap: "round" });
      const x = Math.cos(to) * 66, y = Math.sin(to) * 66;
      g.poly([x - s * 24, y - s * 8, x + s * 22, y - s * 18, x + s * 14, y + s * 26]).fill(s > 0 ? 0x3de0d0 : 0xff5fa2);
    }
    g.circle(-44, 2, 34).fill(0xcfc4d8).circle(-38, 8, 27).fill(0xe8e0f0).circle(-52, -8, 8).fill(0xa79bb5).circle(-34, 14, 6).fill(0xa79bb5);
    g.circle(44, -2, 34).fill(0x4a6fc0).circle(50, 4, 27).fill(0x8fb4ff).circle(38, -12, 7).fill(0x3a5aa8).circle(56, 10, 9).fill(0x3a5aa8);
  },
  "mosshara-party": (g) => { // a tea table under bunting
    g.moveTo(-90, -66).quadraticCurveTo(0, -20, 90, -66).stroke({ width: 5, color: 0xfff3e0 });
    [0xff5fa2, 0xffd166, 0x3de0d0, 0xffd166, 0xff5fa2].forEach((color, i) => {
      const x = (i - 2) * 34, y = -44 + (1 - ((i - 2) / 2.6) ** 2) * 1 - Math.abs(i - 2) * 6;
      g.poly([x - 13, y, x + 13, y, x, y + 28]).fill(color);
    });
    g.roundRect(-6, 40, 12, 44, 4).fill(0x7a5a3c).ellipse(0, 40, 78, 19).fill(0xfff3e0).ellipse(0, 36, 70, 14).fill(0x8fdc7a);
    g.roundRect(-46, 6, 30, 26, 8).fill(0xff9ac0).ellipse(-31, 7, 14, 4).fill(0x6e4030);
    g.poly([4, 32, 52, 32, 46, 6, 12, 6]).fill(0xe0a35a).ellipse(29, 6, 21, 10).fill(0xfff3e0).circle(29, -6, 7).fill(0xd9432c);
  },
  "mosshara-seeds": (g) => { // a seed with a fuse, two sprouts flying out
    g.circle(0, 24, 50).fill(0x5a3f2a).circle(-7, 17, 41).fill(0x7a5a3c).ellipse(-22, 2, 13, 8).fill(0xa8845c);
    for (const s of [-1, 1]) {
      g.moveTo(s * 14, -12).quadraticCurveTo(s * 22, -44, s * 52, -50).stroke({ width: 8, color: 0x3f8f4a, cap: "round" });
      g.ellipse(s * 66, -62, 23, 12).fill(0x5fd068).ellipse(s * 42, -68, 12, 20).fill(0x8fdc7a);
    }
    g.moveTo(0, -24).quadraticCurveTo(6, -40, 0, -52).stroke({ width: 7, color: 0xe0b98a, cap: "round" }).star(0, -66, 7, 21, 9).fill(0xffb866).circle(0, -66, 6).fill(0xfff3e0);
  },
  "nocthra-roast": (g) => { // a cup of coffee black as night, with a ghost for steam
    g.ellipse(0, 66, 82, 15).fill(0xb79cff).roundRect(40, 4, 40, 40, 18).stroke({ width: 11, color: 0xe8dcff });
    g.poly([-54, -8, 54, -8, 40, 62, -40, 62]).fill(0xe8dcff).ellipse(0, -8, 54, 14).fill(0xfff3e0).ellipse(0, -7, 46, 10).fill(0x1a0f1e);
    g.moveTo(-20, -10).quadraticCurveTo(-34, -84, 4, -86).quadraticCurveTo(40, -84, 24, -40).quadraticCurveTo(20, -22, 6, -10).fill({ color: 0x9b6bff, alpha: 0.95 });
    g.ellipse(-3, -58, 5, 8).fill(0x1a1326).ellipse(17, -58, 5, 8).fill(0x1a1326).ellipse(7, -40, 5, 6).fill(0x1a1326);
  },
  "nocthra-dim": (g) => { // a hanging lamp, almost out
    g.poly([-26, -16, 26, -16, 84, 82, -84, 82]).fill({ color: 0xffb866, alpha: 0.16 }).poly([-16, -16, 16, -16, 42, 82, -42, 82]).fill({ color: 0xffb866, alpha: 0.18 });
    g.roundRect(-3, -90, 6, 34, 3).fill(0xe8dcff).poly([-18, -60, 18, -60, 56, -14, -56, -14]).fill(0x9b6bff).poly([-18, -60, 0, -60, -8, -14, -56, -14]).fill(0xb79cff);
    g.circle(0, -8, 18).fill(0x6e4030).circle(0, -8, 9).fill(0xffb866);
    g.moveTo(64, -76).lineTo(64, 6).stroke({ width: 4, color: 0xe8dcff }).circle(64, 12, 8).fill(0xffd166).poly([50, 28, 78, 28, 64, 50]).fill(0xe8dcff);
  },
  "nocthra-echo": (g) => { // a paw print answered from the dark
    for (const [r, alpha] of [[84, 0.25], [66, 0.45], [48, 0.7]]) { g.circle(0, 0, r).stroke({ width: 6, color: 0x9b6bff, alpha }); }
    for (const [dx, dy, color] of [[8, 8, 0x3a2570], [0, 0, 0xe8dcff]]) {
      g.ellipse(dx, 18 + dy, 25, 20).fill(color);
      for (const [x, y] of [[-29, -6], [-11, -23], [11, -23], [29, -6]]) { g.ellipse(x + dx, y + dy, 9, 12).fill(color); }
    }
  },
  "nocthra-invite": (g) => { // a letter sealed with a moon
    g.roundRect(-66, -84, 132, 90, 8).fill(0xfff3e0).circle(0, -46, 21).fill(0x9b6bff).circle(9, -52, 18).fill(0xfff3e0);
    g.poly([-84, -24, 0, 34, 84, -24, 84, 74, -84, 74]).fill(0x7a52d8).poly([-84, 74, -14, 18, 14, 18, 84, 74]).fill(0x9b6bff).poly([-84, -24, 0, 34, 84, -24, 84, -14, 0, 46, -84, -14]).fill(0xb79cff);
    g.star(0, 38, 12, 25, 21).fill(0xd9417a).circle(0, 38, 15).fill(0xff5fa2).circle(5, 34, 11).fill(0xd9417a);
  },
  // 3rd century
  "cindra-meteor": (g) => { // a meteor falling out of a trouser pocket
    g.poly([-30, 6, 74, -88, 40, 34]).fill({ color: 0xffb866, alpha: 0.6 }).poly([-22, 10, 52, -58, 26, 26]).fill(0xff7a4c);
    g.circle(-22, 22, 38).fill(0x4a2028).circle(-28, 16, 31).fill(0x7a3a3c).circle(-38, 6, 9).fill(0x4a2028).circle(-16, 24, 7).fill(0x4a2028).circle(-36, 30, 5).fill(0xffb866);
    g.poly([-86, 30, 40, 30, 34, 78, -22, 94, -80, 78]).fill(0x3a5a8a).poly([-86, 30, 40, 30, 38, 44, -85, 44]).fill(0x5a7fb0);
    for (let x = -72; x < 32; x += 16) { g.roundRect(x, 35, 9, 3, 1.5).fill(0xffd166); }
  },
  "cindra-flash": (g) => { // one flame that lights three more
    for (const [x, y, s] of [[0, 14, 1.35], [-56, 36, 0.8], [56, 36, 0.8]]) {
      g.moveTo(x, y - 74 * s).bezierCurveTo(x + 46 * s, y - 20 * s, x + 40 * s, y + 40 * s, x, y + 42 * s).bezierCurveTo(x - 40 * s, y + 40 * s, x - 46 * s, y - 10 * s, x, y - 74 * s).fill(0xff5a3c);
      g.moveTo(x, y - 34 * s).bezierCurveTo(x + 28 * s, y, x + 22 * s, y + 36 * s, x, y + 37 * s).bezierCurveTo(x - 22 * s, y + 36 * s, x - 26 * s, y + 4 * s, x, y - 34 * s).fill(0xffb866).ellipse(x, y + 22 * s, 9 * s, 14 * s).fill(0xfff3e0);
    }
    g.star(-64, -40, 4, 16, 5).fill(0xffd166).star(66, -44, 4, 20, 6).fill(0xffd166);
  },
  "cindra-back": (g) => { // fire bursting out of an oven door
    g.roundRect(-84, -78, 168, 160, 16).fill(0x5a2430).roundRect(-70, -40, 140, 108, 12).fill(0x1a0f1e);
    for (const x of [-52, -18, 18, 52]) { g.circle(x, -60, 8).fill(0xffd166); }
    g.star(0, 14, 11, 78, 42, 0.2).fill(0xff5a3c).star(0, 14, 11, 56, 30, 0.45).fill(0xffb866).star(0, 14, 9, 34, 18).fill(0xfff3e0);
    g.poly([-84, 82, 84, 82, 66, 96, -66, 96]).fill(0x8a3a3c);
  },
  "cindra-chain": (g) => { // bombs in a row, each setting off the next
    g.moveTo(-60, -34).quadraticCurveTo(-6, -84, 24, -16).quadraticCurveTo(44, 22, 70, 24).stroke({ width: 6, color: 0xe0b98a, cap: "round" });
    g.star(-52, -26, 10, 46, 24).fill(0xff5a3c).star(-52, -26, 10, 32, 16, 0.3).fill(0xffd166).circle(-52, -26, 11).fill(0xfff3e0);
    g.circle(6, 22, 34).fill(0x3a1620).circle(-1, 15, 26).fill(0x5a2430).circle(-10, 6, 7).fill(0xffc4b0);
    g.circle(66, 48, 24).fill(0x3a1620).circle(61, 43, 18).fill(0x5a2430).circle(55, 37, 5).fill(0xffc4b0);
    g.star(24, -18, 7, 18, 8).fill(0xffd166).star(-84, 34, 5, 13, 5).fill(0xff7a4c).star(56, -58, 5, 15, 6).fill(0xff7a4c);
  },
  "vitrix-check": (g) => { // a closed cloud with a ticket in the rain
    for (const [x, y, r] of [[-46, -42, 30], [-8, -58, 38], [38, -44, 32]]) { g.circle(x, y, r).fill(0xd8f0ff); }
    g.roundRect(-76, -50, 146, 36, 18).fill(0xd8f0ff);
    for (const [x, y] of [[-66, 6], [70, 0], [-78, 44], [78, 42], [-54, 80], [62, 80]]) { g.poly([x, y - 16, x + 7, y + 4, x - 7, y + 4]).fill(0x4da3ff).circle(x, y + 5, 7).fill(0x4da3ff); }
    g.roundRect(-50, 0, 100, 66, 8).fill(0xffd166).circle(-50, 33, 10).fill(0x1c3a70).circle(50, 33, 10).fill(0x1c3a70);
    g.arc(0, 33, 20, -2.4, 1.9).stroke({ width: 8, color: 0x2f55b0, cap: "round" }).poly([-28, 12, -2, 12, -18, 34]).fill(0x2f55b0);
  },
  "vitrix-charts": (g) => { // a rolled map with a constellation
    g.roundRect(-78, -58, 156, 116, 6).fill(0x1c3a70).roundRect(-78, -58, 156, 116, 6).stroke({ width: 5, color: 0x8fd0ff });
    g.roundRect(-92, -68, 22, 136, 11).fill(0xfff3e0).roundRect(70, -68, 22, 136, 11).fill(0xfff3e0);
    const stars = [[-48, 26], [-26, -18], [8, -2], [32, -36], [50, 20], [14, 36]];
    g.poly(stars.flat(), false).stroke({ width: 3, color: 0x3de0d0 });
    stars.forEach(([x, y], i) => g.star(x, y, 4, i % 2 ? 15 : 11, 4).fill(i % 2 ? 0xffd166 : 0xfff3e0));
  },
  "vitrix-tide": (g) => { // a wave that carries everyone off
    g.moveTo(-90, 80).lineTo(-90, 10).bezierCurveTo(-60, -90, 50, -100, 66, -20).bezierCurveTo(40, -46, 4, -30, 14, 10).bezierCurveTo(26, 44, 60, 40, 92, 34).lineTo(92, 80).fill(0x2f7bd6);
    g.moveTo(-90, 30).bezierCurveTo(-60, -60, 40, -84, 66, -20).bezierCurveTo(30, -64, -40, -30, -44, 40).lineTo(-90, 80).fill(0x6fb8ff);
    for (const [x, y, r] of [[62, -26, 12], [44, -46, 10], [20, -58, 9], [76, -6, 7]]) { g.circle(x, y, r).fill(0xfff3e0); }
    g.moveTo(-90, 62).quadraticCurveTo(-60, 46, -30, 62).quadraticCurveTo(0, 78, 30, 62).quadraticCurveTo(60, 46, 92, 62).stroke({ width: 8, color: 0xd8f0ff, cap: "round" });
    g.poly([34, 22, 62, 14, 54, 34]).fill(0xffd166);
  },
  "vitrix-null": (g) => { // a dish that catches a wave and gives silence back
    for (const [r, alpha] of [[34, 1], [54, 0.7], [74, 0.4]]) { g.moveTo(26 + Math.cos(-1.5) * r, -26 + Math.sin(-1.5) * r).arc(26, -26, r, -1.5, 0.05).stroke({ width: 8, color: 0xff5fa2, alpha }); }
    g.poly([-30, 40, 6, 86, -66, 86]).fill(0x5a7fb0);
    g.moveTo(-74, -30).quadraticCurveTo(-78, 60, 20, 58).lineTo(-74, -30).fill(0xd8f0ff).moveTo(-74, -30).lineTo(20, 58).stroke({ width: 7, color: 0x8fd0ff, cap: "round" });
    g.moveTo(-28, 14).lineTo(18, -18).stroke({ width: 6, color: 0x8fb4dc }).circle(22, -22, 13).fill(0x3de0d0).circle(18, -26, 4).fill(0xfff3e0);
    g.moveTo(-84, 72).lineTo(78, -78).stroke({ width: 13, color: 0x0b1026 }).moveTo(-84, 72).lineTo(78, -78).stroke({ width: 7, color: 0x3de0d0, cap: "round" });
  },
  "mosshara-regrow": (g) => { // a cut stump with fresh leaves, and a heart in its rings
    g.poly([-52, 14, 52, 14, 66, 80, -66, 80]).fill(0x7a5a3c).ellipse(0, 14, 54, 20).fill(0xe0b98a).ellipse(0, 14, 40, 14).stroke({ width: 3, color: 0xb87f4c });
    g.moveTo(0, 24).bezierCurveTo(-26, 10, -12, -2, 0, 8).bezierCurveTo(12, -2, 26, 10, 0, 24).fill(0xff5fa2);
    for (const [x, h, s] of [[-34, 58, -1], [0, 84, 1], [34, 54, 1]]) {
      g.moveTo(x, 6).quadraticCurveTo(x + s * 6, 6 - h / 2, x, 6 - h).stroke({ width: 7, color: 0x3f8f4a, cap: "round" });
      g.ellipse(x - 15, 2 - h, 17, 9).fill(0x5fd068).ellipse(x + 15, -4 - h, 17, 9).fill(0x8fdc7a);
    }
  },
  "mosshara-path": (g) => { // stepping stones between two moons, sprouts along the way
    g.circle(-54, -36, 34).fill(0xcfc4d8).circle(-60, -42, 7).fill(0xa79bb5).circle(-42, -26, 5).fill(0xa79bb5).circle(58, -46, 28).fill(0xcfc4d8).circle(64, -52, 6).fill(0xa79bb5);
    g.moveTo(-56, 0).bezierCurveTo(-50, 80, 60, 70, 58, -14).stroke({ width: 24, color: 0x3f8f4a, cap: "round" });
    for (const [x, y] of [[-52, 18], [-34, 44], [-2, 54], [32, 42], [52, 14]]) { g.ellipse(x, y, 12, 7).fill(0xfff3e0); }
    for (const [x, y] of [[-54, -70], [58, -74], [0, 24]]) { g.roundRect(x - 2.5, y - 4, 5, 20, 2).fill(0x3f8f4a).ellipse(x - 11, y - 6, 13, 7).fill(0x5fd068).ellipse(x + 11, y - 9, 13, 7).fill(0x8fdc7a); }
  },
  "mosshara-bloom": (g) => { // a flower far too large for its pot
    g.poly([-26, 52, 26, 52, 19, 90, -19, 90]).fill(0xd98f45).roundRect(-31, 46, 62, 12, 5).fill(0xe0a35a).roundRect(-5, 0, 10, 50, 5).fill(0x3f8f4a);
    g.ellipse(-26, 36, 24, 10).fill(0x5fd068).ellipse(26, 30, 24, 10).fill(0x8fdc7a);
    for (const [count, out, r, color] of [[10, 58, 25, 0xd9417a], [8, 40, 22, 0xff7ab0], [6, 22, 18, 0xffc4dc]]) {
      for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2 + out; g.circle(Math.cos(a) * out, -24 + Math.sin(a) * out, r).fill(color); }
    }
    g.circle(0, -24, 19).fill(0xffd166).star(0, -24, 8, 14, 8).fill(0xff9a3c);
  },
  "nocthra-bargain": (g) => { // a signed scroll and a burning quill
    g.roundRect(-58, -64, 104, 132, 6).fill(0xe8dcff).roundRect(-70, -76, 128, 20, 10).fill(0xb79cff).roundRect(-70, 60, 128, 20, 10).fill(0xb79cff);
    for (const [y, w] of [[-38, 74], [-20, 62], [-2, 78], [16, 44]]) { g.roundRect(-44, y, w, 6, 3).fill(0x7a6f9e); }
    g.moveTo(-40, 44).bezierCurveTo(-24, 24, -14, 58, 2, 40).stroke({ width: 5, color: 0xd9417a, cap: "round" });
    g.moveTo(6, 38).quadraticCurveTo(30, -10, 76, -58).quadraticCurveTo(78, 4, 24, 26).fill(0x432a85).moveTo(6, 38).lineTo(66, -40).stroke({ width: 4, color: 0x9b6bff });
    g.moveTo(76, -90).bezierCurveTo(98, -64, 92, -46, 76, -46).bezierCurveTo(60, -46, 58, -62, 76, -90).fill(0x3de0d0).ellipse(76, -56, 6, 9).fill(0xfff3e0);
  },
  "nocthra-creep": (g) => { // hands of shadow over a moon
    g.circle(0, -14, 66).fill(0xcfc4d8).circle(-20, -34, 12).fill(0xa79bb5).circle(24, -24, 9).fill(0xa79bb5).circle(6, -52, 7).fill(0xa79bb5);
    for (const s of [-1, 1]) {
      g.moveTo(s * 92, 88).quadraticCurveTo(s * 84, 20, s * 42, 14).lineTo(s * 30, 88).fill(0x241545);
      for (const [x, y, tx, ty] of [[78, 26, 56, -42], [60, 20, 34, -28], [46, 24, 14, -4], [38, 44, 10, 26]]) { g.moveTo(s * x, y).quadraticCurveTo(s * (x - 4), (y + ty) / 2 - 8, s * tx, ty).stroke({ width: 15, color: 0x241545, cap: "round" }); }
    }
    g.ellipse(-12, 56, 8, 5).fill(0xffb866).ellipse(12, 56, 8, 5).fill(0xffb866);
  },
  "nocthra-pact": (g) => { // an eclipse poured into a cup as light
    g.circle(0, -42, 44).fill(0xffb866).circle(0, -42, 36).fill(0x1a1326).circle(0, -42, 50).stroke({ width: 3, color: 0xffd9a8, alpha: 0.7 });
    g.poly([-10, -2, 10, -2, 16, 46, -16, 46]).fill({ color: 0xffb866, alpha: 0.75 }).poly([-4, -2, 4, -2, 7, 46, -7, 46]).fill(0xfff3e0);
    g.moveTo(-46, 34).lineTo(46, 34).quadraticCurveTo(42, 72, 10, 74).lineTo(10, 82).lineTo(28, 92).lineTo(-28, 92).lineTo(-10, 82).lineTo(-10, 74).quadraticCurveTo(-42, 72, -46, 34).fill(0x9b6bff);
    g.ellipse(0, 34, 46, 11).fill(0x5a3aa8).ellipse(0, 35, 36, 7).fill(0xffd166);
    for (const [x, y, c] of [[-70, 8, 0x4da3ff], [70, 4, 0x5fd068], [-62, -36, 0xff5a3c]]) { g.circle(x, y, 11).fill(c).circle(x - 3, y - 4, 3.5).fill(0xffffff); }
  },
  "nocthra-eclipse": (g) => { // the sun gone, and two that still stand
    g.star(0, -18, 24, 86, 60).fill(0xff5fa2).star(0, -18, 24, 76, 58, 0.13).fill(0xffb866).circle(0, -18, 56).fill(0xfff3e0).circle(0, -18, 51).fill(0x130b26);
    g.moveTo(-94, 84).quadraticCurveTo(0, 38, 94, 84).fill(0x432a85);
    for (const [s, c] of [[-1, 0x3de0d0], [1, 0xff5fa2]]) { g.roundRect(s * 32 - 11, 32, 22, 34, 11).fill(c).circle(s * 32, 24, 13).fill(c).circle(s * 32 - 4, 23, 2.5).fill(0x130b26).circle(s * 32 + 4, 23, 2.5).fill(0x130b26); }
  },
};

// 4th century
Object.assign(TRICK_ART, {
  "cindra-double": (g) => { // two small cups of espresso, both on fire
    for (const x of [-40, 40]) {
      g.moveTo(x, -78).bezierCurveTo(x + 30, -40, x + 26, -12, x, -8).bezierCurveTo(x - 26, -12, x - 30, -36, x, -78).fill(0xff5a3c).ellipse(x, -24, 10, 17).fill(0xffd166);
      g.roundRect(x + 16, 12, 28, 28, 13).stroke({ width: 7, color: 0xfff3e0 }).poly([x - 32, -6, x + 32, -6, x + 23, 52, x - 23, 52]).fill(0xfff3e0).ellipse(x, -6, 32, 9).fill(0x4a2a1c).ellipse(x, 60, 40, 9).fill(0xffb866);
    }
  },
  "vitrix-prints": (g) => { // a blueprint of a robot, with a pencil
    g.roundRect(-80, -66, 160, 132, 8).fill(0x2454b0).roundRect(-80, -66, 160, 132, 8).stroke({ width: 5, color: 0x8fd0ff });
    for (let i = -48; i < 60; i += 24) { g.moveTo(-76, i).lineTo(76, i).moveTo(i, -62).lineTo(i, 62).stroke({ width: 1.5, color: 0x8fd0ff, alpha: 0.4 }); }
    g.roundRect(-30, -10, 60, 48, 8).roundRect(-22, -48, 44, 32, 8).circle(-9, -32, 5).circle(9, -32, 5).stroke({ width: 5, color: 0xfff3e0 }).moveTo(-34, 0).lineTo(-54, 20).moveTo(34, 0).lineTo(54, 20).stroke({ width: 5, color: 0xfff3e0 });
    g.poly([30, 70, 74, 8, 88, 18, 44, 80, 26, 86]).fill(0xffd166).poly([30, 70, 44, 80, 26, 86]).fill(0xfff3e0);
  },
  "mosshara-feast": (g) => { // a basket full of the harvest
    for (const [x, y, r, c] of [[-44, -10, 24, 0xd9432c], [-8, -26, 30, 0xff9a3c], [36, -14, 26, 0x9a2f5f], [12, -50, 18, 0xffd166]]) { g.circle(x, y, r).fill(c).circle(x - r * 0.3, y - r * 0.3, r * 0.25).fill({ color: 0xffffff, alpha: 0.5 }).ellipse(x + 6, y - r, 11, 5).fill(0x5fd068); }
    g.poly([-78, 4, 78, 4, 58, 76, -58, 76]).fill(0xa8743c).roundRect(-84, -4, 168, 18, 8).fill(0xd8a868);
    for (let x = -54; x <= 54; x += 18) { g.roundRect(x - 3, 16, 6, 56, 3).fill(0x7a5230); }
  },
  "nocthra-seance": (g) => { // a ghost rising from a ring of candles under the moon
    g.circle(46, -56, 28).fill(0xffe2a0).circle(56, -62, 24).fill(0x2a1d4f).ellipse(0, 62, 84, 20).fill(0x432a85).ellipse(0, 62, 60, 12).stroke({ width: 4, color: 0x3de0d0 });
    g.moveTo(-34, 56).bezierCurveTo(-46, -90, 46, -90, 34, 56).lineTo(16, 42).lineTo(0, 58).lineTo(-16, 42).fill(0xe8dcff).ellipse(-12, -18, 6, 10).fill(0x1a1326).ellipse(12, -18, 6, 10).fill(0x1a1326).ellipse(0, 2, 6, 8).fill(0x1a1326);
    for (const x of [-72, -48, 48, 72]) { g.roundRect(x - 6, 32, 12, 32, 3).fill(0xfff3e0).ellipse(x, 22, 6, 11).fill(0xffb866); }
  },
  "cafe-dose": (g) => { // a hand pours a potion into a crying giant's head, in a sea that curls around his scream
    const ink = 0x160b1e, skin = 0x4d2452, lit = 0xc06ac0;
    // the pointed head, open at the tip
    g.moveTo(14, -62).quadraticCurveTo(-20, -34, -42, 6).quadraticCurveTo(-52, 40, -36, 62).lineTo(-26, 104).lineTo(40, 104).lineTo(48, 58).quadraticCurveTo(54, 32, 44, 4).quadraticCurveTo(38, -30, 24, -62).fill(skin);
    g.moveTo(24, -60).quadraticCurveTo(38, -30, 44, 4).quadraticCurveTo(54, 32, 48, 58).lineTo(36, 60).quadraticCurveTo(40, 10, 22, -58).fill(0x35163c);
    g.moveTo(14, -62).quadraticCurveTo(-20, -34, -42, 6).quadraticCurveTo(-50, 28, -42, 52).stroke({ width: 3, color: lit, cap: "round" });
    g.moveTo(24, -62).quadraticCurveTo(38, -30, 44, 4).quadraticCurveTo(52, 28, 47, 54).stroke({ width: 2.5, color: 0xff9ad0, cap: "round" });
    for (const [x, y, cx, cy, tx, ty] of [[-22, -20, -6, -32, 8, -32], [14, -44, 18, -32, 31, -28], [-20, -4, 6, -18, 36, -4]]) { g.moveTo(x, y).quadraticCurveTo(cx, cy, tx, ty).stroke({ width: 3, color: 0x9a4fa0, cap: "round" }); }
    // the potion runs down inside
    g.moveTo(15, -64).lineTo(24, -64).lineTo(20, -40).quadraticCurveTo(17, -32, 14, -40).fill(0xff3fa8).roundRect(24, -50, 4, 20, 2).fill(0xff3fa8);
    // eyes without pupils, brows on fire, a big nose
    for (const s of [-1, 1]) {
      const x = 2 + s * 23;
      g.moveTo(x - s * 14, 13).quadraticCurveTo(x + s * 4, 12, x + s * 17, 27).quadraticCurveTo(x, 34, x - s * 14, 13).fill(ink).stroke({ width: 2, color: 0xffb8dc });
      g.poly([2 + s * 5, 4, 2 + s * 24, -6, 2 + s * 62, -7, 2 + s * 48, -1, 2 + s * 58, 4, 2 + s * 40, 6, 2 + s * 46, 12, 2 + s * 22, 9, 2 + s * 6, 12]).fill(0xe8641e).stroke({ width: 1.5, color: 0xfff3e0 });
      g.poly([2 + s * 6, 5, 2 + s * 24, -2, 2 + s * 40, -3, 2 + s * 24, 5, 2 + s * 7, 10]).fill(0xffd166);
    }
    g.moveTo(-2, 14).quadraticCurveTo(-8, 30, -14, 38).quadraticCurveTo(-12, 48, 2, 45).quadraticCurveTo(16, 48, 18, 38).quadraticCurveTo(12, 30, 6, 14).fill(0x6b3470).ellipse(-6, 42, 4, 2.5).fill(ink).ellipse(10, 42, 4, 2.5).fill(ink);
    // the scream
    g.roundRect(-24, 50, 54, 52, 20).fill(0xd6223f).roundRect(-18, 57, 42, 42, 14).fill(0x0a0410);
    for (const x of [-15, -5, 5, 15]) { g.roundRect(x, 57, 8, x === -5 ? 9 : 12, 2).fill(0xf2d64a).roundRect(x, x === 5 ? 90 : 87, 8, 10, 2).fill(0xb9d048); }
    // the sea
    const curl = (x: number, y: number, r: number, side: number, color: number) => {
      g.circle(x, y, r).fill(color).circle(x, y, r).stroke({ width: 2.5, color: 0x0d1440 });
      for (const [from, width, tone] of [[0, 4, 0xa9d2ff], [2.4, 3, 0x111a52], [4.2, 2, 0x6fa4f0]]) {
        for (let i = 0; i <= 26; i++) {
          const a = from + i * 0.3, d = r * 0.84 * (1 - i / 29);
          if (i === 0) { g.moveTo(x + side * Math.cos(a) * d, y + Math.sin(a) * d); } else { g.lineTo(x + side * Math.cos(a) * d, y + Math.sin(a) * d); }
        }
        g.stroke({ width, color: tone, cap: "round", join: "round" });
      }
    };
    curl(-48, 44, 17, 1, 0x3f6fc4);
    curl(60, 42, 16, -1, 0x3f6fc4);
    curl(-84, 88, 26, 1, 0x24408f);
    curl(88, 80, 30, -1, 0x2b3f9c);
    curl(-54, 76, 25, 1, 0x2f58c0);
    curl(54, 84, 20, -1, 0x3a66c8);
    curl(-28, 98, 18, 1, 0x3f6fc4);
    curl(34, 108, 17, -1, 0x2f58c0);
    // tears of gold, over the waves
    for (const line of [[-26, 24, -26, 48, -30, 62, -30, 92, -20, 112], [31, 24, 36, 38, 35, 66, 28, 84, 24, 104]]) {
      g.moveTo(line[0], line[1]);
      for (let i = 2; i < line.length; i += 2) { g.lineTo(line[i], line[i + 1]); }
      g.stroke({ width: 4.5, color: 0xffc23d, cap: "round", join: "round" }).circle(line[4], line[5], 4).fill(0xffe08a);
    }
    // the flask, half empty, and the hand that tips it
    g.poly([17, -69, 24, -60, 48, -72, 40, -84]).fill(0xff3fa8).stroke({ width: 2.5, color: ink, join: "round" });
    g.circle(62, -84, 26).fill(0xfff3e0).moveTo(36.4, -80).quadraticCurveTo(62, -72, 87.6, -80).arc(62, -84, 26, 0.15, Math.PI - 0.15).fill(0xff3fa8).circle(62, -84, 26).stroke({ width: 2.5, color: ink });
    g.circle(54, -70, 3.5).circle(66, -66, 2.5).circle(74, -73, 2).fill(0xffb0dc);
    // its back and three fingers behind the glass, the thumb across it
    g.poly([56, -127, 104, -127, 96, -108, 90, -98, 78, -104, 62, -106, 50, -98, 45, -80, 38, -80, 36, -92, 42, -112]).fill(0xf09ab4).stroke({ width: 2.5, color: ink, join: "round" });
    g.poly([92, -106, 84, -88, 72, -78, 66, -84, 74, -94, 78, -108]).fill(0xf7abc2).stroke({ width: 2.5, color: ink, join: "round" }).poly([72, -80, 67, -84, 71, -89, 76, -84]).fill(0xffdbe6);
    g.moveTo(43, -86).lineTo(49, -108).moveTo(60, -118).lineTo(80, -115).stroke({ width: 2, color: ink, cap: "round" });
  },
  "mosshara-deny": (g) => { // an astronaut with a smirk behind the visor, one large palm held up. The barrier and the spells are in `foil.ts`
    const ink = 0x0c1c22, suit = 0xe6e8df, shade = 0xa9b4b3, trim = 0xe2682c, glove = 0x96a19f, deep = 0x68757a, glow = 0x7dffb4, face = 0x9dff6a;
    g.scaleTransform(0.186, 0.186).translateTransform(-150, -204);
    /** A closed shape through these points, with soft corners. */
    const soft = (points: number[]) => {
      const at = (i: number) => [points[(i * 2) % points.length], points[(i * 2 + 1) % points.length]];
      const n = points.length / 2;
      g.moveTo((at(n - 1)[0] + at(0)[0]) / 2, (at(n - 1)[1] + at(0)[1]) / 2);
      for (let i = 0; i < n; i++) { const [x, y] = at(i), [nx, ny] = at(i + 1); g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); }
      return g.closePath();
    };
    /** Part of a circle, for `arc` doesn't scale. */
    const bend = (x: number, y: number, r: number, from: number, to: number) => Array.from({ length: 13 }, (_, i) => from + ((to - from) * i) / 12).flatMap((a) => [x + Math.cos(a) * r, y + Math.sin(a) * r]);
    const inked = (points: number[], fill: number, width = 3) => soft(points).fill(fill).stroke({ width, color: ink, join: "round" });
    const line = (points: number[], width: number, color: number) => {
      g.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) { g.lineTo(points[i], points[i + 1]); }
      return g.stroke({ width, color, cap: "round", join: "round" });
    };
    // the pack on the back, then legs and body
    inked([950, 1100, 1180, 1050, 1200, 1700, 1010, 1720, 940, 1560], shade);
    line([985, 1220, 1000, 1600], 3, suit);
    inked([1420, 1230, 1540, 1300, 1660, 1500, 1640, 1660, 1540, 1640, 1440, 1480], suit);
    inked([1500, 1470, 1610, 1440, 1660, 1560, 1560, 1620], trim);
    inked([1110, 1600, 1500, 1590, 1580, 1840, 1180, 1850], suit);
    inked([1060, 1200, 1250, 1190, 1440, 1200, 1530, 1330, 1520, 1700, 1120, 1720, 1060, 1480], suit);
    soft([1080, 1330, 1130, 1300, 1160, 1690, 1115, 1690]).fill(shade);
    line([1110, 1300, 1110, 1660], 2, glow);
    // belt with pouches, a hose, and the box on the chest
    inked([1100, 1610, 1520, 1590, 1530, 1660, 1110, 1690], trim, 2.5);
    for (const x of [1130, 1250, 1420]) { g.roundRect(x, 1610, 96, 120, 18).fill(0xb99a6a).stroke({ width: 2.5, color: ink }).rect(x + 6, 1636, 84, 10).fill(0x7c6444); }
    line([1130, 1470, 1200, 1540, 1290, 1510, 1330, 1420], 10, ink);
    line([1130, 1470, 1200, 1540, 1290, 1510, 1330, 1420], 6.5, 0x9d9a8c);
    g.roundRect(1230, 1310, 240, 170, 24).fill(0xf6f4ea).stroke({ width: 3, color: ink });
    g.roundRect(1256, 1340, 34, 100, 8).fill(0x2f7dc4).rect(1262, 1346, 22, 40).fill(glow).circle(1432, 1350, 22).fill(trim).roundRect(1316, 1336, 76, 60, 8).fill(shade).roundRect(1400, 1400, 50, 32, 8).fill(shade);
    // it fades into the dark behind the text
    for (const points of [[930, 1480, 1090, 1480, 1110, 1700, 1010, 1740, 920, 1580], [1060, 1480, 1700, 1480, 1700, 1870, 1090, 1870]]) {
      soft(points).fill(new FillGradient({ type: "linear", start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local", colorStops: [{ offset: 0, color: "rgba(6,16,24,0)" }, { offset: 0.75, color: "rgba(6,16,24,0.95)" }] }));
    }
    // the helmet
    g.ellipse(1290, 1225, 165, 46).fill(trim).stroke({ width: 3, color: ink });
    g.circle(1285, 1050, 190).fill(suit).stroke({ width: 3, color: ink });
    soft([1250, 862, 1390, 862, 1440, 930, 1330, 905]).fill(trim);
    line(bend(1285, 1050, 174, Math.PI * 1.1, Math.PI * 1.45), 3, glow);
    g.ellipse(1322, 1062, 148, 140).fill(0xf0b13c).stroke({ width: 2.5, color: ink }).ellipse(1326, 1062, 128, 120).fill(0x0a1713);
    soft([1215, 1010, 1262, 958, 1330, 950, 1282, 1000, 1240, 1075]).fill({ color: 0xc99a4a, alpha: 0.6 });
    g.circle(1262, 992, 13).fill(0xfff3d0).ellipse(1424, 1110, 10, 26).fill({ color: 0x9fe8ff, alpha: 0.7 });
    g.circle(1108, 1040, 44).fill(suit).stroke({ width: 3, color: ink }).circle(1108, 1040, 24).fill(shade);
    // who's in there finds this funny
    for (const s of [-1, 1]) {
      const x = 1336 + s * 46;
      g.poly(bend(x, 1066, 25, 0, Math.PI)).fill(face);
      line([x - s * 32, 1055, x + s * 32, s > 0 ? 1026 : 1040], 3, face);
    }
    g.moveTo(1296, 1118).quadraticCurveTo(1336, 1158, 1388, 1108).stroke({ width: 3.2, color: face, cap: "round" });
    // the arm, thicker the nearer it comes
    inked([1180, 1190, 1180, 1420, 1010, 1470, 800, 1420, 660, 1350, 640, 1220, 760, 1190, 900, 1130, 1060, 1130], suit);
    soft([1130, 1330, 1100, 1430, 960, 1440, 790, 1390, 700, 1340, 900, 1370]).fill(shade);
    inked([960, 1130, 1040, 1130, 1060, 1290, 1000, 1450, 920, 1440, 975, 1290], trim, 2.5);
    inked([620, 1230, 700, 1290, 850, 1210, 880, 1150, 910, 1210, 870, 1290, 720, 1360, 640, 1330], trim, 2.5);
    // the hand: outlines first, so the fingers grow out of the palm
    const fingers: [number, number, number, number, number][] = [[600, 1010, 542, 880, 13], [668, 960, 616, 780, 15], [738, 940, 706, 728, 16], [806, 960, 822, 766, 15], [830, 1130, 948, 1012, 16]];
    const palm = [560, 960, 700, 890, 860, 930, 850, 1100, 880, 1190, 760, 1270, 620, 1260, 565, 1130];
    for (const [x, y, tx, ty, w] of fingers) { line([x, y, tx, ty], w + 6, ink); }
    soft(palm).fill(ink).stroke({ width: 6, color: ink });
    for (const [x, y, tx, ty, w] of fingers) {
      line([x, y, tx, ty], w, glove);
      // light from the barrier on the left of each, and the joints
      const l = Math.hypot(tx - x, ty - y), dx = (tx - x) / l, dy = (ty - y) / l, side = dy < 0 ? 1 : -1, off = w * 2.1;
      line([x + dy * off * side + dx * 30, y - dx * off * side + dy * 30, tx + dy * off * side, ty - dx * off * side], 1.8, glow);
      for (const way of [0.35, 0.72]) {
        const mx = x + (tx - x) * way, my = y + (ty - y) * way;
        line([mx - dy * 26, my + dx * 26, mx + dy * 26, my - dx * 26], 1.6, deep);
      }
      g.circle(tx - dx * 6 + 6, ty - dy * 6, 20).fill({ color: 0xc3ccc8, alpha: 0.7 });
    }
    soft(palm).fill(glove);
    soft([640, 960, 780, 930, 800, 1010, 690, 1050, 620, 1040]).fill({ color: 0xb4bfba, alpha: 0.8 });
    soft([760, 1090, 850, 1100, 850, 1190, 760, 1240, 720, 1170]).fill({ color: 0xb4bfba, alpha: 0.6 });
    g.moveTo(610, 1040).quadraticCurveTo(700, 1080, 820, 1010).stroke({ width: 2, color: deep, cap: "round" });
    g.moveTo(620, 1100).quadraticCurveTo(700, 1120, 740, 1235).stroke({ width: 2, color: deep, cap: "round" });
    g.moveTo(780, 1050).quadraticCurveTo(700, 1130, 755, 1230).stroke({ width: 2, color: deep, cap: "round" });
    g.moveTo(590, 1010).quadraticCurveTo(578, 1130, 635, 1230).stroke({ width: 2.4, color: glow, cap: "round" });
    g.resetTransform();
  },
} satisfies typeof TRICK_ART);

export type CardArt = ReturnType<typeof createCardArt>;

export function createCardArt(app: Application) {
  /** Whole cards, and for rares only what's printed on top: the rest is a shader. */
  const cards = new Map<string, Texture>();
  const views = new Set<CardView>();

  // A small studio that photographs the same models the table uses
  const studio = new View3D({ width: 420, height: 420, environment: { skyColor: 0xcfc4ff, groundColor: 0x6a4060, intensity: 0.75 } });
  const key = new DirectionalLight({ color: 0xffe2bd, intensity: 2.6 });
  key.rotation.set(-0.7, 0.6, 0);
  studio.root.addChild(key);
  studio.camera.fov = 30;

  /** `x` and `y` are how far the card leans, so the monster is seen from that side. */
  function photograph(model: Container3D, target: RenderTexture, x = 0, y = 0) {
    const around = 0.184 - x * LEAN * 1.6, up = 0.188 + y * LEAN * 0.9;
    studio.camera.position.set(Math.sin(around) * Math.cos(up) * 3.05, 0.48 + Math.sin(up) * 3.05, Math.cos(around) * Math.cos(up) * 3.05);
    studio.camera.lookAt({ x: 0, y: 0.48, z: 0 });
    studio.root.addChild(model);
    app.renderer.render({ container: studio, target, clearColor: [0, 0, 0, 0] });
    studio.root.removeChild(model);
  }

  /** What stands in the window of a rare card. Monsters are photographed again whenever the card leans. */
  const subjects = new Map<string, { texture: RenderTexture; model: Container3D | null; x: number; y: number }>();
  function subjectOf(id: string) {
    let subject = subjects.get(id);
    if (!subject) {
      const texture = RenderTexture.create({ width: 512, height: 512, antialias: true, autoGenerateMipmaps: true });
      const model = hasModel(id) ? buildModel(id) : null;
      if (model) {
        photograph(model, texture);
      } else {
        const picture = new Graphics({ x: 256, y: 256, scale: 2 });
        TRICK_ART[id](picture);
        const holder = new Container();
        holder.addChild(picture);
        app.renderer.render({ container: holder, target: texture, clearColor: [0, 0, 0, 0] });
        holder.destroy({ children: true });
      }
      texture.source.updateMipmaps();
      subject = { texture, model, x: 0, y: 0 };
      subjects.set(id, subject);
    }
    return subject;
  }

  /** The framed picture of a card without a shader. */
  function drawPicture(card: Card, color: number, dark: number): Container[] {
    const box = { x: 20, y: 20, w: CARD_WIDTH - 40, h: 214, r: 12 };
    const mask = new Graphics().roundRect(box.x, box.y, box.w, box.h, box.r).fill(0xffffff);
    const art = new Container({ mask });
    const sky = new Graphics().rect(box.x, box.y, box.w, box.h).fill(gradient([mix(color, dark, 0.75), mix(color, dark, 0.3), dark]));
    sky.circle(228, 78, 78).fill({ color: mix(color, 0xffffff, 0.45), alpha: 0.22 }).circle(228, 78, 56).fill({ color: mix(color, 0xffffff, 0.6), alpha: 0.25 });
    for (let i = 0; i < 16; i++) {
      sky.circle(24 + ((i * 97) % 252), 24 + ((i * 61) % 170), 1.5 + (i % 3)).fill({ color: COLORS.text, alpha: 0.55 });
    }
    sky.ellipse(150, 236, 190, 46).fill({ color: dark, alpha: 0.9 });
    art.addChild(sky);
    if (hasModel(card.id)) {
      const model = buildModel(card.id);
      const texture = RenderTexture.create({ width: 420, height: 420, antialias: true });
      photograph(model, texture);
      model.destroy({ children: true });
      const photo = new Sprite({ texture, anchor: 0.5, x: 150, y: 134 });
      photo.setSize(232);
      art.addChild(photo);
    } else {
      const picture = new Graphics({ x: 155, y: 132 });
      TRICK_ART[card.id](picture);
      art.addChild(picture);
    }
    return [mask, art];
  }

  function draw(card: Card): Container {
    const root = new Container();
    const { color, name: planetName } = card.planet ? PLANETS[card.planet] : { color: COLORS.lamp, name: "Café" };
    const dark = mix(color, COLORS.space, 0.78);
    if (card.rarity === "super") {
      // no panel: the picture goes on underneath and only darkens, inside the gold lines
      root.addChild(new Graphics().roundRect(14, 222, CARD_WIDTH - 28, CARD_HEIGHT - 236, 14).fill(new FillGradient({
        type: "linear", start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local",
        colorStops: [{ offset: 0, color: "rgba(8,4,20,0)" }, { offset: 0.17, color: "rgba(8,4,20,0.74)" }, { offset: 1, color: "rgba(8,4,20,0.8)" }],
      })));
    } else if (hasFoil(card.id)) {
      root.addChild(new Graphics().roundRect(9, 236, CARD_WIDTH - 18, CARD_HEIGHT - 245, 17).fill({ color: COLORS.panel, alpha: 0.84 }));
    } else {
      const trim = card.rarity === "common" ? gradient([mix(color, COLORS.panel, 0.45), mix(color, COLORS.panel, 0.6)])
        : gradient([0xffffff, 0x9aa4c0, 0xf4f0ff, 0x7d86a6, 0xe6e9ff], true);
      root.addChild(new Graphics().roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 24).fill(trim)
        .roundRect(9, 9, CARD_WIDTH - 18, CARD_HEIGHT - 18, 17).fill(COLORS.panel), ...drawPicture(card, color, dark));
    }

    const add = (text: string, size: number, x: number, y: number, options = {}) => {
      const node = label(text, size, { align: "center", ...options });
      node.anchor.set(0.5);
      node.position.set(x, y);
      root.addChild(node);
      return node;
    };
    const name = add(card.name, 30, 150, 262, { fontWeight: "800" });
    if (name.width > 262) { name.scale.set(262 / name.width); }
    const type = card.type === "monster" ? "Monster" : card.type === "gear" ? "Gear" : card.type === "energy" ? "Energy" : card.showdown ? "Showdown Trick" : "Trick";
    add(`${planetName} · ${type}`, 18, 150, 290, { fill: mix(color, 0xffffff, 0.45) });
    // what's below that shares the room down to the edge: keywords as labels, then the text
    const keyword = mix(color, 0xffffff, 0.5);
    const lines: Container[] = [];
    /** Labels next to each other, as wide as the card at most. */
    const addRow = (row: Container) => {
      row.scale.set(Math.min(1, 262 / row.width));
      const holder = new Container();
      holder.addChild(row);
      lines.push(holder);
    };
    /** An Action's own price in a lamp-colored label, so it can't be taken for the card's. */
    const addPrice = (row: Container, from: number) => {
      const { action } = card;
      const parts = new Container();
      let x = 16;
      const word = (text: string, fill: number) => {
        const node = label(text, 25, { fontWeight: "900", fill });
        node.anchor.set(0, 0.5);
        node.position.set(x, 22);
        parts.addChild(node);
        x += node.width + 9;
      };
      word(action.showdown ? "Showdown Action" : "Action", COLORS.lamp);
      if (action.cost) {
        const cost = label(String(action.cost), 25, { fontWeight: "900", fill: 0x2a1a20 });
        cost.anchor.set(0.5);
        cost.position.set(x + 16, 22);
        parts.addChild(new Graphics().circle(x + 16, 22, 17).fill(COLORS.lamp), cost);
        x += 41;
      }
      for (const [planet, count] of recycled(action)) {
        for (let i = 0; i < count; i++) {
          parts.addChild(new Graphics().circle(x + 14, 22, 14).fill(PLANETS[planet].color).stroke({ width: 2.5, color: mix(PLANETS[planet].color, 0xffffff, 0.6) }).circle(x + 9, 17, 4.5).fill({ color: 0xffffff, alpha: 0.7 }));
          x += 36;
        }
      }
      if (action.exhaust) { word("Exhaust", COLORS.text); }
      if (action.sacrifice) { word(action.sacrifice === "self" ? "Sacrifice this" : "Sacrifice another", COLORS.text); }
      parts.addChildAt(new Graphics().roundRect(0, 0, x + 7, 44, 16).fill(0x3a2a20).stroke({ width: 3, color: COLORS.lamp }), 0);
      parts.x = from;
      row.addChild(parts);
    };
    if ((card.type === "monster" || card.action) && card.abilities) {
      const row = new Container();
      let x = 0;
      for (const [ability, value] of abilitiesOf(card)) {
        const text = label(keywordName(ability, value), 27, { fontWeight: "900" });
        const width = text.width + 36;
        text.anchor.set(0.5);
        text.position.set(x + width / 2, 22);
        row.addChild(new Graphics().roundRect(x, 0, width, 44, 16).fill(mix(color, COLORS.panel, 0.55)).stroke({ width: 3, color: keyword }), text);
        x += width + 8;
      }
      if (card.action) { addPrice(row, x); }
      addRow(row);
    } else if (card.action) {
      const row = new Container();
      addPrice(row, 0);
      addRow(row);
    }
    if (card.action) {
      lines.push(label(effectText(card.action.effect, (name) => term(name.replace(" ", "\u00a0"))), 22, {
        fontWeight: "600", padding: 6, align: "center", wordWrap: true, wordWrapWidth: 256, lineHeight: 25, tagStyles: termTags(keyword),
      }));
    }
    if (card.trigger) {
      // Always the same two parts: when it happens, then what happens
      lines.push(label(`<t>${TRIGGERS[card.trigger].name}:</t> ${effectText(card.effect, (name) => term(name.replace(" ", "\u00a0")))}`, 22, {
        fontWeight: "600", padding: 6, align: "center", wordWrap: true, wordWrapWidth: 256, lineHeight: 25,
        tagStyles: { ...termTags(keyword), t: { fill: COLORS.lamp, fontWeight: "800" } },
      }));
    }
    if (card.type === "energy") {
      for (const line of [`<t>Each turn:</t> ${term("1 energy")}`, `<t>Recycle:</t> ${term(`1 ${planetName} Power`)}`]) {
        lines.push(label(line, 20, { fontWeight: "600", padding: 6, tagStyles: { ...termTags(keyword), t: { fill: COLORS.lamp, fontWeight: "800" } } }));
      }
    }
    const room = 94, gap = 8;
    const total = lines.reduce((sum, line) => sum + line.height + gap, -gap);
    const fit = Math.min(1, room / total);
    let y = 307 + (room - total * fit) / 2;
    for (const line of lines) {
      const { width, height } = line;
      line.scale.set(fit);
      line.position.set(150 - (width * fit) / 2, y);
      y += (height + gap) * fit;
      root.addChild(line);
    }

    if (card.type === "energy") { return root; }
    root.addChild(new Graphics().circle(42, 42, 31).fill(COLORS.panel).circle(42, 42, 27).fill(COLORS.lamp));
    add(String(card.cost), 38, 42, 42, { fill: 0x2a1a20, fontWeight: "900" });
    // its Power cost: a planet for each, in a column so they show when cards overlap in the hand
    const powers = recycled(card).flatMap(([planet, count]) => Array.from({ length: count }, () => PLANETS[planet].color));
    if (powers.length) {
      const g = new Graphics().roundRect(21, 66, 42, 12 + powers.length * 38, 21).fill(COLORS.panel);
      powers.forEach((tone, i) => {
        const y = 94 + i * 37;
        g.circle(42, y, 15).fill(tone).circle(37, y - 5, 5).fill({ color: 0xffffff, alpha: 0.7 }).circle(42, y, 16).stroke({ width: 2.5, color: mix(tone, 0xffffff, 0.6) });
      });
      // back over the column
      g.circle(42, 42, 27).fill(COLORS.lamp);
      root.addChildAt(g, root.children.length - 1);
    }
    if (card.type !== "trick") {
      root.addChild(new Graphics().roundRect(227, 11, 62, 62, 18).fill(COLORS.panel).roundRect(231, 15, 54, 54, 15).fill(color));
      add(card.type === "gear" ? `+${card.power}` : String(card.power), card.type === "gear" ? 30 : 36, 258, 42, { fill: 0xffffff, fontWeight: "900", stroke: { color: 0x1a1326, width: 5 } });
    }
    return root;
  }

  function cardTexture(id: string): Texture {
    let texture = cards.get(id);
    if (!texture) {
      const picture = draw(CARDS[id]);
      texture = RenderTexture.create({ width: CARD_WIDTH, height: CARD_HEIGHT, resolution: 1.5, antialias: true, autoGenerateMipmaps: true });
      app.renderer.render({ container: picture, target: texture as RenderTexture, clearColor: [0, 0, 0, 0] });
      texture.source.updateMipmaps(); // without this the small sizes are blank
      picture.destroy({ children: true });
      cards.set(id, texture);
    }
    return texture;
  }

  const wears = new Map<string, Texture>();
  /** The wear of a copy, to lay over its card. Copies share a few looks per grade. */
  function wearTexture({ id, grade }: Copy): Texture {
    const key = `${grade}/${id % WEAR_LOOKS}`;
    let texture = wears.get(key);
    if (!texture) {
      const wear = drawWear(grade, id % WEAR_LOOKS);
      texture = RenderTexture.create({ width: CARD_WIDTH, height: CARD_HEIGHT, resolution: 1.5, autoGenerateMipmaps: true });
      app.renderer.render({ container: wear, target: texture as RenderTexture, clearColor: [0, 0, 0, 0] });
      texture.source.updateMipmaps();
      wear.shader?.destroy();
      wear.destroy();
      wears.set(key, texture);
    }
    return texture;
  }

  let time = 0;
  /** Where the mouse is. Null on touchscreens: rares only sway there. */
  let mouse: Point | null = null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** A card on screen, around its middle. Rares lean with the mouse and sway a little by themselves. */
  class CardView extends Container {
    private id = "";
    private look = "";
    private foil: ReturnType<typeof createFoil> | null = null;
    private tilt = { x: 0, y: 0 };
    private phase = Math.random() * 6;

    constructor(id?: string, copy?: Copy) {
      super();
      views.add(this);
      if (id) { this.show(id, copy); }
    }

    /** With a copy it's shown as worn as that is, and in its case if it's graded. Else it's like new. */
    show(id: string, copy: Copy | null = null) {
      const look = `${id}/${copy ? `${copy.id}/${copy.grade}/${copy.graded}` : ""}`;
      if (look === this.look) { return; }
      this.id = id;
      this.look = look;
      this.clear();
      const texture = cardTexture(id);
      const wear = copy && copy.grade < TOP_GRADE ? wearTexture(copy) : null;
      if (hasFoil(id)) {
        const { texture: subject, model } = subjectOf(id);
        this.foil = createFoil(id, subject, texture, wear ?? Texture.EMPTY, model === null);
        this.addChild(new Mesh({ geometry: foilGeometry, shader: this.foil.shader }));
      } else {
        this.addChild(new Sprite({ texture, anchor: 0.5 }));
        if (wear) { this.addChild(new Sprite({ texture: wear, anchor: 0.5 })); }
      }
      if (copy?.graded) { this.addChild(drawCase(copy)); }
    }

    private clear() {
      for (const child of this.removeChildren()) { child.destroy({ children: true }); }
      this.foil?.shader.destroy();
      this.foil = null;
    }

    private onScreen() {
      for (let node: Container = this; node.visible; node = node.parent) {
        if (node === app.stage) { return true; }
        if (!node.parent) { return false; }
      }
      return false;
    }

    /** Leans the card, and tells how. Null when there's nothing to animate. */
    lean(dt: number) {
      if (!this.foil || !this.onScreen()) { return null; }
      const { a, b, tx, ty } = this.worldTransform;
      const size = Math.hypot(a, b);
      let x = 0, y = 0;
      if (mouse && size > 0) {
        x = (mouse.x - tx) / (size * CARD_WIDTH * 0.5);
        y = (mouse.y - ty) / (size * CARD_HEIGHT * 0.5);
        // most with the mouse at the card's edge, less from farther away
        const far = Math.max(1, Math.hypot(x, y)) ** 1.6;
        x /= far;
        y /= far;
      }
      const sway = (calm ? 0.12 : 0.6) * (1 - 0.8 * Math.min(1, Math.hypot(x, y)));
      x += Math.sin(time * 0.9 + this.phase) * sway;
      y += Math.sin(time * 0.67 + this.phase * 1.3) * sway * 0.7;
      const ease = 1 - Math.exp(-9 * dt);
      this.tilt.x += (x - this.tilt.x) * ease;
      this.tilt.y += (y - this.tilt.y) * ease;
      const { uniforms } = this.foil;
      uniforms.uTilt[0] = this.tilt.x;
      uniforms.uTilt[1] = this.tilt.y;
      uniforms.uTime = calm ? time * 0.4 : time;
      return { id: this.id, size, ...this.tilt };
    }

    override destroy(options?: Parameters<Container["destroy"]>[0]) {
      views.delete(this);
      this.clear();
      super.destroy(options);
    }
  }
  type Lean = ReturnType<CardView["lean"]>;

  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") { mouse = null; return; }
    app.renderer.events.mapPositionToPoint(mouse ??= new Point(), e.clientX, e.clientY);
  });
  app.ticker.add(({ deltaMS }) => {
    const dt = Math.min(0.1, deltaMS / 1000);
    time += dt;
    // a monster has one photo, so its largest card on screen decides from where
    const largest = new Map<string, Lean>();
    for (const view of views) {
      const lean = view.lean(dt);
      if (lean && lean.size > (largest.get(lean.id)?.size ?? 0)) { largest.set(lean.id, lean); }
    }
    // one photo per frame, of whichever is most out of date
    let next: Lean = null, most = 0.004;
    for (const lean of largest.values()) {
      const { model, x, y } = subjects.get(lean.id);
      const change = model ? Math.hypot(lean.x - x, lean.y - y) * lean.size : 0;
      if (change > most) { most = change; next = lean; }
    }
    if (next) {
      const subject = subjects.get(next.id);
      photograph(subject.model, subject.texture, next.x, next.y);
      subject.texture.source.updateMipmaps();
      subject.x = next.x;
      subject.y = next.y;
    }
  });

  return {
    /** A still picture of something drawn around its middle, which is destroyed after. For the 3D scene. */
    photo(node: Container, width: number, height: number): Texture {
      const texture = RenderTexture.create({ width, height, antialias: true, autoGenerateMipmaps: true });
      const holder = new Container();
      node.position.set(width / 2, height / 2);
      holder.addChild(node);
      app.renderer.render({ container: holder, target: texture, clearColor: [0, 0, 0, 0] });
      texture.source.updateMipmaps();
      holder.destroy({ children: true });
      return texture;
    },
    /** Whether its picture is already drawn. */
    has: (id: string) => cards.has(id),
    /** A card to put on screen. Destroy it with its parent, or it stays in memory. */
    view: (id?: string, copy?: Copy) => new CardView(id, copy),
  };
}

export type CardView = ReturnType<CardArt["view"]>;
