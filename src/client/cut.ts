/** The geometry of cutting a booster open: where a swipe goes through it, and the two pieces that leaves. A box lies around 0, 0. */
export interface Dot { x: number; y: number; }

/** The part of the way from a to b that is inside a box, or null if it misses it. `far` goes on in both directions, to the box's edges. */
export function through(a: Dot, b: Dot, width: number, height: number, far = false): [Dot, Dot] | null {
  const dx = b.x - a.x, dy = b.y - a.y;
  let from = far ? -Infinity : 0, to = far ? Infinity : 1;
  for (const [start, step, half] of [[a.x, dx, width / 2], [a.y, dy, height / 2]]) {
    if (step === 0) {
      if (Math.abs(start) > half) { return null; }
      continue;
    }
    const one = (-half - start) / step, other = (half - start) / step;
    from = Math.max(from, Math.min(one, other));
    to = Math.min(to, Math.max(one, other));
  }
  if (from >= to || !Number.isFinite(from) || !Number.isFinite(to)) { return null; }
  return [{ x: a.x + dx * from, y: a.y + dy * from }, { x: a.x + dx * to, y: a.y + dy * to }];
}

export interface Pieces {
  /** The torn edge, from one side of the box to the other. */
  edge: Dot[];
  /** Outlines: the piece on the left of the cut, seen along it on a screen, and the one on the right. */
  pieces: [Dot[], Dot[]];
  /** Away from the first piece, 1 long. */
  normal: Dot;
}

const TEETH = 18;
/** Cuts a box along the line through a and b, or returns null if it misses it. The edge is torn by up to `rough`, by `random`. */
export function split(a: Dot, b: Dot, width: number, height: number, rough: number, random: () => number): Pieces | null {
  const line = through(a, b, width, height, true);
  if (!line) { return null; }
  const [from, to] = line;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 1) { return null; }
  const along = { x: (to.x - from.x) / length, y: (to.y - from.y) / length }, normal = { x: -along.y, y: along.x };
  const edge = Array.from({ length: TEETH + 1 }, (_, i): Dot => {
    const way = i / TEETH, off = i === 0 || i === TEETH ? 0 : (random() * 2 - 1) * rough;
    return { x: from.x + (to.x - from.x) * way + normal.x * off, y: from.y + (to.y - from.y) * way + normal.y * off };
  });
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
    const corner = { x: (x * width) / 2, y: (y * height) / 2 }, dx = corner.x - middle.x, dy = corner.y - middle.y;
    // 0 is where the cut ends, half a turn where it starts
    return { corner, turn: Math.atan2(dx * normal.x + dy * normal.y, dx * along.x + dy * along.y) };
  });
  const side = (sign: number) => corners.filter(({ turn }) => Math.sign(turn) === sign).sort((one, other) => Math.abs(one.turn) - Math.abs(other.turn)).map(({ corner }) => corner);
  return { edge, pieces: [[...edge, ...side(-1)], [...edge, ...side(1)]], normal };
}
