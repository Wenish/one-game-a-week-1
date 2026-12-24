"""
Forms made of numbers: every function returns a `Mesh`, and nothing here needs Blender. Units and axes are the game's:
y is up, creatures face +z and stand about 1 tall on y = 0. Angles are radians.

A mesh carries these per point, which the sculptor hands on and the painter reads:
  color  sRGB 0 to 1      u     0 to 1 along the form, from root to tip
  edge   1 on the border of a plate, 0 in its middle
and `light`, the same form with few points, which is what the game draws.
"""
import functools
import numpy as np

TAU = np.pi * 2
vec = lambda p: np.asarray(p, float)
def unit(v): v = vec(v); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def rgb(h): return np.array([((h >> s) & 255) / 255 for s in (16, 8, 0)])

def ramp(color, u):
    """One color, or stops `[(0, 0x..), (1, 0x..)]` along the form."""
    u = np.asarray(u, float)
    if isinstance(color, int): return np.broadcast_to(rgb(color), (*u.shape, 3)).copy()
    at = [s for s, _ in color]; cols = np.array([rgb(c) for _, c in color])
    return np.stack([np.interp(u, at, cols[:, k]) for k in range(3)], -1)

class Mesh:
    def __init__(self, v, f, color=0x888888, u=None, edge=None):
        self.v = vec(v); self.f = np.asarray(f, int).reshape(-1, 3); n = len(self.v)
        self.u = np.zeros(n) if u is None else vec(u); self.edge = np.zeros(n) if edge is None else vec(edge)
        self.color = color if isinstance(color, np.ndarray) else ramp(color, self.u)
        self.light = None
    def copy(self):
        m = Mesh(self.v.copy(), self.f.copy(), self.color.copy(), self.u.copy(), self.edge.copy()); m.light = self.light and self.light.copy(); m.hull = getattr(self, "hull", False); return m
    def _each(self, change):
        """What moves a form moves its light version too."""
        for m in (self, self.light):
            if m is not None: change(m)
        return self
    def move(self, x=0, y=0, z=0): return self._each(lambda m: setattr(m, "v", m.v + vec([x, y, z])))
    def scale(self, x=1, y=None, z=None, about=(0, 0, 0)):
        s = vec([x, x if y is None else y, x if z is None else z]); a = vec(about)
        def change(m):
            m.v = (m.v - a) * s + a
            if np.prod(s) < 0: m.f = m.f[:, ::-1]
        return self._each(change)
    def turn(self, x=0, y=0, z=0, about=(0, 0, 0)): a = vec(about); return self._each(lambda m: setattr(m, "v", (m.v - a) @ euler(x, y, z).T + a))
    def outward(self):
        """Turns a closed form the right way out."""
        def change(m):
            t = m.v[m.f]
            if len(t) and np.einsum("ij,ij->i", t[:, 0], np.cross(t[:, 1], t[:, 2])).sum() < 0: m.f = m.f[:, ::-1]
        return self._each(change)
    def mirror(self): return self.copy().scale(-1, 1, 1)
    def bend(self, move):
        """`move(points)` returns where they go."""
        return self._each(lambda m: setattr(m, "v", move(m.v)))
    def normals(self):
        t = self.v[self.f]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); out = np.zeros_like(self.v)
        for k in range(3): np.add.at(out, self.f[:, k], n)
        return unit(out)

def in_two(**usual):
    """Makes a form twice: as asked, and with the few points of `usual`. `lod=2` on a call gives the light one twice as many, `few=dict(along=16)` sets some of them."""
    def wrap(make):
        @functools.wraps(make)
        def both_ways(*args, lod=1.0, few=None, **more):
            m = make(*args, **more)
            if not getattr(m, "hull", False): m.light = make(*args, **{**more, **{k: max(min(n, 3), int(round(n * lod))) for k, n in usual.items()}, **(few or {})})
            return m
        return both_ways
    return wrap

def euler(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def join(*meshes):
    meshes = [m for g in meshes for m in (g if isinstance(g, (list, tuple)) else [g])]; at = np.cumsum([0] + [len(m.v) for m in meshes])
    return Mesh(np.vstack([m.v for m in meshes]), np.vstack([m.f + a for m, a in zip(meshes, at)]), np.vstack([m.color for m in meshes]), np.concatenate([m.u for m in meshes]), np.concatenate([m.edge for m in meshes]))
def both(m): return [m, m.mirror()]

def spline(points, n):
    """Points at even steps along a smooth curve through `points` (rows of any width)."""
    p = vec(points)
    if len(p) == 2: return p[0] + (p[1] - p[0]) * np.linspace(0, 1, n)[:, None]
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); t = np.linspace(0, 1, 24, endpoint=False)[:, None]; out = []
    for i in range(len(p) - 1):
        a, b, c, d = q[i:i + 4]; out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.vstack(out + [p[-1:]]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out[:, :3], axis=0), axis=1))]); at = np.linspace(0, s[-1], n)
    return np.stack([np.interp(at, s, out[:, k]) for k in range(out.shape[1])], -1)

def frames(p, up):
    """Along, side and up at each point, without twisting."""
    t = unit(np.gradient(p, axis=0)); u = np.zeros_like(p); last = vec(up)
    for i in range(len(p)):
        last = last - t[i] * (last @ t[i])
        if np.linalg.norm(last) < 1e-4: last = np.cross(t[i], [1, 0, 0.01])
        last = unit(last); u[i] = last
    return t, np.cross(u, t), u

def grid(points, closed=True):
    """Triangles for rings of points, shape (rings, around, 3), with both ends closed if `closed`."""
    r, n, _ = points.shape; i, j = np.meshgrid(np.arange(r - 1), np.arange(n), indexing="ij"); a = i * n + j; b = i * n + (j + 1) % n; f = np.stack([a, b, b + n, a, b + n, a + n], -1).reshape(-1, 3); v = points.reshape(-1, 3)
    if closed:
        k = len(v); v = np.vstack([v, points[0].mean(0), points[-1].mean(0)]); j = np.arange(n); f = np.vstack([f, np.stack([np.full(n, k), (j + 1) % n, j], -1), np.stack([np.full(n, k + 1), (r - 1) * n + j, (r - 1) * n + (j + 1) % n], -1)])
    return v, f

def section(n, sides=0, flat=0.0, square=2.0):
    """An outline of radius 1. `sides` with `flat` 0 to 1 makes it a polygon with soft corners, `square` above 2 a rounded box."""
    if sides: n = max(1, round(n / sides)) * sides  # so there's a point on every corner
    a = np.arange(n) / n * TAU; c, s = np.cos(a), np.sin(a); r = (np.abs(c) ** square + np.abs(s) ** square) ** (-1 / square)
    if sides: k = TAU / sides; r = r * (1 - flat + flat * np.cos(k / 2) / np.cos((a % k) - k / 2) * 1.04)
    return np.stack([c * r, s * r], -1)

@in_two(around=8, along=9, round_steps=2)
def loft(path, color=0x888888, around=28, along=40, up=(0, 1, 0), sides=0, flat=0.0, square=2.0, cap=(1.0, 1.0), twist=0.0, belly=0.0, round_steps=5):
    """
    A body, limb, neck, horn or tail. `path` is rows of (x, y, z, wide[, high]): half its size across and up. `cap` is how
    round each end is. `belly` makes the lower half fuller (or, below 0, flatter).
    """
    rows = [(*r, r[3]) if len(r) == 4 else tuple(r) for r in path]; q = spline(rows, along); p, wide, high = q[:, :3], np.maximum(q[:, 3], 1e-3), np.maximum(q[:, 4], 1e-3); u = np.linspace(0, 1, along); t, side, upward = frames(p, up); ring = section(around, sides, flat, square); around = len(ring)
    if belly: ring[:, 1] = np.where(ring[:, 1] < 0, ring[:, 1] * (1 + belly), ring[:, 1])
    tw = twist * u; ca, sa = np.cos(tw)[:, None], np.sin(tw)[:, None]; x = ring[None, :, 0] * ca - ring[None, :, 1] * sa; y = ring[None, :, 0] * sa + ring[None, :, 1] * ca
    rings = p[:, None] + side[:, None] * (x * wide[:, None])[..., None] + upward[:, None] * (y * high[:, None])[..., None]; us = u
    for end, k, sign in ((0, cap[0], -1), (-1, cap[1], 1)):
        if k <= 0: continue
        h = min(wide[end], high[end]) * k; extra = []
        for a in (np.linspace(0, 1, round_steps + 1)[1:] * np.pi / 2 * 0.97): extra.append(p[end] + (rings[end] - p[end]) * np.cos(a) + sign * t[end] * h * np.sin(a))
        extra = np.array(extra)
        if end == 0: rings = np.concatenate([extra[::-1], rings]); us = np.concatenate([np.zeros(len(extra)), us])
        else: rings = np.concatenate([rings, extra]); us = np.concatenate([us, np.ones(len(extra))])
    v, f = grid(rings); return Mesh(v, f, color, np.concatenate([np.repeat(us, around), [0, 1]]))

@in_two(n=12)
def ball(at, size, color=0x888888, turn=(0, 0, 0), square=2.0, n=36):
    """`size` is (width, height, depth) or one number, the whole way across."""
    s = vec([size] * 3 if np.isscalar(size) else size) / 2; a = np.linspace(-np.pi / 2, np.pi / 2, n // 2 + 1)[1:-1]; ring = section(n, square=square)
    p = np.stack([np.stack([ring[:, 0] * np.cos(b), np.full(n, np.sin(b)), -ring[:, 1] * np.cos(b)], -1) for b in a]); v, f = grid(p); v[-2], v[-1] = (0, -1, 0), (0, 1, 0)
    m = Mesh(v * s, f, color, np.clip(v[:, 1] * 0.5 + 0.5, 0, 1)); return m.turn(*turn).move(*at)

def rounded(points, r, steps=3):
    """A profile with its inner corners replaced by arcs of about radius `r`."""
    p = [vec(q) for q in points]; out = [p[0]]
    if steps < 2: return np.array(p)
    p = [p[0]] + [a + (b - a) * t for a, b in zip(p, p[1:]) for t in np.linspace(0, 1, max(1, int(np.linalg.norm(b - a) / 0.022)) + 1)[1:]]  # long stretches in even steps, so the paint has points to sit on
    for a, b, c in zip(p, p[1:], p[2:]):
        k = min(r, np.linalg.norm(a - b) * 0.45, np.linalg.norm(c - b) * 0.45); s, e = b + unit(a - b) * k, b + unit(c - b) * k
        for t in np.linspace(0, 1, steps + 1): out.append(s * (1 - t) ** 2 + 2 * b * t * (1 - t) + e * t ** 2)
    return np.array(out + [p[-1]])

@in_two(around=18, corners=1)
def lathe(profile, at=(0, 0, 0), axis=(0, 1, 0), color=0x888888, around=48, bevel=0.006, sides=0, flat=0.0, smooth=0, wide=(1, 1), corners=3):
    """Turned things: `profile` is (radius, height) from the bottom up. Give `smooth` points for a curve through them instead of bevelled corners."""
    q = spline(profile, smooth) if smooth else rounded(profile, bevel, corners); poles = [q[0].copy(), q[-1].copy()]; q = q[(q[:, 0] > 1e-4) & (np.r_[1, np.linalg.norm(np.diff(q, axis=0), axis=1)] > 1e-6)]; ring = section(around, sides, flat); around = len(ring); r = q[:, :1]
    p = np.stack([ring[None, :, 0] * r * wide[0], np.repeat(q[:, 1:2], around, 1), -ring[None, :, 1] * r * wide[1]], -1); v, f = grid(p); v[-2], v[-1] = (0, poles[0][1], 0), (0, poles[1][1], 0); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); us = np.concatenate([np.repeat(s / max(s[-1], 1e-9), around), [0, 1]])
    y = unit(axis); x = unit(np.cross(y, [0, 0, 1]) if abs(y[2]) < 0.9 else np.cross([0, 1, 0], y)); z = np.cross(x, y); return Mesh(v @ np.stack([x, y, z]) + vec(at), f, color, us)

@in_two(around=22, sides=5)
def hoop(at, radius, thick, axis=(0, 1, 0), color=0x888888, around=48, square=2.0, start=0.0, length=1.0, taper=0.0, sides=12):
    """A ring, or part of one. `radius` may be (wide, deep), `thick` (across, along the axis)."""
    rx, rz = (radius, radius) if np.isscalar(radius) else radius; tx, ty = (thick, thick) if np.isscalar(thick) else thick; whole = length >= 0.999; a = (start + np.linspace(0, length, around, endpoint=not whole)) * TAU; s = section(sides, square=square)
    k = np.ones(around) if whole or not taper else np.clip(np.sin(np.linspace(0, 1, around) * np.pi), 0.02, 1) ** taper
    c = np.stack([np.sin(a) * rx, 0 * a, np.cos(a) * rz], -1); out = unit(np.stack([np.sin(a) / rx, 0 * a, np.cos(a) / rz], -1)); p = c[:, None] + out[:, None] * (s[None, :, 0] * tx * k[:, None])[..., None] + vec([0, 1, 0]) * (s[None, :, 1] * ty * k[:, None])[..., None]
    if whole: v, f = grid(np.concatenate([p, p[:1]]), False); f = f % (around * sides); v = v[:around * sides]; u = np.repeat(np.arange(around) / around, sides)
    else: v, f = grid(p); u = np.concatenate([np.repeat(np.linspace(0, 1, around), sides), [0, 1]])
    m = Mesh(v, f[:, ::-1], color, u); y = unit(axis); x = unit(np.cross(y, [0, 0, 1]) if abs(y[2]) < 0.9 else np.cross([0, 1, 0], y)); m.v = m.v @ np.stack([x, y, np.cross(x, y)]) + vec(at); return m

OUTLINES = {
    # how wide a plate is from root to tip
    "feather": [(0, 0.45), (0.2, 0.85), (0.55, 1), (0.8, 0.78), (0.93, 0.42), (1, 0.02)], "leaf": [(0, 0.2), (0.25, 0.8), (0.5, 1), (0.75, 0.68), (0.92, 0.26), (1, 0.01)],
    "petal": [(0, 0.3), (0.3, 0.75), (0.6, 1), (0.82, 0.74), (0.95, 0.3), (1, 0.01)], "blade": [(0, 0.7), (0.3, 1), (0.7, 0.7), (1, 0.01)], "scale": [(0, 0.8), (0.4, 1), (0.75, 0.85), (0.93, 0.45), (1, 0.03)],
    "slab": [(0, 0.8), (0.08, 1), (0.92, 1), (1, 0.8)], "strap": [(0, 1), (1, 1)], "fin": [(0, 1), (0.4, 0.85), (0.8, 0.45), (1, 0.02)], "ribbon": [(0, 0.7), (0.3, 1), (0.7, 0.8), (1, 0.03)],
}
@in_two(along=8, across=3)
def plate(path, wide, thick=0.02, color=0x888888, face=(0, 0, 1), outline="feather", cup=0.0, ridge=0.25, twist=0.0, along=26, across=15, lean=0.0, wave=0.0):
    """
    Feathers, petals, armor, fins, cloth: a leaf with real thickness. `path` is its midline, `face` where its front looks, `wide` half
    its width at the widest. `cup` curls the borders to the front (or, below 0, back), `ridge` raises the midline, `lean` pushes
    the widest line to one side, `wave` ripples the borders.
    """
    p = spline(path, along); u = np.linspace(0, 1, along); t, side, up = frames(p, face); o = OUTLINES[outline] if isinstance(outline, str) else outline; w = np.interp(u, [a for a, _ in o], [b for _, b in o]) * wide
    if len(o) > 4 and along > 12: k = np.array([0.25, 0.5, 0.25]); w[1:-1] = np.convolve(w, k, "same")[1:-1]
    tw = twist * u; side, up = side * np.cos(tw)[:, None] + up * np.sin(tw)[:, None], up * np.cos(tw)[:, None] - side * np.sin(tw)[:, None]
    x = np.linspace(-1, 1, across); body = np.sqrt(np.clip(1 - np.abs(x) ** 3, 0, 1)); tip = np.clip(np.sin(np.clip(u * 1.02, 0, 1) * np.pi) ** 0.35, 0.12, 1); th = thick * tip
    middle = p[:, None] + side[:, None] * ((x + lean * (1 - x * x))[None] * w[:, None])[..., None] + up[:, None] * ((cup * x * x)[None] * w[:, None] + (wave * np.sin(u * 15 + x[:, None] * 2).T * np.abs(x)[None]) * w[:, None])[..., None]
    front = middle + up[:, None] * ((body * (1 - ridge) + ridge * (1 - np.abs(x)) * 1.6)[None] * th[:, None])[..., None]; back = middle - up[:, None] * ((body * 0.6)[None] * th[:, None])[..., None]
    rings = np.concatenate([front, back[:, 1:-1][:, ::-1]], 1); n = rings.shape[1]; v, f = grid(rings); border = np.abs(np.concatenate([x, x[1:-1][::-1]])); e = np.maximum(border[None] ** 1.5, np.clip((u[:, None] - 0.86) / 0.14, 0, 1) ** 2 * 0.9)
    return Mesh(v, f, color, np.concatenate([np.repeat(u, n), [0, 1]]), np.concatenate([np.clip(e, 0, 1).ravel(), [0, 1]]))

def ribbon(path, wide, thick, color=0x888888, face=(0, 0, 1), few=14, **more):
    """A plate that's long and thin: arms of a jelly, smoke, cloth. `few` is how many steps its light version has."""
    more = {"outline": "ribbon", "along": max(44, few * 2), "across": 9, "ridge": 0.1, **more}; few = int(few); m = plate(path, wide, thick, color, face, **more); m.light = plate(path, wide, thick, color, face, **{**more, "along": few, "across": 3}).copy(); m.light.light = None; return m

def tiles(surface, rows, side=1, lift=0.012, gap=0.006, **more):
    """
    Rows of overlapping plates on a surface: feathers, scales, roof tiles, armor. `surface(a, b)` gives a point for a, b in 0 to 1: a runs
    the way the plates point, b across. Each row is a dict: at (its roots' a), n, long and wide (in a, in units), color, and
    optionally drop (how far b moves on towards the tips), span (from b, to b), thick, bright. The first row lies on top.
    """
    out = []; P = lambda a, b: vec(surface(a, b)); h = 1e-3
    def normal(a, b): return unit(np.cross(P(a + h, b) - P(a - h, b), P(a, b + h) - P(a, b - h))) * side
    for r, row in enumerate(rows):
        lo, hi = row.get("span", (0, 1)); n = row["n"]; layer = (len(rows) - 1 - r) * gap; made = []
        for i in range(n):
            k = 0.5 if n == 1 else i / (n - 1); b = lo + (hi - lo) * k; drop = row.get("drop", 0.1); long = row["long"] * (row.get("taper", 1.0) * k + 1 - k); a = row["at"] + row.get("slant", 0.0) * k; mid = (a + long * 0.5, b + drop * 0.45); tip = (a + long, b + drop); own = layer + 0.0035 * (n - 1 - i) / max(n - 1, 1)
            path = [P(a, b) + normal(a, b) * own, P(*mid) + normal(*mid) * (own + lift * 0.8), P(*tip) + normal(*tip) * (own + lift)]
            made.append(plate(path, row["wide"], row.get("thick", 0.012), row["color"], face=normal(*mid), **{"cup": -0.2, "ridge": 0.45, **more}))
        out.append(made)
    return out

def crystal(root, tip, wide, color=0x888888, sides=6, shoulder=0.68, foot=0.12, seed=0, narrow=0.55):
    """A cut crystal: narrower at its foot, widest at its `shoulder`, and pointed. Its flats stay flat (use `hard=True`)."""
    r = np.random.default_rng(seed); a, b = vec(root), vec(tip); t = unit(b - a); long = np.linalg.norm(b - a); x = unit(np.cross(t, [0.2, 0.1, 1])); y = np.cross(t, x); ang = (np.arange(sides) + r.uniform(-0.22, 0.22, sides)) / sides * TAU; rows = [(0, narrow), (foot, narrow * 1.15), (shoulder, 1.0)]; v = []
    for h, k in rows: jit = r.uniform(0.9, 1.1, sides); v += [a + t * long * (h + (r.uniform(-0.04, 0.04) if h > 0 else 0)) + (x * np.cos(q) + y * np.sin(q)) * wide * k * j for q, j in zip(ang, jit)]
    v += [a - t * long * 0.02, b]; n = sides; f = []
    for i in range(2):
        for j in range(n): p, q = i * n + j, i * n + (j + 1) % n; f += [(p, q, q + n), (p, q + n, p + n)]
    f += [(3 * n, (j + 1) % n, j) for j in range(n)] + [(2 * n + j, 2 * n + (j + 1) % n, 3 * n + 1) for j in range(n)]; return Mesh(v, f, color, np.array([h for h, _ in rows for _ in range(n)] + [0, 1]))

def rock(at, size, color=0x888888, seed=0, n=16, turn=(0, 0, 0)):
    """The hull of a few scattered points: a boulder, a fist, a chunk of gem. The sculptor makes the hull."""
    r = np.random.default_rng(seed); i = np.arange(n) + 0.5; a = np.arccos(1 - 2 * i / n) + r.normal(0, 0.12, n); b = np.pi * (1 + 5 ** 0.5) * i + r.normal(0, 0.18, n); s = vec([size] * 3 if np.isscalar(size) else size) / 2
    p = np.stack([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)], -1) * r.uniform(0.9, 1.04, (n, 1)) * s; m = Mesh(p, np.zeros((0, 3), int), color, np.clip(p[:, 1] / (2 * s[1]) + 0.5, 0, 1)); m.hull = True; return m.turn(*turn).move(*at)

def box(at, size, color=0x888888, turn=(0, 0, 0), taper=1.0):
    s = vec(size) / 2; v = np.array([[x, y, z] for y in (-1, 1) for z in (-1, 1) for x in (-1, 1)], float); v[4:, [0, 2]] *= taper; f = [(0, 2, 3), (0, 3, 1), (4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]
    m = Mesh(v * s, f, color, (v[:, 1] + 1) / 2); return m.turn(*turn).move(*at)
