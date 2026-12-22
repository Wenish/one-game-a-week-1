import {
  Container3D, CubeGeometry, DirectionalLight, FlatMaterial, Mesh3D, PointLight, SpotLight, Vector3, View3D,
} from "@pixi/3d";
import { BloomEffect } from "@pixi/3d/extras";
import { Application, Point } from "pixi.js";
import { CARDS, PLANETS } from "../shared/cards.js";
import { MOONS, PLANET_PILE } from "../shared/constants.js";
import { DOCK, at, movesLeft, other, type Match, type Monster } from "../shared/rules.js";
import { build, buildModel, paint } from "./models.js";
import { COLORS, sideColor } from "./theme.js";

const TABLE = { width: 4, depth: 2.6 };
const MOON_X = [-0.95, 0.95];
const HEIGHT_BY_COST: Record<number, number> = { 1: 0.32, 2: 0.38, 4: 0.48, 6: 0.6 };

interface Piece {
  node: Container3D;
  model: Container3D;
  base: Mesh3D;
  gear: Mesh3D | null;
  monster: Monster;
  target: Vector3;
  height: number;
  /** 0 to 1 while it pops in, and the time left of a lunge in a clash. */
  born: number;
  lunge: number;
  phase: number;
}

interface Spark { mesh: Mesh3D; velocity: Vector3; life: number; }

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
  const world = new Container3D({ parent: view.root });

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

  const room = buildRoom(world);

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
    return { moon, ring };
  });
  /** Planet piles: yours on the near left corner, theirs on the far right one. */
  const orbs = [1, -1].map((near) => Array.from({ length: PLANET_PILE }, (_, i) => {
    const orb = build([["ball", 0x55435c, [0, 0, 0], [0.11, 0.11, 0.11]]]).children[0] as Mesh3D;
    orb.position.set(near * (-1.86 + (i % 2) * 0.16), 0.05, near * (1.16 - Math.floor(i / 2) * 0.15));
    world.addChild(orb);
    return orb;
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
  const sparks: Spark[] = [];
  let mySeat = 0;
  let mode: "menu" | "match" | "finisher" = "menu";
  let finisher: { focus: Vector3; moon: number; color: number; time: number; burst: boolean } | null = null;
  let time = 0;
  let shake = 0;

  const cameraGoal = new Vector3();
  const lookGoal = new Vector3();
  const look = new Vector3(0, 0.6, -2);
  const scratch = new Vector3();
  const screen = new Point();
  view.camera.fov = 40;
  view.camera.near = 0.2;
  view.camera.far = 40;
  view.camera.position.set(0, 1.35, 4.4);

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

  function burst(position: Vector3, color: number, count: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const size = 0.03 + Math.random() * 0.05;
      const mesh = build([["gem", color, [0, 0, 0], [size, size, size], undefined, i % 3 ? 0 : 1.6]]).children[0] as Mesh3D;
      mesh.position.copyFrom(position);
      world.addChild(mesh);
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.4 + Math.random() * 0.6);
      sparks.push({ mesh, velocity: new Vector3(Math.cos(angle) * power, power * (0.6 + Math.random()), Math.sin(angle) * power), life: 0.9 + Math.random() * 0.6 });
    }
  }

  function remove(id: number, withBurst: boolean) {
    const piece = pieces.get(id);
    if (withBurst) {
      burst(scratch.copyFrom(piece.node.position).add({ x: 0, y: piece.height / 2, z: 0 }), PLANETS[CARDS[piece.monster.card].planet].color, 14, 1.3);
    }
    piece.node.destroy({ children: true });
    pieces.delete(id);
  }

  return {
    app,
    view,
    pieces,

    setMode(next: "menu" | "match") {
      mode = next;
      finisher = null;
      for (const { moon } of moons) { moon.visible = true; }
    },

    clear() {
      for (const id of [...pieces.keys()]) { remove(id, false); }
    },

    /** Matches the table to the state. `dragged` is the monster in the player's hand, if any. */
    sync(match: Match, seat: number, canAct: boolean) {
      mySeat = seat;
      const alive = new Set(match.monsters.map((m) => m.id));
      for (const id of [...pieces.keys()]) { if (!alive.has(id)) { remove(id, true); } }
      for (const m of match.monsters) {
        let piece = pieces.get(m.id);
        if (!piece) {
          const height = HEIGHT_BY_COST[CARDS[m.card].cost];
          const node = new Container3D({ parent: world });
          const model = buildModel(m.card);
          model.scale.set(height, height, height);
          const base = build([["tube", COLORS.line, [0, 0.012, 0], [0.32, 0.024, 0.32]]]).children[0] as Mesh3D;
          node.addChild(model, base);
          piece = { node, model, base, gear: null, monster: m, target: new Vector3(), height, born: 0, lunge: 0, phase: Math.random() * 6 };
          node.position.set(0, 0.5, near(m.owner) * 1.4);
          pieces.set(m.id, piece);
        }
        piece.monster = m;
        const ready = canAct && m.owner === seat && movesLeft(m) > 0;
        piece.base.material = ready ? paint(COLORS.lamp, 1.5) : paint(sideColor(m.owner === seat), 0.45);
        if (m.gear && !piece.gear) {
          piece.gear = build([["ring", PLANETS[CARDS[m.gear].planet].color, [0, 0.06, 0], [0.38, 0.4, 0.38], undefined, 1.4]]).children[0] as Mesh3D;
          piece.node.addChild(piece.gear);
        }
      }
      layout(match);
      match.moons.forEach((moon, i) => {
        moons[i].ring.material = moon.holder === -1 ? paint(0x8a7a99) : paint(sideColor(moon.holder === seat), 1.5);
      });
      [seat, other(seat)].forEach((s, row) => {
        const side = match.sides[s];
        orbs[row].forEach((orb, i) => {
          orb.material = i < side.flipped ? paint(PLANETS[side.planets[i % 2]].color) : paint(0x55435c);
          orb.scale = i < side.flipped ? 0.13 : 0.07;
        });
        decks[row].visible = side.deck.length > 0;
        decks[row].scale.y = Math.max(0.012, side.deck.length * 0.009);
      });
    },

    lunge(match: Match, moon: number) {
      for (const m of match.monsters) { if (m.zone === moon && pieces.has(m.id)) { pieces.get(m.id).lunge = 1; } }
      shake = 0.5;
    },

    celebrate(moon: number, color: number) {
      burst(new Vector3(MOON_X[moon], 0.3, 0), color, 16, 1.5);
    },

    /** Swings the camera low around the winning monster, then bursts the moon in its color. */
    startFinisher(match: Match) {
      const team = match.monsters.filter((m) => m.owner === match.winner && m.zone !== DOCK);
      const hero = team.find((m) => m.zone === match.winMoon) ?? team[0];
      if (!hero || !pieces.has(hero.id)) { return; }
      mode = "finisher";
      const color = PLANETS[CARDS[hero.card].planet].color;
      finisher = { focus: new Vector3().copyFrom(pieces.get(hero.id).target), moon: hero.zone, color, time: 0, burst: false };
    },
    /** 0 to 1 while speed lines should show. */
    finisherFreeze: () => (finisher && finisher.time > 0.5 && !finisher.burst ? Math.min(1, (finisher.time - 0.5) * 5) : 0),

    /** Canvas position of a point above a monster's head, or of a moon. */
    pieceOnScreen(id: number, up = 1.25): Point | null {
      const piece = pieces.get(id);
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

    update(dt: number, held: number | null) {
      time += dt;
      const ease = (speed: number) => 1 - Math.exp(-speed * dt);
      for (const [id, piece] of pieces) {
        const { node, model, monster: m } = piece;
        if (id !== held) {
          node.position.addScaledVector(piece.target.subtract(node.position, scratch), ease(9));
        }
        piece.born = Math.min(1, piece.born + dt * 3);
        piece.lunge = Math.max(0, piece.lunge - dt * 1.8);
        const pop = piece.born < 1 ? 1 + Math.sin(piece.born * Math.PI) * 0.35 : 1;
        const breathe = 1 + Math.sin(time * 2.2 + piece.phase) * (m.tired ? 0.015 : 0.035);
        const size = piece.height * pop * (0.3 + 0.7 * piece.born);
        model.scale.set(size, size * breathe * (m.tired || m.hushed ? 0.86 : 1), size);
        const strike = Math.sin(Math.min(1, (1 - piece.lunge) * 1.4) * Math.PI) * (piece.lunge > 0 ? 1 : 0);
        model.position.set(0, strike * 0.12, -near(m.owner) * strike * 0.3);
        model.rotation.set(m.tired ? 0.18 : 0, -node.position.x * 0.16 + (m.owner === mySeat ? 0.35 : -0.1), 0);
        if (piece.gear) { piece.gear.rotation.y += dt; }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= dt;
        spark.velocity.y -= 4 * dt;
        spark.mesh.position.addScaledVector(spark.velocity, dt);
        spark.mesh.rotation.x += dt * 6;
        if (spark.life <= 0) { spark.mesh.destroy(); sparks.splice(i, 1); }
      }
      moons.forEach(({ moon }, i) => { moon.rotation.y = time * 0.08 * (i ? -1 : 1); });
      room.planet.rotation.y = time * 0.03;

      if (finisher) {
        finisher.time += dt;
        const { focus } = finisher;
        cameraGoal.set(focus.x + (focus.x > 0 ? -0.55 : 0.55), 0.3, focus.z + 1.35);
        lookGoal.set(focus.x, 0.24, focus.z);
        if (finisher.time > 1.7 && !finisher.burst) {
          finisher.burst = true;
          moons[finisher.moon].moon.visible = false;
          burst(new Vector3(MOON_X[finisher.moon], 0.2, 0), finisher.color, 90, 2.4);
          shake = 1;
        }
        if (finisher.time > 2.2) { cameraGoal.set(focus.x * 0.4, 1.3, 3.6); lookGoal.set(0, 0.3, -0.4); }
      } else if (mode === "menu") {
        cameraGoal.set(Math.sin(time * 0.12) * 0.5, 1.35, 4.4);
        lookGoal.set(0, 0.62, -2);
      } else {
        matchCamera();
      }
      const { camera } = view;
      camera.position.addScaledVector(cameraGoal.subtract(camera.position, scratch), ease(mode === "menu" ? 2.5 : 4));
      look.addScaledVector(lookGoal.subtract(look, scratch), ease(4));
      shake = Math.max(0, shake - dt * 1.8);
      camera.lookAt(scratch.set(look.x + Math.sin(time * 70) * shake * 0.02, look.y + Math.cos(time * 57) * shake * 0.02, look.z));
      // slides the table up, clear of the hand
      camera.viewOffset.y += ((mode === "match" ? -0.032 : 0) - camera.viewOffset.y) * ease(4);
    },
  };
}

/** Everything that never changes: table, café window, stars and the orbited planet. */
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
  for (const [x, z, color] of [[-1.72, 0.3, COLORS.pink], [1.72, -0.35, COLORS.teal]]) {
    const mug = build([
      ["tube", color, [0, 0.11, 0], [0.22, 0.22, 0.22]],
      ["tube", 0x4a2c20, [0, 0.215, 0], [0.18, 0.02, 0.18]],
      ["ring", color, [x < 0 ? -0.12 : 0.12, 0.11, 0], [0.13, 0.3, 0.13], [Math.PI / 2, 0, 0]],
      ["tube", 0xfff3e0, [0, 0.008, 0], [0.34, 0.016, 0.34]],
    ]);
    mug.position.set(x, 0, z);
    world.addChild(mug);
  }

  const starGeometry = new CubeGeometry({ width: 1, height: 1, depth: 1 });
  const starMaterials = [0xfff3e0, 0xbcd0ff, 0xffc8dc].map((baseColor) => new FlatMaterial({ baseColor }));
  for (let i = 0; i < 170; i++) {
    const star = new Mesh3D({ geometry: starGeometry, material: starMaterials[i % 3], castShadow: false, parent: world });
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
  world.addChild(planet);
  return { planet };
}
