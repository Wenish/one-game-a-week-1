/**
 * The art review room: the game's own scene and card code, staged without a server, so what is judged here is what
 * players see. Run it with `node scripts/art/gallery/shoot.mjs`; Documentation/ArtDirection/QUALITY_VALIDATION.md
 * says what to look for.
 *   ?view=table     a match in progress, from the gameplay camera. `ids` are the monsters, first half yours
 *                   `fx` plays an effect (hit, block, capture, defeat, starlight, swarm, deny, finisher), seen `after` seconds later
 *   ?view=cards     cards at the size `scale` (0.42 is the hand, 1.6 the largest)
 *   ?view=showcase  creatures in rows, `across` in each, as if on a plinth. `turn` in degrees, `up` how high the camera is
 *   ?view=lobby     the café without guests
 * `ids=monsters`, `gear` or `all` stands for all of them. Without `view` it's the table.
 */
import { View3D } from "@pixi/3d";
import { BloomEffect } from "@pixi/3d/extras";
import { CARDS } from "../../../src/shared/cards.js";
import type { Match, Monster } from "../../../src/shared/rules.js";
import { createCardArt } from "../../../src/client/cardArt.js";
import { SHOWCASE, light } from "../../../src/client/lights.js";
import { buildModel } from "../../../src/client/models.js";
import { createScene } from "../../../src/client/scene.js";
import { loadFont, sideColor } from "../../../src/client/theme.js";

const query = new URLSearchParams(location.search);
const view = query.get("view") ?? "table";
const all = Object.values(CARDS);
const kinds: Record<string, () => string[]> = {
  monsters: () => all.filter(({ type }) => type === "monster").map(({ id }) => id), gear: () => all.filter(({ type }) => type === "gear").map(({ id }) => id), all: () => all.map(({ id }) => id),
};
const wanted = query.get("ids") ?? "";
const ids = kinds[wanted]?.() ?? wanted.split(",").filter(Boolean);
await loadFont();
const scene = await createScene();
const { app } = scene;
/** Plays an effect, once the scene has settled. */
let start: (() => void) | null = null;
let started = -1;
const art = createCardArt(app);
await (art as any).ready?.(ids);

if (view === "cards") {
  scene.view.visible = false;
  const scale = Number(query.get("scale") ?? 0.6), gap = 12, w = 300 * scale + gap, h = 416 * scale + gap;
  const across = Math.floor((app.screen.width - gap) / w);
  ids.filter((id) => CARDS[id]).forEach((id, i) => {
    const card = art.view(id);
    card.scale.set(scale);
    card.position.set(gap + w * (i % across) + (300 * scale) / 2, gap + h * Math.floor(i / across) + (416 * scale) / 2);
    app.stage.addChild(card);
  });
} else if (view === "table") {
  scene.setMode("match");
  const cast = ids.length ? ids : ["vitrix-heron", "cindra-m1", "vitrix-m4", "mosshara-m4", "nocthra-m4", "cindra-m6"];
  // 0 and 1 are the moons, -1 the docks
  const zones = (query.get("zones") ?? "").split(",").filter(Boolean).map(Number);
  const monsters = cast.map((card, i) => ({
    id: i + 1, card, owner: i < cast.length / 2 ? 0 : 1, zone: zones[i] ?? [0, 0, -1][i % 3], power: CARDS[card].power, damage: 0, tired: i % 3 === 2, pinned: false, shielded: i === 1, gear: "",
  })) as unknown as Monster[];
  const side = (planets: string[]) => ({ planets, deck: Array(18).fill(""), hand: [], looking: [], energies: Array.from({ length: 12 }, (_, i) => `${planets[i % 2]}-e${1 + (i % 4)}`), pile: [], energy: 4, score: 2, lost: "", looks: {} });
  const match = {
    round: 3, turn: 0, first: 0, sudden: false, winner: -1, winMoon: -1, nextId: 99, sides: [side(["cindra", "vitrix"]), side(["mosshara", "nocthra"])],
    moons: [{ holder: 1, heldAtStart: 1, shadow: 0 }, { holder: 0, heldAtStart: 0, shadow: 0 }], monsters, showdown: null,
  } as unknown as Match;
  (match.sides as any)[0].pile = [0, 1, 2, 3, 4]; (match.sides as any)[1].pile = [0, 1, 2];
  scene.sync(match, 0, (m) => m.owner === 0 && !m.tired);
  scene.arrive();
  const effects: Record<string, () => void> = {
    hit: () => { scene.hit(4, 5, false); scene.hit(5, 2, false); },
    block: () => scene.block(2),
    capture: () => scene.celebrate(0, sideColor(true)),
    defeat: () => scene.sync({ ...match, monsters: monsters.filter(({ id }) => id !== 4 && id !== 1) }, 0, () => false),
    starlight: () => scene.starlight(),
    swarm: () => scene.swarm(1, [4, 5].map((id) => ({ id, land: () => scene.hit(id, 3, false) }))),
    // the strike comes a moment after the monster is gone from the match, as in the game
    deny: () => { scene.deny(4, 0, () => scene.hit(4, 5, true)); scene.sync({ ...match, monsters: monsters.filter(({ id }) => id !== 4) }, 0, () => false); },
    finisher: () => scene.startFinisher({ ...match, winner: 0, winMoon: 0 }),
  };
  start = effects[query.get("fx") ?? ""] ?? null;
} else if (view === "showcase") {
  scene.view.visible = false;
  const across = Number(query.get("across") ?? 6), rows = Math.ceil(ids.length / across), up = (Number(query.get("up") ?? 18) * Math.PI) / 180, turn = (Number(query.get("turn") ?? 25) * Math.PI) / 180;
  const stage = new View3D({ autoResize: true, eventMode: "none", passes: [new BloomEffect({ intensity: 0.7, radius: 0.62 })], ...SHOWCASE.view });
  app.stage.addChildAt(stage, 0);
  light(stage.root, SHOWCASE);
  const high = 1.5, wide = 1.35;
  ids.forEach((id, i) => {
    const model = buildModel(id), row = Math.floor(i / across);
    model.position.set((i % across - (Math.min(across, ids.length) - 1) / 2) * wide, ((rows - 1) / 2 - row) * high - 0.52, 0);
    model.rotation.set(up, 0, 0);
    model.children[0].rotation.y = turn;
    stage.root.addChild(model);
  });
  const aspect = app.screen.width / app.screen.height, tall = Math.max(rows * high, (Math.min(across, ids.length) * wide) / aspect);
  stage.camera.fov = 20;
  stage.camera.position.set(0, 0, tall / 2 / Math.tan((10 * Math.PI) / 180) + 0.5);
  stage.camera.lookAt({ x: 0, y: 0, z: 0 });
} else {
  scene.setMode("lobby");
  scene.arrive();
}

let time = 0;
app.ticker.add((ticker) => {
  const dt = Math.min(0.1, ticker.deltaMS / 1000);
  time += dt;
  if (view !== "cards" && view !== "showcase") { scene.update(dt, null); }
  if (start && time > 3) {
    if (started < 0) { started = time; start(); }
    if (time < started + Number(query.get("after") ?? 0.3)) { return; }
    app.ticker.stop();
  }
  if (time > Number(query.get("wait") ?? (start ? 3 : 4))) { document.documentElement.dataset.ready = "true"; }
});
