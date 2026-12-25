import { Container, GlProgram, Graphics, Mesh, MeshGeometry, Rectangle, Shader, UniformGroup, type Sprite, type Texture } from "pixi.js";
import { CARDS, CENTURIES, PLANETS, type Card } from "../shared/cards.js";
import type { Copy } from "../shared/grading.js";
import { CARD_HEIGHT, CARD_WIDTH, FIGURE, type CardArt, type CardView } from "./cardArt.js";
import { Leaf } from "./leaf.js";
import { drawPlanet } from "./menu.js";
import { touchZoom } from "./screen.js";
import { audio } from "./sound.js";
import { createSparks, lightSprite } from "./sparks.js";
import { PALETTE, mixColor } from "./style.js";
import { COLORS, label } from "./theme.js";

/**
 * A super rare walks out, like a star onto the pitch. In seconds: the spotlights come on, three hints fall in front of the
 * closed gate (planet, kind, cost), it opens, someone walks out against the light, everything holds its breath, and then there
 * they are. Their card comes down on them last.
 */
const SPOTS = [0.35, 0.6, 0.85], HINTS = [1.35, 2.35, 3.35], HINT = 0.92, OPEN = 4.35, WALK = 4.85, STEPS = 5, STEP = 0.34;
const BREATH = WALK + STEPS * STEP, SHOW = BREATH + 0.5, SLAM = SHOW + 1.5, LANDED = SLAM + 0.34;
/** With reduced motion it goes straight to the card. */
const CALM_START = SHOW - 0.05;
/** The gate's middle and the edge of the floor, in half screens above the middle. The shader has the same. */
const GATE = 0.08, FLOOR = -0.52;

export const colorOfSuper = (card: Card) => (card.planet ? PLANETS[card.planet].color : COLORS.lamp);

const VERTEX = `#version 300 es
precision highp float;
in vec2 aPosition;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
out vec2 vP;
void main() {
  vP = vec2(aPosition.x, -aPosition.y) * 2.0;
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1)).xy, 0, 1);
}
`;
/*
 * The whole stage on one square: a round gate of hewn stones as around the table's moons, pillars, spotlights in smoke, and
 * a polished floor that mirrors it all. Everything is painted dark, and only light has color.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vP;
out vec4 result;
uniform vec2 uHalf;
uniform float uTime;
uniform float uSpots;
uniform float uOpen;
uniform float uPower;
uniform float uBeat;
uniform float uDark;
uniform float uSince;
uniform float uFlash;
uniform float uGlory;
uniform float uFade;
uniform vec3 uHue;
const vec3 VOID = vec3(0.045, 0.040, 0.080), PLUM = vec3(0.150, 0.080, 0.200), PINK = vec3(1.0, 0.31, 0.68), CYAN = vec3(0.25, 0.90, 0.82), PALE = vec3(1.0, 0.95, 0.88);
const float R = 0.56;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float smokeAt(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }
vec3 stone(vec2 p, float seed) { return mix(VOID * 1.6, PLUM, 0.35 + 0.4 * hash(vec2(seed, 3.0)) + 0.35 * (noise(p * vec2(9.0, 34.0) + seed * 9.0) - 0.5)); }
/** Pink light from the left and cyan from the right. */
vec3 sides(float x) { return mix(PINK, CYAN, smoothstep(-0.15, 0.15, x)); }

vec3 hall(vec2 p) {
  float smoke = smokeAt(p * 1.7 + vec2(uTime * 0.07, -uTime * 0.05));
  vec2 g = p - vec2(0.0, ${GATE.toFixed(2)});
  float r = length(g), angle = atan(g.y, g.x), ax = abs(p.x);
  vec3 c = mix(VOID * 0.55, PLUM * 0.55, smoke * 0.8) + uHue * 0.05 * smoke;

  for (int i = 0; i < 3; i++) {
    float d = abs(ax - 0.98 - float(i) * 0.44) - 0.10;
    if (d < 0.0) {
      c = stone(p * vec2(1.0, 0.5), float(i) + floor(p.y * 3.1 + float(i) * 0.4)) * 0.75;
      c *= 0.55 + 0.45 * smoothstep(0.0, 0.02, abs(fract(p.y * 3.1 + float(i) * 0.4) - 0.5) * 0.3 + 0.004);
      float inner = smoothstep(-0.05, 0.0, d) * step(ax, 0.98 + float(i) * 0.44);
      c += inner * uHue * (0.10 + 0.5 * uOpen) * exp(-float(i) * 0.7) + (smoothstep(-0.03, 0.0, d) - inner) * sides(p.x) * 0.28;
    }
  }

  // the light behind the gate, and its two doors
  float gap = uOpen * R * 1.05, inside = smoothstep(R + 0.004, R - 0.004, r);
  vec3 light = mix(uHue, PALE, exp(-r * 4.2) * 0.9 + 0.22 * (smoke - 0.4)) * (0.92 + 0.45 * exp(-r * 4.0));
  vec3 door = stone(g * 0.8, floor(g.y * 5.0) + sign(g.x)) * (0.6 + 0.5 * smoothstep(0.0, 0.03, abs(fract(g.y * 5.0) - 0.5) * 0.2));
  float seam = max(abs(g.x) - gap, 0.0);
  door += uHue * (exp(-seam * 46.0) * (0.12 + 1.1 * uPower) + exp(-seam * 9.0) * 0.30 * uPower);
  c = mix(c, mix(door, light, smoothstep(0.006, -0.006, abs(g.x) - gap) * step(0.001, uOpen)), inside);

  // the ring of stones. A third of its lamps lights up with each hint
  float at = (angle / 6.2831853 + 0.75) * 18.0, wedge = mod(floor(at), 18.0), across = abs(fract(at) - 0.5), edge = 0.17 + 0.035 * hash(vec2(wedge, 1.0));
  float ring = step(R, r) * step(r, R + edge) * step(across, 0.475);
  vec3 block = stone(g * 1.3, wedge) * (0.85 + 0.35 * dot(g / max(r, 0.01), vec2(-0.2, 0.98)));
  block += sides(g.x) * (smoothstep(R + edge - 0.022, R + edge, r) * 0.55 + smoothstep(0.44, 0.475, across) * 0.12);
  block += uHue * smoothstep(R + 0.03, R, r) * (0.15 + uPower * 0.9 + uOpen);
  float lamp = length(vec2(across * 0.38, r - R - 0.09)), lit = smoothstep(0.0, 0.06, uPower * 1.02 - fract(wedge / 18.0));
  block += lit * (mix(uHue, PALE, 0.55) * smoothstep(0.018, 0.010, lamp) + uHue * exp(-lamp * 30.0) * 0.55);
  c = mix(c, block, ring);

  // light that pours out of it
  float out_ = max(r - R, 0.0), beams = noise(vec2(angle * 5.0, uTime * 0.35)) * noise(vec2(angle * 13.0 + 4.0, 9.0 - uTime * 0.5));
  float shown = 1.0 - 0.75 * inside;
  c += uHue * (uOpen * exp(-out_ * 2.4) * 0.30 + (uOpen + uGlory) * beams * exp(-r * 0.95) * 0.85) * shown;
  float star = pow(0.5 + 0.5 * sin(angle * 12.0 + uTime * 0.35), 5.0) * 0.6 + pow(0.5 + 0.5 * sin(angle * 7.0 - uTime * 0.22), 9.0);
  c += mix(uHue, PALE, 0.35) * star * uGlory * exp(-r * 1.5) * 0.6 * shown;

  // spotlights in the smoke
  for (int i = 0; i < 6; i++) {
    float n = floor(float(i) / 2.0), side = mod(float(i), 2.0) * 2.0 - 1.0, on = clamp(uSpots - n, 0.0, 1.0);
    vec2 from = vec2(side * (0.55 + n * 0.55), 1.75), to = vec2(side * (0.12 + 0.25 * n) + sin(uTime * (0.7 + n * 0.2) + n * 2.0 + side) * 0.22 * (1.0 - uDark), ${FLOOR.toFixed(2)});
    vec2 way = normalize(to - from), v = p - from; float along = dot(v, way), wide = 0.025 + along * 0.085, off = abs(dot(v, vec2(-way.y, way.x)));
    c += mix(vec3(0.72, 0.68, 1.0), uHue, 0.35 + 0.15 * n) * exp(-off * off / (wide * wide)) * step(0.0, along) * on * (0.10 + 0.24 * smoke);
  }
  return c;
}

void main() {
  vec2 p = vP * uHalf; float below = ${FLOOR.toFixed(2)} - p.y;
  vec3 c;
  if (below > 0.0) {
    // a floor of large slabs that mirrors the hall, less the nearer it is
    float deep = below / (1.0 + below * 0.4);
    vec2 slab = vec2(p.x / (0.35 + below * 1.5), 1.0 / (0.12 + below)); vec2 cell = floor(slab * vec2(1.6, 1.4) + vec2(0.5, 0.0)), f = abs(fract(slab * vec2(1.6, 1.4) + vec2(0.5, 0.0)) - 0.5);
    float rough = noise(p * vec2(30.0, 120.0)) - 0.5, joint = smoothstep(0.5, 0.485, f.x) * smoothstep(0.5, 0.46, f.y);
    vec3 mirrored = hall(vec2(p.x * (1.0 - deep * 0.12) + rough * 0.03, ${FLOOR.toFixed(2)} + below * 1.25 + rough * 0.05));
    c = VOID * (0.7 + 0.6 * hash(cell)) + mirrored * (0.42 * exp(-below * 0.9)) * (0.75 + 0.5 * hash(cell + 4.0));
    c *= 0.55 + 0.45 * joint;
    // the path of light that leads out of the gate
    float path = smoothstep(0.10, -0.05, abs(p.x) - (0.28 + below * 0.75) * max(uOpen, 0.001));
    c += uHue * path * uOpen * (0.34 * exp(-below * 1.4)) * (0.7 + 0.6 * smokeAt(vec2(p.x * 3.0, below * 3.0 - uTime * 0.3)));
    c += uHue * exp(-below * 26.0) * (0.15 + 0.5 * uOpen + 0.3 * uPower) * exp(-abs(p.x) * 1.3);
  } else { c = hall(p); }
  float r = length(p - vec2(0.0, ${GATE.toFixed(2)}));
  c += uHue * uBeat * exp(-r * 1.8) * 0.35;
  c *= 1.0 - uDark * 0.86;
  // the more light there is in the middle, the darker the hall around it
  c *= 1.0 - 0.45 * uGlory * smoothstep(0.7, 1.7, r);
  float shock = uSince * 2.6;
  c += (mix(uHue, PALE, 0.4) * exp(-abs(r - shock) * 16.0) * 0.9 + uHue * exp(-abs(r - shock * 0.6) * 10.0) * 0.4) * exp(-uSince * 2.6) * step(0.0, uSince);
  c += mix(uHue, PALE, 0.4) * uFlash * exp(-r * 0.75);
  c *= 1.0 - 0.5 * smoothstep(0.75, 1.9, length(p / max(uHalf, vec2(1.0))) * 1.25);
  result = vec4(clamp(c, 0.0, 1.0), 1) * uFade;
}
`;
const SQUARE = new MeshGeometry({ positions: new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const out = (x: number) => 1 - (1 - clamp(x)) ** 3;

export interface Star { card: string; copy: Copy; back: Texture; note: string; noteColor: number; }

export function createWalkout(art: CardArt, over: () => void) {
  const root = new Container({ visible: false, eventMode: "static", cursor: "pointer" });
  root.on("pointerdown", (e) => e.stopPropagation());
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = new UniformGroup({
    uHalf: { value: new Float32Array([1, 1]), type: "vec2<f32>" }, uHue: { value: new Float32Array(3), type: "vec3<f32>" },
    ...Object.fromEntries(["uTime", "uSpots", "uOpen", "uPower", "uBeat", "uDark", "uSince", "uFlash", "uGlory", "uFade"].map((name) => [name, { value: 0, type: "f32" }])),
  } as any);
  const light = stage.uniforms as any;
  const set = new Mesh({ geometry: SQUARE, shader: new Shader({ glProgram: new GlProgram({ vertex: VERTEX, fragment: FRAGMENT, name: "walkout" }), resources: { stage } }) });
  /** All that shakes. */
  const shaken = new Container();
  const hints = new Container(), name = new Container(), body = new Container(), hero = new Container();
  const behind = createSparks(calm), front = createSparks(calm);
  const foot = new Container(), hint = label("", 17, { stroke: { color: PALETTE.void, width: 5, join: "round" } });
  hint.anchor.set(0.5);
  shaken.addChild(set, behind.root, hints, name, body, hero, front.root);
  root.addChild(shaken, foot, hint);
  const skip = matchMedia("(pointer: coarse)").matches ? "Tap" : "Click";

  let star: Star | null = null, color = 0;
  let time = 0, quake = 0, seen = 0, ember = 0, rocket = 0;
  let size = { width: 1280, height: 720 }, pixels = 1;
  /** What stands on the stage: the figure, dark or lit, and the light on its two edges. */
  let figure: Leaf = null, shade: Sprite = null, rims: Leaf[] = [], card: CardView = null, back: Leaf = null, glow: Sprite = null;
  /** Fades the gate's rumble out if it's skipped. */
  let hush: () => void = null;

  /** Half a screen in the shader's units, and where the middle is. */
  const unit = () => Math.min(size.height / 2, size.width * 0.72);
  const spot = (x: number, y: number) => ({ x: size.width / 2 + x * unit(), y: size.height / 2 - y * unit() });
  const cardScale = () => Math.min(1.12 * touchZoom(size.width, size.height, pixels), (size.height * 0.62) / CARD_HEIGHT, (size.width * 0.74) / CARD_WIDTH);
  const cardAt = () => ({ x: size.width / 2, y: size.height * 0.53 });
  const shake = (force: number) => { if (!calm) { quake = Math.max(quake, force); } };

  /** What each hint shows, around its middle: a picture or badges as on the card, over a word. */
  function hintsOf({ planet, type, cost, power, century, showdown }: Card): Container[] {
    const write = (text: string, large: boolean) => {
      const node = label(text, large ? 84 : 54, { fontWeight: "900", stroke: { color: PALETTE.void, width: large ? 14 : 10, join: "round" } });
      node.anchor.set(0.5);
      return node;
    };
    const home = new Container(), sign = new Graphics({ y: -34 }), kind = new Container(), price = new Container();
    if (planet) { drawPlanet(sign, planet, 0, 0, 92, 10); } else {
      for (const [r, alpha] of [[140, 0.05], [118, 0.09], [100, 0.14]]) { sign.circle(0, 0, r).fill({ color: COLORS.lamp, alpha }); }
      sign.moveTo(55, -64).arc(0, 0, 84.4, -0.864, 0.864, true).arc(39, 0, 66, 1.326, -1.326).fill(COLORS.lamp).star(46, 0, 5, 23, 10).fill(COLORS.lamp);
    }
    const from = write(planet ? PLANETS[planet].name : "Café", false);
    from.y = 104;
    home.addChild(sign, from);
    kind.addChild(write(type === "trick" && showdown ? "Showdown Trick" : { monster: "Monster", gear: "Gear", energy: "Energy", trick: "Trick" }[type], true));
    if (type === "energy") { price.addChild(write(CENTURIES.find(({ id }) => id === century).name, true)); } else {
      const badges: [string, string, boolean][] = [[String(cost), "Energy", true]];
      if (type !== "trick") { badges.push([type === "gear" ? `+${power}` : String(power), "Power", false]); }
      badges.forEach(([value, word, round], i) => {
        const badge = new Container({ x: (i - (badges.length - 1) / 2) * 230, y: -26 }), g = new Graphics();
        if (round) { g.circle(0, 0, 82).fill(COLORS.panel).circle(0, 0, 72).fill(COLORS.lamp); } else { g.roundRect(-78, -78, 156, 156, 44).fill(COLORS.panel).roundRect(-68, -68, 136, 136, 36).fill(color); }
        const number = label(value, 88, { fontWeight: "900", fill: round ? COLORS.ink : COLORS.text }), below = write(word, false);
        number.anchor.set(0.5);
        below.y = 122;
        badge.addChild(g, number, below);
        price.addChild(badge);
      });
    }
    return [home, kind, price];
  }

  function layout(width: number, height: number, scale = pixels) {
    size = { width, height };
    pixels = scale;
    if (!root.visible) { return; }
    root.hitArea = new Rectangle(0, 0, width, height);
    // a little larger, so no edge shows when it shakes
    set.scale.set(width * 1.06, height * 1.06);
    set.position.set(width / 2, height / 2);
    light.uHalf[0] = (width * 0.53) / unit();
    light.uHalf[1] = (height * 0.53) / unit();
    const zoom = touchZoom(width, height, scale);
    name.scale.set(1);
    name.scale.set(Math.min(1, (width * 0.94) / name.width, (height * 0.17) / name.height));
    name.position.set(width / 2, height * 0.115);
    for (const [i, each] of [...hints.children].entries()) { each.position.copyFrom(spot(0, GATE)); (each as any).fit = Math.min(1.5, (unit() * 1.05) / 360, (width * 0.9) / Math.max(1, each.getLocalBounds().width)) * (i === 1 ? 1.1 : 1); }
    foot.scale.set(zoom);
    foot.position.set(width / 2, cardAt().y + (CARD_HEIGHT / 2) * cardScale() + 32 * zoom);
    hint.scale.set(zoom);
    hint.position.set(width / 2, height - 22 * zoom);
  }

  function clear() {
    for (const each of [hints, name, body, hero, foot]) { for (const child of each.removeChildren()) { child.destroy({ children: true }); } }
    behind.clear();
    front.clear();
    hush = null;
  }

  /** Everything that happens once, as its time comes. */
  function moment(from: number, to: number) {
    const passes = (at: number) => from < at && to >= at;
    const { x, y } = spot(0, GATE), floor = spot(0, FLOOR);
    SPOTS.forEach((at, i) => { if (passes(at)) { audio.play("spotlight", { pitch: 1 + i * 0.12 }); shake(0.12); } });
    HINTS.forEach((at, i) => {
      if (!passes(at + 0.12)) { return; }
      audio.play("walkoutBeat", { pitch: 1 + i * 0.122 });
      shake(0.5);
      behind.wave(x, y, color, unit() * 2.2);
      behind.burst(x, y, { colors: [color, COLORS.text], count: 34, force: 620, size: 1.2 });
    });
    if (passes(OPEN)) { hush = audio.play("walkoutGate"); shake(0.35); }
    for (let i = 1; i <= STEPS; i++) {
      if (passes(WALK + i * STEP)) {
        audio.play("walkoutStep", { volume: 0.55 + i * 0.09, pitch: 1.1 - i * 0.03 });
        shake(0.1 + i * 0.07);
        const foot = spot(0, FLOOR - 0.06 - i * 0.05);
        for (const angle of [0, Math.PI]) { front.burst(foot.x + Math.cos(angle) * (40 + i * 14), foot.y, { colors: [color, mixColor(color, PALETTE.plum, 0.5)], count: 7, force: 240 + i * 40, angle, spread: 0.5, fall: -60 }); }
      }
    }
    if (passes(SHOW)) {
      audio.play("walkoutShow");
      shake(1);
      behind.burst(x, y, { colors: [color, COLORS.lamp, COLORS.text], count: 130, force: 1500, size: 1.8, seconds: 1.1 });
      // two fountains of sparks beside the gate
      for (const side of [-1, 1]) { front.burst(x + side * Math.min(unit() * 0.8, size.width * 0.44), floor.y, { colors: [color, COLORS.text, COLORS.lamp], count: 60, force: 1700, angle: -Math.PI / 2, spread: 0.16, size: 1.5, seconds: 1.2, fall: 900 }); }
      for (const [far, seconds] of [[3.4, 0.7], [2.2, 0.55]]) { behind.wave(x, y, color, unit() * far, seconds); }
    }
    if (passes(LANDED)) {
      const { x, y } = cardAt();
      audio.play("cardPlay");
      audio.play("revealSuper", { delay: 0.05 });
      shake(0.9);
      for (const [far, tone] of [[3, color], [2, COLORS.lamp]]) { behind.wave(x, y, tone, unit() * far, 0.6); }
      behind.burst(x, y, { colors: [color, COLORS.lamp, COLORS.text], count: 90, force: 1300, size: 1.6 });
      front.burst(x, y, { colors: [COLORS.lamp, color, COLORS.text, COLORS.violet], count: 90, force: 1100, foil: true, seconds: 1.9, size: 1.2 });
      rocket = 0.5;
    }
  }

  function press() {
    if (time < LANDED) {
      // straight to the card
      hush?.();
      time = seen = LANDED - 0.001;
      return;
    }
    if (time < LANDED + 0.35) { return; }
    root.visible = false;
    clear();
    over();
  }
  root.on("pointertap", press);

  return {
    root,
    isOpen: () => root.visible,
    press,
    layout,
    /** Where its card is now, and how large. */
    card: () => ({ ...cardAt(), scale: cardScale() }),
    /** Something to draw once before it's needed, so nothing stutters when it starts. */
    warmUp: () => new Mesh({ geometry: SQUARE, shader: set.shader, scale: 8 }),
    show(next: Star) {
      clear();
      star = next;
      const what = CARDS[star.card];
      color = colorOfSuper(what);
      [16, 8, 0].forEach((shift, i) => { light.uHue[i] = ((color >> shift) & 255) / 255; });
      time = calm ? CALM_START : 0;
      seen = time;
      quake = ember = 0;
      hints.addChild(...hintsOf(what));
      for (const each of hints.children) { each.visible = false; }
      const picture = art.figure(star.card);
      const leaf = () => new Leaf(picture, FIGURE.size, FIGURE.size, 0.07);
      glow = lightSprite("glow", color);
      rims = [PALETTE.pink, PALETTE.cyan].map((tone) => { const rim = leaf(); rim.paint(tone, 1); rim.blendMode = "add"; return rim; });
      figure = leaf();
      shade = lightSprite("glow", PALETTE.void);
      shade.blendMode = "normal";
      body.addChild(glow, shade, ...rims, figure);
      back = new Leaf(star.back, CARD_WIDTH, CARD_HEIGHT);
      card = art.view(star.card, star.copy);
      hero.addChild(back, card);
      const title = label(what.name, 104, { fontWeight: "900", align: "center", stroke: { color: PALETTE.void, width: 16, join: "round" }, dropShadow: { color, alpha: 0.9, blur: 26, distance: 0, angle: 0 }, padding: 34 });
      title.anchor.set(0.5);
      if (size.height > size.width && what.name.includes(" ")) {
        // on two lines, broken near the middle, so it's as large as it can be
        const words = what.name.split(" "), lengths = words.map((_, i) => Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length));
        const cut = lengths.indexOf(Math.min(...lengths.slice(1)), 1);
        title.text = `${words.slice(0, cut).join(" ")}\n${words.slice(cut).join(" ")}`;
      }
      name.addChild(title);
      const text = label(star.note, 26, { fontWeight: "900", fill: star.noteColor });
      text.anchor.set(0.5);
      foot.addChild(new Graphics().roundRect(-text.width / 2 - 20, -20, text.width + 40, 40, 20).fill({ color: COLORS.panel, alpha: 0.94 }).stroke({ width: 2.5, color }), text);
      root.visible = true;
      layout(size.width, size.height);
      this.tick(0);
    },
    tick(dt: number) {
      if (!root.visible) { return; }
      time += dt;
      moment(seen, time);
      seen = time;
      const t = time, landed = t >= LANDED, shown = t >= SHOW, u = unit();

      light.uTime = calm ? t * 0.3 : t;
      light.uFade = 1;
      light.uSpots = SPOTS.reduce((sum, at) => sum + smooth((t - at) / 0.12), 0);
      light.uPower = HINTS.reduce((sum, at) => sum + smooth((t - at - 0.1) / 0.25), 0) / 3;
      light.uBeat = [...HINTS.map((at) => at + 0.12), LANDED].reduce((sum, at) => sum + (t > at ? Math.exp(-(t - at) * 4.5) : 0), 0);
      const opened = smooth((t - OPEN) / 1.1) ** 1.4, breath = smooth((t - BREATH) / 0.22) * (shown ? 0 : 1);
      light.uOpen = opened * (1 + (calm ? 0 : Math.sin(t * 5) * 0.015));
      light.uDark = breath;
      light.uSince = shown ? t - SHOW : -1;
      // one soft flash, and at the start what is left of the one that brought you here
      light.uFlash = calm ? 0 : (shown ? 0.6 * Math.exp(-(t - SHOW) * 7) : 0) + (landed ? 0.28 * Math.exp(-(t - LANDED) * 9) : 0) + Math.exp(-t * 6) * 0.8;
      light.uGlory = shown ? smooth((t - SHOW) / 0.6) : 0;

      // hints fall onto the gate and are drawn into it
      for (const [i, each] of hints.children.entries()) {
        const since = t - HINTS[i];
        each.visible = since > 0 && since < HINT;
        if (!each.visible) { continue; }
        const fall = out(since / 0.14), gone = smooth((since - HINT + 0.16) / 0.16);
        const bounce = since > 0.12 ? 1 + 0.12 * Math.exp(-(since - 0.12) * 12) * Math.cos((since - 0.12) * 34) : 1;
        each.scale.set((each as any).fit * (3.2 - 2.2 * fall) * bounce * (1 + since * 0.05) * (1 - gone * 0.6));
        each.alpha = fall * (1 - gone);
      }

      // whoever it is, dark against the light until the show
      const goal = cardScale(), end = cardAt();
      const walked = clamp((t - WALK) / (STEPS * STEP)), stride = calm ? 0 : Math.sin(walked * STEPS * Math.PI) * (1 - breath);
      body.visible = t > WALK - 0.25 && t < LANDED;
      if (body.visible) {
        const near = walked ** 1.5, pose = shown ? 1 + 0.16 * Math.exp(-(t - SHOW) * 6) + (t - SHOW) * 0.035 : 1;
        const large = Math.min(1.85 * goal, (size.width * 1.02) / FIGURE.size), from = spot(0, FLOOR + 0.05), to = { x: size.width / 2, y: from.y + unit() * 0.38 };
        const wide = large * (0.3 + 0.7 * near) * pose;
        // its feet are on the floor, which comes nearer
        const ground = from.y + (to.y - from.y) * near;
        body.position.set(size.width / 2 + stride * 9 * near, ground - (FIGURE.size / 2) * wide * 0.94 - Math.abs(stride) * 15 * wide);
        body.scale.set(wide);
        body.rotation = stride * 0.045;
        body.alpha = smooth((t - WALK + 0.25) / 0.3);
        const dark = shown ? Math.max(0, 1 - (t - SHOW) / 0.18) : 1;
        figure.paint(shown ? 0xffffff : mixColor(PALETTE.void, color, 0.06), dark * (shown ? 1 : 0.97));
        rims.forEach((rim, i) => { rim.position.set((i ? 1 : -1) * 3.2, -1); rim.alpha = (shown ? 0.55 : 0.9 * (0.25 + 0.75 * near)) * (1 - breath * 0.35); });
        // its shadow lies on the floor, towards you
        shade.position.set(0, FIGURE.size * 0.47);
        shade.scale.set(2.5, 0.75);
        shade.alpha = 0.9;
        glow.scale.set(5.2);
        glow.alpha = shown ? 0.5 + 0.4 * Math.exp(-(t - SHOW) * 3) : 0.25 * near * (1 - breath);
      }

      name.visible = shown;
      if (shown) {
        const fall = out((t - SHOW) / 0.2), fit = Math.min(1, (size.width * 0.94) / (name.width / name.scale.x), (size.height * 0.17) / (name.height / name.scale.y));
        name.scale.set(fit * (calm ? 1 : 2.4 - 1.4 * fall));
        name.alpha = fall;
      }

      // the card comes down from in front of you, turning once and a half
      hero.visible = t > SLAM;
      if (hero.visible) {
        const way = clamp((t - SLAM) / (LANDED - SLAM)), since = t - LANDED;
        const wobble = landed && !calm ? Math.exp(-since * 5.5) * Math.sin(since * 19) : 0;
        const yaw = calm ? 0 : (1 - way) * Math.PI * 1.5 + wobble * 0.26, faces = Math.cos(yaw) > 0;
        card.visible = faces;
        back.visible = !faces;
        card.turn(yaw, wobble * 0.14);
        back.turn(yaw - Math.PI);
        hero.position.set(end.x, end.y + (landed && !calm ? Math.sin(since * 1.6) * 5 * smooth(since) : 0));
        hero.scale.set(goal * (landed ? 1 + (calm ? 0 : 0.09 * Math.exp(-since * 9) * Math.cos(since * 24)) : 2.7 - 1.7 * way * way));
        hero.alpha = clamp(way * 4);
      }
      foot.visible = landed;
      if (landed) { foot.alpha = smooth((t - LANDED - 0.2) / 0.3); }
      hint.visible = !landed || t > LANDED + 1;
      hint.text = landed ? `${skip} to go on` : `${skip} to skip`;

      // embers rise all the time, and fireworks go off behind the card
      ember += dt * (landed ? 26 : t > OPEN ? 20 : 7) * (calm ? 0.3 : 1);
      for (; ember > 1; ember--) { behind.burst(Math.random() * size.width, size.height * (0.72 + Math.random() * 0.3), { colors: [color, COLORS.lamp], count: 1, force: 60, fall: -170, seconds: 2.2, size: 0.8 }); }
      if (landed && !calm && (rocket -= dt) < 0) {
        rocket = 0.55 + Math.random() * 0.5;
        const side = Math.random() < 0.5 ? -1 : 1, x = size.width / 2 + side * Math.min(size.width * 0.44, u * (0.75 + Math.random() * 0.5)), y = size.height * (0.16 + Math.random() * 0.4), tone = [color, COLORS.lamp, COLORS.violet][Math.floor(Math.random() * 3)];
        behind.burst(x, y, { colors: [tone, COLORS.text], count: 34, force: 560, size: 1.1, seconds: 1 });
        behind.wave(x, y, tone, 190, 0.5);
      }
      behind.tick(dt);
      front.tick(dt);
      quake = Math.max(0, quake - dt * 2.6);
      const rough = quake * quake * 17;
      shaken.position.set(Math.sin(t * 83) * rough, Math.sin(t * 97 + 1) * rough);
    },
  };
}
