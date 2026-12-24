import { Container3D, Mesh3D, Vector3, type View3D } from "@pixi/3d";
import { Point } from "pixi.js";
import { build, pair, type Part } from "./models.js";
import { COLORS } from "./theme.js";

/** Seconds a ship takes across the window. `spaceship` in `bake.py` is as long, loudest in the middle. */
const FLYBY = 6;
/** How long a ship is on the screen, in pixels. */
const lengthOn = (width: number, height: number) => Math.min(height * 0.14, width * 0.2);

const CREAM = 0xfff3e0, HULL = 0x8a7a99, DARK = 0x4a3a78;
/** An engine's glow, at the back of a ship. */
const flame = (color: number, x: number, y: number, z: number, length: number, width: number): Part =>
  ["cone", color, [x - length / 2, y, z], [width, length, width], [0, 0, Math.PI / 2], 1.6];

/** Ships are about 1 long and fly towards +X. The flames come last, as many as it says. */
const SHIPS: { parts: Part[]; flames: number }[] = [
  { // a donut saucer
    parts: [
      ["tube", 0xe0a35a, [0, 0, 0], [0.9, 0.14, 0.9]],
      ["tube", 0xff9ac0, [0, 0.08, 0], [0.8, 0.08, 0.8]],
      ["ball", COLORS.teal, [0, 0.14, 0], [0.38, 0.4, 0.38], undefined, 0.8],
      ...Array.from({ length: 9 }, (_, i): Part => ["box", [CREAM, 0x4da3ff, 0xffd166][i % 3], [Math.cos(i * 0.7) * 0.3, 0.13, Math.sin(i * 0.7) * 0.3], [0.09, 0.03, 0.03], [0, i * 2, 0]]),
      ...Array.from({ length: 8 }, (_, i): Part => ["ball", COLORS.lamp, [Math.cos(i * 0.785) * 0.45, -0.01, Math.sin(i * 0.785) * 0.45], [0.07, 0.07, 0.07], undefined, 1.6]),
    ],
    flames: 0,
  },
  { // a small rocket
    parts: [
      ["tube", CREAM, [0, 0, 0], [0.3, 0.56, 0.3], [0, 0, Math.PI / 2]],
      ["cone", COLORS.pink, [0.4, 0, 0], [0.3, 0.26, 0.3], [0, 0, -Math.PI / 2]],
      ["tube", COLORS.pink, [-0.12, 0, 0], [0.315, 0.07, 0.315], [0, 0, Math.PI / 2]],
      ["tube", HULL, [-0.32, 0, 0], [0.22, 0.1, 0.22], [0, 0, Math.PI / 2]],
      ...pair((s) => ["box", COLORS.pink, [-0.26, 0, s * 0.2], [0.22, 0.04, 0.2], [0, s * 0.5, 0]]),
      ["box", COLORS.pink, [-0.26, 0.2, 0], [0.22, 0.2, 0.04], [0, 0, 0.5]],
      ...pair((s) => ["ball", COLORS.teal, [0.13, 0.05, s * 0.13], [0.13, 0.13, 0.07], undefined, 1.3]),
      flame(COLORS.lamp, -0.37, 0, 0, 0.3, 0.17),
    ],
    flames: 1,
  },
  { // a freighter with crates of beans
    parts: [
      ["box", HULL, [-0.04, -0.09, 0], [0.86, 0.07, 0.2]],
      ["box", CREAM, [0.38, 0.03, 0], [0.18, 0.2, 0.24]],
      ["box", COLORS.lamp, [0.44, 0.07, 0], [0.08, 0.07, 0.25], undefined, 1.4],
      ...[0xff5a3c, 0x5fd068, 0x4da3ff].map((color, i): Part => ["box", color, [0.17 - i * 0.2, 0.04, 0], [0.17, 0.2, 0.22]]),
      ["box", DARK, [-0.42, 0, 0], [0.14, 0.24, 0.26]],
      ...pair((s) => flame(COLORS.teal, -0.49, 0, s * 0.07, 0.22, 0.1)),
    ],
    flames: 2,
  },
  { // a teapot that tugs along
    parts: [
      ["ball", 0x58c9c0, [0, 0, 0], [0.56, 0.44, 0.5]],
      ["tube", CREAM, [0, 0.19, 0], [0.3, 0.05, 0.3]],
      ["ball", COLORS.pink, [0, 0.25, 0], [0.09, 0.09, 0.09], undefined, 1.4],
      ["tube", 0x58c9c0, [0.34, 0.06, 0], [0.09, 0.3, 0.09], [0, 0, -0.9]],
      ["ring", CREAM, [-0.3, 0.02, 0], [0.28, 0.5, 0.28], [Math.PI / 2, 0, 0]],
      ...[-0.1, 0.1].flatMap((x) => pair((s) => ["ball", COLORS.lamp, [x, 0.04, s * 0.23], [0.1, 0.1, 0.06], undefined, 1.3])),
      flame(COLORS.lamp, -0.26, -0.14, 0, 0.32, 0.13),
    ],
    flames: 1,
  },
];

interface Spot3D { x: number; y: number; z: number; }

/** The ships that pass outside the window, one at a time, seen from the café and from a table. */
export function createShips(view: View3D) {
  const root = new Container3D({ parent: view.root });
  const ships = SHIPS.map(({ parts, flames }) => {
    const node = build(parts);
    for (const mesh of node.children as Mesh3D[]) { mesh.castShadow = false; }
    node.visible = false;
    root.addChild(node);
    return { node, flames: flames ? (node.children.slice(-flames) as Mesh3D[]).map((mesh) => ({ mesh, length: mesh.scale.y })) : [] };
  });
  const from = new Vector3(), to = new Vector3(), path = new Vector3(), screen = new Point();
  let flying: typeof ships[number] | null = null, last = -1, time = 0;

  /** The point at a depth that's seen at a place on the screen. */
  function behind(x: number, y: number, z: number, out: Vector3) {
    const { origin, direction } = view.screenToRay(screen.set(x, y));
    return out.copyFrom(direction).multiplyScalar((z - origin.z) / direction.z).add(origin);
  }

  return {
    /**
     * Sends one past, at depth `z`, just above the sill (a point on it), or above what stands in front of the window
     * if there's sky to see over it, as on phones. Returns -1 if it flies left, 1 right.
     */
    launch(sill: Spot3D, z: number, width: number, height: number, shelf?: Spot3D): number {
      if (flying) { flying.node.visible = false; }
      last = (last + 1 + Math.floor(Math.random() * (ships.length - 1))) % ships.length;
      flying = ships[last];
      time = 0;
      const side = Math.random() < 0.5 ? -1 : 1, margin = lengthOn(width, height);
      const over = shelf ? view.worldToScreen(shelf, screen).y - height * 0.035 : 0;
      const y = over > height * 0.12 ? over : view.worldToScreen(sill, screen).y * (0.73 + Math.random() * 0.05), climb = (Math.random() - 0.5) * height * 0.03;
      behind(side > 0 ? -margin : width + margin, y + climb, z, from);
      behind(side > 0 ? width + margin : -margin, y - climb, z, to);
      to.subtract(from, path);
      const { node } = flying;
      node.scale = (margin / height) * 2 * Math.tan((view.camera.fov * Math.PI) / 360) * Math.hypot(view.camera.position.y - from.y, view.camera.position.z - z);
      node.rotation.set(0, side > 0 ? 0 : Math.PI, Math.atan2(path.y, Math.abs(path.x)));
      node.visible = true;
      return side;
    },
    /** Out of sight, as the camera goes somewhere else. */
    clear() { if (flying) { flying.node.visible = false; flying = null; } },
    update(dt: number, width: number, height: number) {
      if (!flying) { return; }
      time += dt;
      const { node, flames } = flying;
      node.position.copyFrom(from).addScaledVector(path, time / FLYBY);
      node.position.y += Math.sin(time * 1.7) * node.scale.y * 0.05;
      flames.forEach(({ mesh, length }, i) => { mesh.scale.y = length * (1 + Math.sin(time * 23 + i * 2) * 0.12); });
      // your guest can walk along with it, so it goes on until nobody can see it
      const { x } = view.worldToScreen(node.position, screen), margin = lengthOn(width, height);
      if (time > FLYBY && (x < -margin || x > width + margin || time > FLYBY * 2)) { this.clear(); }
    },
  };
}
