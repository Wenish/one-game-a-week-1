import { DirectionalLight, View3D } from "@pixi/3d";
import { Container, FillGradient, Graphics, RenderTexture, Sprite, Texture, type Application } from "pixi.js";
import { CARDS, KEYWORDS, PLANETS, TRIGGERS, type Card } from "../shared/cards.js";
import { buildModel, hasModel } from "./models.js";
import { COLORS, label } from "./theme.js";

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
};

export type CardArt = ReturnType<typeof createCardArt>;

export function createCardArt(app: Application) {
  const cards = new Map<string, Texture>();

  // A small studio that photographs the same models the table uses
  const studio = new View3D({ width: 420, height: 420, environment: { skyColor: 0xcfc4ff, groundColor: 0x6a4060, intensity: 0.75 } });
  const key = new DirectionalLight({ color: 0xffe2bd, intensity: 2.6 });
  key.rotation.set(-0.7, 0.6, 0);
  studio.root.addChild(key);
  studio.camera.fov = 30;
  studio.camera.position.set(0.55, 1.05, 2.95);
  studio.camera.lookAt({ x: 0, y: 0.48, z: 0 });

  function photograph(id: string): Texture {
    const model = buildModel(id);
    studio.root.addChild(model);
    const target = RenderTexture.create({ width: 420, height: 420, antialias: true });
    app.renderer.render({ container: studio, target, clearColor: [0, 0, 0, 0] });
    model.destroy({ children: true });
    return target;
  }

  function draw(card: Card): Container {
    const root = new Container();
    const { color, name: planetName } = card.planet ? PLANETS[card.planet] : { color: COLORS.lamp, name: "Café" };
    const dark = mix(color, COLORS.space, 0.78);
    const full = card.rarity === "rare";
    const trim = card.rarity === "common" ? gradient([mix(color, COLORS.panel, 0.45), mix(color, COLORS.panel, 0.6)])
      : card.rarity === "uncommon" ? gradient([0xffffff, 0x9aa4c0, 0xf4f0ff, 0x7d86a6, 0xe6e9ff], true)
      : gradient([0xffe2a0, 0xff9ac0, 0xb79cff, 0x8fe8ff, 0xffe2a0], true);
    root.addChild(new Graphics().roundRect(0, 0, CARD_WIDTH, CARD_HEIGHT, 24).fill(trim)
      .roundRect(9, 9, CARD_WIDTH - 18, CARD_HEIGHT - 18, 17).fill(COLORS.panel));

    // art window: framed for commons, the whole card for rares
    const box = full ? { x: 9, y: 9, w: CARD_WIDTH - 18, h: CARD_HEIGHT - 18, r: 17 } : { x: 20, y: 20, w: CARD_WIDTH - 40, h: 214, r: 12 };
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
      const model = new Sprite({ texture: photograph(card.id), anchor: 0.5 });
      model.position.set(150, full ? 142 : 134);
      model.setSize(full ? 262 : 232);
      art.addChild(model);
    } else {
      const picture = new Graphics();
      TRICK_ART[card.id](picture);
      picture.position.set(155, 132);
      art.addChild(picture);
    }
    if (full) {
      const shine = new Graphics();
      for (const [x, w, c] of [[30, 34, 0xff9ac0], [92, 14, 0x8fe8ff], [208, 42, 0xb79cff]]) {
        shine.poly([x, 0, x + w, 0, x + w - 130, CARD_HEIGHT, x - 130, CARD_HEIGHT]).fill({ color: c, alpha: 0.13 });
      }
      shine.rect(0, 236, CARD_WIDTH, 180).fill({ color: COLORS.panel, alpha: 0.82 });
      art.addChild(shine);
    }
    root.addChild(mask, art);

    const add = (text: string, size: number, x: number, y: number, options = {}) => {
      const node = label(text, size, { align: "center", ...options });
      node.anchor.set(0.5);
      node.position.set(x, y);
      root.addChild(node);
      return node;
    };
    const name = add(card.name, 30, 150, 262, { fontWeight: "800" });
    if (name.width > 262) { name.scale.set(262 / name.width); }
    const type = card.type === "monster" ? "Monster" : card.type === "gear" ? "Gear" : card.showdown ? "Showdown Trick" : "Trick";
    const keyword = card.keyword && card.type === "monster" ? ` · ${KEYWORDS[card.keyword].name}` : "";
    add(`${planetName} · ${type}${keyword}`, 18, 150, 290, { fill: mix(color, 0xffffff, 0.45) });
    if (card.trigger) {
      // Always the same two parts: when it happens, then what happens
      add(`${TRIGGERS[card.trigger].name}:`, 20, 150, 318, { fill: COLORS.lamp, fontWeight: "800" });
      const effect = add(card.effect, 20, 150, 332, { fontWeight: "600", wordWrap: true, wordWrapWidth: 254, lineHeight: 23 });
      effect.anchor.set(0.5, 0);
      if (effect.height > 70) { effect.scale.set(70 / effect.height); }
    }

    root.addChild(new Graphics().circle(42, 42, 31).fill(COLORS.panel).circle(42, 42, 27).fill(COLORS.lamp));
    add(String(card.cost), 38, 42, 42, { fill: 0x2a1a20, fontWeight: "900" });
    if (card.type !== "trick") {
      root.addChild(new Graphics().roundRect(227, 11, 62, 62, 18).fill(COLORS.panel).roundRect(231, 15, 54, 54, 15).fill(color));
      add(card.type === "gear" ? `+${card.power}` : String(card.power), card.type === "gear" ? 30 : 36, 258, 42, { fill: 0xffffff, fontWeight: "900", stroke: { color: 0x1a1326, width: 5 } });
    }
    return root;
  }

  return {
    /** Whether its picture is already drawn. */
    has: (id: string) => cards.has(id),
    card(id: string): Texture {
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
    },
  };
}
