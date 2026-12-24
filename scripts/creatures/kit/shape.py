"""
The forms a creature is built from. All of them are low-poly blocks: few, large, flat faces with straight edges, as one blocks out a figure
in stone. Nothing is melted or rounded. Pieces stay separate and push into each other. The painter does the rest.
All are in the creature's own space: y is up, it faces +z and stands on y = 0, about 1 tall.
"""
import bmesh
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
    """Points and triangles. `u` runs 0 to 1 along the form (for color, glow and brush direction), `edge` is 1 on the border of plates."""
    def __init__(self, v, f, color=0x888888, u=None, edge=None):
        self.v = vec(v); self.f = np.asarray(f, int).reshape(-1, 3); n = len(self.v); self.u = np.zeros(n) if u is None else vec(u); self.edge = np.zeros(n) if edge is None else vec(edge); self.color = color; self.hull = False
    def copy(self): m = Mesh(self.v.copy(), self.f.copy(), self.color, self.u.copy(), self.edge.copy()); m.hull = self.hull; return m
    def move(self, x=0, y=0, z=0): self.v = self.v + vec([x, y, z]); return self
    def scale(self, x=1, y=None, z=None, about=(0, 0, 0)):
        s = vec([x, x if y is None else y, x if z is None else z]); a = vec(about); self.v = (self.v - a) * s + a
        if np.prod(s) < 0: self.f = self.f[:, ::-1]
        return self
    def turn(self, x=0, y=0, z=0, about=(0, 0, 0)): a = vec(about); self.v = (self.v - a) @ euler(x, y, z).T + a; return self
    def mirror(self): return self.copy().scale(-1, 1, 1)
    def bend(self, move): self.v = move(self.v); return self
    def outward(self):
        """Turns a closed form the right way out."""
        t = self.v[self.f]
        if len(t) and np.einsum("ij,ij->i", t[:, 0], np.cross(t[:, 1], t[:, 2])).sum() < 0: self.f = self.f[:, ::-1]
        return self
    def normals(self):
        t = self.v[self.f]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); out = np.zeros_like(self.v)
        for k in range(3): np.add.at(out, self.f[:, k], n)
        return unit(out)

def euler(x=0, y=0, z=0):
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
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


def hewn(m, amount, rng):
    """Cut by hand, not by a machine: every corner sits a little off, and faces that fold do so outwards."""
    if amount and len(m.f):
        e = np.sort(np.concatenate([m.f[:, [0, 1]], m.f[:, [1, 2]], m.f[:, [2, 0]]]), 1); far = np.linalg.norm(m.v[e[:, 0]] - m.v[e[:, 1]], axis=1); near = np.full(len(m.v), 1e9); np.minimum.at(near, e[:, 0], far); np.minimum.at(near, e[:, 1], far); near[near > 1e8] = 0; m.v = m.v + np.clip(rng.normal(0, 0.6, m.v.shape), -1, 1) * (near * amount)[:, None]
    f = m.f.copy(); i = np.arange(0, len(f) - 1, 2); p, q = f[i], f[i + 1]; quad = (p[:, 0] == q[:, 0]) & (p[:, 2] == q[:, 1]); i, p, q = i[quad], p[quad], q[quad]
    if len(i):
        a, b, c, d = (m.v[k] for k in (p[:, 0], p[:, 1], p[:, 2], q[:, 2])); inward = (np.cross(b - a, c - a) * (d - a)).sum(1) > 0; k = i[inward]; f[k] = np.stack([p[:, 0], p[:, 1], q[:, 2]], -1)[inward]; f[k + 1] = np.stack([p[:, 1], p[:, 2], q[:, 2]], -1)[inward]
    m.f = f; return m

def block(path, color=0x888888, sides=6, up=(0, 1, 0), cap=(0.35, 0.35), turn=0.5, belly=0.0):
    """
    A body, limb, neck, horn or claw: flat faces between a few rings. `path` is rows of (x, y, z, wide[, high]), half its size across and up,
    joined by straight lines. `cap` is how far each end comes out before it's cut flat (0 cuts it off square, a last row that's thin makes a point).
    `turn` turns the rings by that many sides, `belly` makes the lower half fuller.
    """
    q = vec([(*r, r[3]) if len(r) == 4 else tuple(r) for r in path]); p, wide, high = q[:, :3], q[:, 3], q[:, 4]; t, side, upward = frames(p, up); a = (np.arange(sides) + turn) / sides * TAU; x, y = np.cos(a), np.sin(a); y = np.where(y < 0, y * (1 + belly), y); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); us = list(s / s[-1])
    rings = [p[i] + side[i] * (x * wide[i])[:, None] + upward[i] * (y * high[i])[:, None] for i in range(len(p))]
    for end, k, sign in ((0, cap[0], -1), (-1, cap[1], 1)):
        if k <= 0 or wide[end] < 0.009: continue
        ring = p[end] + (rings[end] - p[end]) * 0.58 + sign * t[end] * min(wide[end], high[end]) * k; rings, us = ([ring] + rings, [0] + us) if end == 0 else (rings + [ring], us + [1])
    v, f = grid(np.array(rings)); return Mesh(v, f, color, np.concatenate([np.repeat(us, sides), [0, 1]]))

def turned(profile, at=(0, 0, 0), axis=(0, 1, 0), color=0x888888, sides=8, wide=(1, 1), turn=0.5):
    """Pots, lids, rings, hoods: `profile` is (radius, height) from the bottom up, straight from one to the next, around `sides` flat faces."""
    q = vec(profile); poles = [q[0, 1], q[-1, 1]]; q = q[q[:, 0] > 1e-4]; a = (np.arange(sides) + turn) / sides * TAU; r = q[:, :1] / np.cos(np.pi / sides) ** 0.5; v, f = grid(np.stack([np.cos(a)[None] * r * wide[0], np.repeat(q[:, 1:2], sides, 1), -np.sin(a)[None] * r * wide[1]], -1)); v[-2], v[-1] = (0, poles[0], 0), (0, poles[1], 0)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); y = unit(axis); x = unit(np.cross(y, [0, 0, 1]) if abs(y[2]) < 0.9 else np.cross([0, 1, 0], y)); z = np.cross(x, y); return Mesh(v @ np.stack([x, y, z]) + vec(at), f, color, np.concatenate([np.repeat(s / max(s[-1], 1e-9), sides), [0, 1]]))

def stone(profile, at=(0, 0, 0), axis=(0, 1, 0), color=0x888888, cuts=34, wide=(1, 1), seed=0, uneven=0.10, flats=()):
    """
    The big form of a creature, cut from one block: `cuts` flat slices along a smooth outline, `profile` as (radius, height) from the bottom up.
    That gives irregular faces with straight edges, never a grid. Only for forms without hollows. Both ends are cut off flat.
    `flats` are cuts you place yourself, as (point, direction): where an eye or a window will sit.
    """
    r = np.random.default_rng(abs(int(seed))); q = spline(profile, 80); d = np.gradient(q, axis=0); out = unit(np.stack([d[:, 1], -d[:, 0]], -1)); way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1) * (q[1:, 0] + q[:-1, 0]))]); b = bmesh.new(); bmesh.ops.create_cube(b, size=4)
    slices = [((0, q[-1, 1], 0), (0, 1, 0)), ((0, q[0, 1], 0), (0, -1, 0))]
    slices += [(co, unit(vec(n))) for co, n in flats]
    for i in range(cuts):
        k = np.interp((i + 0.5 + r.uniform(-0.3, 0.3)) / cuts, way / way[-1], np.arange(80)); a = i * TAU * 0.381966 + r.normal(0, 0.16); rad, y, nr, ny = (np.interp(k, np.arange(80), c) for c in (q[:, 0], q[:, 1], out[:, 0], out[:, 1])); n = unit(vec([np.sin(a) * nr / wide[0], ny, np.cos(a) * nr / wide[1]]) + r.normal(0, uneven, 3)); slices.append(((np.sin(a) * rad * wide[0] * 0.965, y, np.cos(a) * rad * wide[1] * 0.965), n))
    for co, n in slices:
        cut = bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=tuple(co), plane_no=tuple(n), clear_outer=True)["geom_cut"]; edges = [e for e in cut if isinstance(e, bmesh.types.BMEdge)]
        if edges: bmesh.ops.contextual_create(b, geom=edges)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.012); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=b.faces); b.verts.index_update(); v = np.array([p.co[:] for p in b.verts]); f = np.array([[p.index for p in t.verts] for t in b.faces]); b.free(); y = unit(axis); x = unit(np.cross(y, [0, 0, 1]) if abs(y[2]) < 0.9 else np.cross([0, 1, 0], y)); z = np.cross(x, y)
    return Mesh(v @ np.stack([x, y, z]) + vec(at), f, color, np.clip((v[:, 1] - q[0, 1]) / (q[-1, 1] - q[0, 1]), 0, 1))

def ball(at, size, color=0x888888, turn=(0, 0, 0), n=10):
    """Eyes, lenses and lamps: the only round things. `size` is (width, height, depth) or one number, the whole way across."""
    s = vec([size] * 3 if np.isscalar(size) else size) / 2; h = np.linspace(-np.pi / 2, np.pi / 2, n // 2 + 1)[1:-1]; a = np.arange(n) / n * TAU; v, f = grid(np.stack([np.stack([np.cos(a) * np.cos(b), np.full(n, np.sin(b)), -np.sin(a) * np.cos(b)], -1) for b in h])); v[-2], v[-1] = (0, -1, 0), (0, 1, 0); return Mesh(v * s, f, color, np.clip(v[:, 1] * 0.5 + 0.5, 0, 1)).turn(*turn).move(*at)

OUTLINES = {
    # how wide a plate is from root to tip: one ring of points for each
    "feather": [(0, 0.22), (0.42, 1), (0.8, 0.8), (1, 0.03)], "leaf": [(0, 0.25), (0.35, 1), (0.72, 0.72), (1, 0.02)], "petal": [(0, 0.35), (0.55, 1), (0.82, 0.74), (1, 0.03)],
    "blade": [(0, 0.7), (0.3, 1), (1, 0.02)], "scale": [(0, 0.8), (0.5, 1), (0.82, 0.8), (1, 0.05)], "slab": [(0, 0.85), (0.1, 1), (0.9, 1), (1, 0.85)], "strap": [(0, 1), (1, 1)], "fin": [(0, 1), (0.5, 0.8), (1, 0.03)],
}
def plate(path, wide, thick=0.02, color=0x888888, face=(0, 0, 1), outline="feather", cup=0.0, ridge=1.0, twist=0.0, lean=0.0):
    """
    Feathers, petals, armor, cloth: two flat halves that meet in a ridge, with real thickness. `path` is its midline, `face` where its front
    looks, `wide` half its width at the widest. `cup` bends the borders to the front (or, below 0, back), `lean` pushes the ridge to one side.
    """
    o = vec(OUTLINES[outline] if isinstance(outline, str) else outline); u = o[:, 0]; w = o[:, 1:] * wide; fine = spline(path, 97); p = np.stack([np.interp(u, np.linspace(0, 1, 97), fine[:, i]) for i in range(3)], -1); t, side, up = frames(p, face); tw = twist * u; side, up = side * np.cos(tw)[:, None] + up * np.sin(tw)[:, None], up * np.cos(tw)[:, None] - side * np.sin(tw)[:, None]
    th = thick * np.where(o[:, 1:] < 0.12, 0.25, 1); left, right, bend = p - side * w + up * cup * w, p + side * w + up * cup * w, p + side * lean * w; rings = np.stack([left, bend + up * th * (0.5 + ridge), right, bend - up * th * 0.5], 1); v, f = grid(rings); k = len(u); border = np.tile([1.0, 0.0, 1.0, 0.0], (k, 1)); border[-1] = 0.9
    return Mesh(v, f, color, np.concatenate([np.repeat(u, 4), [0, 1]]), np.concatenate([border.ravel(), [0, 1]]))

def ribbon(path, wide, thick, color=0x888888, face=(0, 0, 1), few=9, outline=((0, 0.7), (0.3, 1), (0.7, 0.8), (1, 0.03)), **more):
    """A long plate with `few` straight stretches: arms of a jelly, smoke, cloth, trails."""
    u = np.linspace(0, 1, few + 1); return plate(path, wide, thick, color, face, np.column_stack([u, np.interp(u, *np.transpose(outline))]), **more)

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
            made.append(plate(path, row["wide"], row.get("thick", 0.016), row["color"], face=normal(*mid), **{"cup": -0.2, **more}))
        out.append(made)
    return out


def crystal(root, tip, wide, color=0x888888, sides=6, shoulder=0.68, foot=0.12, seed=0, narrow=0.55):
    """A cut crystal: narrower at its foot, widest at its `shoulder`, and pointed. Its flats stay flat."""
    r = np.random.default_rng(abs(int(seed))); a, b = vec(root), vec(tip); t = unit(b - a); long = np.linalg.norm(b - a); x = unit(np.cross(t, [0.2, 0.1, 1])); y = np.cross(t, x); ang = (np.arange(sides) + r.uniform(-0.22, 0.22, sides)) / sides * TAU; rows = [(0, narrow), (foot, narrow * 1.15), (shoulder, 1.0)]; v = []
    for h, k in rows: jit = r.uniform(0.9, 1.1, sides); v += [a + t * long * (h + (r.uniform(-0.04, 0.04) if h > 0 else 0)) + (x * np.cos(q) + y * np.sin(q)) * wide * k * j for q, j in zip(ang, jit)]
    v += [a - t * long * 0.02, b]; n = sides; f = []
    for i in range(2):
        for j in range(n): p, q = i * n + j, i * n + (j + 1) % n; f += [(p, q, q + n), (p, q + n, p + n)]
    f += [(3 * n, (j + 1) % n, j) for j in range(n)] + [(2 * n + j, 2 * n + (j + 1) % n, 3 * n + 1) for j in range(n)]; return Mesh(v, f, color, np.array([h for h, _ in rows for _ in range(n)] + [0, 1]))


def rock(at, size, color=0x888888, seed=0, n=16, turn=(0, 0, 0)):
    """The hull of a few scattered points: a boulder, a fist, a chunk of gem. The sculptor makes the hull."""
    r = np.random.default_rng(abs(int(seed))); i = np.arange(n) + 0.5; a = np.arccos(1 - 2 * i / n) + r.normal(0, 0.12, n); b = np.pi * (1 + 5 ** 0.5) * i + r.normal(0, 0.18, n); s = vec([size] * 3 if np.isscalar(size) else size) / 2
    p = np.stack([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)], -1) * r.uniform(0.9, 1.04, (n, 1)) * s; m = Mesh(p, np.zeros((0, 3), int), color, np.clip(p[:, 1] / (2 * s[1]) + 0.5, 0, 1)); m.hull = True; return m.turn(*turn).move(*at)


def box(at, size, color=0x888888, turn=(0, 0, 0), taper=1.0):
    s = vec(size) / 2; v = np.array([[x, y, z] for y in (-1, 1) for z in (-1, 1) for x in (-1, 1)], float); v[4:, [0, 2]] *= taper; f = [(0, 2, 3), (0, 3, 1), (4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]
    m = Mesh(v * s, f, color, (v[:, 1] + 1) / 2); return m.turn(*turn).move(*at)
