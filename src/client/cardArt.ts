import { DirectionalLight, View3D, type Container3D } from "@pixi/3d";
import { Container, FillGradient, Graphics, Mesh, Point, RenderTexture, Sprite, Texture, type Application } from "pixi.js";
import { CARDS, PLANETS, TRIGGERS, abilitiesOf, effectText, keywordName, type Card } from "../shared/cards.js";
import { LEAN, createFoil, foilGeometry, hasFoil } from "./foil.js";
import { buildModel, hasModel } from "./models.js";
import { COLORS, label, term, termTags } from "./theme.js";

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
};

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
    if (hasFoil(card.id)) {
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
    const type = card.type === "monster" ? "Monster" : card.type === "gear" ? "Gear" : card.showdown ? "Showdown Trick" : "Trick";
    add(`${planetName} · ${type}`, 18, 150, 290, { fill: mix(color, 0xffffff, 0.45) });
    // what's below that shares the room down to the edge: keywords as labels, then the text
    const keyword = mix(color, 0xffffff, 0.5);
    const lines: Container[] = [];
    if (card.type === "monster" && card.abilities) {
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
      lines.push(row);
    }
    if (card.trigger) {
      // Always the same two parts: when it happens, then what happens
      lines.push(label(`<t>${TRIGGERS[card.trigger].name}:</t> ${effectText(card.effect, term)}`, 22, {
        fontWeight: "600", align: "center", wordWrap: true, wordWrapWidth: 256, lineHeight: 25,
        tagStyles: { ...termTags(keyword), t: { fill: COLORS.lamp, fontWeight: "800" } },
      }));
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

    root.addChild(new Graphics().circle(42, 42, 31).fill(COLORS.panel).circle(42, 42, 27).fill(COLORS.lamp));
    add(String(card.cost), 38, 42, 42, { fill: 0x2a1a20, fontWeight: "900" });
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

  let time = 0;
  /** Where the mouse is. Null on touchscreens: rares only sway there. */
  let mouse: Point | null = null;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** A card on screen, around its middle. Rares lean with the mouse and sway a little by themselves. */
  class CardView extends Container {
    private id = "";
    private foil: ReturnType<typeof createFoil> | null = null;
    private tilt = { x: 0, y: 0 };
    private phase = Math.random() * 6;

    constructor(id?: string) {
      super();
      views.add(this);
      if (id) { this.show(id); }
    }

    show(id: string) {
      if (id === this.id) { return; }
      this.id = id;
      this.clear();
      const texture = cardTexture(id);
      if (hasFoil(id)) {
        const { texture: subject, model } = subjectOf(id);
        this.foil = createFoil(id, subject, texture, model === null);
        this.addChild(new Mesh({ geometry: foilGeometry, shader: this.foil.shader }));
      } else {
        this.addChild(new Sprite({ texture, anchor: 0.5 }));
      }
    }

    private clear() {
      for (const child of this.removeChildren()) { child.destroy(); }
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
    /** Whether its picture is already drawn. */
    has: (id: string) => cards.has(id),
    /** A card to put on screen. Destroy it with its parent, or it stays in memory. */
    view: (id?: string) => new CardView(id),
  };
}

export type CardView = ReturnType<CardArt["view"]>;
