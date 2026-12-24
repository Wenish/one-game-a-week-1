/** The itch.io cover, staged from the game's own models. */
import { Container3D, DirectionalLight, PointLight, View3D } from "@pixi/3d";
import { BloomEffect } from "@pixi/3d/extras";
import { Application, Graphics } from "pixi.js";
import { build, buildModel, loadModels, type Part } from "../../src/client/models.js";
import { COLORS, label, loadFont } from "../../src/client/theme.js";

const WIDTH = 630, HEIGHT = 500;
const app = new Application();
await Promise.all([loadModels("/assets/models.bin"), loadFont()]);
await app.init({ width: WIDTH, height: HEIGHT, resolution: 2, autoDensity: true, antialias: true, background: COLORS.space, preserveDrawingBuffer: true });
document.getElementById("game")!.appendChild(app.canvas);

const view = new View3D({
  width: WIDTH, height: HEIGHT, shadowQuality: "high", passes: [new BloomEffect({ intensity: 0.5, radius: 0.55 })],
  environment: { skyColor: 0x9a90d8, groundColor: 0x5a3050, intensity: 0.75 },
});
app.stage.addChild(view);
view.camera.fov = 34;
view.camera.position.set(0, 1.75, 6.3);
view.camera.lookAt({ x: 0, y: 1.12, z: 0 });
const sun = new DirectionalLight({ color: 0xffe2bd, intensity: 2.5, castShadow: true });
sun.rotation.set(-0.75, 0.55, 0);
view.root.addChild(
  sun,
  new PointLight({ color: COLORS.pink, intensity: 16, range: 8, position: { x: -3.2, y: 1.6, z: 0.6 } }),
  new PointLight({ color: COLORS.teal, intensity: 16, range: 8, position: { x: 3.2, y: 1.6, z: 0.6 } }),
);

const add = (node: Container3D, x: number, y: number, z: number, size = 1, turn = 0, lean = 0) => {
  node.position.set(x, y, z);
  node.scale.set(size, size, size);
  node.rotation.set(0, turn, lean);
  view.root.addChild(node);
  return node;
};

const creature = async (id: string) => { const model = buildModel(id); await model.ready; return model; };

// a big moon to fight over
add(build([
  ["ball", 0xcfc4d8, [0, 0, 0], [6.6, 5.6, 5.6]],
  ["ball", 0xa79bb5, [-0.75, 2.2, 1.55], [0.75, 0.3, 0.55], [0.6, 0, 0.25]],
  ["ball", 0xa79bb5, [0.95, 2.05, 1.7], [0.5, 0.2, 0.4], [0.65, 0, -0.35]],
]), 0, -2.38, 0);

// the café's ringed planet
const planet = add(build([
  ["ball", 0x6a3fa8, [0, 0, 0], [3.4, 3.4, 3.4]],
  ["hoop", COLORS.lamp, [0, 0, 0], [5, 5, 3], [1.35, 0.2, 0], 0.5],
  ["hoop", COLORS.pink, [0, 0, 0], [5.8, 5.8, 3], [1.35, 0.2, 0], 0.5],
]), 3.3, 1.5, -6);
for (const mesh of planet.children as any[]) mesh.castShadow = false;

add(await creature("mosshara-m6"), -1.34, -0.1, 0.3, 1.4, 0.4, 0.1);
add(await creature("nocthra-m4"), 1.36, -0.06, 0.3, 1.35, -0.4, -0.1);
add(await creature("cindra-m6"), 0, 0.24, 0.25, 1.4, 0.1);
const mug = (color: number): Part[] => [
  ["tube", color, [0, 0.25, 0], [0.42, 0.5, 0.42]], ["tube", 0x4a2a1c, [0, 0.47, 0], [0.35, 0.08, 0.35]],
  ["ring", color, [0.24, 0.26, 0], [0.3, 0.6, 0.34], [Math.PI / 2, 0, 0]],
];
add(build(mug(COLORS.pink)), -0.62, -0.06, 1.5, 0.75, Math.PI, 0.14);
add(build(mug(COLORS.teal)), 0.66, -0.06, 1.5, 0.75, 0, -0.14);

const stars = new Graphics();
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 70; i++) stars.circle(random() * WIDTH, random() * 330, 0.6 + random() * 1.3).fill({ color: 0xfff3e0, alpha: 0.35 + random() * 0.6 });
app.stage.addChildAt(stars, 0);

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
