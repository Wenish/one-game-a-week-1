/** A desktop or tablet, a phone (or a window as small) held upright, or one held sideways. */
export type Shape = "wide" | "tall" | "flat";

/** `width` and `height` are in the units of the interface, and `scale` is how many CSS pixels one of them has. */
export function shapeOf(width: number, height: number, scale: number): Shape {
  const w = width * scale, h = height * scale;
  if (h > w) { return w < 900 ? "tall" : "wide"; }
  return h < 500 ? "flat" : "wide";
}

/** The interface gets so small on phones that fingers miss it: how much larger to draw what's touched there. */
export function touchZoom(width: number, height: number, scale: number): number {
  return shapeOf(width, height, scale) === "wide" ? 1 : Math.max(1, Math.min(1.45, 0.72 / scale));
}
