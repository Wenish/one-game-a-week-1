import {
  Container3D, CubeGeometry, DirectionalLight, FlatMaterial, Material3D, Mesh3D, PointLight, SpotLight, Vector3, View3D,
} from "@pixi/3d";
import { BloomEffect } from "@pixi/3d/extras";
import { Application, Point } from "pixi.js";
import { CARDS, PLANETS, colorOf, totalCost, type Card, type Rarity } from "../shared/cards.js";
import { MOONS, PLANET_PILE } from "../shared/constants.js";
import { DOCK, at, flippedOf, glowing, other, planetAt, type Match, type Monster } from "../shared/rules.js";
import { createAmbience } from "./ambience.js";
import { createDenial } from "./denial.js";
import { createLobby } from "./lobby.js";
import { build, bareTree, buildModel, paint, skullet, type Part } from "./models.js";
import { createShips } from "./ships.js";
import { audio } from "./sound.js";
import { createSwarm } from "./swarm.js";
import { COLORS, sideColor } from "./theme.js";

const TABLE = { width: 4, depth: 2.6 };
const MOON_X = [-0.95, 0.95];
/** Monsters that cost more stand taller. */
const heightOf = (card: Card) => 0.32 + 0.28 * Math.min(1, Math.max(0, totalCost(card) - 2) / 8);

interface Piece {
  node: Container3D;
  model: Container3D;
  base: Mesh3D;
  gear: Mesh3D | null;
  /** The bubble around a shielded monster. */
  bubble: Container3D | null;
  /** The small skulls that circle Deathskull in Space Wood. */
  swarm: Container3D | null;
  monster: Monster;
  target: Vector3;
  height: number;
  /** 0 to 1 while it pops in. */
  born: number;
  /** Seconds into its attack, or -1. */
  lunge: number;
  phase: number;
  /** Knocked back from the enemy by this much, on a spring. */
  push: number;
  pushSpeed: number;
  /** 0 to 1, how hard it trembles. */
  shiver: number;
  /** Seconds left of glowing white, and the materials to go back to. */
  flash: number;
  skin: Mesh3D["material"][] | null;
  /** Seconds left of hopping for joy. */
  cheer: number;
  /** Seconds until it bursts, once destroyed. */
  dying: number;
  /** Falls apart into light instead, struck by Deny. */
  dissolve: boolean;
}

interface Spark { mesh: Mesh3D; velocity: Vector3; life: number; size: number; }
/** One planet of a pile. `glow` eases between 0, dark, and 1, ready to be spent. */
interface Orb { ball: Mesh3D; halo: Mesh3D; pool: Mesh3D; lit: boolean; flipped: boolean; glow: number; pop: number; card: string; trim: Container3D | null; }
interface Ripple { mesh: Mesh3D; material: FlatMaterial; life: number; size: number; }

const DEATH_SECONDS = 0.42;
const DISSOLVE_SECONDS = 0.85, EMERALD = 0x2dff94;
const CHEER_SECONDS = 0.5;
/** An attack: lean back, dash, and touch the enemy just as the server's damage arrives, 0.5 seconds in. */
const DASH = 0.36, CONTACT = 0.48, RETURN = 0.64, LUNGE_END = 0.95;
/** For people who asked their system for less motion. */
const MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.15 : 1;

/** What the rarer energy cards have around their planet, which is 1 wide. */
const TRIMS: Record<Rarity, Part[]> = {
  common: [],
  uncommon: [["ring", 0xe6e9ff, [0, 0, 0], [1.65, 0.7, 1.65], [0.35, 0, -0.3]]],
  rare: [["ring", 0xfff3e0, [0, 0, 0], [1.65, 0.7, 1.65], [0.35, 0, -0.3]], ["ball", 0xfff3e0, [0.85, 0.35, 0], [0.32, 0.32, 0.32]]],
  super: [["ring", 0xffd166, [0, 0, 0], [1.7, 1, 1.7], [0.5, 0, -0.4]], ["ring", 0xffd166, [0, 0, 0], [1.7, 1, 1.7], [0.5, 0, 0.9]], ["gem", 0xffd166, [0, 0.95, 0], [0.4, 0.55, 0.4]]],
};
/** A planet whose energy has been spent: still its color, but without light. */
const dim = (color: number) => [16, 8, 0].reduce((out, shift) => out | (Math.round(((color >> shift) & 255) * 0.3 + 14) << shift), 0);

/** How far toward the enemy a monster is, this many seconds into its attack. */
function reach(t: number): number {
  if (t < 0 || t > LUNGE_END) { return 0; }
  if (t < DASH) { return -0.1 * Math.sin((t / DASH) * Math.PI / 2); }
  if (t < CONTACT) { return -0.1 + 0.33 * ((t - DASH) / (CONTACT - DASH)) ** 2; }
  if (t < RETURN) { return 0.23; }
  return 0.115 * (1 + Math.cos(((t - RETURN) / (LUNGE_END - RETURN)) * Math.PI));
}

export type Scene = Awaited<ReturnType<typeof createScene>>;

export async function createScene() {
  const app = new Application();
  await app.init({
    resizeTo: window, antialias: true, background: COLORS.space,
    resolution: Math.min(devicePixelRatio, 2), autoDensity: true,
  });
  document.getElementById("game")!.appendChild(app.canvas);

  const bloom = new BloomEffect({ intensity: 0.55, radius: 0.55 });
  const view = new View3D({
    autoResize: true, shadowQuality: "medium", eventMode: "none", passes: [bloom],
    environment: { skyColor: 0x8f86c8, groundColor: 0x4a2a44, intensity: 0.62 },
  });
  app.stage.addChild(view);
  const world = new Container3D({ parent: view.root, visible: false });
  const lobby = createLobby(view);

  // Warm lamp overhead, pink rim from their side and teal from yours
  const lamp = new SpotLight({ color: COLORS.lamp, intensity: 62, range: 12, coneAngle: 42, penumbra: 0.6, castShadow: true });
  lamp.position.set(0.3, 4.2, 0.5);
  lamp.lookAt({ x: 0, y: 0, z: 0 });
  const front = new DirectionalLight({ color: 0xffe6cc, intensity: 1.3 });
  front.rotation.set(-0.7, 0.25, 0);
  world.addChild(
    lamp, front,
    new PointLight({ color: COLORS.pink, intensity: 5, range: 5, position: { x: -2.3, y: 1, z: -1.7 } }),
    new PointLight({ color: COLORS.teal, intensity: 5, range: 5, position: { x: 2.3, y: 1, z: 1.7 } }),
  );

  const mugs = buildRoom(world);
  const planet = buildSky(view.root);
  const ships = createShips(view);
  const ambience = createAmbience(audio.seconds);
  /** Seconds until the camera has come to rest, after going to a table or back. */
  let settling = 0;

  // --- table pieces that change ---
  const moons = MOON_X.map((x) => {
    const moon = build([
      ["ball", 0xcfc4d8, [0, 0.03, 0], [0.6, 0.6, 0.6]],
      ["ball", 0xa79bb5, [0.12, 0.27, 0.1], [0.16, 0.07, 0.16], [0.4, 0, -0.4]],
      ["ball", 0xa79bb5, [-0.13, 0.25, 0.12], [0.11, 0.05, 0.11], [0.5, 0, 0.5]],
      ["ball", 0xa79bb5, [-0.02, 0.31, -0.08], [0.1, 0.04, 0.1]],
    ]);
    moon.position.set(x, 0, 0);
    const ring = build([["ring", 0x8a7a99, [0, 0.02, 0], [0.8, 0.5, 0.8]]]).children[0] as Mesh3D;
    const pad = build([["tube", 0x4a3750, [0, 0.008, 0], [0.92, 0.016, 0.92]]]);
    pad.position.set(x, 0, 0);
    ring.position.set(x, 0.025, 0);
    world.addChild(moon, ring, pad);
    return { moon, ring, jolt: 0 };
  });
  /**
   * The energy cards on the table, as planets: yours on the near left corner, theirs on the far right one, sorted by
   * color. One that can still pay energy floats and glows. A spent one lies dark on the table, and a recycled one bursts.
   */
  const orbs = [1, -1].map((near) => Array.from({ length: PLANET_PILE }, (_, i): Orb => {
    const x = near * (-1.88 + (i % 3) * 0.19), z = near * (1.16 - Math.floor(i / 3) * 0.18);
    const socket = build([["ring", 0x5b4866, [x, 0.008, z], [0.16, 0.12, 0.16]]]);
    const [ball, halo, pool] = build([
      ["ball", 0x55435c, [x, 0.05, z], [0.05, 0.05, 0.05]],
      ["hoop", 0x55435c, [x, 0.02, z], [0.17, 0.3, 0.17], undefined, 1],
      ["tube", 0x55435c, [x, 0.012, z], [0.25, 0.002, 0.25], undefined, 1],
    ]).children as Mesh3D[];
    world.addChild(socket, ball, halo, pool);
    return { ball, halo, pool, lit: false, flipped: false, glow: 0, pop: 0, card: "", trim: null };
  }));
  let shownRound = 0;
  const lights = new Map<number, { ball: Material3D; pool: FlatMaterial }>();
  /** A glowing planet, which keeps its facets so each can be told apart, and the light it throws on the table. */
  function lightOf(color: number) {
    let light = lights.get(color);
    if (!light) {
      light = {
        ball: new Material3D({ baseColor: color, roughness: 0.5, metallic: 0, flatShading: true, emissive: { color, strength: 0.6 } }),
        pool: new FlatMaterial({ baseColor: color, alphaMode: "blend" }),
      };
      light.pool.alpha = 0.32;
      lights.set(color, light);
    }
    return light;
  }
  /** Energy beyond the planets, which has no color: sparks next to the pile. */
  const extras = [1, -1].map((near) => Array.from({ length: 8 }, (_, i) => {
    const gem = build([["gem", COLORS.lamp, [near * (-1.9 + i * 0.07), 0.07, near * 1.26], [0.06, 0.085, 0.06], undefined, 1.7]]).children[0] as Mesh3D;
    world.addChild(gem);
    return gem;
  }));
  const decks = [1, -1].map((near) => {
    const deck = build([
      ["box", 0x241a38, [0, 0.5, 0], [0.36, 1, 0.5]],
      ["box", near > 0 ? COLORS.teal : COLORS.pink, [0, 1.0, 0], [0.24, 0.02, 0.34], undefined, 0.6],
      ["box", 0x241a38, [0, 1.012, 0], [0.2, 0.02, 0.3]],
    ]);
    deck.position.set(near * 1.74, 0, near * 1.0);
    deck.scale.y = 0.2;
    world.addChild(deck);
    return deck;
  });

  const pieces = new Map<number, Piece>();
  /** Destroyed monsters, for the moment before they burst. */
  const dying: Piece[] = [];
  const sparks: Spark[] = [];
  const ripples: Ripple[] = [];
  let mySeat = 0;
  let mode: "lobby" | "match" | "finisher" = "lobby";
  let finisher: { focus: Vector3; moon: number; color: number; time: number; burst: boolean } | null = null;
  let time = 0;
  /** The next frame puts the camera in place at once. */
  let cut = true;
  let shake = 0;
  /** 1 to 0: how far back the camera still is, on the way in from the loading screen. */
  let entrance = 1, entering = false;
  /** Seconds left of a hit stop: everything but the shaking nearly freezes. */
  let stop = 0;
  /** Camera zoom from an impact, and how much the mugs rattle. */
  let punch = 0;
  let rattle = 0;

  const cameraGoal = new Vector3();
  const lookGoal = new Vector3();
  const look = new Vector3(0, 0.6, -2);
  const scratch = new Vector3();
  const screen = new Point();
  view.camera.fov = 40;
  view.camera.near = 0.2;
  view.camera.far = 40;

  /** Far enough back that the whole table fits, whatever the window's shape. */
  function matchCamera() {
    const aspect = app.screen.width / app.screen.height;
    const distance = Math.max(4.7, 7.6 / aspect);
    const pitch = (50 * Math.PI) / 180;
    cameraGoal.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    lookGoal.set(0, 0, 0);
  }

  const near = (owner: number) => (owner === mySeat ? 1 : -1);

  function layout(match: Match) {
    for (const seat of [0, 1]) {
      const docked = at(match, DOCK, seat);
      const gap = Math.min(0.46, 2.7 / Math.max(1, docked.length - 1));
      docked.forEach((m, i) => pieces.get(m.id)?.target.set((i - (docked.length - 1) / 2) * gap, 0, near(seat) * 1.02));
      for (let moon = 0; moon < MOONS; moon++) {
        const landed = at(match, moon, seat);
        landed.forEach((m, i) =>
          pieces.get(m.id)?.target.set(MOON_X[moon] + (i - (landed.length - 1) / 2) * (landed.length > 3 ? 0.38 : 0.46), 0, near(seat) * 0.47));
      }
    }
  }

  /** `drift` carries the sparks along z, away from a blow. */
  function burst(position: Vector3, color: number, count: number, speed: number, drift = 0) {
    for (let i = 0; i < count; i++) {
      const size = 0.03 + Math.random() * 0.05;
      const mesh = build([["gem", color, [0, 0, 0], [size, size, size], undefined, i % 3 ? 0 : 1.6]]).children[0] as Mesh3D;
      mesh.position.copyFrom(position);
      world.addChild(mesh);
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.4 + Math.random() * 0.6);
      sparks.push({ mesh, velocity: new Vector3(Math.cos(angle) * power, power * (0.6 + Math.random()), Math.sin(angle) * power + drift), life: 0.9 + Math.random() * 0.6, size });
    }
  }

  /** A ring of light running outward over the table. */
  function ripple(position: Vector3, color: number, size: number) {
    const material = new FlatMaterial({ baseColor: color, alphaMode: "blend" });
    const mesh = build([["ring", color, [position.x, 0.05, position.z], [0.1, 0.1, 0.1], undefined, 1]]).children[0] as Mesh3D;
    mesh.material = material;
    world.addChild(mesh);
    ripples.push({ mesh, material, life: 1, size });
  }

  const quake = (force: number) => { shake = Math.max(shake, force); rattle = Math.max(rattle, force); punch = Math.max(punch, force * 0.7); };
  const swarm = createSwarm(world, burst, ripple, quake);
  const denial = createDenial(world, burst, ripple, quake);
  /** Also those that are gone from the match, but haven't burst yet. */
  const standing = (id: number) => pieces.get(id) ?? dying.find(({ monster }) => monster.id === id);
  const chestOf = (id: number) => {
    const piece = standing(id);
    return piece ? new Vector3().copyFrom(piece.node.position).add({ x: 0, y: piece.height * 0.55, z: 0 }) : null;
  };

  function explode({ node, height, monster, dissolve }: Piece) {
    if (dissolve) {
      ripple(node.position, EMERALD, 0.7 + height);
      node.destroy({ children: true });
      return;
    }
    const color = colorOf(CARDS[monster.card]);
    audio.play("creatureDefeat");
    burst(new Vector3().copyFrom(node.position).add({ x: 0, y: height / 2, z: 0 }), color, 14 + Math.round(height * 24), 1.6, near(monster.owner) * 0.4);
    ripple(node.position, color, 0.9 + height);
    shake = Math.min(1, shake + 0.25);
    node.destroy({ children: true });
  }

  function setFlash(piece: Piece, on: boolean) {
    if (on === (piece.skin !== null)) { return; }
    const meshes = piece.model.children as Mesh3D[];
    if (on) {
      piece.skin = meshes.map((mesh) => mesh.material);
      for (const mesh of meshes) { mesh.material = paint(COLORS.text, 1.2); }
    } else {
      meshes.forEach((mesh, i) => { mesh.material = piece.skin[i]; });
      piece.skin = null;
    }
  }

  /** From the top down its parts turn to light, shrink and rise. */
  function dissolve({ node, model, height, dying, skin }: Piece, dt: number) {
    if (skin) { return; } // still flashing
    const meshes = [...model.children as Mesh3D[]].sort((a, b) => b.position.y - a.position.y);
    const reached = (1 - dying / DISSOLVE_SECONDS) * 1.35;
    meshes.forEach((mesh, i) => {
      const since = reached - i / meshes.length;
      if (since < 0 || !mesh.visible) { return; }
      const lit = paint(EMERALD, 1.5);
      if (mesh.material !== lit) {
        mesh.material = lit;
        // models have up to a hundred parts
        if (i % Math.ceil(meshes.length / 16) === 0) {
          burst(new Vector3().copyFrom(node.position).add({ x: mesh.position.x * height, y: mesh.position.y * height, z: mesh.position.z * height }), EMERALD, 2, 0.7);
        }
      }
      mesh.position.y += dt * 0.9;
      mesh.scale.multiplyScalar(Math.exp(-9 * dt));
      mesh.visible = since < 0.35;
    });
  }

  /** Poses one monster. `dt` is slowed by a hit stop, `real` isn't. */
  function animate(piece: Piece, dt: number, real: number) {
    const { node, model, monster: m } = piece;
    piece.born = Math.min(1, piece.born + dt * 3);
    if (piece.lunge >= 0) { piece.lunge += dt; if (piece.lunge > LUNGE_END) { piece.lunge = -1; } }
    piece.pushSpeed += (-120 * piece.push - 11 * piece.pushSpeed) * dt;
    piece.push += piece.pushSpeed * dt;
    piece.shiver = Math.max(0, piece.shiver - real * 2.6);
    piece.flash = Math.max(0, piece.flash - real);
    piece.cheer = Math.max(0, piece.cheer - dt);

    const doom = piece.dying > 0 && !piece.dissolve ? Math.max(0, 1 - piece.dying / DEATH_SECONDS) : 0;
    // about to burst, it flickers instead of flashing once
    setFlash(piece, piece.flash > 0 || (doom > 0.55 && Math.floor(piece.dying * 24) % 2 === 0));
    const tremble = Math.max(piece.shiver ** 2, doom * 0.7) * MOTION;
    const pop = (piece.born < 1 ? 1 + Math.sin(piece.born * Math.PI) * 0.35 : 1) * (1 + doom * 0.25);
    const breathe = 1 + Math.sin(time * 2.2 + piece.phase) * (m.tired ? 0.015 : 0.035);
    const squash = Math.max(-0.25, Math.min(0.3, piece.push * 1.6));
    const size = piece.height * pop * (0.3 + 0.7 * piece.born);
    model.scale.set(size * (1 + squash * 0.6), size * breathe * (m.tired || m.pinned ? 0.86 : 1) * (1 - squash), size);
    // away from the enemy is up the z axis for your side, down for theirs
    const back = near(m.owner) * (piece.push - reach(piece.lunge));
    const leap = piece.lunge > DASH ? Math.max(0, reach(piece.lunge)) * 0.3 : 0;
    const hop = piece.cheer > 0 && piece.cheer < CHEER_SECONDS ? Math.abs(Math.sin((piece.cheer / CHEER_SECONDS) * Math.PI * 2)) * 0.13 : 0;
    model.position.set(Math.sin(time * 78 + piece.phase) * tremble * 0.075, leap + hop, back + Math.cos(time * 63 + piece.phase) * tremble * 0.03);
    // a face as flat as the skull's has to look up, or only its top shows
    model.rotation.set((m.tired ? 0.18 : 0) - (piece.swarm ? 0.6 : 0) + back * 1.3, -node.position.x * 0.16 + (m.owner === mySeat ? 0.35 : -0.1), Math.sin(time * 71 + piece.phase) * tremble * 0.22);
    if (piece.dissolve && piece.dying < DISSOLVE_SECONDS) {
      if (piece.gear) { piece.gear.visible = false; }
      if (piece.bubble) { piece.bubble.visible = false; }
      dissolve(piece, dt);
    }
    if (piece.gear) { piece.gear.rotation.y += dt; }
    if (piece.bubble) { piece.bubble.rotation.y += dt * 0.6; }
    if (piece.swarm) {
      piece.swarm.position.y = piece.height * 0.62;
      piece.swarm.children.forEach((skull, i) => {
        const a = time * (m.tired ? 0.7 : 1.5) + (i / piece.swarm.children.length) * Math.PI * 2;
        skull.position.set(Math.cos(a) * piece.height * 0.85, Math.sin(time * 2.6 + i * 2) * 0.05 * MOTION, Math.sin(a) * piece.height * 0.7);
        skull.rotation.set(-0.3, Math.cos(a + Math.PI / 2) * 0.8, 0);
      });
    }
  }

  return {
    app,
    view,
    pieces,
    lobby,

    setMode(next: "lobby" | "match") {
      if (next === "match" && mode === "lobby") {
        // starts low by the window, then rises over the table
        view.camera.position.set(0, 1.35, 4.4);
        look.set(0, 0.6, -2);
      }
      if (next === "lobby") { cut = true; }
      if ((mode === "lobby") !== (next === "lobby")) { ships.clear(); settling = 2; }
      mode = next;
      world.visible = next === "match";
      lobby.root.visible = lobby.labels.visible = next === "lobby";
      finisher = null;
      for (const { moon } of moons) { moon.visible = true; }
    },

    clear() {
      for (const { node } of [...pieces.values(), ...dying]) { node.destroy({ children: true }); }
      swarm.stop();
      denial.stop();
      pieces.clear();
      dying.length = 0;
    },

    /** Matches the table to the state. */
    sync(match: Match, seat: number, movable: (m: Monster) => boolean) {
      mySeat = seat;
      const alive = new Set(match.monsters.map((m) => m.id));
      for (const [id, piece] of pieces) {
        if (alive.has(id)) { continue; }
        pieces.delete(id);
        const denied = denial.due(id);
        piece.dissolve = denied > 0;
        piece.dying = denied > 0 ? denied + DISSOLVE_SECONDS : DEATH_SECONDS + swarm.due(id);
        piece.base.visible = false;
        dying.push(piece);
      }
      for (const m of match.monsters) {
        let piece = pieces.get(m.id);
        if (!piece) {
          const height = heightOf(CARDS[m.card]);
          const node = new Container3D({ parent: world });
          const model = buildModel(m.card);
          model.scale.set(height, height, height);
          const base = build([["tube", COLORS.line, [0, 0.012, 0], [0.32, 0.024, 0.32]]]).children[0] as Mesh3D;
          node.addChild(model, base);
          piece = {
            node, model, base, gear: null, bubble: null, swarm: null, monster: m, target: new Vector3(), height, born: 0, lunge: -1, phase: Math.random() * 6,
            push: 0, pushSpeed: 0, shiver: 0, flash: 0, skin: null, cheer: 0, dying: 0, dissolve: false,
          };
          node.position.set(0, 0.5, near(m.owner) * 1.4);
          if (m.card === "cindra-skull") {
            piece.swarm = new Container3D({ parent: node });
            for (let i = 0; i < 5; i++) {
              const skull = build(skullet());
              skull.scale.set(0.085, 0.085, 0.085);
              piece.swarm.addChild(skull);
            }
            for (const side of [-1, 1]) {
              const tree = build(bareTree(side));
              tree.position.set(side * 0.27, 0, -0.16);
              tree.scale.set(0.5, 0.5, 0.5);
              node.addChild(tree);
            }
          }
          pieces.set(m.id, piece);
        }
        piece.monster = m;
        const ready = movable(m);
        piece.base.material = ready ? paint(COLORS.lamp, 1.5) : paint(sideColor(m.owner === seat), 0.45);
        if (m.gear && !piece.gear) {
          piece.gear = build([["ring", colorOf(CARDS[m.gear]), [0, 0.06, 0], [0.38, 0.4, 0.38], undefined, 1.4]]).children[0] as Mesh3D;
          piece.node.addChild(piece.gear);
        }
        if (m.shielded && !piece.bubble) {
          const wide = piece.height * 1.3;
          piece.bubble = build([[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]].map(([x, z]): Part =>
            ["hoop", COLORS.shield, [0, 0, 0], [wide, wide, wide], [x, 0, z], 1.1]));
          piece.bubble.position.y = piece.height * 0.55;
          piece.node.addChild(piece.bubble);
        } else if (!m.shielded && piece.bubble) {
          piece.bubble.destroy({ children: true });
          piece.bubble = null;
        }
      }
      layout(match);
      match.moons.forEach((moon, i) => {
        moons[i].ring.material = moon.holder === -1 ? paint(0x8a7a99) : paint(sideColor(moon.holder === seat), 1.5);
      });
      const fresh = match.round < shownRound; // another match: its piles start over
      shownRound = match.round;
      [seat, other(seat)].forEach((s, row) => {
        const side = match.sides[s], up = flippedOf(side), bright = glowing(side);
        orbs[row].forEach((orb, i) => {
          const { color } = PLANETS[planetAt(side, i)];
          if (orb.card !== side.energies[i]) {
            orb.card = side.energies[i];
            orb.trim?.destroy({ children: true });
            const parts = TRIMS[CARDS[orb.card].rarity];
            orb.trim = parts.length ? build(parts) : null;
            if (orb.trim) { world.addChild(orb.trim); }
          }
          const lit = bright.includes(i), flipped = up.includes(i);
          if (orb.flipped && !flipped && !fresh) { burst(new Vector3().copyFrom(orb.ball.position), color, 16, 1.3); }
          if (orb.lit && !lit && flipped) { burst(new Vector3().copyFrom(orb.ball.position), color, 6, 0.7); }
          if (flipped && !orb.flipped || lit && !orb.lit) { orb.pop = 1; }
          orb.lit = lit;
          orb.flipped = flipped;
          orb.ball.material = lit ? lightOf(color).ball : flipped ? paint(dim(color)) : paint(0x55435c);
          orb.halo.material = paint(color, 1.2);
          orb.pool.material = lightOf(color).pool;
        });
        extras[row].forEach((gem, i) => { gem.visible = i < side.energy - bright.length; });
        decks[row].visible = side.deck.length > 0;
        decks[row].scale.y = Math.max(0.012, side.deck.length * 0.009);
      });
    },

    lunge(match: Match, moon: number) {
      audio.play("attack", { delay: 0.1 });
      for (const m of match.monsters) { if (m.zone === moon && pieces.has(m.id)) { pieces.get(m.id).lunge = 0; } }
    },

    /** One monster strikes at once, without leaning back first. */
    jab(id: number) {
      const piece = pieces.get(id);
      if (piece) { piece.lunge = DASH; audio.play("attack"); }
    },

    /** A monster takes damage: it recoils, and what stands around it feels it too. */
    hit(id: number, amount: number, lethal: boolean) {
      const piece = standing(id);
      if (!piece) { return; }
      const { node, height, monster } = piece;
      const force = Math.min(1, 0.35 + amount * 0.08);
      audio.play("hit", { volume: 0.6 + force * 0.4 });
      piece.push -= reach(piece.lunge);
      piece.lunge = -1;
      piece.pushSpeed = 1.2 + force * 1.6;
      piece.shiver = 0.6 + force * 0.4;
      piece.flash = 0.09 + force * 0.05;
      for (const next of pieces.values()) {
        if (next !== piece && next.monster.zone === monster.zone && (monster.zone !== DOCK || next.monster.owner === monster.owner)) {
          next.shiver = Math.max(next.shiver, force * 0.5);
        }
      }
      if (monster.zone !== DOCK) { moons[monster.zone].jolt = Math.max(moons[monster.zone].jolt, force); }
      const chest = new Vector3().copyFrom(node.position).add({ x: 0, y: height * 0.55, z: -near(monster.owner) * 0.12 });
      burst(chest, COLORS.lamp, 5 + Math.min(9, amount), 1 + force * 0.5, near(monster.owner) * 0.9);
      ripple(node.position, COLORS.text, 0.45 + force * 0.4);
      shake = Math.min(1, shake + force * 0.55);
      stop = Math.max(stop, (lethal ? 0.09 : 0.04) + force * 0.05);
      punch = Math.max(punch, force);
      rattle = Math.max(rattle, force);
    },

    /** A Shield takes a blow: the bubble bursts and the monster barely moves. */
    block(id: number) {
      const piece = standing(id);
      if (!piece) { return; }
      piece.shiver = 0.4;
      audio.play("block");
      burst(new Vector3().copyFrom(piece.node.position).add({ x: 0, y: piece.height * 0.55, z: 0 }), COLORS.shield, 12, 1.2);
      ripple(piece.node.position, COLORS.shield, 0.9);
    },

    /** A monster hops, after what it destroyed has burst. */
    cheer(id: number) {
      const piece = pieces.get(id);
      if (piece) { piece.cheer = DEATH_SECONDS + CHEER_SECONDS; }
    },

    celebrate(moon: number, color: number) {
      burst(new Vector3(MOON_X[moon], 0.3, 0), color, 16, 1.5);
    },

    /** Dying Starlight: cold light washes over both moons. */
    starlight() {
      for (const x of MOON_X) {
        const moon = new Vector3(x, 0.3, 0);
        burst(moon, 0xbfe4ff, 26, 2.2);
        ripple(moon, 0xbfe4ff, 2.4);
        ripple(moon, PLANETS.vitrix.color, 1.5);
      }
      shake = 1;
    },

    /** Deathskull in Space Wood: its swarm flies at these monsters, and `land` is called as each is struck. The rest goes home to the skull itself. */
    swarm(home: number, prey: { id: number; land: () => void }[]) {
      swarm.start(prey.map(({ id, land }) => ({ id, land, position: () => chestOf(id) })), () => chestOf(home));
    },

    /** Deny: a barrier goes up and shatters, and `land` is called as its bolt hits this monster, which then dissolves. */
    deny(id: number, seat: number, land: () => void) { denial.start(id, near(seat), () => chestOf(id), land); },

    /** Swings the camera low around the winning monster, then bursts the moon in its color. */
    startFinisher(match: Match) {
      const team = match.monsters.filter((m) => m.owner === match.winner && m.zone !== DOCK);
      const hero = team.find((m) => m.zone === match.winMoon) ?? team[0];
      if (!hero || !pieces.has(hero.id)) { return; }
      mode = "finisher";
      const color = colorOf(CARDS[hero.card]);
      finisher = { focus: new Vector3().copyFrom(pieces.get(hero.id).target), moon: hero.zone, color, time: 0, burst: false };
    },
    /** 0 to 1 while speed lines should show. */
    finisherFreeze: () => (finisher && finisher.time > 0.5 && !finisher.burst ? Math.min(1, (finisher.time - 0.5) * 5) : 0),

    /** Canvas position of a point above a monster's head, or of a moon. */
    pieceOnScreen(id: number, up = 1.25): Point | null {
      const piece = standing(id);
      return piece ? view.worldToScreen(scratch.copyFrom(piece.node.position).add({ x: 0, y: piece.height * up, z: 0 }), screen) : null;
    },
    moonOnScreen: (moon: number) => view.worldToScreen(scratch.set(MOON_X[moon], 0.1, 0), screen),
    pointOnScreen: (x: number, y: number, z: number) => view.worldToScreen(scratch.set(x, y, z), screen),

    /** Which zone a screen position is over: a moon, your dock, or null. */
    zoneAt(global: Point): number | null {
      const ray = view.screenToRay(global);
      const t = -ray.origin.y / ray.direction.y;
      if (!(t > 0)) { return null; }
      const x = ray.origin.x + ray.direction.x * t;
      const z = ray.origin.z + ray.direction.z * t;
      if (Math.abs(x) > TABLE.width / 2 + 0.3 || Math.abs(z) > 2) { return null; }
      if (z > 0.75) { return DOCK; }
      return z > -0.85 ? (x < 0 ? 0 : 1) : null;
    },

    /** Holds a monster under the pointer until the next frame without this call. */
    hold(id: number, global: Point) {
      const piece = pieces.get(id);
      const ray = view.screenToRay(global);
      if (!piece || ray.direction.y >= 0) { return; }
      const t = (0.22 - ray.origin.y) / ray.direction.y;
      piece.node.position.set(ray.origin.x + ray.direction.x * t, 0.22, ray.origin.z + ray.direction.z * t);
    },

    /** The loading screen opens: the camera moves in. */
    arrive() { entering = true; },

    update(dt: number, held: number | null) {
      time += dt;
      if (entering) { entrance = Math.max(0, entrance - dt / 1.8); }
      const ease = (speed: number) => 1 - Math.exp(-speed * dt);
      const slow = stop > 0 ? dt * 0.08 : dt;
      stop = Math.max(0, stop - dt);
      swarm.update(slow);
      denial.update(slow);
      for (const [id, piece] of pieces) {
        if (id !== held) {
          piece.node.position.addScaledVector(piece.target.subtract(piece.node.position, scratch), ease(9));
        }
        animate(piece, slow, dt);
      }
      for (let i = dying.length - 1; i >= 0; i--) {
        const piece = dying[i];
        piece.dying -= slow;
        if (piece.dying > 0) { animate(piece, slow, dt); } else { dying.splice(i, 1); explode(piece); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= slow;
        spark.velocity.y -= 4 * slow;
        const { position } = spark.mesh;
        position.addScaledVector(spark.velocity, slow);
        if (position.y < 0.02 && spark.velocity.y < 0 && Math.abs(position.x) < TABLE.width / 2 && Math.abs(position.z) < TABLE.depth / 2) {
          position.y = 0.02;
          spark.velocity.multiplyScalar(0.6);
          spark.velocity.y *= -0.8;
        }
        spark.mesh.rotation.x += slow * 6;
        spark.mesh.scale = spark.size * Math.max(0.01, Math.min(1, spark.life * 3));
        if (spark.life <= 0) { spark.mesh.destroy(); sparks.splice(i, 1); }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const { mesh, material, size } = ripples[i];
        const life = ripples[i].life -= slow * 2.4;
        if (life <= 0) { mesh.destroy(); material.destroy(); ripples.splice(i, 1); continue; }
        const width = size * (1 - life ** 3);
        mesh.scale.set(width, width * 0.3, width);
        material.alpha = life;
      }
      moons.forEach((entry, i) => {
        const { moon, ring } = entry;
        entry.jolt = Math.max(0, entry.jolt - dt * 2.2);
        const wobble = Math.sin(time * 38) * entry.jolt ** 2 * MOTION;
        moon.rotation.y = time * 0.08 * (i ? -1 : 1);
        moon.rotation.z = wobble * 0.12;
        moon.scale.set(1 + wobble * 0.05, 1 - wobble * 0.12, 1 + wobble * 0.05);
        ring.scale.set(0.8 + entry.jolt ** 2 * 0.1, 0.5, 0.8 + entry.jolt ** 2 * 0.1);
      });
      orbs.forEach((pile) => pile.forEach((orb, i) => {
        orb.glow += ((orb.lit ? 1 : 0) - orb.glow) * ease(7);
        orb.pop = Math.max(0, orb.pop - dt * 1.8);
        const pulse = Math.sin(time * 2.4 - i * 0.55) * MOTION;
        orb.ball.position.y = 0.05 + orb.glow * (0.05 + pulse * 0.012);
        orb.ball.scale = orb.flipped ? 0.1 + orb.glow * 0.035 + orb.pop ** 2 * 0.07 : 0.05;
        orb.ball.rotation.y = time * 0.5 + i;
        if (orb.trim) {
          orb.trim.visible = orb.flipped;
          orb.trim.position.copyFrom(orb.ball.position);
          orb.trim.scale = orb.ball.scale.x;
          orb.trim.rotation.y = time * 0.8 + i;
        }
        orb.halo.visible = orb.pool.visible = orb.glow > 0.03;
        const wide = (0.175 + pulse * 0.008 + orb.pop ** 2 * 0.12) * orb.glow;
        orb.halo.scale.set(wide, 0.3, wide);
        orb.pool.scale.set(0.21 * orb.glow, 0.002, 0.21 * orb.glow);
      }));
      extras.forEach((row) => row.forEach((gem, i) => { gem.rotation.y = time * 1.5 + i; gem.position.y = 0.075 + Math.sin(time * 3 + i) * 0.012 * MOTION; }));
      rattle = Math.max(0, rattle - dt * 1.6);
      mugs.forEach((mug, i) => {
        mug.position.y = Math.abs(Math.sin(time * 26 + i)) * rattle ** 2 * 0.05 * MOTION;
        mug.rotation.z = Math.sin(time * 41 + i) * rattle ** 2 * 0.1 * MOTION;
      });
      settling -= dt;
      const next = mode === "finisher" || entrance > 0 || settling > 0 ? null : ambience.tick(dt);
      if (next === "spaceship") {
        const { width, height } = app.screen;
        const side = mode === "lobby" ? ships.launch({ x: 0, y: 0.72, z: -4.4 }, -9, width, height, { x: 0, y: 2.45, z: -4.1 }) : ships.launch({ x: 0, y: -0.88, z: -2.7 }, -4.2, width, height);
        audio.play(next, { pan: [-side * 0.6, side * 0.6] });
      } else if (next) {
        const place = Math.random() * 1.2 - 0.6;
        audio.play(next, { pan: [place, place] });
      }
      ships.update(dt, app.screen.width, app.screen.height);
      planet.rotation.y = time * 0.03;
      if (mode === "lobby") { planet.position.set(-4.5, -1, -14); lobby.update(dt); } else { planet.position.set(-1.9, -1.0, -8); }

      if (finisher) {
        finisher.time += dt;
        const { focus } = finisher;
        cameraGoal.set(focus.x + (focus.x > 0 ? -0.55 : 0.55), 0.3, focus.z + 1.35);
        lookGoal.set(focus.x, 0.24, focus.z);
        if (finisher.time > 1.7 && !finisher.burst) {
          finisher.burst = true;
          audio.play("hit");
          moons[finisher.moon].moon.visible = false;
          burst(new Vector3(MOON_X[finisher.moon], 0.2, 0), finisher.color, 90, 2.4);
          shake = 1;
        }
        if (finisher.time > 2.2) { cameraGoal.set(focus.x * 0.4, 1.3, 3.6); lookGoal.set(0, 0.3, -0.4); }
      } else if (mode === "lobby") {
        lobby.frame(cameraGoal, lookGoal, app.screen.width / app.screen.height, dt);
      } else {
        matchCamera();
      }
      if (entrance > 0) {
        const back = entrance ** 3 * MOTION;
        cameraGoal.y += back * 1.6;
        cameraGoal.z += back * 2.6;
      }
      const { camera } = view;
      const follow = cut ? 1 : ease(mode === "lobby" ? 8 : 4);
      cut = false;
      camera.position.addScaledVector(cameraGoal.subtract(camera.position, scratch), follow);
      look.addScaledVector(lookGoal.subtract(look, scratch), follow);
      shake = Math.max(0, shake - dt * 1.8);
      const quake = shake ** 2 * 0.045 * MOTION;
      camera.lookAt(scratch.set(look.x + Math.sin(time * 70) * quake, look.y + Math.cos(time * 57) * quake, look.z));
      punch = Math.max(0, punch - dt * 3.5);
      camera.fov = 40 - punch ** 2 * 1.6 * MOTION;
      // slides the table up, clear of the hand
      camera.viewOffset.y += ((mode === "match" ? -0.032 : 0) - camera.viewOffset.y) * ease(4);
    },
  };
}

/** What never changes around the match table, and the mugs, which rattle. */
function buildRoom(world: Container3D) {
  const { width, depth } = TABLE;
  world.addChild(build([
    // table top, neon edges, and the two docks
    ["box", COLORS.table, [0, -0.06, 0], [width, 0.12, depth]],
    ["box", COLORS.pink, [0, -0.02, -depth / 2 - 0.012], [width, 0.03, 0.02], undefined, 1.7],
    ["box", COLORS.teal, [0, -0.02, depth / 2 + 0.012], [width, 0.03, 0.02], undefined, 1.7],
    ["box", COLORS.lamp, [-width / 2 - 0.012, -0.02, 0], [0.02, 0.03, depth], undefined, 0.8],
    ["box", COLORS.lamp, [width / 2 + 0.012, -0.02, 0], [0.02, 0.03, depth], undefined, 0.8],
    ["box", 0x2f3f50, [0, 0.003, 1.02], [2.95, 0.008, 0.46]],
    ["box", 0x4c2a47, [0, 0.003, -1.02], [2.95, 0.008, 0.46]],
    ["tube", 0x241a30, [0, -0.62, 0], [0.5, 1, 0.5]],
    // floor and window frame
    ["box", 0x1a1430, [0, -1.2, 0.6], [12, 0.1, 6.6]],
    ["box", 0x2a1f3d, [0, -1.02, -2.7], [12, 0.24, 0.16]],
    ["box", COLORS.pink, [0, -0.88, -2.66], [12, 0.025, 0.05], undefined, 1.6],
    ["box", 0x2a1f3d, [0, 3.0, -2.7], [12, 0.3, 0.16]],
    ["box", COLORS.teal, [0, 2.83, -2.66], [12, 0.025, 0.05], undefined, 1.6],
    ...[-4.4, -2.2, 2.2, 4.4].map((x): any => ["box", 0x2a1f3d, [x, 1, -2.7], [0.12, 4, 0.14]]),
  ]));
  // hanging lamp, above the match camera's view and between the light and the table
  const shade = build([
    ["cone", 0x8a4a5a, [0, 2.5, -0.4], [0.9, 0.4, 0.9]],
    ["ball", COLORS.lamp, [0, 2.3, -0.4], [0.24, 0.24, 0.24], undefined, 2],
    ["tube", 0x2a1f3d, [0, 3.2, -0.4], [0.03, 1.2, 0.03]],
  ]);
  for (const mesh of shade.children as Mesh3D[]) { mesh.castShadow = false; }
  world.addChild(shade);
  const mugs = [[-1.72, 0.3, COLORS.pink], [1.72, -0.35, COLORS.teal]].map(([x, z, color]) => {
    const mug = build([
      ["tube", color, [0, 0.11, 0], [0.22, 0.22, 0.22]],
      ["tube", 0x4a2c20, [0, 0.215, 0], [0.18, 0.02, 0.18]],
      ["ring", color, [x < 0 ? -0.12 : 0.12, 0.11, 0], [0.13, 0.3, 0.13], [Math.PI / 2, 0, 0]],
      ["tube", 0xfff3e0, [0, 0.008, 0], [0.34, 0.016, 0.34]],
    ]);
    mug.position.set(x, 0, z);
    world.addChild(mug);
    return mug;
  });
  return mugs;
}

/** Stars and the orbited planet, outside the window of both rooms. */
function buildSky(sky: Container3D) {
  const starGeometry = new CubeGeometry({ width: 1, height: 1, depth: 1 });
  const starMaterials = [0xfff3e0, 0xbcd0ff, 0xffc8dc].map((baseColor) => new FlatMaterial({ baseColor }));
  for (let i = 0; i < 170; i++) {
    const star = new Mesh3D({ geometry: starGeometry, material: starMaterials[i % 3], castShadow: false, parent: sky });
    // golden-ratio steps spread them evenly without looking like a grid
    star.position.set((((i * 0.618) % 1) - 0.5) * 26, (((i * 0.7548) % 1) - 0.5) * 16 - 1, -10 - (i % 5));
    star.scale = 0.02 + (i % 4) * 0.012;
  }
  const planet = build([
    ["ball", 0x7a4fc0, [0, 0, 0], [4.6, 4.6, 4.6]],
    ["ball", 0xb06ad0, [0.35, 0.3, 0.3], [4.1, 3.4, 4.1]],
    ["hoop", COLORS.lamp, [0, 0, 0], [6.6, 1, 6.6], [0.3, 0, 0.25], 0.7],
    ["hoop", COLORS.pink, [0, 0, 0], [7.4, 1, 7.4], [0.3, 0, 0.25], 0.5],
  ]);
  planet.position.set(-1.9, -1.0, -8);
  for (const mesh of planet.children as Mesh3D[]) { mesh.castShadow = false; }
  sky.addChild(planet);
  return planet;
}
