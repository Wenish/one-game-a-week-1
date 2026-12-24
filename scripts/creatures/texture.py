"""
The painter. Paints a sculpture the way the concept sheet is painted: one flat color for each plane with thin strokes over it, a dark ink
line where one thing lies on another, and a thin light line along the edges. The lamps of the game add next to nothing. Needs numpy, scipy,
pillow and xatlas.

  python scripts/creatures/texture.py <work> [--size 512] <id…>

From <work>/<id>.npz it makes <id>-color.webp, <id>-detail.webp (how much it glows), <id>.bin with
the light mesh for `pack.mjs`, or with --card ply/<id>.ply: every point of the full sculpture painted, for the card painter.
"""
import json, os, sys, zlib
import numpy as np
import xatlas
from PIL import Image
from scipy import ndimage as nd, sparse
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, k: a + (b - a) * k
KEY = unit(np.array([0.26, 0.80, 0.50])); LOOK = unit(np.array([0.05, 0.45, 1.0])); PLUM = np.array([0.13, 0.08, 0.25])
light = lambda N: np.clip(0.48 + 0.5 * (N @ KEY), 0, 1)

def noise(p, seed=0):
    """Smooth noise in space, 0 to 1."""
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); out = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2]); q = i + o; h = (q[:, 0] * 73856093 ^ q[:, 1] * 19349663 ^ q[:, 2] * 83492791 ^ seed * 2654435761) & 0xFFFFFFFF; h = (h ^ h >> 13) * 1274126177 & 0xFFFFFFFF; h = (h ^ h >> 16) / 4294967295; out = out + h * np.prod(np.where(o, f, 1 - f), axis=1)
    return out

def contact(d, reach=0.03):
    """How far each point is from another part that rises above it: there the ink goes. What lies on top keeps a clean edge."""
    v, m, part = d["v"].astype(float), d["n"].astype(float), d["part"].astype(int); out = np.full(len(v), reach); lo = np.array([v[part == k].min(0) for k in range(part.max() + 1)]) - reach; hi = np.array([v[part == k].max(0) for k in range(part.max() + 1)]) + reach
    for k in range(part.max() + 1):
        mine = np.flatnonzero(part == k); other = np.flatnonzero((part != k) & (v > lo[k]).all(1) & (v < hi[k]).all(1))
        if not len(other): continue
        dist, i = cKDTree(v[other]).query(v[mine], k=min(12, len(other)), distance_upper_bound=reach); dist, i = dist.reshape(len(mine), -1), i.reshape(len(mine), -1); ok = np.isfinite(dist); q = v[other[np.minimum(i, len(other) - 1)]]; up = ((q - v[mine][:, None]) * m[mine][:, None]).sum(-1); out[mine] = np.where(ok & (up > dist * 0.22) & (d["rim_line"][mine] < 0.80)[:, None], dist, reach).min(1)
    return out

def planes(d):
    """
    Finds the flat planes the sculptor cut, and the edges between them. Every plane is painted by itself, and lines of light and ink run along
    the edges: that is what a painter sees first. Round forms are one plane that keeps its own directions.
    """
    v, f = d["v"].astype(float), d["f"]; t = v[f]; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); a = np.linalg.norm(n, axis=1) / 2; n = unit(n); mid = t.mean(1); F = len(f)
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); by = np.lexsort((e[:, 1], e[:, 0])); same = (e[by][1:] == e[by][:-1]).all(1); x, y = by[:-1][same] % F, by[1:][same] % F; rim = e[by[:-1][same]]; turn = (n[x] * n[y]).sum(1); flat = turn > np.cos(np.radians(8))
    _, label = connected_components(sparse.coo_matrix((np.ones(flat.sum()), (x[flat], y[flat])), (F, F)), directed=False); size = np.bincount(label, a); least = (d["p_cells"][d["piece"][f[:, 0]].astype(int)] * 0.30) ** 2; label = np.where(size[label] > least, label, -1)
    # what is too small to be a plane (bevels, slivers) joins the neighbor that looks most like it
    A, B = np.r_[x, y], np.r_[y, x]; sim = np.r_[turn, turn]
    for _ in range(14):
        ok = (label[A] < 0) & (label[B] >= 0)
        if not ok.any(): break
        o = np.lexsort((sim[ok], A[ok])); label[A[ok][o]] = label[B[ok][o]]
    label = np.where(label < 0, F + d["part"][f[:, 0]].astype(int), label); _, label = np.unique(label, return_inverse=True); K = label.max() + 1
    N = np.stack([np.bincount(label, n[:, i] * a, K) for i in range(3)], -1) / np.maximum(np.bincount(label, a, K), 1e-12)[:, None]; isflat = np.linalg.norm(N, axis=1) > 0.975; N = unit(N); d["plane_n"], d["plane_flat"] = N, isflat
    o = np.argsort(a); of = np.zeros(len(v), int)
    for c in range(3): of[f[o, c]] = label[o]
    d["plane"] = of; na, nb = (np.where(isflat[label[q]][:, None], N[label[q]], n[q]) for q in (x, y)); bend = np.degrees(np.arccos(np.clip((na * nb).sum(1), -1, 1))); pick = (label[x] != label[y]) & (bend > 13); out = ((nb - na) * (mid[y] - mid[x])).sum(1) > 0; part = d["part"][f[x, 0]].astype(float) * 9; edges = {}
    for name, w in (("ridge", pick & out), ("groove", pick & ~out & (bend > 26))):
        p, q = v[rim[w, 0]], v[rim[w, 1]]; k = np.linspace(0, 1, 5)[:4]; at = np.concatenate([mix(p, q, i) for i in k]); edges[name] = (np.column_stack([at, np.tile(part[w], 4)]), np.tile(step(13, 34, bend[w]), 4), np.tile(unit(na[w] + nb[w]), (4, 1)))
    d["edges"] = edges

def along(d, p, name, reach=0.09):
    """How far each point is from the nearest edge of a kind, how sharp that edge is, and which way it looks."""
    at, sharp, face = d["edges"][name]
    if not len(at): return np.full(len(p["v"]), reach), np.zeros(len(p["v"])), p["soft"]
    dist, i = cKDTree(at).query(np.column_stack([p["v"], p["part"] * 9.0]), distance_upper_bound=reach); ok = np.isfinite(dist); i = np.where(ok, i, 0); o = p["v"] - at[i, :3]; o -= p["soft"] * (o * p["soft"]).sum(1, keepdims=True); return np.where(ok, np.linalg.norm(o, axis=1), reach), np.where(ok, sharp[i], 0), face[i]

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
    # which way strokes run: along the form, from root to tip
    du = (d["u"][e[:, 1]] - d["u"][e[:, 0]]).astype(float); pull = run * (du / far)[:, None]; g = np.stack([np.bincount(np.r_[e[:, 0], e[:, 1]], np.r_[pull[:, i], pull[:, i]], n) for i in range(3)], -1)
    g = unit(g) + unit(np.array([0.25, 1.0, 0.15])) * 0.12
    for _ in range(6): g = half @ g
    d["dir"] = unit(g - soft * (g * soft).sum(1, keepdims=True)); d["ink"] = contact(d)
    d["raw"] = ao.copy()
    # each part is painted in its own range: a feather in a stack is dark at its root and still clear at its tip
    part = d["part"].astype(int)
    for k in range(part.max() + 1): s = part == k; top = np.quantile(ao[s], 0.9); ao[s] = np.clip(ao[s] / max(top, 0.30) * min(1.0, top * 0.35 + 0.68), 0, 1)
    d["open"] = ao; planes(d); return d

def tone(d, k, col, N, ao, y, luck):
    """The color of one plane or stroke: from deep to top in steps, never a gradient. Shadow is plum, light is cream."""
    get = lambda name: d[name][k]; shade, lit = get("shade"), get("lit"); hard = 1 + get("p_metal") * 0.5; gray = col.mean(1, keepdims=True); ground = np.where(d["ground"][k], 1 - step(0.0, 0.85, y), 0); loose = get("p_loose")
    L = light(N); L = 0.62 + (L - 0.62) * hard; L = L - (1 - ao) * 0.16 * get("p_cavity") - ground * 0.13 + (luck[:, 0] - 0.5) * 0.30 * loose
    steps = [mix(col * 0.26, shade * (0.26 + 0.36 * gray), 0.55), mix(col * 0.50, shade * (0.46 + 0.6 * gray), 0.36), mix(col * 0.76, shade * (0.62 + 0.6 * gray), 0.14), col, mix(np.clip(col * 1.16, 0, 1), lit, 0.17), mix(np.clip(col * 1.26, 0, 1), lit, 0.42)]
    # a step has a little slope of its own, so that two planes are never quite the same
    x = np.interp(L, [0.08, 0.30, 0.46, 0.69, 0.84, 0.97], np.arange(6.0)); i = np.clip(np.floor(x), 0, 4).astype(int); part = x - i; part = i + mix(part, step(0.38, 0.62, part), 0.7); i = np.clip(np.floor(part), 0, 4).astype(int); S = np.stack(steps); r = np.arange(len(col)); out = mix(S[i, r], S[i + 1, r], (part - i)[:, None])
    # a painter's palette isn't clean: planes lean warm or cool, and shadows catch the color of the sky
    lean = (luck[:, 1:2] - 0.5) * 2 * (0.4 + loose[:, None]); out = out * (1 + np.array([0.08, -0.015, -0.08]) * lean); sky = ((luck[:, 3] > 1 - 0.22 * loose) & (L < 0.60))[:, None]; out = np.where(sky, mix(out, np.array([0.46, 0.26, 0.66]), 0.26), out)
    return mix(col, np.clip(out, 0, 1), get("p_light")[:, None])

def seeds(d, rng, scale, gap):
    """Points spread evenly over every plane, about `scale` strokes apart."""
    v, group = d["v"], d["plane"]; t = v[d["f"]]; a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; K = group.max() + 1; ap = np.bincount(group[d["f"][:, 0]], a, K); order = np.argsort(group, kind="stable"); starts = np.searchsorted(group[order], np.arange(K + 1)); out = []
    for k in range(K):
        idx = order[starts[k]:starts[k + 1]]
        if not len(idx): continue
        s = d["p_cells"][int(d["piece"][idx[0]])] * scale; pick = rng.choice(idx, min(len(idx), max(12, int(ap[k] / s ** 2 * 35))), False); gone = np.zeros(len(pick), bool); near = cKDTree(v[pick]).query_ball_point(v[pick], s * gap)
        for i in range(len(pick)):
            if not gone[i]: out.append(pick[i]); gone[near[i]] = True
    return np.array(out)

def facing(d, i, soft=None):
    """The direction a point is painted with: that of its plane, or its own where the form is round."""
    g = d["plane"][i]; return np.where(d["plane_flat"][g][:, None], d["plane_n"][g], d["soft"][i])

def blocks(d, rng):
    """The block-in: every plane broken into a few angular patches, each one flat color."""
    i = seeds(d, rng, 1.0, 1.0); k = d["piece"][i].astype(int); luck = rng.random((len(i), 5)); luck[:, 0] = luck[:, 0] * 0.45 + rng.random(d["plane"].max() + 1)[d["plane"][i]] * 0.75 - 0.10; return dict(at=np.column_stack([d["v"][i], d["plane"][i] * 9.0]), color=tone(d, k, d["color"][i].astype(float) * d["bright"][k][:, None], facing(d, i), d["open"][i], d["v"][i, 1], luck))

def dabs(d, rng, scale, share):
    """One layer of brush strokes, each with a place, a direction, a size and one color. They stay within their plane."""
    v = d["v"]; i = seeds(d, rng, scale, 0.36); i = i[rng.random(len(i)) < share]; n = facing(d, i); turn = rng.normal(0, 0.22, len(i)); g = d["dir"][i]; g = unit(g - n * (g * n).sum(1, keepdims=True)); side = np.cross(n, g); g = unit(g * np.cos(turn)[:, None] + side * np.sin(turn)[:, None]); k = d["piece"][i].astype(int); s = d["p_cells"][k] * scale
    return dict(at=np.column_stack([v[i], d["plane"][i] * 9.0]), n=n, along=g, across=np.cross(n, g), long=s * rng.uniform(0.9, 1.7, len(i)), wide=s * rng.uniform(0.28, 0.5, len(i)), order=rng.random(len(i)), color=tone(d, k, d["color"][i].astype(float) * d["bright"][k][:, None], n, d["open"][i], v[i, 1], rng.random((len(i), 5))))

def lay(out, layer, p, strength, seed):
    """Lays a layer of strokes over what is there. Their long sides are clean, their ends are ragged where the bristles leave."""
    k = min(12, len(layer["at"])); q = np.column_stack([p["v"], p["plane"] * 9.0]); dist, i = cKDTree(layer["at"]).query(q, k=k, distance_upper_bound=4.0); dist, i = dist.reshape(len(q), k), i.reshape(len(q), k); ok = np.isfinite(dist); i = np.minimum(i, len(layer["at"]) - 1); rank = np.where(ok, layer["order"][i], -1); by = np.argsort(rank, 1); rows = np.arange(len(q)); grain = noise(p["v"] * 95, seed) - 0.5
    for c in range(k):
        j = i[rows, by[:, c]]; good = ok[rows, by[:, c]]; o = p["v"] - layer["at"][j, :3]; x = (o * layer["along"][j]).sum(1) / layer["long"][j]; y = (o * layer["across"][j]).sum(1) / layer["wide"][j]; bristle = np.sin(y * 21 + layer["order"][j] * 50) * 0.10 + grain * 0.22; faces = (p["soft"] * layer["n"][j]).sum(1)
        m = (1 - step(0.90, 1.0, np.abs(y) + grain * 0.12)) * (1 - step(0.86, 1.0, np.abs(x) + bristle)) * step(0.72, 0.90, faces) * good * strength; out = mix(out, layer["color"][j], m[:, None])
    return out

def marks(out, d, p, seed):
    """The strokes that were placed by hand in the roster file."""
    for path, color, on in zip(d["mark_path"], d["mark_color"], d["mark_on"]):
        some = np.flatnonzero(on[d["piece"]]); q = np.flatnonzero(on[p["piece"]]); line = d["v"][some[cKDTree(d["v"][some]).query(path[:, :3])[1]]].astype(float)
        fine = np.linspace(0, 27, 160); line = np.stack([np.interp(fine, np.arange(28), np.convolve(np.pad(line[:, i], 1, "edge"), [0.25, 0.5, 0.25], "valid")) for i in range(3)], -1); w = np.interp(fine, np.arange(28), path[:, 3])
        dist, i = cKDTree(line).query(p["v"][q], distance_upper_bound=0.12); ok = np.isfinite(dist); q, dist, i = q[ok], dist[ok], i[ok]; ragged = 1 + (noise(p["v"][q] * 60, seed + 21) - 0.5) * 0.55; m = (1 - step(0.80, 1.05, dist / np.maximum(w[i] * ragged, 1e-4))) * color[3]
        out = out.copy(); out[q] = mix(out[q], color[:3] * (0.94 + 0.12 * noise(p["v"][q] * 30, seed + 22))[:, None], m[:, None])
    return out

def cells(d, rng):
    """The layers of a painting: patches first, then thin strokes on top that let them show through."""
    return blocks(d, rng), [(dabs(d, rng, 0.85, 0.8), 0.34), (dabs(d, rng, 0.5, 0.5), 0.30), (dabs(d, rng, 0.28, 0.12), 0.45)]

def cracks(P, seed):
    """How far each point is from a net of cracks."""
    rng = np.random.default_rng(seed); lo, hi = P.min(0) - 0.1, P.max(0) + 0.1; at = rng.uniform(lo, hi, (int(np.prod((hi - lo) / 0.085)), 3)); wob = np.stack([noise(P * 26, seed + i) for i in range(3)], -1) - 0.5; dist, _ = cKDTree(at).query(P + wob * 0.03, k=2); return dist[:, 1] - dist[:, 0]

def paint(d, strokes, p):
    """
    Colors for points. `p` holds each point's place, directions and everything it inherited from the sculpture. The order is a painter's: flat
    patches, thin strokes, tinted shadow with a hard border, cracks, ink, lines of light along the edges, then what glows.
    """
    k = p["piece"]; get = lambda name: d[name][k]; P, col = p["v"], p["color"] * d["bright"][k][:, None]; shade, lit = get("shade"), get("lit"); seed = zlib.crc32(str(d["id"]).encode()) % 1000; ao = p["open"]; g = p["plane"]; N = np.where(d["plane_flat"][g][:, None], d["plane_n"][g], p["soft"]); L = light(N)
    ridge, sharp, face = along(d, p, "ridge"); groove, deep, _ = along(d, p, "groove"); hand = noise(P * 9, seed + 3); wob = noise(P * 34, seed + 4) - 0.5
    block, layers = strokes; own = tone(d, k, col, N, ao, P[:, 1], np.full((len(P), 5), 0.5)); _, i = cKDTree(block["at"]).query(np.column_stack([P + wob[:, None] * 0.006, g * 9.0])); out = mix(own, block["color"][i], 0.72)
    for n, (layer, strength) in enumerate(layers): out = lay(out, layer, p, strength, seed + n)
    hair = noise(P * [70, 14, 70], seed + 8) - 0.5; out = out * (1 + hair * 0.07)[:, None]
    # towards an edge a plane gets lighter, towards a crevice darker
    near = (1 - step(0.0, 0.045, ridge + wob * 0.02)) * sharp * get("p_edge"); out = mix(out, mix(np.clip(col * 1.2, 0, 1), lit, 0.25), (near * 0.13 * step(0.2, 0.62, light(face)))[:, None])
    # shadow in two steps with a clean border, tinted blue
    for at, much in ((0.62, 0.30), (0.36, 0.42)): out = mix(out, out * np.array([0.40, 0.36, 0.70]), ((1 - step(at - 0.025, at + 0.025, ao + wob * 0.10)) * much * get("p_cavity") * get("p_light"))[:, None])
    # a violet glaze over everything that turns away from the light or is near the ground
    low = np.where(d["ground"][k], 1 - step(0.0, 0.8, P[:, 1]), 0); away = np.clip(1 - step(0.05, 0.46, L) + low * 0.28, 0, 1) * get("p_light"); out = out * mix(np.ones(3), np.array([0.56, 0.44, 0.74]), (away * 0.62)[:, None]) + np.array([0.030, 0.014, 0.060]) * away[:, None]
    w = get("p_line"); dark = mix(col * 0.10, shade * 0.30, 0.6); pale = np.where((light(face) > 0.45)[:, None], mix(np.clip(col * 1.35 + 0.06, 0, 1), lit, 0.62), mix(np.clip(col * 1.1, 0, 1), np.array([0.64, 0.42, 0.88]), 0.55))
    # cracks: only close to edges and only here and there, dark with a light lip below
    net = cracks(P, seed); lip = cracks(P + np.array([0.0, 0.0045, 0.0]), seed); where = (1 - step(0.02, 0.075, ridge)) * step(0.50, 0.62, noise(P * 7, seed + 9)) * get("p_crack"); out = mix(out, pale, ((1 - step(0.0025, 0.0045, lip)) * where * 0.5)[:, None]); out = mix(out, dark, ((1 - step(0.0028, 0.0050, net)) * where * 0.8)[:, None])
    # ink: thick in the shade, thin in the light, as if pressed harder
    wide = 0.0045 + 0.0050 * (1 - L) + 0.0025 * hand; ink = 1 - step(wide * 0.75, wide * 1.25, p["ink"] + wob * 0.0035); crease = (1 - step(wide * 0.45, wide * 0.8, groove + wob * 0.003)) * deep * 0.75; soft = (1 - step(wide, wide * 3.2, np.minimum(p["ink"], groove + (1 - deep) * 0.05))) * 0.30
    out = mix(out, dark, (np.maximum(np.maximum(ink, crease), soft) * w)[:, None])
    # lines of light along the edges: thicker where the light falls, gone here and there. Plates have them on their border
    F = light(face); thick = (0.0014 + 0.0040 * step(0.45, 0.88, F)) * (0.7 + 0.6 * hand) * np.clip(get("p_cells") / 0.12, 0.55, 1); e = p["rim_line"]; line = (1 - step(thick * 0.8, thick * 1.35, ridge + wob * 0.002)) * (0.35 + 0.65 * sharp) * step(0.22, 0.34, hand + F * 0.30) * (0.30 + 0.70 * step(0.40, 0.72, F)); border = step(0.84, 0.90, e + wob * 0.05) * step(0.12, 0.30, hand + L * 0.25) * (0.35 + 0.65 * L)
    out = mix(out, pale, np.clip(np.maximum(line, border) * get("p_edge") * (0.5 + 0.5 * ao) * (1 - ink), 0, 0.95)[:, None])
    out = marks(out, d, p, seed)
    # varnish: deeper darks and purer colors, the lights stay
    top = out.max(1, keepdims=True); gray = out.mean(1, keepdims=True); rich = np.clip(gray + (out - gray) * 1.28, 0, 1); out = mix(out, rich * mix(0.70, 1.0, step(0.25, 0.95, top)), get("p_light")[:, None])
    glow = p["glow"]; hot = np.clip(col * (1 + hair * 0.25)[:, None], 0, 1); out = mix(out, marks(hot, d, p, seed), np.clip(glow * 1.15, 0, 1)[:, None]); return np.clip(out, 0, 1), glow

FIELDS = ("v", "n", "soft", "color", "u", "rim_line", "glow", "open", "raw", "fine", "broad", "ink")
def inherit(d, P, part, near=4):
    """What points on the light mesh take over from the nearest points of the sculpture, of the same part."""
    tree = cKDTree(np.column_stack([d["v"], d["part"] * 9.0])); dist, i = tree.query(np.column_stack([P, part * 9.0]), k=near); w = 1 / (dist + 1e-5) ** 2; w /= w.sum(1, keepdims=True); out = {k: np.einsum("nk,nk...->n...", w, d[k][i].astype(float)) for k in FIELDS}; out["n"], out["soft"] = unit(out["n"]), unit(out["soft"]); out["part"] = part; out["plane"] = d["plane"][i[:, 0]]; out["piece"] = d["piece"][i[:, 0]].astype(int); return out

def unwrap(v, f, n, size):
    """Lays the light mesh out flat, in few large islands. Returns the source of each point, the triangles and where they are."""
    a = xatlas.Atlas(); a.add_mesh(v.astype(np.float32), f.astype(np.uint32), n.astype(np.float32)); c = xatlas.ChartOptions(); c.normal_deviation_weight = 0.7; c.normal_seam_weight = 0; c.roundness_weight = 0.01; c.straightness_weight = 2.0; c.max_cost = 9.0; c.max_iterations = 3; p = xatlas.PackOptions(); p.resolution = size; p.padding = 2; p.bilinear = True; p.bruteForce = True; p.create_image = False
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
        d["piece"] = np.concatenate([d["piece"], d["piece"][a]]); d["part"] = np.concatenate([d["part"], d["part"][a]]); d["plane"] = np.concatenate([d["plane"], d["plane"][a]]); d["f"] = np.concatenate([np.stack([f[:, 0], q[:, 0], q[:, 2]], -1), np.stack([q[:, 0], f[:, 1], q[:, 1]], -1), np.stack([q[:, 2], q[:, 1], f[:, 2]], -1), q])
    d["n"], d["soft"] = unit(d["n"]), unit(d["soft"]); return d

def ply(path, d, color, glow):
    k = d["piece"]; n = len(d["v"]); rows = np.column_stack([d["v"], d["n"], color, d["open"], glow * 0.42, np.maximum(d["p_rough"][k], 0.72), d["p_metal"][k] * 0.3, np.where(d["p_clear"][k] > 0.5, 1.0, d["p_rim"][k] * 0.5)]).astype("<f4"); names = ["x", "y", "z", "nx", "ny", "nz", "r", "g", "b", "open", "glow", "rough", "metal", "rim"]
    head = "ply\nformat binary_little_endian 1.0\nelement vertex %d\n%s\nelement face %d\nproperty list uchar int vertex_indices\nend_header\n" % (n, "\n".join(f"property float {x}" for x in names), len(d["f"])); faces = np.zeros(len(d["f"]), np.dtype([("n", "u1"), ("i", "<i4", 3)])); faces["n"] = 3; faces["i"] = d["f"]; open(path, "wb").write(head.encode() + rows.tobytes() + faces.tobytes())

def main(work, id, size, card):
    global KEY
    d = dict(np.load(f"{work}/{id}.npz")); KEY = unit(np.array([0.26 * float(d["slant"]), 0.80, 0.50])); d["id"] = id; d = study(d); strokes = cells(d, np.random.default_rng(zlib.crc32(id.encode())))
    if not card: return game(work, id, size, d, strokes)
    # the full sculpture, painted with the same strokes, for the card painter
    d = finer(d, 2, 420_000 if id.startswith("set-") else 260_000); color, glow = paint(d, strokes, {**{x: d[x] for x in FIELDS}, "piece": d["piece"].astype(int), "part": d["part"].astype(int), "plane": d["plane"]}); os.makedirs(f"{work}/ply", exist_ok=True); ply(f"{work}/ply/{id}.ply", d, color, glow); print(f"PAINTED {id}", flush=True)

def game(work, id, size, d, strokes):
    """The blocks with their two pictures, for the game."""
    # points of the light mesh, split where the unwrap is cut
    LV, lp = d["lv"].astype(float), d["lpart"].astype(int); whole = inherit(d, LV, lp); shut = whole["raw"] < 0.045; lf = d["lf"].astype(int); lf = lf[~shut[lf].all(1)]  # what is shut in from all sides is never seen
    used = np.unique(lf); to = np.full(len(LV), -1); to[used] = np.arange(len(used)); lf = to[lf]; LV, lp = LV[used], lp[used]; whole = {k: x[used] for k, x in whole.items()}; d["lpiece"], d["motion"] = d["lpiece"][used], d["motion"][used]
    src, tris, uv, charts = unwrap(LV, lf, whole["soft"], size); V, pt, pc = LV[src], lp[src], d["lpiece"][src].astype(int); mine = {k: x[src] for k, x in whole.items()}; N = mine["soft"]
    big = size * 2; who, bary = rasterize(uv, tris, big); full = who >= 0; t, b = who[full], bary[full][..., None]; P = (V[tris[t]] * b).sum(1); T = inherit(d, P, pt[tris[t, 0]]); T["v"] = P; color, glow = paint(d, strokes, T)
    img = np.zeros((big, big, 3)); det_img = np.zeros((big, big, 3)); img[full] = color; det_img[full] = np.clip(glow, 0, 1)[:, None]; img, det_img = spread(img, full), spread(det_img, full)
    small = lambda a, k: a.reshape(big // k, k, big // k, k, 3).mean((1, 3)); save = lambda a, name, k, q: Image.fromarray((np.clip(small(a, k), 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{work}/{id}-{name}.webp", quality=q, method=6); save(img, "color", 2, 72); save(det_img, "detail", 4, 70)
    k = pc; tint = np.column_stack([d["motion"][src], mine["open"]]); fin = np.column_stack([d["p_rough"][k], d["p_metal"][k], d["p_rim"][k], d["p_clear"][k]]); parts = [("position", V, "<f4"), ("normal", N, "<f4"), ("uv", uv, "<f4"), ("motion", np.clip(tint, 0, 1), "<f4"), ("finish", fin, "<f4"), ("index", tris, "<u4")]; info = dict(id=id, points=len(V), corners=tris.size, order=[a for a, _, _ in parts], covered=round(float(full.mean()), 3), islands=int(charts), light=round(float((np.clip(glow, 0, 1) > 0.15).mean()), 3), value=round(float(color[glow < 0.15].max(1).mean()), 3), dark=round(float((color[glow < 0.15].max(1) < 0.30).mean()), 3)); open(f"{work}/{id}.bin", "wb").write(b"".join(np.ascontiguousarray(a, t).tobytes() for _, a, t in parts)); json.dump(info, open(f"{work}/{id}.json", "w"))
    print(f"PAINTED {id}: {len(V)} points, {tris.size // 3} triangles, {charts} islands, {info['covered']:.0%} of the texture used, {(os.path.getsize(f'{work}/{id}-color.webp') + os.path.getsize(f'{work}/{id}-detail.webp')) / 1024:.0f} KB of pictures", flush=True)

if __name__ == "__main__":
    args = sys.argv[1:]; work = args.pop(0); size, card = 512, False
    if args[0] == "--size": size = int(args[1]); args = args[2:]
    if args[0] == "--card": card = True; args = args[1:]
    for id in args: main(work, id, size, card)
