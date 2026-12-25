import { Container3D, Mesh3D, Vector3, type View3D } from "@pixi/3d";
import { Point } from "pixi.js";
import { SHIPS } from "./cafeParts.js";
import { build, buildModel } from "./models.js";

/** Seconds the closest and the furthest ships take across the window. `spaceship` in `bake.py` is as long as the closest, loudest in the middle. */
const FLYBY = { near: 6, far: 10 };
/** How large and how loud the furthest ships are next to the closest. */
const FAR = { size: 0.4, volume: 0.45 };
/** How long the closest ships are on the screen, in pixels. */
const lengthOn = (width: number, height: number) => Math.min(height * 0.16, width * 0.22);
/** How much a ship can climb or sink on its way, in heights of the window. */
const SLANT = 0.45;
/** Higher up than this part of the screen, the score and the buttons would hide them. */
const UNDER_HUD = 0.09;
const { random } = Math;

/** What's seen of space, in the world: the sill, the window's top if it's on the screen, and how far away ships pass (z). */
export interface Outlook { sill: Vector3; top?: Vector3; near: number; far: number; /** The corner of what stands in front of it, in the middle. */ shelf?: Vector3; }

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
  let flying: typeof ships[number] | null = null, last = -1, time = 0, seconds = 0, length = 0;

  /** The point at a depth that's seen at a place on the screen. */
  function behind(x: number, y: number, z: number, out: Vector3) {
    const { origin, direction } = view.screenToRay(screen.set(x, y));
    return out.copyFrom(direction).multiplyScalar((z - origin.z) / direction.z).add(origin);
  }

  return {
    /** Sends one past somewhere in the window. Tells how it sounds: -1 if it flies left, 1 right, how loud it is, and when its sound starts. */
    launch({ sill, top, near, far, shelf }: Outlook, width: number, height: number): { side: number; volume: number; delay: number } {
      if (flying) { flying.node.visible = false; }
      last = (last + 1 + Math.floor(Math.random() * (ships.length - 1))) % ships.length;
      flying = ships[last];
      time = 0;
      const side = random() < 0.5 ? -1 : 1, away = random(), z = near + (far - near) * away;
      length = lengthOn(width, height) * (1 + (FAR.size - 1) * away);
      seconds = FLYBY.near + (FLYBY.far - FLYBY.near) * away;
      const half = length * 0.35;
      const high = Math.max(height * UNDER_HUD, top ? view.worldToScreen(top, screen).y + half : 0);
      let low = view.worldToScreen(sill, screen).y - half;
      if (shelf) {
        // where the shelf fills the screen, as on phones, ships pass above it
        const { x, y } = view.worldToScreen(shelf, screen);
        if (x > width * 0.85 && y - half > high) { low = y - half; }
      }
      const room = Math.max(0, low - high), start = random(), end = Math.max(0, Math.min(1, start + (random() * 2 - 1) * SLANT));
      behind(side > 0 ? -length : width + length, high + room * start, z, from);
      behind(side > 0 ? width + length : -length, high + room * end, z, to);
      to.subtract(from, path);
      const { node } = flying;
      node.scale = (length / height) * 2 * Math.tan((view.camera.fov * Math.PI) / 360) * Math.hypot(view.camera.position.y - from.y, view.camera.position.z - z);
      node.rotation.set(0, side > 0 ? 0 : Math.PI, Math.atan2(path.y, Math.abs(path.x)));
      node.visible = true;
      return { side, volume: 1 + (FAR.volume - 1) * away, delay: (seconds - FLYBY.near) / 2 };
    },
    /** Out of sight, as the camera goes somewhere else. */
    clear() { if (flying) { flying.node.visible = false; flying = null; } },
    update(dt: number, width: number, height: number) {
      if (!flying) { return; }
      time += dt;
      const { node, flames } = flying;
      node.position.copyFrom(from).addScaledVector(path, time / seconds);
      node.position.y += Math.sin(time * 1.7) * node.scale.y * 0.05;
      flames.forEach((flame, i) => { flame.mesh.scale.y = flame.length * (1 + Math.sin(time * 23 + i * 2) * 0.12); });
      // your guest can walk along with it, so it goes on until nobody can see it
      const { x } = view.worldToScreen(node.position, screen);
      if (time > seconds && (x < -length || x > width + length || time > seconds * 2)) { this.clear(); }
    },
  };
}
