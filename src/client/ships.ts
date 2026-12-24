import { Container3D, Mesh3D, Vector3, type View3D } from "@pixi/3d";
import { Point } from "pixi.js";
import { SHIPS } from "./cafeParts.js";
import { build, buildModel } from "./models.js";

/** Seconds a ship takes across the window. `spaceship` in `bake.py` is as long, loudest in the middle. */
const FLYBY = 6;
/** How long a ship is on the screen, in pixels. */
const lengthOn = (width: number, height: number) => Math.min(height * 0.14, width * 0.2);

interface Spot3D { x: number; y: number; z: number; }

/** The ships that pass outside the window, one at a time, seen from the café and from a table. */
export function createShips(view: View3D) {
  const root = new Container3D({ parent: view.root });
  const ships = SHIPS.map((ship, i) => {
    const node = buildModel(`ship-${i}`), engines = build(ship.flames);
    node.addChild(engines);
    for (const mesh of [node.children[0], ...engines.children] as Mesh3D[]) { mesh.castShadow = false; }
    node.visible = false;
    root.addChild(node);
    return { node, flames: (engines.children as Mesh3D[]).map((mesh) => ({ mesh, length: mesh.scale.y })) };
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
