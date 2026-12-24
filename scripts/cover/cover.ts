/** The itch.io cover, staged from the game's own models: two monsters and the café's cat meet on a moon. */
import { Container3D, FlatMaterial, Geometry3D, IcosahedronGeometry, Mesh3D, PlaneGeometry, SphereGeometry, View3D, getAttributeData } from "@pixi/3d";
import { BloomEffect } from "@pixi/3d/extras";
import { Application, Assets, type Texture } from "pixi.js";
import { paint, starsBit } from "../../src/client/artDirection.js";
import { light, type LightPreset } from "../../src/client/lights.js";
import { buildModel } from "../../src/client/models.js";
import { PALETTE } from "../../src/client/style.js";
import { COLORS, label, loadFont } from "../../src/client/theme.js";

const WIDTH = 630, HEIGHT = 500;
const app = new Application();
const [skyTexture, ringTexture] = await Promise.all([Assets.load<Texture>("/assets/sky.webp"), Assets.load<Texture>("/assets/rings.webp"), loadFont()]);
await app.init({ width: WIDTH, height: HEIGHT, resolution: 2, autoDensity: true, antialias: true, background: COLORS.space, preserveDrawingBuffer: true });
document.getElementById("game")!.appendChild(app.canvas);

/** The match's light, but from the front left, so every face is lit at 315 pixels too. */
const STAGE: LightPreset = {
  view: { environment: { skyColor: 0x9a8fe0, groundColor: 0x6a2c64, intensity: 0.75 } },
  sun: { color: 0xfff0e2, intensity: 2.5, pitch: -0.72, yaw: -0.32, across: 9 },
  neon: [{ color: PALETTE.pink, intensity: 2.6, at: { x: -5, y: 1.8, z: -1.6 } }, { color: PALETTE.cyan, intensity: 2.4, at: { x: 5, y: 1.6, z: -1.6 } }],
};
const view = new View3D({ width: WIDTH, height: HEIGHT, shadowQuality: "high", passes: [new BloomEffect({ intensity: 0.45, radius: 0.5 })], ...STAGE.view });
app.stage.addChild(view);
view.camera.fov = 30;
view.camera.position.set(0, 1.70, 6.72);
view.camera.lookAt({ x: 0, y: 1.02, z: 0 });
light(view.root, STAGE);

const add = async (id: string, x: number, y: number, z: number, size: number, turn = 0, lean = 0) => {
  const model = buildModel(id);
  await model.ready;
  model.position.set(x, y, z);
  model.scale.set(size, size, size);
  model.rotation.set(0, turn, lean);
  view.root.addChild(model);
  return model;
};

// space, and the ringed planet the café orbits
const dome = new Mesh3D({ geometry: new SphereGeometry({ radius: 30, widthSegments: 48, heightSegments: 24 }), material: new FlatMaterial({ baseColorTexture: skyTexture, doubleSided: true, extraBits: [starsBit] }), castShadow: false, parent: view.root });
dome.rotation.y = 2.75;
/** A ball cut into flat planes, like everything else in this world. `dent` pushes a point in or out. */
const hewn = (detail: number, color: number, dent = (_x: number, _y: number, _z: number) => 0) => {
  const from = new IcosahedronGeometry({ radius: 1, detail }), points = getAttributeData(from, "aPosition", 3), order = from.indexBuffer ? [...from.indexBuffer.data] : [...Array(points.length / 3).keys()];
  const positions: number[] = [], normals: number[] = [];
  for (let i = 0; i < order.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => { const p = [0, 1, 2].map((n) => points[order[i + k] * 3 + n]), long = Math.hypot(...p); return p.map((x) => (x / long) * (1 + dent(p[0] / long, p[1] / long, p[2] / long))); });
    const u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], long = Math.hypot(...n);
    positions.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) { normals.push(...n.map((x) => x / long)); }
  }
  return new Mesh3D({ geometry: new Geometry3D({ positions: Float32Array.from(positions), normals: Float32Array.from(normals), indices: Uint16Array.from({ length: positions.length / 3 }, (_, i) => i) }), material: paint(color, undefined, "painted") });
};
const uneven = (x: number, y: number, z: number) => 0.5 * Math.sin(x * 7 + y * 5) * Math.sin(z * 8 - x * 4) + 0.5 * Math.sin(y * 11 + z * 6);

const planet = new Container3D({ parent: view.root }), ball = hewn(2, 0xa070ff, (x, y, z) => 0.02 * uneven(x, y, z));
ball.castShadow = false;
ball.scale.set(2.5, 2.5, 2.5);
planet.addChild(ball);
const ring = new Mesh3D({ geometry: new PlaneGeometry({ width: 1, height: 1 }), material: new FlatMaterial({ baseColorTexture: ringTexture, alphaMode: "blend", doubleSided: true }), castShadow: false, parent: planet });
ring.rotation.set(-Math.PI / 2 + 0.42, 0.32, 0);
ring.scale.set(11, 11, 1);
planet.position.set(0.35, 1.05, -9);

// the moon they're fighting over is the ground
const MOON = 4.6, moon = hewn(3, 0xdccff8, (x, y, z) => 0.022 * uneven(x * 3.1, y * 3.1, z * 3.1) + 0.008 * uneven(z * 9, x * 9, y * 9));
moon.scale.set(MOON, MOON, MOON);
moon.position.set(0, -MOON, 0);
view.root.addChild(moon);
const ground = (x: number, z: number) => Math.sqrt(MOON * MOON - x * x - z * z) - MOON;

/** Puts a creature on the moon at this place, upright. */
const stand = async (id: string, x: number, z: number, size: number, turn: number, lean = 0, sink = 0) => add(id, x, ground(x, z) - sink, z, size, turn, lean);
await stand("cindra-m6", -1.22, 0.1, 1.5, 0.5, 0.10, 0.03);
await stand("nocthra-m4", 1.24, 0.1, 1.42, -0.42, -0.10, 0.03);
await stand("cafe-m2", 0, 1.35, 1.0, 0.05, 0, 0.02);

for (const [text, size, y] of [["MOONHOLD", 92, 58], ["CAFÉ", 62, 128]] as const) {
  const title = label(text, size, {
    fontWeight: "900", letterSpacing: 2, padding: 40, stroke: { color: 0x1c1030, width: 16, join: "round" },
    fill: y < 100 ? COLORS.text : COLORS.lamp, dropShadow: { color: COLORS.pink, blur: 16, distance: 0, alpha: 0.9 },
  }, 2);
  title.anchor.set(0.5);
  title.scale.set(Math.min(1, (WIDTH - 40) / title.width));
  title.position.set(WIDTH / 2, y);
  app.stage.addChild(title);
}
let frames = 0;
app.ticker.add(() => { if (++frames === 20) document.documentElement.dataset.ready = "true"; });
