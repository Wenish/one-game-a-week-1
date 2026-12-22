import { Box, Container3D, DirectionalLight, FlatMaterial, Mesh3D, PointLight, Vector3, type View3D } from "@pixi/3d";
import { Container, Point, type Text } from "pixi.js";
import type { LobbyState } from "../rooms/schema/LobbyState.js";
import {
  CASHIER, GUEST_NAMES, REACH, TABLES, TABLE_RADIUS, chairSpot, clearSpot, distance, step, type Spot, type Walker,
} from "../shared/lobby.js";
import { build, eyes, pair, type Part } from "./models.js";
import { COLORS, label } from "./theme.js";

/** Something on the café floor a guest can walk up to and use. */
export type Target = { kind: "table"; table: number } | { kind: "cashier" };

const INK = 0x1a1326, CREAM = 0xfff3e0, WOOD = 0x5a3a44, DARK = 0x2a1f3d;
const HOODIES = [0xff7a5c, 0x4da3ff, 0x5fd068, 0x9b6bff, 0xffb866, 0xff8fc0, 0x58c9c0];
const SKINS = [0xffe0c2, 0xb8f0c8, 0xd9c8ff, 0xffc4a8, 0xbfe4ff];

/** What a guest wears on its head. */
const HATS: ((color: number, skin: number) => Part[])[] = [
  (color) => [ // a beanie with a bobble
    ["ball", color, [0, 0.8, -0.02], [0.44, 0.28, 0.42]],
    ["ball", CREAM, [0, 0.97, -0.02], [0.14, 0.14, 0.14]],
  ],
  (_, skin) => pair((s) => ["cone", skin, [s * 0.14, 0.92, 0], [0.17, 0.26, 0.1], [0, 0, -s * 0.25]]), // cat ears
  (_, skin) => [ // antennae with lights
    ...pair((s) => ["tube", skin, [s * 0.1, 0.92, 0], [0.03, 0.24, 0.03], [0, 0, -s * 0.3]]),
    ...pair((s) => ["ball", COLORS.lamp, [s * 0.14, 1.05, 0], [0.1, 0.1, 0.1], undefined, 1.5]),
  ],
  () => [ // a sprout
    ["tube", 0x3f8f4a, [0, 0.9, 0], [0.04, 0.14, 0.04]],
    ...pair((s) => ["ball", 0x5fd068, [s * 0.11, 0.98, 0], [0.24, 0.07, 0.13], [0, 0, s * 0.5]]),
  ],
  () => [ // headphones
    ["ring", INK, [0, 0.68, 0], [0.5, 0.7, 0.5], [Math.PI / 2, 0, 0]],
    ...pair((s) => ["tube", COLORS.pink, [s * 0.24, 0.66, 0], [0.18, 0.1, 0.18], [0, 0, Math.PI / 2], 0.5]),
  ],
];

/** Every name has its own look, so a guest is recognized from match to match. */
function guestParts(name: string): Part[] {
  const i = Math.max(0, GUEST_NAMES.indexOf(name));
  const hoodie = HOODIES[i % HOODIES.length], skin = SKINS[(i + Math.floor(i / 5)) % SKINS.length];
  return [
    ["tube", hoodie, [0, 0.26, 0], [0.34, 0.3, 0.3]],
    ["ball", hoodie, [0, 0.4, 0], [0.36, 0.2, 0.32]],
    ["box", CREAM, [0, 0.24, 0.15], [0.16, 0.09, 0.02]],
    ...pair((s) => ["ball", hoodie, [s * 0.2, 0.3, 0.03], [0.12, 0.26, 0.14], [0, 0, s * 0.35]]),
    ["ball", skin, [0, 0.66, 0], [0.44, 0.4, 0.4]],
    ...eyes(0.66, 0.18, 0.1, 0.075),
    ...HATS[i % HATS.length](hoodie, skin),
  ];
}
const FEET = (side: number): Part[] => [["ball", 0x3a2c50, [side * 0.09, 0.06, 0.03], [0.14, 0.12, 0.2]]];

/** Barista Bot: the cashier, and whoever sits down when nobody else does. */
const BARISTA: Part[] = [
  ["box", 0xcfc4d8, [0, 0.3, 0], [0.38, 0.36, 0.3]],
  ["box", 0x8a4a5a, [0, 0.27, 0.155], [0.3, 0.3, 0.02]],
  ["box", COLORS.lamp, [0, 0.45, 0.165], [0.12, 0.05, 0.03]],
  ["tube", 0x8a7a99, [0, 0.51, 0], [0.12, 0.08, 0.12]],
  ["box", 0xe8dff0, [0, 0.7, 0], [0.46, 0.34, 0.36]],
  ["box", INK, [0, 0.7, 0.18], [0.36, 0.22, 0.02]],
  ...pair((s) => ["box", COLORS.teal, [s * 0.09, 0.71, 0.195], [0.06, 0.1, 0.01], undefined, 1.6]),
  ...pair((s) => ["ball", 0x8a7a99, [s * 0.25, 0.3, 0.05], [0.12, 0.28, 0.14], [0, 0, s * 0.3]]),
  ["tube", 0x8a7a99, [0, 0.92, 0], [0.03, 0.12, 0.03]],
  ["ball", COLORS.pink, [0, 1.0, 0], [0.09, 0.09, 0.09], undefined, 1.6],
];

const CAFE_TABLE: Part[] = [
  ["tube", COLORS.table, [0, 0.42, 0], [0.96, 0.07, 0.96]],
  ["ring", COLORS.lamp, [0, 0.42, 0], [0.97, 0.3, 0.97], undefined, 0.6],
  ["tube", 0x241a30, [0, 0.2, 0], [0.12, 0.4, 0.12]],
  ["tube", 0x241a30, [0, 0.02, 0], [0.5, 0.04, 0.5]],
  // the two moons everyone plays for
  ...pair((s) => ["ball", 0xcfc4d8, [0, 0.5, s * 0.17], [0.15, 0.15, 0.15]]),
  ...pair((s) => ["tube", s > 0 ? COLORS.teal : COLORS.pink, [s * 0.3, 0.51, 0.2], [0.1, 0.12, 0.1]]),
  ...pair((s) => ["tube", 0x8a4a5a, [s * 0.78, 0.2, 0], [0.38, 0.08, 0.38]]),
  ...pair((s) => ["tube", 0x241a30, [s * 0.78, 0.09, 0], [0.1, 0.18, 0.1]]),
];

const plant = (x: number, z: number): Part[] => [
  ["tube", 0x8a4a5a, [x, 0.18, z], [0.42, 0.36, 0.42]],
  ["ball", 0x3f8f4a, [x, 0.62, z], [0.66, 0.6, 0.66]],
  ["ball", 0x5fd068, [x + 0.12, 0.88, z + 0.08], [0.44, 0.4, 0.44]],
  ["ball", 0xff9ac0, [x - 0.18, 0.86, z + 0.2], [0.12, 0.12, 0.12]],
];
const bench = (x: number): Part[] => [
  ["box", 0x7a3f58, [x, 0.22, -3.7], [2.6, 0.24, 0.7]],
  ["box", 0x8f4a66, [x, 0.56, -4.08], [2.6, 0.56, 0.18]],
  ...pair((s) => ["box", s > 0 ? COLORS.lamp : COLORS.teal, [x + s * 0.8, 0.5, -3.88], [0.36, 0.34, 0.14], [-0.25, 0, s * 0.12]]),
];

const INTERIOR: Part[] = [
  ["box", 0x33254a, [0, -0.1, 0.1], [14.8, 0.2, 9.2]],
  ["box", COLORS.teal, [0, -0.03, 4.71], [14.8, 0.05, 0.03], undefined, 1.6],
  ...pair((s) => ["box", COLORS.pink, [s * 7.41, -0.03, 0.1], [0.03, 0.05, 9.2], undefined, 1.4]),
  // floor tiles, and a warm rug from the door to the counter
  ...Array.from({ length: 14 * 9 }, (_, i): [number, number] => [i % 14, Math.floor(i / 14)])
    .filter(([x, z]) => (x + z) % 2 === 0)
    .map(([x, z]): Part => ["box", 0x40305a, [x - 6.5, 0.002, z - 3.9], [1, 0.01, 1]]),
  ["box", 0x7a3f58, [0, 0.012, 1.1], [1.1, 0.012, 6]],
  ["box", COLORS.lamp, [0, 0.014, 1.1], [0.94, 0.012, 5.8]],
  ["box", 0x8f4a66, [0, 0.016, 1.1], [0.88, 0.012, 5.74]],
  // the window wall: low sill, posts and neon
  ["box", DARK, [0, 0.35, -4.4], [14.8, 0.7, 0.16]],
  ["box", COLORS.pink, [0, 0.72, -4.36], [14.8, 0.03, 0.05], undefined, 1.6],
  ["box", DARK, [0, 3.0, -4.4], [14.8, 0.2, 0.16]],
  ["box", COLORS.teal, [0, 2.88, -4.36], [14.8, 0.03, 0.05], undefined, 1.6],
  ...[-7.3, -3.6, 3.6, 7.3].map((x): Part => ["box", DARK, [x, 1.5, -4.4], [0.16, 3, 0.16]]),
  ...bench(-5.4), ...bench(5.4), ...plant(-3.6, -3.7), ...plant(3.6, -3.7),
  // the counter
  ["box", WOOD, [0, 0.33, -3], [5.2, 0.66, 0.7]],
  ...Array.from({ length: 9 }, (_, i): Part => ["box", 0x6e4854, [i * 0.56 - 2.24, 0.33, -2.64], [0.44, 0.5, 0.03]]),
  ["box", 0x8a6a6a, [0, 0.69, -3], [5.4, 0.08, 0.86]],
  ["box", COLORS.lamp, [0, 0.62, -2.58], [5.3, 0.03, 0.03], undefined, 1.6],
  // register
  ["box", 0x3de0d0, [0.62, 0.84, -2.95], [0.4, 0.2, 0.32]],
  ["box", INK, [0.62, 1.02, -3.02], [0.34, 0.2, 0.06], [-0.3, 0, 0]],
  ["box", COLORS.lamp, [0.62, 1.03, -2.98], [0.26, 0.12, 0.02], [-0.3, 0, 0], 1.2],
  // espresso machine
  ["box", 0xc9462f, [-1.7, 1.0, -3.08], [0.95, 0.54, 0.46]],
  ["box", 0xcfc4d8, [-1.7, 1.3, -3.08], [1.0, 0.07, 0.5]],
  ["box", 0xcfc4d8, [-1.7, 0.76, -2.82], [0.8, 0.05, 0.2]],
  ...pair((s) => ["tube", INK, [-1.7 + s * 0.2, 0.98, -2.82], [0.12, 0.08, 0.12]]),
  ...pair((s) => ["tube", CREAM, [-1.7 + s * 0.2, 0.83, -2.82], [0.12, 0.1, 0.12]]),
  ...[-0.3, 0, 0.3].map((x): Part => ["tube", x ? COLORS.pink : COLORS.teal, [-1.7 + x, 1.4, -3.08], [0.16, 0.13, 0.16]]),
  // cakes
  ["tube", CREAM, [1.55, 0.77, -2.95], [0.5, 0.05, 0.5]],
  ["tube", 0x6e3a2c, [1.55, 0.88, -2.95], [0.36, 0.18, 0.36]],
  ["tube", 0xff9ac0, [1.55, 0.98, -2.95], [0.38, 0.05, 0.38]],
  ["ball", 0xff5a3c, [1.55, 1.05, -2.95], [0.1, 0.1, 0.1]],
  ["tube", CREAM, [2.2, 0.77, -2.95], [0.44, 0.05, 0.44]],
  ...[0, 1, 2].map((i): Part => ["ring", i % 2 ? 0xff9ac0 : 0xe0a35a, [2.2 + Math.cos(i * 2.1) * 0.1, 0.83 + i * 0.03, -2.95 + Math.sin(i * 2.1) * 0.1], [0.18, 0.5, 0.18]]),
  // hanging sign: a moon in a cup
  ["ring", COLORS.lamp, [0, 2.35, -4.2], [0.8, 0.5, 0.8], [Math.PI / 2, 0, 0], 1.6],
  ["ball", CREAM, [0, 2.35, -4.2], [0.36, 0.36, 0.2], undefined, 1],
];

interface Guest {
  node: Container3D;
  body: Container3D;
  feet: Container3D[];
  name: Text;
  look: string;
  turn: number;
  /** 0 to 1, how much it's walking, and where in its stride. */
  gait: number;
  stride: number;
}

/** The walkable café: draws the lobby's state, and moves your own guest ahead of the server's answer. */
export function createLobby(view: View3D) {
  const root = new Container3D({ parent: view.root });
  /** Names and notes, drawn in the interface's units. */
  const labels = new Container({ eventMode: "none" });
  const interior = build(INTERIOR);
  for (const mesh of interior.children as Mesh3D[]) { mesh.castShadow &&= mesh.scale.y > 0.03; }
  root.addChild(interior);
  const sun = new DirectionalLight({ color: 0xffd9b0, intensity: 2.3, castShadow: true, shadow: { bounds: Box.fromCenterSize({ x: 0, y: 1, z: 0 }, 17) } });
  sun.rotation.set(-1.05, 0.45, 0);
  root.addChild(
    sun,
    new PointLight({ color: COLORS.lamp, intensity: 9, range: 7, position: { x: 0, y: 2.3, z: -1.8 } }),
    new PointLight({ color: COLORS.pink, intensity: 12, range: 8, position: { x: -6.5, y: 1.8, z: 0.5 } }),
    new PointLight({ color: COLORS.teal, intensity: 12, range: 8, position: { x: 6.5, y: 1.8, z: 1.5 } }),
  );
  const cashier = build(BARISTA);
  cashier.position.set(CASHIER.x, 0.18, -3.72);
  root.addChild(cashier);

  const note = (size: number, fill = COLORS.text) => {
    const text = label("", size, { fontWeight: "800", fill, align: "center", stroke: { color: COLORS.space, width: 6 } });
    text.anchor.set(0.5, 1);
    labels.addChild(text);
    return text;
  };
  const tables = TABLES.map(({ x, z }) => {
    const model = build(CAFE_TABLE);
    model.position.set(x, 0, z);
    const bot = build(BARISTA);
    bot.scale = 0.85;
    root.addChild(model, bot);
    return { bot, text: note(15) };
  });
  const cashierNote = note(16, COLORS.lamp);
  let remark = "", remarkTime = 0;

  const hoop = (color: number, size: number) => {
    const mesh = build([["hoop", color, [0, 0.03, 0], [size, 1, size], undefined, 1.6]]).children[0] as Mesh3D;
    root.addChild(mesh);
    return mesh;
  };
  const mine = hoop(COLORS.teal, 0.6), marker = hoop(COLORS.teal, 0.36), usable = hoop(COLORS.lamp, 2.3);
  const blob = new FlatMaterial({ baseColor: COLORS.teal, alphaMode: "blend", alpha: 0.25 });
  const glow = build([["tube", COLORS.teal, [0, 0.025, 0], [0.56, 0.006, 0.56]]]).children[0] as Mesh3D;
  glow.material = blob;
  root.addChild(glow);

  const guests = new Map<string, Guest>();
  const me: Walker = { x: 0, z: 1, dx: 0, dz: 0, goal: null };
  let state: LobbyState | null = null;
  let myId = "";
  /** Seconds since my guest last moved by itself. */
  let still = 0;
  let time = 0;
  const focus = new Vector3(0, 0, 0.6);
  let close = 0;
  const scratch = new Vector3(), screen = new Point();

  const self = () => state?.guests.get(myId);
  const seated = () => (self()?.table ?? -1) !== -1;

  function near(): Target | null {
    if (!self() || seated()) { return null; }
    if (distance(me, CASHIER) < REACH) { return { kind: "cashier" }; }
    let best = -1;
    TABLES.forEach((t, i) => {
      if (distance(t, me) < REACH && state.tables[i]?.status !== "playing" && (best === -1 || distance(t, me) < distance(TABLES[best], me))) { best = i; }
    });
    return best === -1 ? null : { kind: "table", table: best };
  }

  function place(text: Text, x: number, y: number, z: number) {
    const p = view.worldToScreen(scratch.set(x, y, z), screen);
    text.visible = p !== null && text.text !== "";
    if (p) { labels.toLocal(p, undefined, text.position); }
  }

  function addGuest(name: string, at: Spot): Guest {
    const node = new Container3D({ parent: root });
    const body = build(guestParts(name));
    const feet = [-1, 1].map((side) => build(FEET(side)));
    node.addChild(body, ...feet);
    node.position.set(at.x, 0, at.z);
    return { node, body, feet, name: note(16), look: name, turn: 0, gait: 0, stride: 0 };
  }
  function removeGuest(id: string) {
    const guest = guests.get(id);
    guest.node.destroy({ children: true });
    guest.name.destroy();
    guests.delete(id);
  }

  function moveMe(dt: number) {
    const server = self();
    if (!server || server.away) { me.goal = null; return; }
    if (seated()) { me.x = server.x; me.z = server.z; me.goal = null; return; }
    const moving = me.dx || me.dz || me.goal;
    step(me, dt);
    still = moving ? 0 : still + dt;
    // the server is a moment behind while walking, so only a large gap is a mistake then
    const gap = distance(me, server);
    const pull = gap > 2 ? 1 : 1 - Math.exp(-dt * (still > 0.3 ? 8 : gap > 0.9 ? 3 : 0));
    me.x += (server.x - me.x) * pull;
    me.z += (server.z - me.z) * pull;
  }

  function animate(id: string, guest: Guest, dt: number) {
    const s = state.guests.get(id);
    const { node, body, feet } = guest;
    const sitting = s.table !== -1;
    const at = id === myId ? me : s;
    const from = { x: node.position.x, z: node.position.z };
    const ease = id === myId || distance(at, from) > 2 || sitting ? 1 : 1 - Math.exp(-14 * dt);
    const dx = (at.x - from.x) * ease, dz = (at.z - from.z) * ease;
    const speed = sitting || ease === 1 && id !== myId ? 0 : Math.hypot(dx, dz) / Math.max(dt, 0.001);
    node.position.set(from.x + dx, sitting ? 0.2 : 0, from.z + dz);
    let heading = guest.turn;
    if (sitting) { heading = s.chair ? -Math.PI / 2 : Math.PI / 2; } else if (speed > 0.4) { heading = Math.atan2(dx, dz); }
    const turn = Math.atan2(Math.sin(heading - guest.turn), Math.cos(heading - guest.turn));
    guest.turn += turn * (1 - Math.exp(-12 * dt));
    node.rotation.y = guest.turn;
    guest.gait += ((speed > 0.4 ? 1 : 0) - guest.gait) * (1 - Math.exp(-12 * dt));
    guest.stride += dt * 13;
    const swing = Math.sin(guest.stride) * guest.gait;
    body.position.y = Math.abs(Math.cos(guest.stride)) * guest.gait * 0.06 + 0.04;
    body.rotation.z = swing * 0.07;
    body.scale.y = 1 + Math.sin(time * 2.4 + guest.look.length) * 0.015;
    feet.forEach((foot, i) => {
      const side = i ? 1 : -1;
      foot.position.set(0, Math.max(0, swing * side) * 0.08, sitting ? 0.12 : swing * side * 0.12);
    });
    guest.name.text = s.away ? `${s.name}\nin a match` : s.name;
    guest.name.style.fill = id === myId ? COLORS.teal : COLORS.text;
    place(guest.name, node.position.x, sitting ? 1.4 : 1.18, node.position.z);
  }

  return {
    root,
    labels,
    near,

    /** Shows this state from now on. Null while there's no connection. */
    sync(next: LobbyState | null, id: string) {
      state = next;
      const known = myId === id && guests.has(id);
      myId = id;
      for (const key of guests.keys()) {
        if (!state?.guests.has(key) || state.guests.get(key).name !== guests.get(key).look) { removeGuest(key); }
      }
      state?.guests.forEach((s, key) => { if (!guests.has(key)) { guests.set(key, addGuest(s.name, s)); } });
      const s = self();
      if (s && !known) { Object.assign(me, { x: s.x, z: s.z, goal: null }); }
    },

    /** The direction held on the keyboard. */
    steer(dx: number, dz: number) { Object.assign(me, { dx, dz }); if (dx || dz) { me.goal = null; } },
    /** Walks to the nearest place to stand, and returns it. */
    walkTo(spot: Spot): Spot { return me.goal = clearSpot(spot); },
    /** Where to stand to use something: the side you come from. */
    approach(target: Target): Spot {
      if (target.kind === "cashier") { return CASHIER; }
      const t = TABLES[target.table];
      const d = Math.max(0.1, distance(me, t));
      return { x: t.x + ((me.x - t.x) / d) * TABLE_RADIUS * 0.9, z: t.z + ((me.z - t.z) / d) * TABLE_RADIUS * 0.9 };
    },
    arrived: () => me.goal === null,

    /** Who already sits at a table. */
    sitter: (table: number) => [...(state?.guests.values() ?? [])].find((g) => g.table === table)?.name,

    /** What's under a screen position: something to use, or a spot on the floor. */
    under(global: Point): { target: Target | null; spot: Spot } | null {
      const ray = view.screenToRay(global);
      if (ray.direction.y >= 0) { return null; }
      const hit = (y: number) => {
        const t = (y - ray.origin.y) / ray.direction.y;
        return { x: ray.origin.x + ray.direction.x * t, z: ray.origin.z + ray.direction.z * t };
      };
      const spot = hit(0), top = hit(0.4);
      const table = TABLES.findIndex((t) => distance(t, top) < 0.95);
      if (table !== -1) { return { target: { kind: "table", table }, spot }; }
      return { target: top.z < -2.5 && Math.abs(top.x) < 2.7 ? { kind: "cashier" } : null, spot };
    },

    /** The cashier says something. */
    remark(text: string) { remark = text; remarkTime = 4; },

    update(dt: number) {
      time += dt;
      moveMe(dt);
      if (state) { for (const [id, guest] of guests) { animate(id, guest, dt); } }
      const s = self();
      mine.visible = glow.visible = !!s && !seated();
      mine.position.set(me.x, 0.03, me.z);
      glow.position.set(me.x, 0.025, me.z);
      marker.visible = me.goal !== null;
      if (me.goal) { marker.position.set(me.goal.x, 0.03, me.goal.z); marker.scale.set(0.3 + Math.sin(time * 8) * 0.05, 1, 0.3 + Math.sin(time * 8) * 0.05); }
      const target = near();
      usable.visible = target !== null;
      if (target) {
        const at = target.kind === "table" ? TABLES[target.table] : { x: 0, z: -2.1 };
        const size = target.kind === "table" ? 2.2 : 0.9;
        usable.position.set(at.x, 0.03, at.z);
        usable.scale.set(size, 1, size);
      }
      tables.forEach(({ bot, text }, i) => {
        const table = state?.tables[i];
        const sitters = [...(state?.guests.values() ?? [])].filter((g) => g.table === i);
        bot.visible = !!table?.bot && sitters.length < 2;
        if (bot.visible) {
          const chair = sitters[0]?.chair === 1 ? 0 : 1;
          const at = chairSpot(i, chair);
          bot.position.set(at.x, 0.2 + Math.sin(time * 2 + i) * 0.01, at.z);
          bot.rotation.y = chair ? -Math.PI / 2 : Math.PI / 2;
        }
        text.text = table?.text ?? "";
        text.style.fill = table?.status === "waiting" ? COLORS.lamp : COLORS.muted;
        place(text, TABLES[i].x, 0, TABLES[i].z + 0.95);
      });
      remarkTime = Math.max(0, remarkTime - dt);
      cashier.position.y = 0.18 + Math.abs(Math.sin(time * 9)) * (remarkTime > 3 ? 0.1 : 0);
      cashier.rotation.y = Math.max(-0.7, Math.min(0.7, Math.atan2(me.x, me.z + 3.7)));
      cashierNote.text = remarkTime > 0 ? remark : "Cashier";
      place(cashierNote, 0, 1.36, -3.72);
    },

    /** Follows your guest, and comes closer once you sit. */
    frame(position: Vector3, look: Vector3, aspect: number, dt: number) {
      const ease = 1 - Math.exp(-4 * dt);
      close += ((seated() ? 1 : 0) - close) * ease;
      const wide = Math.max(1, Math.min(1.6, 1.1 / aspect));
      const x = Math.max(-3.4, Math.min(3.4, me.x)), z = Math.max(-0.9, Math.min(1.4, me.z));
      focus.x += ((seated() ? TABLES[self().table].x : x) - focus.x) * ease;
      focus.z += ((seated() ? TABLES[self().table].z : z) - focus.z) * ease;
      const far = wide * (1 - close * 0.35);
      position.set(focus.x, 5.6 * far, focus.z + 6.9 * far);
      look.set(focus.x, 0.3, focus.z - 0.9 * (1 - close) + close * 0.35);
    },
  };
}
export type Lobby = ReturnType<typeof createLobby>;
