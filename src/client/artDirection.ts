/**
 * How surfaces are drawn: every solid thing in the game goes through `paint()` or `sculpted()`, which share one way
 * of painting (brush strokes, plum shadows, and a pink and a cyan light catching edges). The numbers are in `style.ts`.
 * The bits are GLSL only, like the rare cards' shaders in `foil.ts`: the game runs on WebGL.
 */
import { FlatMaterial, Material3D, type ShaderBit } from "@pixi/3d";
import type { Texture } from "pixi.js";
import { mixColor, FINISHES, grade, type MaterialKind } from "./style.js";

const HEADER = /* glsl */ `
float brushHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float brushNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(brushHash(i), brushHash(i + vec3(1, 0, 0)), f.x), mix(brushHash(i + vec3(0, 1, 0)), brushHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(brushHash(i + vec3(0, 0, 1)), brushHash(i + vec3(1, 0, 1)), f.x), mix(brushHash(i + vec3(0, 1, 1)), brushHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
/** Strokes of a wide brush, -1 to 1: long in one direction, with the hairs showing. */
float brushStrokes(vec3 p) {
  vec3 q = vec3(p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6, p.z);
  q += (brushNoise(p * 3.0) - 0.5) * 0.5;
  float wide = brushNoise(q * vec3(5.0, 16.0, 7.0)), hairs = brushNoise(q * vec3(9.0, 52.0, 16.0));
  return (wide * 0.7 + hairs * 0.3) * 2.0 - 1.0;
}
/** What the brush does to a color: dark strokes go towards plum, light ones get warmer. */
vec3 brushed(vec3 color, float stroke, float amount) {
  vec3 dark = mix(color, vec3(0.035, 0.018, 0.07), 0.45), light = color * vec3(1.42, 1.28, 1.3) + 0.012;
  return mix(color, stroke < 0.0 ? dark : light, abs(stroke) * amount);
}
/** Pink light from the left and cyan from the right, only on edges. */
vec3 edgeLight(vec3 normal, vec3 viewDir, vec3 color, float amount) {
  float edge = pow(clamp(1.0 - dot(normal, viewDir), 0.0, 1.0), 3.0);
  float side = dot(normal, normalize(cross(vec3(0, 1, 0), viewDir) + vec3(1e-4, 0, 0)));
  vec3 light = vec3(1.0, 0.1, 0.42) * (1.0 - smoothstep(-0.75, 0.15, side)) + vec3(0.06, 0.8, 0.68) * smoothstep(-0.15, 0.75, side) + vec3(0.36, 0.16, 1.0) * 0.35 * max(normal.y, 0.0);
  return light * edge * amount * (0.45 + color * 1.6);
}
/** Metal needs something to mirror: a pale sky above, a dark horizon, and a violet floor. */
vec3 mirrored(vec3 normal, vec3 viewDir, vec3 color) {
  float up = reflect(-viewDir, normal).y;
  return color * (vec3(1.15, 1.05, 1.1) * smoothstep(0.25, 0.95, up) + vec3(0.42, 0.3, 0.6) * smoothstep(0.0, -0.8, up) + 0.12);
}
`;

/** Where on the thing itself a point is, in real size, so strokes stay on what moves and don't stretch. */
const PLACE = "vPlace = position.xyz * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));";

const paintBit: ShaderBit = {
  name: "cosmicPaint",
  bindings: { material: { brush: "vec4<f32>" } },
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: PLACE },
    fragment: {
      material: `{ float stroke = brushStrokes(vPlace * 3.2); albedo = brushed(albedo, stroke, material.brush.x); roughness = clamp(roughness - stroke * 0.12 * material.brush.x, 0.05, 1.0); }`,
      lobePostLighting: `{ finalColor += edgeLight(normal, viewDir, albedo, material.brush.y); }`,
    },
  },
};

/** Light isn't flat either: it runs in streaks, hotter where you look straight at it. */
const lightBit: ShaderBit = {
  name: "cosmicLight",
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: PLACE },
    fragment: { material: `{ float stroke = brushStrokes(vPlace * 2.2); emissive *= 0.86 + 0.3 * stroke; }`, lobePostLighting: `{ finalColor *= 0.62 + 0.5 * pow(clamp(dot(normal, viewDir), 0.0, 1.0), 1.5); }` },
  },
};

/** For sculptures: color, openness and finish come with each point. */
const sculptBit: ShaderBit = {
  name: "cosmicSculpt",
  attributes: { aColor: "float32x4", aColor1: "float32x4" },
  interStage: { vPlace: "vec3<f32>", vTint: "vec4<f32>", vFinish: "vec4<f32>" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: "vPlace = position.xyz; vTint = aColor; vFinish = aColor1;" },
    fragment: {
      material: `{
        float stroke = brushStrokes(vPlace * 1.7), soft = step(0.36, vFinish.y) * step(vFinish.x, 0.01);
        // the brush leaves ridges that take the light, so nothing looks like plastic
        float height = (stroke * 0.5 + brushNoise(vPlace * 11.0) + brushNoise(vPlace * 27.0) * 0.4) * soft;
        vec3 px = dFdx(vPosition), py = dFdy(vPosition), across = cross(py, normal), along = cross(normal, px);
        float area = dot(px, across);
        vec3 slope = sign(area) * (dFdx(height) * across + dFdy(height) * along);
        normal = normalize(abs(area) * normal - slope * 0.0036 + normal * 1e-9);
        float glow = max(vFinish.x, 0.0) * 4.0, solid = 1.0 - smoothstep(0.0, 0.12, vFinish.x);
        vec3 tint = pow(max(vTint.rgb, 0.0), vec3(2.2));
        albedo = brushed(tint, stroke, 0.62 * solid * step(0.1, vFinish.y)) * solid;
        roughness = clamp(vFinish.y - stroke * 0.1, 0.05, 1.0);
        metallic = vFinish.z;
        occlusion = vTint.a;
        emissive = tint * glow;
      }`,
      lobePostLighting: `{
        float clear = smoothstep(0.55, 0.95, vFinish.w), facing = clamp(dot(normal, viewDir), 0.0, 1.0);
        finalColor *= mix(0.55, 1.0, vTint.a) * mix(1.0, 0.5, clear);
        // light has a body: white-hot where you look straight into it, its own color at the edge
        float lit = smoothstep(0.02, 0.2, vFinish.x);
        finalColor *= mix(1.0, 0.42 + 0.72 * pow(facing, 1.4), lit);
        finalColor = mix(finalColor, vec3(max(finalColor.r, max(finalColor.g, finalColor.b))), lit * 0.3 * pow(facing, 5.0));
        // clear flesh: you look past the dark skin into a light with clouds moving through it
        float cloud = brushNoise(vPlace * 5.0 + viewDir * 0.8 + vec3(0.0, uTime * 0.12, 0.0));
        finalColor += (albedo * vec3(0.7, 1.5, 1.6) + vec3(0.01, 0.05, 0.08)) * clear * pow(facing, 2.5) * smoothstep(0.3, 0.9, cloud) * 1.5;
        finalColor += mirrored(normal, viewDir, albedo) * vFinish.z * vTint.a;
        finalColor += edgeLight(normal, viewDir, albedo, min(vFinish.w * 2.0, 1.25) * vTint.a * 1.5);
      }`,
    },
  },
};

const materials = new Map<string, Material3D>();

/** A painted surface, or a light with a glow above 0. The color is authored: it's graded here. */
export function paint(color: number, glow = 0, kind: MaterialKind = "painted"): Material3D {
  const key = `${color}/${glow}/${glow ? "" : kind}`;
  let material = materials.get(key);
  if (!material) {
    const { roughness, metallic, rim, strokes } = FINISHES[kind];
    if (glow) {
      material = new Material3D({ baseColor: 0x0c0a16, roughness: 0.6, emissive: { color, strength: glow }, extraBits: [lightBit] });
    } else {
      material = new Material3D({ baseColor: kind === "eye" ? color : grade(color), roughness, metallic, flatShading: kind === "crystal", extraBits: [paintBit] });
      material.data.brush = [strokes, rim, 0, 0];
    }
    materials.set(key, material);
  }
  return material;
}

/** Light without a surface, on a flat square: a soft pool, or a thin ring with a glow on both sides. */
const haloBit: ShaderBit = {
  name: "cosmicHalo",
  bindings: { material: { halo: "vec4<f32>" } },
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: "vPlace = position.xyz;" },
    fragment: { material: `{
      float r = length(vPlace) * 2.0, streaks = 0.82 + 0.36 * brushNoise(vec3(normalize(vPlace.xy + 1e-4) * 3.0, r * 9.0));
      float pool = pow(clamp(1.0 - r, 0.0, 1.0), 1.7), line = exp(-pow(abs(r - material.halo.y) / material.halo.z, 1.5)), spread = exp(-abs(r - material.halo.y) * 9.0) * 0.34;
      float shape = mix(pool, clamp(line + spread, 0.0, 1.0), material.halo.x) * (1.0 - smoothstep(0.86, 1.0, r));
      albedo = mix(albedo, vec3(1.0), line * 0.45 * material.halo.x);
      alpha *= clamp(shape * streaks, 0.0, 1.0);
    }` },
  },
};
/** `ring` 0 is a pool of light and 1 a ring, whose line is `thin`. Not cached: whoever makes one may fade its `alpha`. */
export function halo(color: number, alpha = 1, ring = 0, thin = 0.022): FlatMaterial {
  const material = new FlatMaterial({ baseColor: color, alphaMode: "blend", alpha, doubleSided: true, extraBits: [haloBit] });
  material.data.halo = [ring, 0.72, thin, 0];
  return material;
}

/** A spark: a white-hot core in a soft drop of its color. A flat square that has to face the camera; stretched, it's a streak. */
const moteBit: ShaderBit = {
  name: "cosmicMote",
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    vertex: { beforeTransform: "vPlace = position.xyz;" },
    fragment: { material: `{
      float r = length(vPlace) * 2.0, core = exp(-r * r * 40.0), glow = pow(clamp(1.0 - r, 0.0, 1.0), 2.4);
      albedo = mix(albedo, vec3(1.0), core * 0.55);
      alpha *= clamp(core + glow * 0.75, 0.0, 1.0);
    }` },
  },
};
const motes = new Map<number, FlatMaterial>();
export function mote(color: number): FlatMaterial {
  if (!motes.has(color)) { motes.set(color, new FlatMaterial({ baseColor: mixColor(color, 0xffffff, 0.12), alphaMode: "blend", doubleSided: true, extraBits: [moteBit] })); }
  return motes.get(color);
}

/** The film of a Shield: clear in the middle, bright where it curves away. */
const bubbleBit: ShaderBit = {
  name: "cosmicBubble",
  interStage: { vPlace: "vec3<f32>" },
  gl: { header: HEADER, vertex: { beforeTransform: PLACE }, fragment: { lobePostLighting: `{
    float edge = pow(clamp(1.0 - abs(dot(normal, viewDir)), 0.0, 1.0), 2.2);
    finalColor = mix(albedo, vec3(1.0, 0.62, 0.95), 0.5 + 0.5 * brushStrokes(vPlace * 2.0 + vec3(uTime * 0.04))) * (0.1 + 1.25 * edge);
    alpha *= 0.05 + 0.6 * edge;
  }` } },
};
let bubbleMaterial: Material3D | null = null;
export const bubble = (color: number) => bubbleMaterial ??= new Material3D({ baseColor: color, alphaMode: "blend", roughness: 0.2, extraBits: [bubbleBit] });

/** A small world: bands and storms in its color, and a thin bright sky around it. `lit` shines by itself. */
const planetBit: ShaderBit = {
  name: "cosmicPlanet",
  bindings: { material: { world: "vec4<f32>" } },
  interStage: { vPlace: "vec3<f32>" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: "vPlace = position.xyz;" },
    fragment: {
      material: `{
        // one tone for each flat face, with a little brushwork over it
        vec3 p = normalize(cross(dFdx(vPlace), dFdy(vPlace))); float brush = brushNoise(vPlace * 9.0) - 0.5; float swirl = brushNoise(p * 2.2) - 0.5, bands = brushNoise(vec3(p.x * 0.7, p.y * 5.5 + swirl * 2.4, p.z * 0.7)), storm = brushNoise(p * 6.0 + swirl * 3.0);
        float land = bands * 0.5 + storm * 0.5 + brush * 0.16;
        vec3 base = albedo;
        albedo = mix(base * 0.16 + vec3(0.02, 0.008, 0.04), base * 0.85, smoothstep(0.3, 0.7, land));
        emissive = base * material.world.x * (0.16 + 1.25 * smoothstep(0.42, 0.78, land));
      }`,
      lobePostLighting: `{ float edge = pow(clamp(1.0 - dot(normal, viewDir), 0.0, 1.0), 2.4); finalColor += mix(material.baseColor.rgb, vec3(1.0, 0.75, 0.95), 0.3) * edge * (0.35 + material.world.x); }`,
    },
  },
};
const worlds = new Map<string, Material3D>();
export function planetSkin(color: number, lit: number): Material3D {
  const key = `${color}/${lit}`;
  if (!worlds.has(key)) {
    const material = new Material3D({ baseColor: color, roughness: 0.7, flatShading: true, emissive: { color: 0x000000, strength: 1 }, extraBits: [planetBit] });
    material.data.world = [lit, 0, 0, 0];
    worlds.set(key, material);
  }
  return worlds.get(key);
}

/** Stars on the sky's dome, sharp however close the camera looks. They fade where clouds are bright. */
export const starsBit: ShaderBit = {
  name: "cosmicStars",
  interStage: { vPlace: "vec3<f32>" },
  gl: { header: HEADER, vertex: { beforeTransform: "vPlace = normalize(position.xyz);" }, fragment: { material: `{
    vec3 dir = normalize(vPlace); float cloud = dot(albedo, vec3(0.4));
    for (int k = 0; k < 2; k++) {
      vec3 p = dir * (k == 0 ? 58.0 : 25.0), cell = floor(p); float h = brushHash(cell + 3.0), g = brushHash(cell + 17.0);
      float d = length(p - cell - 0.3 - 0.4 * vec3(h, g, brushHash(cell + 41.0))), px = max(length(fwidth(p)), 0.004);
      float size = (k == 0 ? 0.045 : 0.034) * (0.5 + g), core = clamp((size - d) / px + 0.5, 0.0, 1.0) * min(1.0, size / px * 1.4);
      albedo += mix(vec3(0.72, 0.8, 1.0), vec3(1.0, 0.8, 0.86), h) * (core + 0.12 * exp(-d * (k == 0 ? 26.0 : 15.0))) * step(k == 0 ? 0.6 : 0.8, h) * (0.35 + 0.65 * g) * clamp(1.0 - cloud * 1.6, 0.15, 1.0);
    }
  }` } },
};

let sculptureMaterial: Material3D | null = null;
/** What every sculpture is drawn with. */
export const sculpted = () => sculptureMaterial ??= new Material3D({ baseColor: 0xffffff, roughness: 0.5, emissive: { color: 0, strength: 0 }, extraBits: [sculptBit] });

/**
 * How creatures move by themselves. Each point has (`aColor`) how much it follows, a phase, and a way of moving: 0 trails behind like
 * a tentacle or a feather, 0.5 circles around the creature, 1 hovers. It's part of the shape, so shadows move along.
 */
const LIVELY = matchMedia("(prefers-reduced-motion: reduce)").matches ? "0.2" : "1.0";
export const creatureMotion: ShaderBit = {
  name: "cosmicMotion", level: "shape", attributes: { aColor: "float32x4", aColor1: "float32x4" },
  gl: { vertex: { beforeTransform: `{
    // the ink around a creature is a second skin, a little bigger and turned inside out (see creatures.ts)
    bool ink = aColor1.w > 1.5 / 255.0 && aColor1.w < 2.5 / 255.0;
    if (ink) { position.xyz += normalize(normal) * 0.0085; }
    float follow = aColor.x * ${LIVELY}, beat = aColor.y * 6.2832 + uTime * 1.5 + modelMatrix[3].x * 3.0;
    if (aColor.z < 0.25) {
      position.xyz += vec3(sin(beat - aColor.x * 2.6) * 0.10, sin(beat * 1.3 - aColor.x * 2.0) * 0.022, cos(beat * 0.8 - aColor.x * 2.2) * 0.075) * follow;
    } else if (aColor.z < 0.75) {
      float turn = uTime * aColor.x * 1.6 * ${LIVELY}, c = cos(turn), s = sin(turn);
      position.xz = vec2(c * position.x + s * position.z, c * position.z - s * position.x); normal.xz = vec2(c * normal.x + s * normal.z, c * normal.z - s * normal.x);
    } else { position.y += sin(beat) * 0.05 * follow; }
  }` } },
};
/**
 * For creatures: `paint` is a finished painting, with its light, ink and edges, so the lamps only tint it a little. `detail` is how much
 * it glows. `aColor1` is roughness, metal, rim and how clear it is, `aColor.w` how open to the light.
 */
const creatureBit: ShaderBit = {
  name: "cosmicCreature",
  attributes: { aColor: "float32x4", aColor1: "float32x4" },
  textures: ["paint", "detail"],
  interStage: { vPlace: "vec3<f32>", vFinish: "vec4<f32>", vOpen: "f32", vInk: "f32" },
  gl: {
    header: HEADER,
    vertex: { beforeTransform: "vPlace = position.xyz; vFinish = aColor1; vOpen = aColor.w; vInk = aColor1.w > 1.5 / 255.0 && aColor1.w < 2.5 / 255.0 ? 1.0 : 0.0;" },
    fragment: {
      material: `{
        vec3 tint = pow(max(samplePaint(paintUV).rgb, 0.0), vec3(2.2));
        float glow = smoothstep(0.06, 1.0, sampleDetail(detailUV).b);
        albedo = tint * (1.0 - glow) * 0.12;
        roughness = 0.95; metallic = 0.0;
        occlusion = mix(0.45, 1.0, vOpen);
        emissive = tint * (0.86 + glow * 1.1);
      }`,
      lobePostLighting: `{
        float clear = vFinish.w, facing = clamp(dot(normal, viewDir), 0.0, 1.0), glow = smoothstep(0.06, 1.0, sampleDetail(detailUV).b);
        vec3 tint = pow(max(samplePaint(paintUV).rgb, 0.0), vec3(2.2));
        // clear flesh is deep where you look into it, and bright where it curves away
        finalColor *= mix(1.0, 0.66 + 1.1 * pow(1.0 - facing, 1.8), clear * (1.0 - glow));
        // the thin line of light around each form, drawn by hand: it swells, breaks off, and is warm on one side
        float hand = brushNoise(vPlace * 7.0), line = smoothstep(0.50 + hand * 0.18, 0.58 + hand * 0.18, 1.0 - facing);
        vec3 light = mix(vec3(0.42, 0.18, 0.66), vec3(0.95, 0.62, 0.62), smoothstep(-0.3, 0.6, normal.x));
        light = mix(light, vec3(0.35, 0.75, 1.15), clear);
        finalColor = mix(finalColor, tint * 0.8 + light * 0.62, line * vFinish.z * mix(0.35, 0.95, vOpen) * (1.0 - glow) * clear);
        finalColor = mix(finalColor, vec3(0.012, 0.004, 0.022), vInk);
      }`,
    },
  },
};
export const creatureSkin = (paint: Texture, detail: Texture) => new Material3D({ baseColor: 0xffffff, roughness: 0.5, emissive: { color: 0, strength: 0 }, extraBits: [creatureBit], textures: { paint, detail } as any });

/** A creature in Stealth: its colors sink into blue shadow that drifts up through it, and only its edges catch light. */
const veilBit: ShaderBit = {
  name: "cosmicVeil",
  gl: { fragment: { lobePostLighting: `{
    float facing = clamp(dot(normal, viewDir), 0.0, 1.0), mist = brushNoise(vPlace * vec3(5.0, 3.2, 5.0) - vec3(0.0, uTime * 0.35, 0.0));
    float light = dot(finalColor, vec3(0.3, 0.55, 0.15));
    finalColor = mix(mix(finalColor, vec3(light), 0.55) * vec3(0.5, 0.56, 0.92), vec3(0.03, 0.03, 0.11), smoothstep(0.42, 0.8, mist) * 0.6);
    finalColor += vec3(0.16, 0.3, 0.75) * pow(1.0 - facing, 2.2) * (0.6 + 0.8 * mist) * (1.0 - vInk);
  }` } },
};
const veils = new WeakMap<object, Material3D[]>();
/** The same creature in Stealth, for whoever may still pick it (`own`) and for the enemy, who sees less of it. Cached. */
export function veiled(skin: Material3D, own: boolean): Material3D {
  if (!veils.has(skin)) {
    veils.set(skin, [0.46, 0.68].map((alpha) => {
      const material = skin.clone({ alphaMode: "blend", alpha, extraBits: [veilBit] }) as Material3D;
      material.state.depthMask = true; // or you'd see its far side through it
      return material;
    }));
  }
  return veils.get(skin)[own ? 1 : 0];
}

/** Eats a sculpture from the top down to the height `burn.x`, with a ragged edge that turns to light first. */
const burnBit: ShaderBit = {
  name: "cosmicBurn",
  bindings: { material: { burn: "vec4<f32>" } },
  gl: { fragment: {
    material: `{ if (vPlace.y + (brushNoise(vPlace * 9.0) - 0.5) * 0.22 > material.burn.x) { discard; } }`,
    lobePostLighting: `{ float close = 1.0 - smoothstep(0.0, 0.5, material.burn.x - vPlace.y - (brushNoise(vPlace * 9.0) - 0.5) * 0.22); finalColor = mix(finalColor, material.baseColor.rgb * (0.9 + 1.6 * close), 0.35 + 0.65 * close); }`,
  } },
};
/** Not cached: whoever makes one sets its `data.burn` and destroys it. `skin` is what the creature is made of until then. */
export function dissolving(color: number, skin?: unknown): Material3D {
  const { paint, detail } = (skin as any)?.textures ?? {};
  const material = new Material3D({ baseColor: color, roughness: 0.5, emissive: { color: 0, strength: 0 }, extraBits: [paint ? creatureBit : sculptBit, burnBit], ...(paint ? { textures: { paint, detail } as any } : {}) });
  material.data.burn = [9, 0, 0, 0];
  return material;
}
