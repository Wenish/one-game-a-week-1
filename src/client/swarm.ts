import { Container3D, FlatMaterial, Mesh3D, PlaneGeometry, PointLight, Vector3 } from "@pixi/3d";
import { halo as light } from "./artDirection.js";
import { buildModel } from "./models.js";
import { PALETTE } from "./style.js";

/** What happens as Deathskull in Space Wood is played, in seconds: the wood grows, the skull rises, opens its mouth, and the swarm flies. */
const RISE = 0.55, OPEN = 0.75, POUR = 0.55, FIRST = 1.55, SPREAD = 0.5, GONE = 2.35, END = 3;
const COUNT = 42;
/** Where the great skull stands, how large, and how far it leans back to look into the camera. */
const HOME = { x: 0, y: 0.05, z: -0.42 }, SIZE = 1.02, LEAN = -0.62;
const BLOOD = 0xff3414;
const SQUARE = new PlaneGeometry({ width: 1, height: 1 });

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** Overshoots a little before it settles. */
const spring = (x: number) => { const t = clamp(x) - 1; return 1 + t * t * (2.7 * t + 1.7); };

export interface Prey { id: number; position: () => Vector3 | null; land: () => void; }
interface Bone { node: Container3D; from: number; to: number; prey: Prey | null; lead: boolean; seed: number; done: boolean; last: Vector3; }

/** `spark` throws embers, `home` is where the played monster stands. One at a time: a second one waits for nothing and replaces the first. */
export function createSwarm(world: Container3D, spark: (at: Vector3, color: number, count: number, speed: number) => void, ripple: (at: Vector3, color: number, size: number) => void, quake: (force: number) => void) {
  // always there, so no material has to change when it lights up
  const glow = new PointLight({ color: BLOOD, intensity: 0, range: 6, position: { x: 0, y: 1.1, z: 0.75 } });
  world.addChild(glow);
  let show: {
    root: Container3D; skull: Container3D; jaw: Container3D; sun: Container3D; halo: FlatMaterial; corona: FlatMaterial[]; trees: { node: Container3D; tall: number; wait: number }[];
    bones: Bone[]; time: number; roared: boolean; home: () => Vector3 | null; fed: boolean;
  } | null = null;
  const goal = new Vector3(), scratch = new Vector3();

  function stop() {
    if (!show) { return; }
    for (const { prey, lead, done } of show.bones) { if (prey && lead && !done) { prey.land(); } }
    show.root.destroy({ children: true });
    for (const material of [show.halo, ...show.corona]) { material.destroy(); }
    show = null;
    glow.intensity = 0;
  }

  return {
    /** Returns nothing: every prey is told when it's hit. */
    start(prey: Prey[], home: () => Vector3 | null) {
      stop();
      const root = new Container3D({ parent: world });
      // a dying sun behind the skull
      const sun = new Container3D({ parent: root });
      const halo = light(BLOOD, 1, 0), corona = [light(PALETTE.amber, 1, 1, 0.03), light(BLOOD, 0.9, 1, 0.05)];
      sun.addChild(...[[halo, 4.6], [corona[0], 3.3], [corona[1], 4]].map(([material, wide]) => new Mesh3D({ geometry: SQUARE, material: material as FlatMaterial, castShadow: false, scale: { x: wide as number, y: wide as number, z: 1 } })));
      const skull = new Container3D({ parent: root });
      const jaw = buildModel("swarm-jaw");
      skull.addChild(buildModel("swarm-head"), jaw);
      // it isn't really there, so it throws no shadow
      const quiet = (node: Container3D) => { for (const child of node.children) { if (child instanceof Mesh3D) { child.castShadow = false; } else { quiet(child as Container3D); } } };
      quiet(skull);
      const trees = [[-1.75, -0.95, 1.5], [-1.25, -1.2, 1.15], [1.3, -1.2, 1.25], [1.8, -0.9, 1.6], [-0.75, -1.3, 0.9], [0.8, -1.3, 0.95], [-1.9, 0.2, 1.0], [1.9, 0.15, 0.95], [-1.85, 0.75, 0.6], [1.85, 0.7, 0.65]].map(([x, z, tall], i) => {
        const node = buildModel(`swarm-tree-${i % 2}`);
        node.position.set(x, 0, z);
        node.scale.set(tall, 0.001, tall);
        root.addChild(node);
        return { node, tall, wait: i * 0.035 };
      });
      const bones = Array.from({ length: COUNT }, (_, i): Bone => {
        const node = buildModel("swarm-skullet");
        quiet(node);
        node.visible = false;
        root.addChild(node);
        // the first one to reach each enemy strikes it, and as many as there are follow
        const target = prey.length && i < COUNT * 0.7 ? prey[i % prey.length] : null, lead = target !== null && i < prey.length;
        const from = OPEN + (lead ? 0.1 + (i / prey.length) * 0.2 : (i / COUNT) * POUR);
        const to = !target ? GONE - 0.35 + (i % 7) * 0.06 : lead ? FIRST + (i / prey.length) * SPREAD : FIRST + ((i % prey.length) / prey.length) * SPREAD + 0.08 + (i % 5) * 0.05;
        return { node, from, to, prey: target, lead, seed: (i * 0.618) % 1, done: false, last: new Vector3() };
      });
      show = { root, skull, jaw, sun, halo, corona, trees, bones, time: 0, roared: false, home, fed: false };
    },
    stop,
    /** Seconds until this monster is hit, 0 if it isn't about to be. */
    due(id: number): number {
      const bone = show?.bones.find(({ prey, lead, done }) => lead && !done && prey.id === id);
      return bone ? Math.max(0, bone.to - show.time) : 0;
    },
    update(dt: number) {
      if (!show) { return; }
      const s = show, t = s.time += dt;
      const gone = smooth((t - GONE) / (END - GONE)), here = spring(t / RISE) * (1 - gone);
      const open = smooth((t - OPEN + 0.15) / 0.2) * (1 - smooth((t - GONE + 0.3) / 0.3));
      const rage = open * (0.7 + 0.3 * Math.sin(t * 60));
      s.skull.position.set(HOME.x + Math.sin(t * 71) * rage * 0.012, HOME.y - (1 - Math.min(1, here)) * 0.9 + Math.sin(t * 3) * 0.02, HOME.z);
      const size = SIZE * Math.max(0.001, here) * (1 + open * 0.08);
      s.skull.scale.set(size, size, size);
      s.skull.rotation.set(LEAN - open * 0.12, Math.sin(t * 2.2) * 0.16, Math.sin(t * 57) * rage * 0.012);
      s.jaw.position.y = -0.2 * open;
      s.sun.position.set(0, 0.5, HOME.z - 0.85);
      s.sun.rotation.set(LEAN, 0, t * 0.3);
      const wide = Math.max(0.001, spring((t - 0.15) / 0.5) * (1 - gone)) * (1 + Math.sin(t * 9) * 0.015);
      s.sun.scale.set(wide, wide, wide);
      s.halo.alpha = 0.85 * (1 - gone);
      for (const material of s.corona) { material.alpha = 1 - gone; }
      glow.intensity = 8 * smooth(t / 0.4) * (1 - gone) * (0.8 + 0.2 * Math.sin(t * 23));
      for (const { node, tall, wait } of s.trees) {
        const grown = Math.max(0.001, spring((t - wait) / 0.5) * (1 - smooth((t - GONE + 0.1 - wait * 0.5) / 0.4)));
        node.scale.set(tall * Math.min(1, grown + 0.2), tall * grown, tall * Math.min(1, grown + 0.2));
        node.rotation.z = Math.sin(t * 2 + tall * 9) * 0.03;
      }
      if (!s.roared && t > OPEN) {
        s.roared = true;
        quake(1);
        const mouth = new Vector3(HOME.x, 0.5, HOME.z + 0.4);
        spark(mouth, BLOOD, 34, 2.4);
        for (const [size, color] of [[3.4, BLOOD], [2.4, PALETTE.amber], [1.4, 0xe9ddd0]]) { ripple(new Vector3(0, 0, -0.2), color, size); }
      }
      for (const bone of s.bones) {
        const { node, from, to, prey, seed } = bone;
        if (bone.done || t < from) { continue; }
        const way = (t - from) / (to - from);
        const target = prey ? prey.position() : s.home();
        if (way >= 1) {
          bone.done = true;
          node.visible = false;
          if (prey && bone.lead) { prey.land(); }
          if (target && (prey || !s.fed)) { spark(scratch.copyFrom(target), prey ? 0xe9ddd0 : BLOOD, prey ? 4 : 22, prey ? 1 : 1.5); }
          if (target && !prey && !s.fed) { s.fed = true; ripple(target, BLOOD, 1.1); }
          continue;
        }
        // out of the mouth, once around the table, then down on its prey
        const around = seed * 6.283 + t * (4.2 + seed * 1.6), far = 0.75 + seed * 0.75;
        goal.set(Math.cos(around) * far * 1.35, 0.75 + Math.sin(t * 5 + seed * 20) * 0.18 + seed * 0.3, Math.sin(around) * far * 0.75);
        const out = smooth(way / 0.3), home = smooth((way - 0.5) / 0.5) ** 1.5;
        const x = HOME.x + (goal.x - HOME.x) * out, y = 0.45 + (goal.y - 0.45) * out, z = HOME.z + 0.4 + (goal.z - HOME.z - 0.4) * out;
        const end = target ?? goal;
        const { position } = node;
        bone.last.copyFrom(position);
        position.set(x + (end.x - x) * home, y + (end.y - y) * home, z + (end.z - z) * home);
        if (node.visible) {
          const dx = position.x - bone.last.x, dy = position.y - bone.last.y, dz = position.z - bone.last.z;
          // looks where it flies, but always a little at the camera
          node.rotation.set(-0.45 - dy * 2, Math.atan2(dx, Math.abs(dz) + 0.03) * 0.75, Math.sin(t * 11 + seed * 9) * 0.35);
        }
        node.visible = true;
        const small = (0.11 + seed * 0.07) * smooth(way / 0.12) * (bone.lead ? 1.35 : 1);
        node.scale.set(small, small, small);
      }
      if (t >= END) { stop(); }
    },
  };
}
