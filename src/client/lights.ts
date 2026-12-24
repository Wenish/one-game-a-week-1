/**
 * The light of every situation, in one place: the match, a creature on show, and the café. The painter of the cards
 * has the same three lights in `scripts/art/paint.py`. Why they are so is in Documentation/ArtDirection/LIGHTING_AND_RENDERING.md.
 */
import { Box, DirectionalLight, PointLight, SpotLight, type Container3D } from "@pixi/3d";
import { PALETTE } from "./style.js";

interface Place { x: number; y: number; z: number; }
export interface LightPreset {
  /** Goes into the `View3D`: what light comes from everywhere. */
  view: { environment: { skyColor: number; groundColor: number; intensity: number } };
  /** A cool lamp above, the only one that throws shadows. */
  key?: { color: number; intensity: number; from: Place; range: number; cone: number };
  /** Light through a window, with shadows over a room this wide. */
  sun?: { color: number; intensity: number; pitch: number; yaw: number; across: number };
  /** From the viewer, so faces are never lost. */
  front?: { color: number; intensity: number; pitch: number; yaw: number };
  /** Pink from the left and cyan from the right, always. */
  neon: { color: number; intensity: number; /** How far it reaches. Without it, the light comes from this direction, everywhere alike. */ range?: number; at: Place }[];
}

/** What stands on the arena. The arena's own light is baked by `scripts/art/arena.py`. */
export const MATCH: LightPreset = {
  view: { environment: { skyColor: 0x8a7fd0, groundColor: 0x5a2458, intensity: 0.6 } },
  key: { color: 0xe4d8ff, intensity: 78, from: { x: -0.5, y: 4.2, z: 0.9 }, range: 12, cone: 44 },
  front: { color: 0xffd9ec, intensity: 1.1, pitch: -0.6, yaw: 0.3 },
  neon: [{ color: PALETTE.pink, intensity: 9, range: 5, at: { x: -2.4, y: 0.9, z: -1.7 } }, { color: PALETTE.cyan, intensity: 8, range: 5, at: { x: 2.4, y: 0.9, z: 1.7 } }],
};
/** A creature or a thing by itself, to judge its shape and surface. */
export const SHOWCASE: LightPreset = {
  view: { environment: { skyColor: 0x8a7fd0, groundColor: 0x5a2458, intensity: 0.55 } },
  front: { color: 0xf0e2ff, intensity: 2.3, pitch: -0.85, yaw: 0.35 },
  neon: [{ color: PALETTE.pink, intensity: 2.1, at: { x: -5, y: 1.5, z: 0.4 } }, { color: PALETTE.cyan, intensity: 1.7, at: { x: 5, y: 1, z: 0.4 } }],
};

/** Plain white light, to tell what is paint and what is lamp. Only for the review room. */
export const NEUTRAL: LightPreset = {
  view: { environment: { skyColor: 0xffffff, groundColor: 0x8a8a8a, intensity: 0.6 } }, front: { color: 0xffffff, intensity: 2.2, pitch: -0.7, yaw: 0.5 }, neon: [],
};

/** The café: the nebula shines in from above, and lamps make the counter the warm place in the room. */
export const CAFE: LightPreset = {
  view: MATCH.view,
  sun: { color: 0xe0ccff, intensity: 1.75, pitch: -1.05, yaw: 0.45, across: 17 },
  neon: [
    { color: PALETTE.amber, intensity: 15, range: 7, at: { x: 0, y: 2.2, z: -1.6 } }, { color: PALETTE.amber, intensity: 5, range: 5, at: { x: -4.4, y: 1.9, z: -1.9 } },
    { color: PALETTE.pink, intensity: 17, range: 8, at: { x: -6.5, y: 1.6, z: 0.8 } }, { color: PALETTE.cyan, intensity: 15, range: 8, at: { x: 6.5, y: 1.6, z: 1.6 } },
  ],
};

export function light(root: Container3D, { key, sun, front, neon }: LightPreset) {
  if (key) {
    const lamp = new SpotLight({ color: key.color, intensity: key.intensity, range: key.range, coneAngle: key.cone, penumbra: 0.7, castShadow: true });
    lamp.position.set(key.from.x, key.from.y, key.from.z);
    lamp.lookAt({ x: 0, y: 0, z: 0 });
    root.addChild(lamp);
  }
  if (sun) {
    const day = new DirectionalLight({ color: sun.color, intensity: sun.intensity, castShadow: true, shadow: { bounds: Box.fromCenterSize({ x: 0, y: 1, z: 0 }, sun.across) } });
    day.rotation.set(sun.pitch, sun.yaw, 0);
    root.addChild(day);
  }
  if (front) {
    const face = new DirectionalLight({ color: front.color, intensity: front.intensity });
    face.rotation.set(front.pitch, front.yaw, 0);
    root.addChild(face);
  }
  const more = neon.map(({ color, intensity, range, at }) => {
    if (range) { return new PointLight({ color, intensity, range, position: at }); }
    const side = new DirectionalLight({ color, intensity });
    side.position.set(at.x, at.y, at.z);
    side.lookAt({ x: 0, y: 0, z: 0 });
    return side;
  });
  if (more.length) { root.addChild(...more); }
}
