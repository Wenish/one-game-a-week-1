import { Container, Sprite, Texture } from "pixi.js";

/** Pictures of light, painted once and tinted. */
export type Light = "glow" | "spark" | "ring" | "rays" | "shard";
const painted = new Map<Light, Texture>();
const fade = (g: CanvasRenderingContext2D, size: number, stops: [number, number][]) => {
  const light = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, alpha] of stops) { light.addColorStop(at, `rgba(255,255,255,${alpha})`); }
  return light;
};
const PAINT: Record<Light, [size: number, (g: CanvasRenderingContext2D, size: number) => void]> = {
  glow: [128, (g, s) => { g.fillStyle = fade(g, s, [[0, 1], [0.18, 0.62], [0.45, 0.2], [0.75, 0.04], [1, 0]]); g.fillRect(0, 0, s, s); }],
  // a drop drawn out along its way, with a white core
  spark: [64, (g, s) => { g.translate(0, s / 2); g.scale(1, 0.26); g.translate(0, -s / 2); g.fillStyle = fade(g, s, [[0, 1], [0.3, 0.9], [0.55, 0.3], [1, 0]]); g.fillRect(0, 0, s, s); }],
  ring: [256, (g, s) => { g.fillStyle = fade(g, s, [[0, 0], [0.72, 0], [0.88, 0.22], [0.93, 1], [0.95, 0.85], [1, 0]]); g.fillRect(0, 0, s, s); }],
  rays: [512, (g, s) => {
    g.translate(s / 2, s / 2);
    for (let i = 0; i < 22; i++) {
      const at = (i / 22) * Math.PI * 2 + Math.sin(i * 7.3) * 0.1, wide = 0.035 + 0.045 * Math.abs(Math.sin(i * 3.7));
      for (const part of [1, 0.55]) {
        g.fillStyle = `rgba(255,255,255,${0.3 + 0.25 * Math.abs(Math.sin(i * 5.1))})`;
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, s / 2, at - wide * part, at + wide * part); g.fill();
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = fade(g, s, [[0, 1], [0.35, 0.75], [1, 0]]); g.fillRect(0, 0, s, s);
  }],
  // a scrap of foil, lit from one corner
  shard: [32, (g, s) => {
    const light = g.createLinearGradient(0, 0, s, s);
    for (const [at, tone] of [[0, "#ffffff"], [0.45, "#b9b0d8"], [0.55, "#ffffff"], [1, "#8078a8"]] as const) { light.addColorStop(at, tone); }
    g.fillStyle = light; g.beginPath(); g.moveTo(3, 8); g.lineTo(27, 2); g.lineTo(30, 22); g.lineTo(9, 29); g.fill();
  }],
};
export function lightTexture(light: Light): Texture {
  if (!painted.has(light)) {
    const [size, paint] = PAINT[light], canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    paint(canvas.getContext("2d"), size);
    painted.set(light, Texture.from(canvas));
  }
  return painted.get(light);
}
/** A light around its middle, `size` across at scale 1. It adds to what's behind it. */
export function lightSprite(light: Light, color: number): Sprite {
  return new Sprite({ texture: lightTexture(light), anchor: 0.5, tint: color, blendMode: light === "shard" ? "normal" : "add", eventMode: "none" });
}

interface Bit { sprite: Sprite; vx: number; vy: number; life: number; full: number; size: number; turn: number; spin: number; fall: number; drag: number; }
interface Wave { sprite: Sprite; life: number; full: number; size: number; }
export interface Burst {
  /** Taken at random. */
  colors: number[];
  count: number;
  force: number;
  /** Scraps of foil that flutter down, or else sparks. */
  foil?: boolean;
  /** Where they fly, in radians, and how far they spread around it. Everywhere if not given. */
  angle?: number;
  spread?: number;
  size?: number;
  seconds?: number;
  /** How fast they fall, less than 0 to rise. */
  fall?: number;
}
/** So a phone keeps up, whatever happens at once. */
const MOST = 420;

/** Sparks, scraps of foil and waves of light in the interface. `calm` has a quarter of them. */
export function createSparks(calm: boolean) {
  const root = new Container({ eventMode: "none" });
  const scraps = new Container(), lights = new Container();
  root.addChild(scraps, lights);
  let bits: Bit[] = [], waves: Wave[] = [];
  const spare: Record<"spark" | "shard", Sprite[]> = { spark: [], shard: [] };

  return {
    root,
    burst(x: number, y: number, { colors, count, force, foil = false, angle = 0, spread = Math.PI, size = 1, seconds = 0.9, fall = foil ? 520 : 240 }: Burst) {
      const kind = foil ? "shard" : "spark";
      for (let i = Math.min(calm ? count / 4 : count, MOST - bits.length); i > 0; i--) {
        const sprite = spare[kind].pop() ?? (foil ? scraps : lights).addChild(lightSprite(kind, 0xffffff));
        const way = angle + (Math.random() * 2 - 1) * spread, speed = force * (0.2 + 0.8 * Math.random() ** 0.7), full = seconds * (0.6 + Math.random() * 0.7);
        sprite.visible = true;
        sprite.position.set(x, y);
        sprite.tint = colors[Math.floor(Math.random() * colors.length)];
        bits.push({ sprite, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed, life: full, full, size: size * (0.5 + Math.random()), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 16, fall, drag: foil ? 2.4 : 1.7 });
      }
    },
    /** A ring of light that runs outward until it's `size` across. */
    wave(x: number, y: number, color: number, size: number, seconds = 0.55) {
      const sprite = lights.addChild(lightSprite("ring", color));
      sprite.position.set(x, y);
      sprite.scale.set(0.01);
      waves.push({ sprite, life: seconds, full: seconds, size: size / 256 });
    },
    clear() {
      for (const { sprite } of bits) { sprite.destroy(); }
      for (const { sprite } of waves) { sprite.destroy(); }
      bits = []; waves = [];
    },
    tick(dt: number) {
      bits = bits.filter((bit) => {
        const { sprite, size } = bit, foil = sprite.blendMode === "normal";
        bit.life -= dt;
        if (bit.life <= 0) { sprite.visible = false; spare[foil ? "shard" : "spark"].push(sprite); return false; }
        const slow = Math.exp(-bit.drag * dt);
        bit.vx *= slow; bit.vy = bit.vy * slow + bit.fall * dt;
        sprite.x += bit.vx * dt; sprite.y += bit.vy * dt;
        sprite.alpha = Math.min(1, (bit.life / bit.full) * 2.4);
        if (foil) {
          bit.turn += bit.spin * dt;
          sprite.rotation = bit.turn;
          sprite.scale.set(size * 0.62 * Math.cos(bit.turn * 1.7), size * 0.62);
        } else {
          sprite.rotation = Math.atan2(bit.vy, bit.vx);
          const shrink = 0.35 + 0.65 * (bit.life / bit.full);
          sprite.scale.set(size * shrink * (0.28 + Math.hypot(bit.vx, bit.vy) * 0.0016), size * shrink * 0.42);
        }
        return true;
      });
      waves = waves.filter((wave) => {
        wave.life -= dt;
        if (wave.life <= 0) { wave.sprite.destroy(); return false; }
        const way = 1 - wave.life / wave.full;
        wave.sprite.scale.set(wave.size * (1 - (1 - way) ** 3));
        wave.sprite.alpha = (1 - way) ** 1.5;
        return true;
      });
    },
  };
}
export type Sparks = ReturnType<typeof createSparks>;
