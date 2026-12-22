import {
  ConeGeometry, Container3D, CubeGeometry, CylinderGeometry, IcosahedronGeometry, Material3D, Mesh3D, TorusGeometry,
} from "@pixi/3d";

/** Every model is a list of unit primitives, so one batch draws them all. Models face +Z and are about 1 unit tall. */
type Shape = "box" | "ball" | "gem" | "tube" | "cone" | "ring" | "hoop";
/** shape, color, position, scale, rotation in radians, glow strength */
export type Part = [Shape, number, [number, number, number], [number, number, number], [number, number, number]?, number?];

const GEOMETRY = {
  box: new CubeGeometry({ width: 1, height: 1, depth: 1 }),
  ball: new IcosahedronGeometry({ radius: 0.5, detail: 1 }),
  gem: new IcosahedronGeometry({ radius: 0.5, detail: 0 }),
  tube: new CylinderGeometry({ radiusTop: 0.5, radiusBottom: 0.5, height: 1, radialSegments: 10 }),
  cone: new ConeGeometry({ radius: 0.5, height: 1, radialSegments: 7 }),
  ring: new TorusGeometry({ radius: 0.5, tube: 0.07, radialSegments: 6, tubularSegments: 28 }),
  hoop: new TorusGeometry({ radius: 0.5, tube: 0.012, radialSegments: 5, tubularSegments: 40 }),
};

const materials = new Map<string, Material3D>();

export function paint(color: number, glow = 0): Material3D {
  const key = `${color}/${glow}`;
  let material = materials.get(key);
  if (!material) {
    material = new Material3D({
      baseColor: glow ? 0x101010 : color, roughness: 0.75, metallic: 0, flatShading: true,
      ...(glow ? { emissive: { color, strength: glow } } : {}),
    });
    materials.set(key, material);
  }
  return material;
}

export function build(parts: Part[]): Container3D {
  const model = new Container3D();
  for (const [shape, color, [x, y, z], [sx, sy, sz], rotation, glow] of parts) {
    const mesh = new Mesh3D({ geometry: GEOMETRY[shape], material: paint(color, glow), castShadow: !glow, parent: model });
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    if (rotation) { mesh.rotation.set(...rotation); }
  }
  return model;
}

const INK = 0x1a1326;
const CREAM = 0xfff3e0;

/** Two dark eyes with a small light in each. */
export const eyes = (y: number, z: number, gap: number, size = 0.1): Part[] => [-1, 1].flatMap((side): Part[] => [
  ["ball", INK, [side * gap, y, z], [size, size * 1.25, size * 0.6]],
  ["ball", CREAM, [side * gap + size * 0.18, y + size * 0.3, z + size * 0.26], [size * 0.35, size * 0.35, size * 0.2], undefined, 1],
]);
export const pair = (make: (side: number) => Part): Part[] => [make(-1), make(1)];

const MODELS: Record<string, Part[]> = {
  // Cindra: roasted reds with ember glow
  "cindra-m1": [ // a coffee bean with a flame on top
    ["ball", 0xb8432c, [0, 0.38, 0], [0.62, 0.74, 0.55]],
    ["box", 0x6e2018, [0, 0.62, 0.17], [0.05, 0.3, 0.18], [-0.5, 0, 0.15]],
    ["cone", 0xffb866, [0, 0.88, 0], [0.24, 0.38, 0.24], [0, 0, 0.15], 1.6],
    ...eyes(0.4, 0.26, 0.13),
    ...pair((s) => ["ball", 0x6e2018, [s * 0.15, 0.05, 0.05], [0.18, 0.12, 0.26]]),
  ],
  "cindra-m2": [ // a fox with big ears and a burning tail
    ["ball", 0xff5a3c, [0, 0.3, -0.05], [0.46, 0.44, 0.66]],
    ["ball", 0xff7a4c, [0, 0.6, 0.22], [0.5, 0.42, 0.42]],
    ["cone", CREAM, [0, 0.53, 0.46], [0.2, 0.26, 0.18], [Math.PI / 2, 0, 0]],
    ["ball", INK, [0, 0.54, 0.59], [0.07, 0.06, 0.06]],
    ...pair((s) => ["cone", 0xff5a3c, [s * 0.17, 0.88, 0.18], [0.2, 0.36, 0.12], [0, 0, -s * 0.2]]),
    ...eyes(0.65, 0.4, 0.13, 0.08),
    ...pair((s) => ["tube", 0x6e2018, [s * 0.14, 0.09, 0.14], [0.12, 0.2, 0.12]]),
    ["cone", 0xffb866, [0.12, 0.6, -0.42], [0.3, 0.66, 0.3], [-0.5, 0, -0.3], 1.5],
  ],
  "cindra-m4": [ // a boxy toaster with toast horns
    ["box", 0xc9462f, [0, 0.42, 0], [0.76, 0.52, 0.5]],
    ["box", 0x8a2a1e, [0, 0.7, 0], [0.66, 0.06, 0.4]],
    ...pair((s) => ["box", 0xe0a35a, [s * 0.17, 0.83, 0], [0.26, 0.3, 0.09], [0, 0, -s * 0.12]]),
    ["box", 0xffb866, [0, 0.27, 0.26], [0.42, 0.08, 0.03], undefined, 1.6],
    ...eyes(0.5, 0.26, 0.18, 0.12),
    ...pair((s) => ["box", 0x8a2a1e, [s * 0.48, 0.36, 0.08], [0.16, 0.36, 0.2]]),
    ...pair((s) => ["box", 0x5a1a16, [s * 0.2, 0.08, 0], [0.22, 0.16, 0.32]]),
  ],
  "cindra-m6": [ // a drake: long neck, spread wings, glowing belly
    ["ball", 0xd9432c, [0, 0.34, -0.05], [0.5, 0.52, 0.56]],
    ["ball", 0xffb866, [0, 0.3, 0.16], [0.28, 0.34, 0.2], undefined, 1.4],
    ["tube", 0xd9432c, [0, 0.62, 0.1], [0.2, 0.4, 0.2], [0.25, 0, 0]],
    ["ball", 0xff5a3c, [0, 0.84, 0.22], [0.32, 0.26, 0.4]],
    ...pair((s) => ["cone", CREAM, [s * 0.1, 1.0, 0.08], [0.08, 0.26, 0.08], [-0.6, 0, -s * 0.2]]),
    ...eyes(0.88, 0.37, 0.1, 0.07),
    ...pair((s) => ["cone", 0x8a2a1e, [s * 0.46, 0.64, -0.16], [0.44, 0.62, 0.06], [0, 0, -s * 0.9]]),
    ...pair((s) => ["ball", 0x8a2a1e, [s * 0.18, 0.07, 0.1], [0.2, 0.15, 0.3]]),
    ["cone", 0x8a2a1e, [0, 0.16, -0.42], [0.18, 0.5, 0.18], [-1.9, 0, 0]],
  ],

  // Vitrix: glassy blues
  "vitrix-m1": [ // a droplet
    ["ball", 0x4da3ff, [0, 0.34, 0], [0.62, 0.62, 0.58]],
    ["cone", 0x4da3ff, [0, 0.74, 0], [0.42, 0.46, 0.42]],
    ["ball", 0xd8f0ff, [-0.16, 0.48, 0.2], [0.12, 0.16, 0.08], undefined, 1],
    ...eyes(0.32, 0.27, 0.12),
  ],
  "vitrix-m2": [ // a flat manta gliding above its shadow
    ["gem", 0x4da3ff, [0, 0.52, 0], [0.5, 0.24, 0.7]],
    ...pair((s) => ["cone", 0x2f7bd6, [s * 0.36, 0.54, -0.04], [0.5, 0.52, 0.08], [Math.PI / 2, 0, -s * 1.2]]),
    ["cone", 0x8fd0ff, [0, 0.5, -0.5], [0.07, 0.6, 0.07], [-1.5, 0, 0]],
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.1, 0.56, 0.38], [0.08, 0.2, 0.08], [1.2, 0, 0]]),
    ...eyes(0.6, 0.24, 0.14, 0.09),
    ["ring", 0x3de0d0, [0, 0.12, 0], [0.5, 0.5, 0.5], undefined, 1.2],
  ],
  "vitrix-m4": [ // a jellyfish with a storm inside
    ["ball", 0x6fb8ff, [0, 0.68, 0], [0.78, 0.56, 0.7]],
    ["tube", 0x2f7bd6, [0, 0.52, 0], [0.8, 0.1, 0.72]],
    ["gem", 0xfff27a, [0, 0.98, 0], [0.14, 0.2, 0.14], undefined, 1.6],
    ...[-0.27, -0.09, 0.09, 0.27].map((x, i): Part =>
      ["cone", i % 2 ? 0x8fd0ff : 0x4da3ff, [x, 0.27, i % 2 ? 0.1 : -0.06], [0.12, 0.5, 0.12], [Math.PI, 0, x * 0.5]]),
    ...eyes(0.7, 0.33, 0.16, 0.12),
  ],
  "vitrix-m6": [ // a whale with a spout
    ["ball", 0x3b86e0, [0, 0.42, 0], [0.86, 0.66, 0.92]],
    ["ball", 0xd8f0ff, [0, 0.28, 0.14], [0.7, 0.44, 0.74]],
    ...pair((s) => ["cone", 0x2564b5, [s * 0.5, 0.3, 0.05], [0.24, 0.42, 0.08], [0, 0, s * 2.0]]),
    ["tube", 0x2564b5, [0, 0.62, -0.46], [0.16, 0.4, 0.16], [-0.7, 0, 0]],
    ...pair((s) => ["cone", 0x2564b5, [s * 0.16, 0.84, -0.56], [0.22, 0.36, 0.08], [0, 0, -s * 0.9]]),
    ["cone", 0x8fe8ff, [0, 0.86, 0.05], [0.16, 0.26, 0.16], [Math.PI, 0, 0], 1.2],
    ...eyes(0.5, 0.42, 0.24, 0.1),
  ],

  // Mosshara: leafy greens and bark
  "mosshara-m1": [ // a sprout with two leaves
    ["ball", 0x8fdc7a, [0, 0.32, 0], [0.56, 0.56, 0.52]],
    ["tube", 0x3f8f4a, [0, 0.68, 0], [0.07, 0.24, 0.07]],
    ...pair((s) => ["ball", 0x5fd068, [s * 0.2, 0.86, 0], [0.4, 0.1, 0.22], [0, 0, s * 0.5]]),
    ...eyes(0.34, 0.24, 0.12),
    ...pair((s) => ["ball", 0x3f8f4a, [s * 0.13, 0.04, 0.05], [0.17, 0.11, 0.22]]),
  ],
  "mosshara-m2": [ // a snail under a mossy spiral shell
    ["ball", 0xd8c890, [0, 0.14, 0.08], [0.36, 0.24, 0.92]],
    ["ball", 0x3f8f4a, [0, 0.46, -0.12], [0.52, 0.64, 0.64]],
    ...pair((s) => ["ring", 0x8fdc7a, [s * 0.2, 0.46, -0.12], [0.38, 0.6, 0.38], [0, 0, Math.PI / 2]]),
    ["ball", 0xd8c890, [0, 0.32, 0.44], [0.3, 0.32, 0.26]],
    ...pair((s) => ["tube", 0xd8c890, [s * 0.09, 0.54, 0.48], [0.05, 0.24, 0.05], [0.15, 0, -s * 0.25]]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.68, 0.5], [0.11, 0.11, 0.11]]),
    ["ball", 0xff9ac0, [0.05, 0.8, -0.1], [0.13, 0.1, 0.13]],
  ],
  "mosshara-m4": [ // a stag with fern antlers
    ["ball", 0x7a5a3c, [0, 0.4, -0.08], [0.42, 0.38, 0.62]],
    ["ball", 0x5fd068, [0, 0.52, -0.12], [0.4, 0.24, 0.56]],
    ["ball", 0x8a6a48, [0, 0.66, 0.22], [0.32, 0.36, 0.34]],
    ["ball", CREAM, [0, 0.58, 0.38], [0.18, 0.16, 0.14]],
    ...pair((s) => ["cone", 0x5fd068, [s * 0.2, 0.98, 0.14], [0.12, 0.52, 0.12], [0, 0, -s * 0.5]]),
    ...pair((s) => ["cone", 0x8fdc7a, [s * 0.34, 0.92, 0.14], [0.1, 0.32, 0.1], [0, 0, -s * 1.3]]),
    ...eyes(0.7, 0.36, 0.11, 0.08),
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.13, 0.13, 0.12], [0.1, 0.28, 0.1]]),
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.13, 0.13, -0.26], [0.1, 0.28, 0.1]]),
  ],
  "mosshara-m4b": [ // a space goat unicorn: beard, one glowing horn, a planet's ring around it and stars
    ["ball", CREAM, [0, 0.42, -0.14], [0.42, 0.4, 0.62]],
    ["ball", 0x5fd068, [0, 0.52, -0.18], [0.4, 0.26, 0.5]],
    ["ring", 0xb79cff, [0, 0.42, -0.14], [0.88, 0.5, 0.94], [0.12, 0, 0.3], 1],
    ["ball", CREAM, [0, 0.58, 0.12], [0.26, 0.36, 0.28], [0.4, 0, 0]],
    ["ball", CREAM, [0, 0.76, 0.22], [0.34, 0.34, 0.36]],
    ["ball", 0xe6d2c4, [0, 0.67, 0.39], [0.2, 0.18, 0.22]],
    ["ball", 0xff9ac0, [0, 0.7, 0.49], [0.09, 0.05, 0.05]],
    ["cone", 0x5fd068, [0, 0.49, 0.38], [0.15, 0.28, 0.12], [Math.PI, 0, 0]],
    ...pair((s) => ["ball", 0xe6d2c4, [s * 0.25, 0.78, 0.16], [0.26, 0.1, 0.13], [0, 0, -s * 0.35]]),
    ["ball", 0x5fd068, [0, 0.92, 0.14], [0.2, 0.16, 0.24]],
    ["cone", 0xffb866, [0, 1.06, 0.26], [0.13, 0.36, 0.13], [0.3, 0, 0], 1.5],
    ...eyes(0.79, 0.37, 0.11, 0.09),
    ...[-0.32, 0.06].flatMap((z) => pair((s) => ["tube", CREAM, [s * 0.13, 0.2, z], [0.1, 0.28, 0.1]])),
    ...[-0.32, 0.06].flatMap((z) => pair((s) => ["tube", 0x3f8f4a, [s * 0.13, 0.05, z], [0.13, 0.1, 0.13]])),
    ["cone", 0x5fd068, [0, 0.62, -0.46], [0.13, 0.28, 0.13], [-0.5, 0, 0]],
    ["gem", 0xfff27a, [-0.38, 0.98, 0], [0.1, 0.14, 0.1], undefined, 1.5],
    ["gem", 0xfff27a, [0.4, 1.06, -0.1], [0.07, 0.1, 0.07], undefined, 1.5],
  ],
  "mosshara-m6": [ // a tree giant
    ["tube", 0x7a5a3c, [0, 0.36, 0], [0.46, 0.56, 0.42]],
    ["ball", 0x3f8f4a, [0, 0.84, -0.04], [0.86, 0.5, 0.74]],
    ["ball", 0x5fd068, [0.08, 1.02, 0], [0.54, 0.34, 0.5]],
    ["ball", 0x5fd068, [-0.3, 0.78, 0.16], [0.34, 0.26, 0.32]],
    ...pair((s) => ["tube", 0x5a3f2a, [s * 0.36, 0.36, 0.08], [0.16, 0.48, 0.16], [0.2, 0, s * 0.35]]),
    ...pair((s) => ["ball", 0x5fd068, [s * 0.44, 0.14, 0.14], [0.22, 0.2, 0.22]]),
    ...pair((s) => ["box", 0x5a3f2a, [s * 0.15, 0.06, 0.04], [0.22, 0.13, 0.32]]),
    ...pair((s) => ["ball", 0xfff27a, [s * 0.11, 0.46, 0.21], [0.1, 0.12, 0.06], undefined, 1.5]),
    ["ball", 0xff9ac0, [0.3, 0.98, 0.24], [0.13, 0.13, 0.13]],
  ],

  // Nocthra: dusk violets with pale eyes
  "nocthra-m1": [ // an ink blot with a curl
    ["ball", 0x6a45c0, [0, 0.3, 0], [0.64, 0.56, 0.56]],
    ["cone", 0x6a45c0, [0.06, 0.68, 0], [0.34, 0.44, 0.34], [0, 0, -0.35]],
    ["ball", 0x9b6bff, [0.18, 0.84, 0], [0.16, 0.16, 0.16]],
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.13, 0.34, 0.25], [0.13, 0.17, 0.07], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.33, 0.285], [0.06, 0.08, 0.04]]),
  ],
  "nocthra-m2": [ // a crab with raised claws
    ["ball", 0x7a52d8, [0, 0.32, 0], [0.7, 0.42, 0.52]],
    ...pair((s) => ["tube", 0x5a3aa8, [s * 0.4, 0.44, 0.12], [0.1, 0.3, 0.1], [0, 0, -s * 0.7]]),
    ...pair((s) => ["gem", 0x9b6bff, [s * 0.48, 0.68, 0.16], [0.28, 0.34, 0.2], [0, 0, -s * 0.3]]),
    ...[-1, 1].flatMap((s) => [-0.12, 0.06].map((z): Part =>
      ["cone", 0x5a3aa8, [s * 0.32, 0.1, z], [0.1, 0.28, 0.1], [Math.PI, 0, s * 0.5]])),
    ...pair((s) => ["tube", 0x7a52d8, [s * 0.12, 0.56, 0.12], [0.05, 0.18, 0.05]]),
    ...pair((s) => ["ball", 0xe8dcff, [s * 0.12, 0.68, 0.13], [0.13, 0.13, 0.13], undefined, 1.1]),
    ...pair((s) => ["ball", INK, [s * 0.12, 0.68, 0.19], [0.06, 0.07, 0.04]]),
  ],
  "nocthra-m4": [ // a round owl
    ["ball", 0x5a3aa8, [0, 0.42, 0], [0.62, 0.76, 0.56]],
    ["ball", 0xb79cff, [0, 0.32, 0.12], [0.42, 0.48, 0.4]],
    ...pair((s) => ["cone", 0x5a3aa8, [s * 0.2, 0.86, 0.02], [0.18, 0.28, 0.12], [0, 0, -s * 0.35]]),
    ...pair((s) => ["tube", 0xe8dcff, [s * 0.14, 0.62, 0.25], [0.25, 0.06, 0.25], [Math.PI / 2, 0, 0], 1]),
    ...pair((s) => ["ball", INK, [s * 0.14, 0.62, 0.29], [0.11, 0.13, 0.06]]),
    ["cone", 0xffb866, [0, 0.52, 0.32], [0.09, 0.14, 0.09], [2.2, 0, 0]],
    ...pair((s) => ["ball", 0x432a85, [s * 0.32, 0.4, -0.02], [0.14, 0.52, 0.4], [0, 0, s * 0.2]]),
    ...pair((s) => ["ball", 0xffb866, [s * 0.12, 0.04, 0.12], [0.14, 0.08, 0.2]]),
  ],
  "nocthra-m6": [ // a tortoise carrying an eclipse
    ["ball", 0x432a85, [0, 0.42, -0.06], [0.92, 0.6, 0.86]],
    ["tube", 0x7a52d8, [0, 0.24, -0.06], [0.98, 0.1, 0.92]],
    ["ball", INK, [0, 0.82, -0.08], [0.34, 0.34, 0.34]],
    ["ring", 0xffb866, [0, 0.82, -0.08], [0.46, 0.5, 0.46], [1.2, 0, 0], 1.8],
    ["ball", 0x9b6bff, [0, 0.36, 0.5], [0.34, 0.32, 0.32]],
    ...eyes(0.42, 0.63, 0.1, 0.08),
    ...[-1, 1].flatMap((s) => [-0.34, 0.24].map((z): Part => ["tube", 0x7a52d8, [s * 0.3, 0.09, z], [0.2, 0.2, 0.2]])),
  ],

  // The café's own: things from the counter
  "cafe-m2": [ // a mouse of sugar cubes
    ["box", CREAM, [0, 0.26, -0.04], [0.52, 0.44, 0.56]],
    ["box", 0xffe2bd, [0, 0.6, 0.12], [0.44, 0.36, 0.4]],
    ...pair((s) => ["tube", CREAM, [s * 0.24, 0.86, 0.06], [0.3, 0.07, 0.3], [Math.PI / 2, 0, 0]]),
    ...pair((s) => ["tube", 0xff9ac0, [s * 0.24, 0.86, 0.1], [0.18, 0.05, 0.18], [Math.PI / 2, 0, 0]]),
    ["ball", 0xff9ac0, [0, 0.56, 0.34], [0.1, 0.08, 0.08]],
    ...eyes(0.66, 0.32, 0.12, 0.09),
    ["cone", 0xff9ac0, [0.1, 0.24, -0.52], [0.07, 0.5, 0.07], [-1.2, 0, 0.3]],
  ],
  "cafe-m3": [ // a teapot puppy: the spout is its snout, the handle its tail
    ["ball", 0x3aa99f, [0, 0.42, -0.04], [0.74, 0.64, 0.7]],
    ["tube", CREAM, [0, 0.72, -0.04], [0.42, 0.06, 0.42]],
    ["ball", 0xffb866, [0, 0.82, -0.04], [0.16, 0.16, 0.16]],
    ["tube", 0x3aa99f, [0, 0.44, 0.4], [0.2, 0.3, 0.2], [1.1, 0, 0]],
    ["ball", INK, [0, 0.51, 0.55], [0.13, 0.1, 0.1]],
    ["ring", CREAM, [0, 0.46, -0.44], [0.36, 0.7, 0.4], [0, 0, Math.PI / 2]],
    ...pair((s) => ["ball", 0x23776f, [s * 0.35, 0.56, 0.1], [0.14, 0.42, 0.24], [0, 0, s * 0.3]]),
    ...eyes(0.6, 0.29, 0.15, 0.1),
    ...[-0.24, 0.16].flatMap((z) => pair((s) => ["tube", 0x23776f, [s * 0.2, 0.08, z], [0.16, 0.18, 0.16]])),
  ],
  "cafe-m5": [ // a woolly bread ram with croissant horns
    ["ball", 0xe0a35a, [0, 0.46, -0.08], [0.72, 0.56, 0.84]],
    ...[-0.36, -0.12, 0.12].map((z): Part => ["ring", 0xb87333, [0, 0.46, z], [0.66 - Math.abs(z + 0.1) * 0.5, 0.9, 0.54], [Math.PI / 2, 0, 0]]),
    ["ball", CREAM, [0, 0.62, 0.36], [0.38, 0.42, 0.36]],
    ...pair((s) => ["ball", 0xd98f45, [s * 0.24, 0.82, 0.28], [0.3, 0.26, 0.28]]),
    ...pair((s) => ["ball", 0xe0a35a, [s * 0.4, 0.7, 0.32], [0.24, 0.26, 0.24]]),
    ...pair((s) => ["cone", 0xb87333, [s * 0.44, 0.52, 0.42], [0.18, 0.28, 0.18], [Math.PI * 0.9, 0, s * 0.3]]),
    ...eyes(0.66, 0.51, 0.11, 0.09),
    ["ball", INK, [0, 0.53, 0.54], [0.1, 0.07, 0.06]],
    ...[-0.32, 0.16].flatMap((z) => pair((s) => ["tube", 0x8a5a2c, [s * 0.2, 0.12, z], [0.14, 0.26, 0.14]])),
  ],
  "cafe-m6": [ // a walking layer cake with a candle
    ["tube", 0x6e4030, [0, 0.24, 0], [0.9, 0.24, 0.8]],
    ["tube", CREAM, [0, 0.38, 0], [0.94, 0.07, 0.84]],
    ["tube", 0xff9ac0, [0, 0.52, 0], [0.74, 0.24, 0.66]],
    ["tube", CREAM, [0, 0.66, 0], [0.78, 0.07, 0.7]],
    ["tube", 0x6e4030, [0, 0.77, 0], [0.5, 0.18, 0.46]],
    ["ball", 0xd9432c, [0.17, 0.9, 0.1], [0.14, 0.14, 0.14]],
    ["tube", 0x3de0d0, [0, 0.96, 0], [0.09, 0.24, 0.09]],
    ["cone", 0xffb866, [0, 1.15, 0], [0.12, 0.2, 0.12], undefined, 1.7],
    ...eyes(0.54, 0.34, 0.15, 0.12),
    ...pair((s) => ["ball", 0x6e4030, [s * 0.54, 0.4, 0.1], [0.24, 0.34, 0.26]]),
    ...pair((s) => ["box", 0x4a2a1c, [s * 0.22, 0.07, 0.06], [0.26, 0.15, 0.38]]),
  ],

  // Gear
  "cindra-g": [ // a kettle with rocket flames
    ["ball", 0xd9432c, [0, 0.5, 0], [0.66, 0.6, 0.62]],
    ["tube", 0x8a2a1e, [0, 0.8, 0], [0.3, 0.08, 0.3]],
    ["ball", CREAM, [0, 0.9, 0], [0.12, 0.12, 0.12]],
    ["cone", 0xd9432c, [0.42, 0.6, 0], [0.16, 0.4, 0.16], [0, 0, -0.9]],
    ["ring", 0x8a2a1e, [-0.34, 0.54, 0], [0.4, 0.8, 0.4], [Math.PI / 2, 0, 0]],
    ...pair((s) => ["cone", 0xffb866, [s * 0.17, 0.12, 0], [0.18, 0.34, 0.18], [Math.PI, 0, 0], 1.7]),
  ],
  "vitrix-g": [ // a pair of fins
    ...pair((s) => ["cone", 0x4da3ff, [s * 0.26, 0.5, 0], [0.42, 0.9, 0.1], [0, 0, -s * 0.35]]),
    ...pair((s) => ["cone", 0x8fd0ff, [s * 0.2, 0.36, 0.06], [0.2, 0.5, 0.08], [0, 0, -s * 0.35]]),
    ["ring", 0x3de0d0, [0, 0.16, 0], [0.5, 0.6, 0.5], undefined, 1.4],
  ],
  "mosshara-g": [ // a wreath of leaves and a flower
    ["ring", 0x7a5a3c, [0, 0.5, 0], [0.74, 0.9, 0.74], [Math.PI / 2, 0, 0]],
    ...Array.from({ length: 9 }, (_, i): Part => {
      const a = (i / 9) * Math.PI * 2;
      return ["ball", i % 2 ? 0x5fd068 : 0x3f8f4a, [Math.cos(a) * 0.37, 0.5 + Math.sin(a) * 0.37, 0.02], [0.26, 0.13, 0.12], [0, 0, a + 1]];
    }),
    ["gem", 0xff9ac0, [0.2, 0.2, 0.1], [0.2, 0.2, 0.16]],
  ],
  "nocthra-g": [ // a faceted shell
    ["gem", 0x432a85, [0, 0.48, 0], [0.86, 0.82, 0.5]],
    ["gem", 0x7a52d8, [0, 0.5, 0.12], [0.58, 0.56, 0.4]],
    ["gem", 0xe8dcff, [0, 0.52, 0.3], [0.16, 0.2, 0.1], undefined, 1.3],
  ],
};

export const hasModel = (card: string) => card in MODELS;
export const buildModel = (card: string) => build(MODELS[card]);
