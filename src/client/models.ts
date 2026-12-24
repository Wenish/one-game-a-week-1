import {
  ConeGeometry, Container3D, CubeGeometry, CylinderGeometry, Geometry3D, IcosahedronGeometry, Mesh3D, SphereGeometry, TorusGeometry,
} from "@pixi/3d";
import { paint, sculpted } from "./artDirection.js";
import { ROOM_PROPS } from "./cafeParts.js";
import { fill, isCreature } from "./creatures.js";
import { unpackModels } from "./modelFile.js";
import { MODELS, PROPS, type Part } from "./parts.js";

export { paint } from "./artDirection.js";
export { bareTree, deathskull, eyes, pair, skullet, type Part } from "./parts.js";

/** Furniture and small things are drawn from these. Only crystals have facets. */
const GEOMETRY = {
  box: new CubeGeometry({ width: 1, height: 1, depth: 1 }),
  ball: new SphereGeometry({ radius: 0.5, widthSegments: 28, heightSegments: 18 }),
  gem: new IcosahedronGeometry({ radius: 0.5, detail: 0 }),
  tube: new CylinderGeometry({ radiusTop: 0.5, radiusBottom: 0.5, height: 1, radialSegments: 36 }),
  cone: new ConeGeometry({ radius: 0.5, height: 1, radialSegments: 24 }),
  ring: new TorusGeometry({ radius: 0.5, tube: 0.07, radialSegments: 10, tubularSegments: 56 }),
  hoop: new TorusGeometry({ radius: 0.5, tube: 0.012, radialSegments: 6, tubularSegments: 64 }),
};

/** Draws parts as they are, each a mesh of its own, so they can be moved one by one. */
export function build(parts: Part[]): Container3D {
  const model = new Container3D();
  for (const [shape, color, [x, y, z], [sx, sy, sz], rotation, glow, kind] of parts) {
    const mesh = new Mesh3D({ geometry: GEOMETRY[shape], material: paint(color, glow, kind ?? (shape === "gem" ? "crystal" : "painted")), castShadow: !glow, parent: model });
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rotation) { mesh.rotation.set(...rotation); }
  }
  return model;
}

/** The sculptures of all monsters, made by `scripts/art/sculpt.ts`. */
const sculptures = new Map<string, Geometry3D>();

/** Reads `models.bin`: await it before the first `buildModel`. Without it monsters are drawn from their bare parts. */
export async function loadModels(url = "assets/models.bin") {
  const answer = await fetch(url);
  if (!answer.ok) { throw new Error(`${url}: ${answer.status}`); }
  const file = await answer.arrayBuffer(), [first, second] = new Uint8Array(file, 0, 2);
  // itch.io already unzips it
  const zipped = first === 0x1f && second === 0x8b;
  const data = zipped ? await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : file;
  for (const [id, { positions, normals, colors, finishes, indices }] of unpackModels(data)) {
    sculptures.set(id, new Geometry3D({ positions, normals, colors, colors1: finishes, indices }));
  }
}

export const hasModel = (card: string) => card in MODELS || isCreature(card);
/** A monster or a prop, about 1 tall. A creature is empty until its file is here: wait for `ready`, or let it appear. */
export function buildModel(card: string): Container3D & { ready?: Promise<void> } {
  if (isCreature(card)) {
    const model: Container3D & { ready?: Promise<void> } = new Container3D();
    // a gem stands in for a creature that can't be loaded, so the match can go on
    model.ready = fill(model, card).catch((err) => {
      console.warn(`${card}: ${err}`);
      if (!model.destroyed) { model.addChild(...build([["gem", 0xa66bff, [0, 0.55, 0], [0.5, 0.9, 0.5]]]).children); }
    });
    return model;
  }
  const geometry = sculptures.get(card);
  if (!geometry) { return build(MODELS[card] ?? PROPS[card] ?? ROOM_PROPS[card]); }
  const model = new Container3D();
  model.addChild(new Mesh3D({ geometry, material: sculpted() }));
  return model;
}
