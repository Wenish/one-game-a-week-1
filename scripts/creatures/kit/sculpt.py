"""
The sculptor. A roster file gets a `Creature` and gives it pieces; each piece is fused, planed or bevelled at full detail,
and gets a light copy for the game. Runs in Blender, without a window. Everything is seeded, so the same file always
gives the same creature.
"""
import math
import bmesh
import bpy
import numpy as np
from mathutils import Vector, bvhtree, kdtree
from .materials import PRESETS
from .shape import Mesh, join, ramp, rgb, spline, unit, vec

def to_object(m, name="piece"):
    me = bpy.data.meshes.new(name); me.vertices.add(len(m.v)); me.vertices.foreach_set("co", m.v.astype(np.float32).ravel()); me.loops.add(len(m.f) * 3); me.loops.foreach_set("vertex_index", m.f.astype(np.int32).ravel()); me.polygons.add(len(m.f)); me.polygons.foreach_set("loop_start", np.arange(len(m.f), dtype=np.int32) * 3); me.update(); me.validate()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def arrays(me):
    me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); f = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", f); return v.reshape(-1, 3).astype(float), f.reshape(-1, 3)
def only(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def drop(o): me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
def with_modifier(m, kind, **settings):
    o = to_object(m); mod = o.modifiers.new("m", kind)
    for k, x in settings.items(): setattr(mod, k, x)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); v, f = arrays(e.to_mesh()); e.to_mesh_clear(); drop(o); return v, f

class Web:
    """Who's next to whom, for smoothing."""
    def __init__(self, f, n):
        e = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); self.a = np.concatenate([e[:, 0], e[:, 1]]); self.b = np.concatenate([e[:, 1], e[:, 0]]); self.n = n; self.k = np.maximum(np.bincount(self.a, minlength=n), 1)
    def mean(self, x):
        if x.ndim == 1: return np.bincount(self.a, x[self.b], self.n) / self.k
        return np.stack([np.bincount(self.a, x[self.b, i], self.n) for i in range(x.shape[1])], -1) / self.k[:, None]

def carry(source, v):
    """Color, `u` and `edge` of the nearest points of `source`."""
    t = kdtree.KDTree(len(source.v))
    for i, p in enumerate(source.v): t.insert(p, i)
    t.balance(); i = np.array([t.find(p)[1] for p in v]); return source.color[i], source.u[i], source.edge[i]

def weld(m, near=2e-4):
    """One point for each place, no triangles without size, and no points without triangles: stray points would show up in the paint."""
    _, first, to = np.unique(np.round(m.v / near).astype(np.int64), axis=0, return_index=True, return_inverse=True); f = to.reshape(-1)[m.f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]; used = np.unique(f); at = np.full(len(first), -1); at[used] = np.arange(len(used)); i = first[used]
    out = Mesh(m.v[i], at[f], m.color[i], m.u[i], m.edge[i]); out.light = m.light; return out

def area(m): t = m.v[m.f]; return np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1).sum() / 2

class Creature:
    def __init__(self, id, seed=0, budget=7000, way="fuse"):
        self.id, self.budget, self.way, self.pieces, self.rng = id, budget, way, [], np.random.default_rng(seed); self.marks = []; self.slant = 1.0  # how far the painted light comes from its left; 0 for creatures that are seen from the side

    # --- making pieces ---
    def fuse(self, name, *parts, mat="hide", voxel=0.0085, melt=6, chisel=0.09, cut=1.0, lean=1.0, dents=(), **more):
        """
        Overlapping forms become one skin. `melt` softens the creases between them, `chisel` then cuts it into flat
        planes about that wide (`cut` below 1 leaves it rounder, 0 smooth; a higher `lean` lets planes follow the form in long strips), `dents` are (point, radius, depth): pushed in where depth is above 0, pulled out where it's below.
        """
        parts = [m for g in parts for m in (g if isinstance(g, (list, tuple)) else [g])]; parts = [m.outward() for m in parts]; source = join(*parts)
        if self.way == "cage": v, f = self._cage(parts)
        else:
            o = to_object(source); only(o); o.data.remesh_voxel_size = voxel; o.data.remesh_voxel_adaptivity = 0; o.data.use_remesh_preserve_volume = True; bpy.ops.object.voxel_remesh(); v, f = arrays(o.data); drop(o)
        color, u, edge = self._blend(parts, v); m = Mesh(v, f, color, u, edge); web = Web(f, len(v))
        for _ in range(melt):
            # creases fill up, crowns stay: that's what a thumb does to clay
            n = m.normals(); pull = web.mean(m.v) - m.v; hollow = np.clip((pull * n).sum(1) / voxel * 6, 0, 1)[:, None]; m.v = m.v + pull * (0.12 + 0.55 * hollow)
        for at, r, deep in dents:
            d = np.linalg.norm((m.v - vec(at)) / np.maximum(vec([r] * 3 if np.isscalar(r) else r), 1e-6), axis=1); k = np.clip(1 - d * d, 0, 1) ** 2; n = m.normals(); m.v = m.v - n * (k * deep)[:, None]
        if cut: self._chisel(m, chisel, cut, lean)
        m.color = web.mean(m.color) * 0.5 + m.color * 0.5; return self._keep(name, [m], mat, **more)

    def add(self, name, *parts, mat="hide", hard=False, bevel=0.007, fine=0.03, chisel=0.0, **more):
        """Forms that keep to themselves: plates, metal, gems. `hard` cuts a small bevel into every edge."""
        parts = [m for g in parts for m in (g if isinstance(g, (list, tuple)) else [g])]; parts = [m.outward() for m in parts]; done = []
        for m in parts:
            light = m.light
            if getattr(m, "hull", False): m = self._hull(m); light = m
            elif light is None: light = m
            if hard:
                v, f = with_modifier(weld(m), "BEVEL", width=bevel, segments=2, limit_method="ANGLE", angle_limit=math.radians(24)); c, u, e = carry(m, v); m = weld(Mesh(v, f, c, u, e))
            m = weld(self._finer(m, 0.014 if hard else fine))
            m.light = light
            if chisel: m = weld(self._finer(m, 0.012)); self._chisel(m, chisel)
            done.append(m)
        return self._keep(name, done, mat, **more)

    def mark(self, names, path, wide, color, strength=0.9, taper=(0.15, 0.1)):
        """
        One deliberate stroke of the brush, where an artist would put it: shine that runs down a glaze, a plane of light on a neck. `path` runs
        near the surface and is laid onto it, `wide` is half its width, `taper` how wide it still is at its start and end, `names` the pieces it may touch.
        """
        q = spline(path, 28); u = np.linspace(0, 1, 28); w = wide * np.clip(np.minimum(taper[0] + (1 - taper[0]) * np.sqrt(u / 0.35), taper[1] + (1 - taper[1]) * np.sqrt((1 - u) / 0.45)), 0, 1)
        self.marks.append(dict(names=[names] if isinstance(names, str) else list(names), path=np.column_stack([q[:, :3], w]), color=rgb(color), strength=strength))

    def _keep(self, name, meshes, mat, detail=1.0, glow=None, follow=None, mode="sway", phase=0.0, finish=None, bright=1.0, fall=1.0, ground=True):
        """`follow` is (root, reach, amount): how far a point lags behind, growing with distance from the root. Or a function of points."""
        self.pieces.append(dict(name=name, meshes=meshes, mat=mat, detail=detail, glow=glow, follow=follow, mode=mode, phase=phase, finish=finish or {}, bright=bright, ground=ground)); return self.pieces[-1]

    # --- tools ---
    def _blend(self, parts, v):
        """Colors flow into each other where forms meet."""
        d = np.empty((len(parts), len(v))); cs, us = [], []; es = []
        for k, m in enumerate(parts):
            t = kdtree.KDTree(len(m.v))
            for i, p in enumerate(m.v): t.insert(p, i)
            t.balance(); hit = [t.find(p) for p in v]; i = np.array([h[1] for h in hit]); d[k] = [h[2] for h in hit]; cs.append(m.color[i]); us.append(m.u[i]); es.append(m.edge[i])
        w = np.exp(-(d - d.min(0)) / 0.009); w /= w.sum(0); near = d.argmin(0); pick = np.arange(len(v)); return np.einsum("kn,knc->nc", w, np.array(cs)), np.array(us)[near, pick], np.array(es)[near, pick]

    def _cage(self, parts):
        """The other way: the forms' own meshes, joined by cutting, then rounded by subdivision."""
        o = to_object(parts[0])
        for m in parts[1:]:
            other = to_object(m); b = o.modifiers.new("b", "BOOLEAN"); b.operation = "UNION"; b.solver = "EXACT"; b.object = other; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); v, f = arrays(e.to_mesh()); e.to_mesh_clear(); drop(o); drop(other); o = to_object(Mesh(v, f))
        s = o.modifiers.new("s", "SUBSURF"); s.levels = 1; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); v, f = arrays(e.to_mesh()); e.to_mesh_clear(); drop(o); return v, f

    def _hull(self, m):
        b = bmesh.new()
        for p in m.v: b.verts.new(p)
        r = bmesh.ops.convex_hull(b, input=b.verts); bmesh.ops.delete(b, geom=list({g for g in r["geom_interior"] + r["geom_unused"] if isinstance(g, bmesh.types.BMVert)}), context="VERTS"); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=b.faces); b.verts.index_update(); v = np.array([x.co[:] for x in b.verts]); f = np.array([[x.index for x in q.verts] for q in b.faces]); b.free(); c, u, e = carry(m, v); return Mesh(v, f, c, u, e)

    def _finer(self, m, step):
        """Cuts long edges in half, without changing the form."""
        for _ in range(5):
            f = m.f; e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); long = np.linalg.norm(m.v[e[:, 0]] - m.v[e[:, 1]], axis=1) > step
            if not long.any(): break
            keys, back = np.unique(e, axis=0, return_inverse=True); back = back.reshape(-1); cut = np.zeros(len(keys), bool); cut[back[long]] = True; at = np.full(len(keys), -1); at[cut] = len(m.v) + np.arange(cut.sum()); a, b = keys[cut].T; mid = lambda x: np.concatenate([x, (x[a] + x[b]) / 2]); q = at[back].reshape(3, -1).T; out = []
            for (i, j, k), (x, y, z) in zip(f, q):
                c = (x >= 0) + (y >= 0) + (z >= 0)
                if c == 0: out.append((i, j, k))
                elif c == 3: out += [(i, x, z), (x, j, y), (z, y, k), (x, y, z)]
                else:
                    while not (x >= 0 and (c == 1 or y >= 0)): i, j, k, x, y, z = j, k, i, y, z, x
                    out += [(i, x, k), (x, j, k)] if c == 1 else [(x, j, y), (i, x, y), (i, y, k)]
            m = Mesh(mid(m.v), np.array(out), mid(m.color), mid(m.u), mid(m.edge))
        return m

    def _chisel(self, m, size, strength=1.0, lean=1.0):
        """
        Cuts a form into flat planes about `size` wide with crisp edges between them, as one would block out stone. Points are gathered into
        patches that look the same way; each patch gets its best plane; points on a border move to where the planes meet.
        """
        web = Web(m.f, len(m.v)); n = m.normals()
        for _ in range(3): n = unit(web.mean(n) + n)
        count = max(8, int(area(m) / size ** 2 * 1.15)); rng = np.random.default_rng(len(m.v)); x = np.column_stack([m.v / size, n * lean]); pick = [int(rng.integers(len(x)))]; near = ((x - x[pick[0]]) ** 2).sum(1)
        for _ in range(count - 1): i = int(near.argmax()); pick.append(i); near = np.minimum(near, ((x - x[i]) ** 2).sum(1))
        c = x[pick]
        for _ in range(9):
            label = np.concatenate([((part[:, None] - c[None]) ** 2).sum(-1).argmin(1) for part in np.array_split(x, max(1, len(x) * count // 4_000_000))]); size_ = np.maximum(np.bincount(label, minlength=count), 1); c = np.stack([np.bincount(label, x[:, i], count) for i in range(6)], -1) / size_[:, None]; c[:, 3:] = unit(c[:, 3:]) * lean
        # borders without teeth: a point goes with most of its neighbors
        for _ in range(4):
            votes = np.zeros((len(x), 3)); same = np.bincount(web.a, label[web.b] == label[web.a], len(x)) / web.k; loose = np.flatnonzero(same < 0.5); by = {}
            for a, b in zip(web.a, web.b):
                if same[a] < 0.5: by.setdefault(a, []).append(label[b])
            for a in loose: v, k = np.unique(by[a], return_counts=True); label[a] = v[k.argmax()]
        middle = c[:, :3] * size; plane = unit(np.stack([np.bincount(label, n[:, i], count) for i in range(3)], -1)); used = np.unique(label); middle = np.stack([np.bincount(label, m.v[:, i], count) for i in range(3)], -1) / np.maximum(np.bincount(label, minlength=count), 1)[:, None]
        N = plane[label]; d = (N * middle[label]).sum(1); outer = np.einsum("ni,nj->nij", N, N).reshape(-1, 9); A = web.mean(outer).reshape(-1, 3, 3) * web.k[:, None, None] + outer.reshape(-1, 3, 3) * 2; b = web.mean(N * d[:, None]) * web.k[:, None] + N * d[:, None] * 2; e = 0.06 * (web.k + 2)
        v = np.linalg.solve(A + np.eye(3) * e[:, None, None], (b + m.v * e[:, None])[..., None])[..., 0]; go = v - m.v; far = np.linalg.norm(go, axis=1, keepdims=True); go *= np.minimum(1, size * 0.35 / np.maximum(far, 1e-9)); m.v = m.v + go * strength; m.light = None

    # --- finishing ---
    def finish(self, path):
        """Openness from Cycles, the light mesh, and all of it as arrays for `texture.py`."""
        pieces = self.pieces; highs = [m for p in pieces for m in p["meshes"]]; owner = np.array([k for k, p in enumerate(pieces) for _ in p["meshes"]]); high = join(*highs); part = np.repeat(np.arange(len(highs)), [len(m.v) for m in highs]); piece = owner[part]; normals = np.vstack([m.normals() for m in highs])
        # fused skins are thinned out to share what's left of the budget; everything else brought its own light version
        ready = [m.light for m in highs]; left = max(self.budget * 0.25, self.budget - sum(len(m.f) for m in ready if m)); size = np.array([0 if m.light else area(m) ** 0.72 * pieces[k]["detail"] for m, k in zip(highs, owner)]); want = size / max(size.sum(), 1e-9) * left; low = []
        for m, w in zip(highs, want): low.append(m.light if m.light else Mesh(*with_modifier(m, "DECIMATE", ratio=min(1.0, w / len(m.f)), use_collapse_triangulate=True)))
        whole = join(*low); lv, lf = whole.v, whole.f; lpart = np.repeat(np.arange(len(low)), [len(m.v) for m in low]); lpiece = owner[lpart]
        follow, phase, mode = np.zeros(len(lv)), np.zeros(len(lv)), np.zeros(len(lv))
        for k, p in enumerate(pieces):
            s = lpiece == k; phase[s] = p["phase"] % 1; mode[s] = {"sway": 0, "orbit": 0.5, "hover": 1}[p["mode"]]; w = p["follow"]
            if w is not None: follow[s] = np.clip(w(lv[s]) if callable(w) else np.clip(np.linalg.norm(lv[s] - vec(w[0]), axis=1) / w[1], 0, 1) ** 1.4 * w[2], 0, 1)
        ao = self._open(high); count = len(pieces); get = lambda key, base=0.0: np.array([p["finish"].get(key, PRESETS[p["mat"]].get(key, base)) for p in pieces], float); glow = np.zeros(len(high.v))
        for k, p in enumerate(pieces):
            s = piece == k; g = p["glow"] if p["glow"] is not None else PRESETS[p["mat"]].get("glow", 0.0); glow[s] = g if np.isscalar(g) else np.interp(high.u[s], [a for a, _ in g], [b for _, b in g])
        keys = ("rough", "metal", "rim", "clear", "light", "cells", "crack", "edge", "cavity", "gloss", "tight", "line", "loose"); shade, lit = (np.array([rgb(p["finish"].get(x, PRESETS[p["mat"]][x])) for p in pieces]) for x in ("shade", "lit"))
        for m in self.marks: assert all(any(p["name"] == n for p in pieces) for n in m["names"]), m["names"]
        marks = dict(mark_path=np.array([m["path"] for m in self.marks]).reshape(-1, 28, 4), mark_color=np.array([[*m["color"], m["strength"]] for m in self.marks]).reshape(-1, 4), mark_on=np.array([[p["name"] in m["names"] for p in pieces] for m in self.marks]).reshape(-1, count))
        np.savez(path, **marks, slant=self.slant, v=high.v.astype(np.float32), f=high.f.astype(np.int32), n=normals.astype(np.float32), color=np.clip(high.color, 0, 1).astype(np.float32), u=high.u.astype(np.float32), rim_line=high.edge.astype(np.float32), glow=glow.astype(np.float32), ao=ao, piece=piece.astype(np.int16), part=part.astype(np.int16), bright=np.array([p["bright"] for p in pieces]), ground=np.array([p["ground"] for p in pieces]), eye=np.array([p["mat"] == "eye" for p in pieces]), names=np.array([p["name"] for p in pieces]), mats=np.array([p["mat"] for p in pieces]), shade=shade, lit=lit, **{f"p_{k}": get(k) for k in keys},
            lv=lv.astype(np.float32), lf=lf.astype(np.int32), lpart=lpart.astype(np.int16), lpiece=lpiece.astype(np.int16), motion=np.stack([follow, phase, mode], -1).astype(np.float32))
        print(f"SCULPTED {self.id}: {count} pieces, {len(high.f)} faces, light {len(lf)}", flush=True); each = np.bincount(lpiece[lf[:, 0]], minlength=count); print(f"NOTE {self.id}: most of it in " + ", ".join(f"{pieces[k]['name']} {each[k]}" for k in np.argsort(-each)[:9]), flush=True)

    def _open(self, m):
        """How much sky each point sees, 0 to 1, with a floor under it."""
        o = to_object(m, "high"); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = 48; w = s.world or bpy.data.worlds.new("w"); s.world = w; w.light_settings.distance = 0.22; o.data.materials.append(bpy.data.materials.new("m")); o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color_index = 0; o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), bool)); only(o); bpy.ops.object.bake(type="AO", target="VERTEX_COLORS"); c = np.empty(len(m.v) * 4, np.float32); o.data.color_attributes[0].data.foreach_get("color", c); drop(o); return np.clip(c.reshape(-1, 4)[:, 0], 0, 1)
