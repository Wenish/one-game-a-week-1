"""
The painter. Paints a sculpture the way stylized games do: light, shadow, worn edges and gaps go into the color itself, in
strokes, and the lamps of the scene only add to it. Needs numpy, scipy, pillow and xatlas.

  python scripts/creatures/texture.py <work> [--size 512] <id…>

From <work>/<id>.npz it makes <id>-color.webp, <id>-detail.webp (red and green: surface direction, blue: how much it glows), <id>.bin with
the light mesh for `pack.mjs`, and ply/<id>.ply with every point of the full sculpture painted, for the card painter.
"""
import json, os, sys, zlib
import numpy as np
import xatlas
from PIL import Image
from scipy import ndimage as nd, sparse
from scipy.spatial import cKDTree

unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, k: a + (b - a) * k
KEY = unit(np.array([-0.42, 0.80, 0.46])); LOOK = unit(np.array([0.05, 0.45, 1.0])); PLUM = np.array([0.13, 0.08, 0.25])

def noise(p, seed=0):
    """Smooth noise in space, 0 to 1."""
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); out = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2]); q = i + o; h = (q[:, 0] * 73856093 ^ q[:, 1] * 19349663 ^ q[:, 2] * 83492791 ^ seed * 2654435761) & 0xFFFFFFFF; h = (h ^ h >> 13) * 1274126177 & 0xFFFFFFFF; h = (h ^ h >> 16) / 4294967295; out = out + h * np.prod(np.where(o, f, 1 - f), axis=1)
    return out

def study(d):
    """Looks at the sculpture once: smoothed directions, and how proud or sunken each point is, on two scales."""
    n = len(d["v"]); f = d["f"]; e = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); w = sparse.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); w = sparse.diags(1 / np.maximum(np.asarray(w.sum(1)).ravel(), 1)) @ w; half = w * 0.5 + sparse.identity(n) * 0.5
    v = d["v"].astype(float); m = d["n"].astype(float); soft = m
    for _ in range(5): soft = unit(half @ soft)
    # curvature: how fast the direction turns along each edge. A limb is round everywhere, so only what is sharper than its surroundings counts.
    first = unit(half @ m); run = v[e[:, 1]] - v[e[:, 0]]; far = np.maximum((run * run).sum(1), 1e-10)
    def bent(n): k = ((n[e[:, 1]] - n[e[:, 0]]) * run).sum(1) / far; k = np.clip(k, -300, 300); return np.asarray(sparse.coo_matrix((np.r_[k, k], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(v), len(v))).tocsr().sum(1)).ravel() / np.maximum(np.bincount(e.ravel(), minlength=len(v)), 1)
    fine = half @ (half @ bent(first)); around = fine
    for _ in range(24): around = half @ around
    broad = bent(soft)
    for _ in range(8): broad = half @ broad
    d["soft"] = soft; d["fine"] = (fine - around * 0.8) / 90; d["broad"] = broad / 22; ao = d["ao"].astype(float)
    for _ in range(5): ao = half @ ao
    d["raw"] = ao.copy()
    # each part is painted in its own range: a feather in a stack is dark at its root and still clear at its tip
    part = d["part"].astype(int)
    for k in range(part.max() + 1): s = part == k; top = np.quantile(ao[s], 0.9); ao[s] = np.clip(ao[s] / max(top, 0.30) * min(1.0, top * 0.35 + 0.68), 0, 1)
    d["open"] = ao; return d

def cells(d, rng):
    """One stroke of the brush each: a place, the direction its patch faces, and a little chance. Pieces don't share strokes."""
    v, piece, size = d["v"], d["part"].astype(int), d["p_cells"][d["piece"][np.unique(d["part"], return_index=True)[1]]]; out = []
    t = v[d["f"]]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; ap = np.bincount(piece[d["f"][:, 0]], a, len(size))
    for k, s in enumerate(size):
        idx = np.flatnonzero(piece == k); want = max(4, int(ap[k] / s ** 2 * 1.6)); pick = rng.choice(idx, min(len(idx), want * 6), False); keep = []; tree = cKDTree(v[pick]); gone = np.zeros(len(pick), bool)
        for i in range(len(pick)):
            if gone[i]: continue
            keep.append(pick[i]); gone[tree.query_ball_point(v[pick[i]], s * 0.72)] = True
        out.append(np.array(keep))
    s = np.concatenate(out); return dict(at=np.column_stack([v[s] * [1, 0.72, 1], piece[s] * 9.0]), n=d["soft"][s], luck=rng.random(len(s)), broad=d["broad"][s])

def paint(d, strokes, p, light=1.0):
    """
    Colors for points. `p` holds each point's place, directions and everything it inherited from the sculpture. The order is a painter's:
    base color, light in strokes, gaps, worn edges, highlights, then what glows.
    """
    k = p["piece"]; get = lambda name: d[name][k]; P, col = p["v"], p["color"] * d["bright"][k][:, None]; shade, lit = get("shade"), get("lit"); size = get("p_cells"); seed = zlib.crc32(str(d["id"]).encode()) % 1000
    wob = np.stack([noise(P / size[:, None] * 1.7 + 11 * i, seed + i) - 0.5 for i in range(3)], -1) * size[:, None] * 0.75; q = np.column_stack([(P + wob) * [1, 0.72, 1], p["part"] * 9.0]); tree = cKDTree(strokes["at"]); dist, i = tree.query(q, k=2); second = np.where(np.isfinite(dist[:, 1]) & (np.abs(strokes["at"][np.minimum(i[:, 1], len(strokes["at"]) - 1), 3] - p["part"] * 9.0) < 1), i[:, 1], i[:, 0]) if len(strokes["at"]) > 1 else i[:, 0]; i = i[:, 0]
    soft = step(0, 1, np.clip((dist[:, 1] - dist[:, 0]) / (size * mix(0.55, 0.14, get("p_crisp"))), 0, 1)) * 0.5 + 0.5; luck = mix(strokes["luck"][second], strokes["luck"][i], soft); patch = unit(strokes["n"][second] * (1 - soft)[:, None] + strokes["n"][i] * soft[:, None])
    hold = get("p_crisp") * 0.75; N = unit(p["soft"] * (1 - hold)[:, None] + patch * hold[:, None] + (p["n"] - p["soft"]) * 0.7); L = 0.5 + 0.5 * (N @ KEY); L = L + (luck - 0.5) * 0.20 * get("p_crisp"); streak = noise(P * [26, 9, 26] + 5, seed + 7) * 0.6 + noise(P * [70, 22, 70], seed + 8) * 0.4 - 0.5; L = L + streak * 0.10
    gray = col.mean(1, keepdims=True); dark = mix(col * 0.26, shade * (0.26 + 0.44 * gray), 0.55); low = mix(col * 0.56, shade * (0.46 + 0.6 * gray), 0.36); high = mix(np.clip(col * 1.22, 0, 1), lit, 0.20); top = mix(np.clip(col * 1.35, 0, 1), lit, 0.48)
    out = mix(dark, low, step(0.28, 0.46, L)[:, None]); out = mix(out, col, step(0.54, 0.68, L)[:, None]); out = mix(out, high, step(0.76, 0.88, L)[:, None]); out = mix(out, top, (step(0.90, 0.99, L) * 0.8)[:, None])
    metal = get("p_metal")
    if metal.any():
        # metal mirrors a dark horizon under a warm sky, in hard bands
        up = N[:, 1] * 0.8 + N[:, 0] * -0.25 + (luck - 0.5) * 0.3 * get("p_crisp"); band = mix(mix(col * 0.55, shade, 0.35), mix(col * 1.25, lit, 0.45), step(0.12, 0.3, up)[:, None]); band = mix(band, col * 0.8, (step(-0.35, -0.1, up) * (1 - step(0.0, 0.15, up)))[:, None] * 0.6); out = mix(out, np.clip(band, 0, 1), (step(0.1, 0.55, metal) * 0.85)[:, None])
    out = mix(col, out, (get("p_light") * light)[:, None])
    floor = np.where(d["ground"][k], 1 - step(0.0, 0.42, P[:, 1]), 0); out = mix(out, out * 0.62 + PLUM * 0.22, (floor * 0.55 * light)[:, None])
    gap = get("p_cavity"); ao = p["open"]; shut = np.clip((0.86 - ao) / 0.7, 0, 1) ** 0.85; out = mix(out, mix(out * 0.28, shade * 0.42, 0.55), (shut * gap * 0.92)[:, None]); line = step(0.10, 0.55, -p["fine"]) * 0.65 + step(0.25, 1.4, -p["broad"]) * 0.4; out = mix(out, mix(out * 0.35, shade * 0.4, 0.5), np.clip(line * gap, 0, 0.85)[:, None])
    worn = 0.55 + 0.75 * noise(P * 13, seed + 3); pale = mix(np.clip(col * 1.3 + 0.05, 0, 1), lit, 0.55); crown = np.clip(step(0.10, 0.42, p["fine"]) * 0.95 + step(0.35, 1.5, p["broad"]) * 0.28, 0, 1); out = mix(out, pale, np.clip(crown * worn * get("p_edge") * (0.45 + 0.65 * ao) * (0.55 + 0.6 * step(0.25, 0.7, L)), 0, 0.92)[:, None])
    e = p["rim_line"]; out = mix(out, out * 0.80, (step(0.55, 0.74, e) * (1 - step(0.76, 0.84, e)) * 0.5)[:, None]); out = mix(out, pale, np.clip(step(0.78, 0.89, e) * (0.45 + 0.55 * worn) * get("p_edge") * (0.5 + 0.5 * ao) * 0.95, 0, 0.9)[:, None])
    shine = np.clip(N @ unit(KEY + LOOK), 0, 1) ** get("p_tight"); out = mix(out, mix(lit, np.ones(3), 0.35), (step(0.42, 0.66, shine + streak * 0.1) * get("p_gloss") * step(0.3, 0.7, ao) * light)[:, None])
    glow = p["glow"]; hot = np.clip(col * (0.86 + 0.34 * step(0.3, 0.9, L)[:, None]) + (streak * 0.12)[:, None], 0, 1); out = mix(out, hot, np.clip(glow * 1.15, 0, 1)[:, None]); return np.clip(out, 0, 1), glow

FIELDS = ("v", "n", "soft", "color", "u", "rim_line", "glow", "open", "raw", "fine", "broad")
def inherit(d, P, part, near=4):
    """What points on the light mesh take over from the nearest points of the sculpture, of the same part."""
    tree = cKDTree(np.column_stack([d["v"], d["part"] * 9.0])); dist, i = tree.query(np.column_stack([P, part * 9.0]), k=near); w = 1 / (dist + 1e-5) ** 2; w /= w.sum(1, keepdims=True); out = {k: np.einsum("nk,nk...->n...", w, d[k][i].astype(float)) for k in FIELDS}; out["n"], out["soft"] = unit(out["n"]), unit(out["soft"]); out["part"] = part; out["piece"] = d["piece"][i[:, 0]].astype(int); return out

def unwrap(v, f, n, size):
    """Lays the light mesh out flat, in few large islands. Returns the source of each point, the triangles and where they are."""
    a = xatlas.Atlas(); a.add_mesh(v.astype(np.float32), f.astype(np.uint32), n.astype(np.float32)); c = xatlas.ChartOptions(); c.normal_deviation_weight = 0.7; c.roundness_weight = 0.01; c.straightness_weight = 2.0; c.max_cost = 9.0; c.max_iterations = 3; p = xatlas.PackOptions(); p.resolution = size; p.padding = 2; p.bilinear = True; p.bruteForce = True; p.create_image = False
    a.generate(c, p); src, tris, uv = a[0]; return src.astype(int), tris.astype(int), uv.astype(float) / uv.max(), a.chart_count

def rasterize(uv, tris, size):
    """Which triangle covers each texel, and where in it."""
    who = np.full((size, size), -1, np.int32); bary = np.zeros((size, size, 3), np.float32)
    for t, (a, b, c) in enumerate(uv[tris] * size - 0.5):
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; w = 1 - u - v; ok = np.minimum(np.minimum(u, v), w) > -0.001; s = (slice(y0, y1 + 1), slice(x0, x1 + 1)); who[s] = np.where(ok, t, who[s]); bary[s] = np.where(ok[..., None], np.stack([u, v, w], -1), bary[s])
    return who, bary

def spread(img, full):
    """Colors run out over the borders of each island, so seams don't show from afar."""
    i = nd.distance_transform_edt(~full, return_distances=False, return_indices=True); return img[tuple(i)]

def finer(d, turns, most=260_000):
    """Halves every edge, so the full sculpture has enough points to hold the paint."""
    for _ in range(turns):
        f = d["f"]
        if len(d["v"]) * 4 > most * 1.6: break
        e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); keys, back = np.unique(e, axis=0, return_inverse=True); q = (back.reshape(3, -1) + len(d["v"])).T; a, b = keys.T
        for k in FIELDS: d[k] = np.concatenate([d[k], (d[k][a] + d[k][b]) / 2])
        d["piece"] = np.concatenate([d["piece"], d["piece"][a]]); d["part"] = np.concatenate([d["part"], d["part"][a]]); d["f"] = np.concatenate([np.stack([f[:, 0], q[:, 0], q[:, 2]], -1), np.stack([q[:, 0], f[:, 1], q[:, 1]], -1), np.stack([q[:, 2], q[:, 1], f[:, 2]], -1), q])
    d["n"], d["soft"] = unit(d["n"]), unit(d["soft"]); return d

def ply(path, d, color, glow):
    k = d["piece"]; n = len(d["v"]); rows = np.column_stack([d["v"], d["n"], color, d["open"], glow * 0.42, d["p_rough"][k], d["p_metal"][k], np.where(d["p_clear"][k] > 0.5, 1.0, d["p_rim"][k] * 0.5)]).astype("<f4"); names = ["x", "y", "z", "nx", "ny", "nz", "r", "g", "b", "open", "glow", "rough", "metal", "rim"]
    head = "ply\nformat binary_little_endian 1.0\nelement vertex %d\n%s\nelement face %d\nproperty list uchar int vertex_indices\nend_header\n" % (n, "\n".join(f"property float {x}" for x in names), len(d["f"])); faces = np.zeros(len(d["f"]), np.dtype([("n", "u1"), ("i", "<i4", 3)])); faces["n"] = 3; faces["i"] = d["f"]; open(path, "wb").write(head.encode() + rows.tobytes() + faces.tobytes())

def main(work, id, size):
    d = dict(np.load(f"{work}/{id}.npz")); d["id"] = id; d = study(d); strokes = cells(d, np.random.default_rng(zlib.crc32(id.encode())))
    # points of the light mesh, split where the unwrap is cut
    LV, lp = d["lv"].astype(float), d["lpart"].astype(int); whole = inherit(d, LV, lp); shut = whole["raw"] < 0.045; lf = d["lf"].astype(int); lf = lf[~shut[lf].all(1)]  # what is shut in from all sides is never seen
    used = np.unique(lf); to = np.full(len(LV), -1); to[used] = np.arange(len(used)); lf = to[lf]; LV, lp = LV[used], lp[used]; whole = {k: x[used] for k, x in whole.items()}; d["lpiece"], d["motion"] = d["lpiece"][used], d["motion"][used]
    src, tris, uv, charts = unwrap(LV, lf, whole["soft"], size); V, pt, pc = LV[src], lp[src], d["lpiece"][src].astype(int); mine = {k: x[src] for k, x in whole.items()}; N = mine["soft"]
    big = size * 2; who, bary = rasterize(uv, tris, big); full = who >= 0; t, b = who[full], bary[full][..., None]; P = (V[tris[t]] * b).sum(1); T = inherit(d, P, pt[tris[t, 0]]); T["v"] = P; color, glow = paint(d, strokes, T)
    # the surface direction seen from the light mesh, in the frame the game derives from the unwrap
    base = unit((N[tris[t]] * b).sum(1)); A, B, C = V[tris[:, 0]], V[tris[:, 1]], V[tris[:, 2]]; ua, ub, uc = uv[tris[:, 0]], uv[tris[:, 1]], uv[tris[:, 2]]; du1, du2 = ub - ua, uc - ua; det = du1[:, 0] * du2[:, 1] - du2[:, 0] * du1[:, 1]; det = np.where(np.abs(det) < 1e-12, 1e-12, det)[:, None]; tan = ((B - A) * du2[:, 1:] - (C - A) * du1[:, 1:]) / det; tan = tan[t]; tan = unit(tan - base * (tan * base).sum(1, keepdims=True)); bit = np.cross(base, tan) * np.sign(det)[t]; seen = np.stack([(T["n"] * tan).sum(1), (T["n"] * bit).sum(1)], -1) * 0.9
    img = np.zeros((big, big, 3)); det_img = np.zeros((big, big, 3)); det_img[..., :2] = 0.5; img[full] = color; det_img[full] = np.column_stack([np.clip(seen, -1, 1) * 0.5 + 0.5, np.clip(glow, 0, 1)]); img, det_img = spread(img, full), spread(det_img, full)
    small = lambda a, k: a.reshape(big // k, k, big // k, k, 3).mean((1, 3)); save = lambda a, name, k, q: Image.fromarray((np.clip(small(a, k), 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{work}/{id}-{name}.webp", quality=q, method=6); save(img, "color", 2, 72); save(det_img, "detail", 4, 70)
    k = pc; tint = np.column_stack([d["motion"][src], mine["open"]]); fin = np.column_stack([d["p_rough"][k], d["p_metal"][k], d["p_rim"][k], d["p_clear"][k]]); parts = [("position", V, "<f4"), ("normal", N, "<f4"), ("uv", uv, "<f4"), ("motion", np.clip(tint, 0, 1), "<f4"), ("finish", fin, "<f4"), ("index", tris, "<u4")]; info = dict(id=id, points=len(V), corners=tris.size, order=[a for a, _, _ in parts], covered=round(float(full.mean()), 3), islands=int(charts), light=round(float((np.clip(glow, 0, 1) > 0.15).mean()), 3), value=round(float(color[glow < 0.15].max(1).mean()), 3), dark=round(float((color[glow < 0.15].max(1) < 0.30).mean()), 3)); open(f"{work}/{id}.bin", "wb").write(b"".join(np.ascontiguousarray(a, t).tobytes() for _, a, t in parts)); json.dump(info, open(f"{work}/{id}.json", "w"))
    # the full sculpture, with less light painted in: the card painter has lamps of its own
    d = finer(d, 2); color, glow = paint(d, strokes, {**{x: d[x] for x in FIELDS}, "piece": d["piece"], "part": d["part"].astype(int)}, 0.72); os.makedirs(f"{work}/ply", exist_ok=True); ply(f"{work}/ply/{id}.ply", d, color, glow)
    print(f"PAINTED {id}: {len(V)} points, {tris.size // 3} triangles, {charts} islands, {info['covered']:.0%} of the texture used, {(os.path.getsize(f'{work}/{id}-color.webp') + os.path.getsize(f'{work}/{id}-detail.webp')) / 1024:.0f} KB of pictures", flush=True)

if __name__ == "__main__":
    args = sys.argv[1:]; work = args.pop(0); size = 512
    if args[0] == "--size": size = int(args[1]); args = args[2:]
    for id in args: main(work, id, size)
