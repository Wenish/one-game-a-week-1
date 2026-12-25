import { Container3D, FlatMaterial, Mesh3D, PlaneGeometry, SphereGeometry, Vector3 } from "@pixi/3d";
import { halo, mote } from "./artDirection.js";

/** What happens as Horizon's Edge strikes, in seconds: a black hole opens behind the enemies there, a cut of light runs through them, and the hole falls in on itself. */
const OPEN = 0.34, CUT = 0.4, LAND = 0.5, FALL = 0.62, GONE = 0.92, END = 1.25;
const VIOLET = 0x9a5cff, ICE = 0x9fe8ff, GOLD = 0xffcf6b, ROSE = 0xff7ac8;
/** The cut, the widest light first: each is a colder and thinner line within the last. */
const CUTS: [color: number, wide: number, aside: number][] = [[VIOLET, 0.62, 0], [ROSE, 0.24, -0.05], [ICE, 0.24, 0.05], [0xffffff, 0.17, 0]];
const STREAKS = 14;

const SQUARE = new PlaneGeometry({ width: 1, height: 1 });
const ball = new SphereGeometry({ radius: 1, widthSegments: 24, heightSegments: 16 });
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const spring = (x: number) => { const t = clamp(x) - 1; return 1 + t * t * (2.7 * t + 1.7); };

interface Show {
  root: Container3D; hole: Mesh3D; dark: FlatMaterial; rings: { mesh: Mesh3D; material: FlatMaterial; size: number }[]; cuts: Mesh3D[]; streaks: { mesh: Mesh3D; angle: number; delay: number }[];
  time: number; ids: number[]; target: () => Vector3 | null; land: () => void; cut: boolean; landed: boolean; fallen: boolean;
}

type Spark = (at: Vector3, color: number, count: number, speed: number, drift?: number) => void;
/** `spark` and `ripple` are the table's own. Several can run at once. */
export function createSevering(world: Container3D, spark: Spark, ripple: (at: Vector3, color: number, size: number) => void, quake: (force: number) => void) {
  const shows: Show[] = [];

  function end(show: Show) {
    if (!show.landed) { show.landed = true; show.land(); }
    show.root.destroy({ children: true });
    show.dark.destroy();
    for (const { material } of show.rings) { material.destroy(); }
    shows.splice(shows.indexOf(show), 1);
  }

  return {
    /** `target` is the middle between those it hits. `land` is called as the cut goes through. */
    start(ids: number[], target: () => Vector3 | null, land: () => void) {
      const at = target();
      if (!at) { return land(); }
      const root = new Container3D({ parent: world });
      root.position.copyFrom(at);
      // everything flat in it faces the camera, which looks down at 50 degrees
      root.rotation.x = -0.87;
      // the hole hangs over its shoulders
      const pit = new Container3D({ parent: root });
      pit.position.set(0, 0.34, -0.12);
      const flat = (material: FlatMaterial, z: number, parent = pit) => {
        const mesh = new Mesh3D({ geometry: SQUARE, material, castShadow: false, parent });
        mesh.position.z = z;
        return mesh;
      };
      const dark = new FlatMaterial({ baseColor: 0x04020a });
      const hole = new Mesh3D({ geometry: ball, material: dark, castShadow: false, parent: pit });
      const rings = ([[VIOLET, 2.3, 0, 0.05], [GOLD, 1.2, 1, 0.09], [ROSE, 1.45, 1, 0.03]] as const).map(([color, size, ring, thin], i) => {
        const material = halo(color, 0, ring, thin);
        return { mesh: flat(material, -0.03 + i * 0.01), material, size };
      });
      const streaks = Array.from({ length: STREAKS }, (_, i) => ({ mesh: flat(mote(i % 3 ? VIOLET : GOLD), 0.02), angle: (i / STREAKS) * Math.PI * 2 + Math.random() * 0.4, delay: Math.random() * 0.22 }));
      const cuts = CUTS.map(([color], i) => flat(mote(color), 0.24 + i * 0.01, root));
      for (const mesh of cuts) { mesh.rotation.z = -0.62; mesh.visible = false; }
      shows.push({ root, hole, dark, rings, cuts, streaks, time: 0, ids, target, land, cut: false, landed: false, fallen: false });
    },
    stop() { for (const show of [...shows]) { end(show); } },
    /** Seconds until this monster is hit, 0 if it isn't about to be. */
    due(id: number): number {
      const show = shows.find((show) => show.ids.includes(id) && !show.landed);
      return show ? Math.max(0, LAND - show.time) : 0;
    },
    update(dt: number) {
      for (const show of [...shows]) {
        const t = show.time += dt, { root } = show;
        const at = show.target();
        if (at) { root.position.copyFrom(at); }
        const open = spring(t / OPEN) * (1 - smooth((t - FALL) / (GONE - FALL))) * (1 + 0.04 * Math.sin(t * 40));
        show.hole.visible = open > 0.01;
        show.hole.scale.set(Math.max(0.001, 0.36 * open), Math.max(0.001, 0.36 * open), Math.max(0.001, 0.06 * open));
        for (const { mesh, material, size } of show.rings) {
          mesh.scale = Math.max(0.001, size * open);
          mesh.rotation.z = t * 3;
          material.alpha = clamp(open);
        }
        // light is pulled out of the air into it, and stretched as it goes
        for (const { mesh, angle, delay } of show.streaks) {
          const way = (t - delay) / 0.42, far = 1.15 * (1 - way * way), turn = angle + way * 1.5;
          mesh.visible = way > 0 && way < 1;
          mesh.position.set(Math.cos(turn) * far, Math.sin(turn) * far, 0.02);
          mesh.rotation.z = turn + 0.35;
          mesh.scale.set(0.14 + way * 0.5, 0.09 * (1 - way * 0.5), 1);
        }
        const long = smooth((t - CUT) / 0.09), thin = 1 - smooth((t - LAND) / 0.36);
        show.cuts.forEach((mesh, i) => {
          const [, wide, aside] = CUTS[i];
          mesh.visible = long > 0 && thin > 0.01;
          mesh.scale.set(3.4 * long, Math.max(0.001, wide * thin), 1);
          // the colors come apart as it fades, like light through a prism
          const apart = aside * (1 + (1 - thin) * 3.5);
          mesh.position.set(-0.9 * (1 - long) + apart * 0.58, 0.64 * (1 - long) + apart * 0.81, 0.24 + i * 0.01);
        });
        if (!show.cut && t > CUT) { show.cut = true; quake(0.35); }
        if (!show.landed && t > LAND) {
          show.landed = true;
          show.land();
          spark(root.position, ICE, 14, 1.8);
          spark(root.position, ROSE, 8, 1.3);
          quake(0.7);
        }
        if (!show.fallen && t > GONE - 0.06) {
          show.fallen = true;
          spark(root.position, GOLD, 12, 1.5);
          spark(root.position, VIOLET, 14, 1.1);
          const floor = new Vector3(root.position.x, 0, root.position.z);
          ripple(floor, VIOLET, 1.8);
          ripple(floor, GOLD, 1.1);
        }
        if (t > END) { end(show); }
      }
    },
  };
}
