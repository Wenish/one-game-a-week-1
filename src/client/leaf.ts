import { GlProgram, Mesh, MeshGeometry, Shader, UniformGroup, type Texture } from "pixi.js";
import { LEAN, VERTEX } from "./foil.js";

/*
 * A flat picture that really turns in space, with the same eye as the rare cards in `foil.ts`, so the two sides of a card
 * can be one of each. Light slides over it as it turns. Lying flat it looks exactly like a sprite.
 */
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vP;
in vec4 vColor;
out vec4 result;
uniform sampler2D uPicture;
uniform vec2 uTilt;
uniform vec2 uHalf;
uniform vec4 uPaint;
uniform float uSoft;
void main() {
  vec4 c = texture(uPicture, vP / (uHalf * 2.0) + 0.5);
  vec2 inside = (uHalf - abs(vP)) / uHalf;
  if (uSoft > 0.0) { c *= smoothstep(0.0, uSoft, min(inside.x, inside.y)); }
  vec2 angle = uTilt * ${LEAN};
  float away = 1.0 - abs(cos(angle.x) * cos(angle.y)), turned = smoothstep(0.0, 0.12, length(angle));
  c.rgb *= 1.0 - 0.45 * away;
  float band = dot(vP, vec2(0.75, 0.4)) + dot(uTilt, vec2(0.9, 0.7)) - 0.2;
  c.rgb += vec3(1.0, 0.96, 0.9) * c.a * turned * (exp(-band * band * 5.0) * 0.3 + exp(-(band - 0.42) * (band - 0.42) * 120.0) * 0.3);
  c.rgb = mix(c.rgb, uPaint.rgb * c.a, uPaint.a);
  result = min(c, vec4(1)) * vColor;
}
`;

let program: GlProgram | null = null;
const shapes = new Map<string, MeshGeometry>();
function shapeOf(width: number, height: number): MeshGeometry {
  const key = `${width}x${height}`, x = width / 2, y = height / 2;
  if (!shapes.has(key)) { shapes.set(key, new MeshGeometry({ positions: new Float32Array([-x, -y, x, -y, x, y, -x, y]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) })); }
  return shapes.get(key);
}

/** The same direction between half a turn to the left and to the right. */
export const half = (angle: number) => angle - Math.round(angle / (Math.PI * 2)) * Math.PI * 2;

/** The texture isn't destroyed with it. `soft` is how much of it fades out towards its edges, 0 to 1. */
export class Leaf extends Mesh<MeshGeometry, Shader> {
  private values: { uTilt: Float32Array; uPaint: Float32Array };

  constructor(texture: Texture, width: number, height: number, soft = 0) {
    program ??= new GlProgram({ vertex: VERTEX, fragment: FRAGMENT, name: "leaf" });
    const leaf = new UniformGroup({
      uTilt: { value: new Float32Array(2), type: "vec2<f32>" }, uHalf: { value: new Float32Array([width / 300, height / 300]), type: "vec2<f32>" }, uPaint: { value: new Float32Array(4), type: "vec4<f32>" }, uSoft: { value: soft, type: "f32" },
    });
    super({ geometry: shapeOf(width, height), shader: new Shader({ glProgram: program, resources: { leaf, uPicture: texture.source } }) });
    this.values = leaf.uniforms as any;
  }

  /** In radians, around the upright axis and the level one. */
  turn(yaw: number, pitch = 0) {
    this.values.uTilt[0] = half(yaw) / LEAN;
    this.values.uTilt[1] = half(pitch) / LEAN;
  }

  /** Covers the whole shape with one color, from 0 not at all to 1. */
  paint(color: number, amount: number) {
    [16, 8, 0].forEach((shift, i) => { this.values.uPaint[i] = ((color >> shift) & 255) / 255; });
    this.values.uPaint[3] = amount;
  }

  override destroy(options?: Parameters<Mesh["destroy"]>[0]) {
    const { shader } = this;
    super.destroy(options);
    shader?.destroy();
  }
}
