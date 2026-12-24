import { Container3D, CylinderGeometry, FlatMaterial, Mesh3D, TorusGeometry, Vector3 } from "@pixi/3d";
import { build, paint, type Part } from "./models.js";

/** What happens as Deny resolves, in seconds: a barrier rises, spells break on it, it shatters, and a bolt reaches the enemy. */
const RISE = 0.3, STRIKE = 0.5, SHATTER = 0.62, ZAP = 0.74, ZAPPED = 1.0, END = 1.5;
const EMERALD = 0x2dff94, MINT = 0xc4ffe0, SPELL = 0x59d4ff, VIOLET = 0xa06bff;
/** How large a hexagon of the barrier is, and how many rings of them there are around the middle one. */
const HEX = 0.115, RINGS = 2;
/** Joints of the bolt. */
const JOINTS = 9;

const plateShape = new CylinderGeometry({ radiusTop: 0.94, radiusBottom: 0.94, height: 0.12, radialSegments: 6 });
const rimShape = new TorusGeometry({ radius: 0.94, tube: 0.045, radialSegments: 4, tubularSegments: 6 });

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const spring = (x: number) => { const t = clamp(x) - 1; return 1 + t * t * (2.7 * t + 1.7); };

interface Plate { node: Container3D; home: Vector3; far: number; speed: Vector3; spin: number; }
interface Show {
  root: Container3D; plates: Plate[]; glass: FlatMaterial; spells: Container3D[]; bolt: Mesh3D[];
  time: number; id: number; target: () => Vector3 | null; end: Vector3; side: number; land: () => void; struck: boolean; broken: boolean; landed: boolean; flicker: number;
}

type Spark = (at: Vector3, color: number, count: number, speed: number, drift?: number) => void;
/** `spark` and `ripple` are the table's own. Several can run at once. */
export function createDenial(world: Container3D, spark: Spark, ripple: (at: Vector3, color: number, size: number) => void, quake: (force: number) => void) {
  const shows: Show[] = [];
  const from = new Vector3(), to = new Vector3();

  function end(show: Show) {
    if (!show.landed) { show.landed = true; show.land(); }
    show.root.destroy({ children: true });
    show.glass.destroy();
    shows.splice(shows.indexOf(show), 1);
  }

  /** A jagged line of light, another one every few frames. */
  function crackle({ bolt, root, end }: Show) {
    from.set(0, 0, 0);
    bolt.forEach((part, i) => {
      const way = (i + 1) / bolt.length, loose = Math.sin(way * Math.PI) * 0.13;
      to.set(end.x - root.position.x, end.y - root.position.y, end.z - root.position.z).multiplyScalar(way);
      to.add({ x: (Math.random() - 0.5) * loose * 2, y: (Math.random() - 0.5) * loose * 2, z: (Math.random() - 0.5) * loose });
      const x = to.x - from.x, y = to.y - from.y, z = to.z - from.z;
      const wide = 0.016 + Math.random() * 0.02;
      part.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
      part.scale.set(wide, wide, Math.hypot(x, y, z) + wide);
      part.rotation.set(-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0);
      from.copyFrom(to);
    });
  }

  return {
    /** `side` is 1 when it's played from the near side of the table, -1 from the far one. `land` is called as the bolt hits. */
    start(id: number, side: number, target: () => Vector3 | null, land: () => void) {
      const at = target();
      if (!at) { return land(); }
      const root = new Container3D({ parent: world });
      root.position.set(at.x * 0.9, 0.5, at.z + side * 0.62);
      const glass = new FlatMaterial({ baseColor: EMERALD, alphaMode: "blend" });
      glass.alpha = 0.3;
      const plates: Plate[] = [];
      for (let q = -RINGS; q <= RINGS; q++) for (let r = -RINGS; r <= RINGS; r++) {
        if (Math.abs(q + r) > RINGS) { continue; }
        const x = HEX * Math.sqrt(3) * (q + r / 2), up = HEX * 1.5 * r, far = Math.hypot(x, up);
        const node = new Container3D({ parent: root });
        const rim = new Mesh3D({ geometry: rimShape, material: paint(far < HEX ? MINT : EMERALD, 1.7), castShadow: false, parent: node });
        rim.rotation.y = Math.PI / 6;
        new Mesh3D({ geometry: plateShape, material: glass, castShadow: false, parent: node });
        // it leans back to face the camera, and bulges towards the enemy
        const home = new Vector3(x, up * 0.84, -up * 0.54 + far * far * 0.7 * side);
        node.visible = false;
        const out = far < 0.01 ? 0.3 : 1.1 / far;
        plates.push({
          node, home, far, spin: (Math.random() - 0.5) * 16,
          speed: new Vector3(x * out + (Math.random() - 0.5) * 0.6, up * out * 0.8 + 0.7 + Math.random() * 0.8, -side * (0.6 + Math.random() * 1.1)),
        });
      }
      const spells = [-0.42, 0.02, 0.4].map((x, i) => {
        const node = build([["cone", i === 1 ? SPELL : VIOLET, [0, 0, 0], [0.09, 0.4, 0.09], undefined, 2], ["gem", 0xe9fbff, [0, 0.17, 0], [0.08, 0.14, 0.08], undefined, 2]]);
        node.visible = false;
        root.addChild(node);
        // flies along z, point first
        node.rotation.x = (side * Math.PI) / 2;
        node.position.x = x;
        return node;
      });
      const bolt = build(Array.from({ length: JOINTS }, (_, i): Part => ["box", i % 3 ? EMERALD : MINT, [0, 0, 0], [0.02, 0.02, 0.1], undefined, 2.6])).children as Mesh3D[];
      for (const part of [...bolt]) { part.visible = false; root.addChild(part); }
      shows.push({ root, plates, glass, spells, bolt: [...root.children.slice(-JOINTS)] as Mesh3D[], time: 0, id, target, end: at, side, land, struck: false, broken: false, landed: false, flicker: 0 });
    },
    stop() { for (const show of [...shows]) { end(show); } },
    /** Seconds until this monster is hit, 0 if it isn't about to be. */
    due(id: number): number {
      const show = shows.find((show) => show.id === id && !show.landed);
      return show ? Math.max(0, ZAP - show.time) : 0;
    },
    update(dt: number) {
      for (const show of [...shows]) {
        const t = show.time += dt, { root, side } = show;
        show.end = show.target() ?? show.end;
        const middle = from.copyFrom(root.position);
        if (!show.struck && t > STRIKE) {
          show.struck = true;
          for (const node of show.spells) { spark(new Vector3(root.position.x + node.position.x, 0.5, root.position.z), SPELL, 5, 0.9, -side * 0.8); }
          quake(0.25);
        }
        if (!show.broken && t > SHATTER) {
          show.broken = true;
          spark(middle, EMERALD, 26, 1.7, -side * 1.2);
          spark(middle, MINT, 10, 1.1, -side * 0.6);
          ripple(root.position, EMERALD, 1.7);
          ripple(root.position, MINT, 1);
          quake(0.5);
        }
        for (const { node, home, far, speed, spin } of show.plates) {
          const size = spring((t - far * 0.45) / RISE);
          const loose = Math.max(0, t - SHATTER), gone = 1 - smooth(loose / 0.7);
          // a wave runs through it where it's struck
          const wave = show.struck ? Math.exp(-(((t - STRIKE) * 5 - far) ** 2) * 90) : 0;
          node.visible = size > 0.01 && gone > 0.01;
          node.scale = Math.max(0.001, HEX * size * gone * (1 + wave * 0.12));
          node.position.set(home.x + speed.x * loose, home.y + speed.y * loose - 2.2 * loose * loose, home.z + speed.z * loose + wave * side * 0.06);
          node.rotation.set(Math.PI / 2 - 0.57 + spin * loose, 0, spin * loose * 0.6);
        }
        show.glass.alpha = t < STRIKE ? 0.26 + 0.06 * Math.sin(t * 30) : 0.26 + 0.5 * Math.exp(-(t - STRIKE) * 9);
        show.spells.forEach((node, i) => {
          const way = (t - 0.16 - i * 0.03) / (STRIKE - 0.16 - i * 0.03);
          node.visible = way > 0 && way < 1;
          node.position.z = -side * (1.25 * (1 - way) + 0.2);
          node.position.y = (1 - way) * 0.25;
        });
        const zapping = t > ZAP && t < ZAPPED;
        if (zapping && t - show.flicker > 0.045) { show.flicker = t; crackle(show); }
        for (const part of show.bolt) { part.visible = zapping; }
        if (!show.landed && t > ZAP) {
          show.landed = true;
          show.land();
          spark(show.end, MINT, 12, 1.2);
        }
        if (t > END) { end(show); }
      }
    },
  };
}
