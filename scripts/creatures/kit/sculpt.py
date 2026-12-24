"""
The sculptor. A roster file gets a `Creature` and gives it pieces. The blocks of the pieces *are* the model in the game; a copy with the same form
but many points holds the paint. Runs in Blender, without a window. Everything is seeded, so the same file always gives the same creature.
"""
import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from .materials import PRESETS
from .shape import Mesh, hewn, ramp, rgb, spline, unit, vec

def to_object(m, name="piece"):
    me = bpy.data.meshes.new(name); me.vertices.add(len(m.v)); me.vertices.foreach_set("co", m.v.astype(np.float32).ravel()); me.loops.add(len(m.f) * 3); me.loops.foreach_set("vertex_index", m.f.astype(np.int32).ravel()); me.polygons.add(len(m.f)); me.polygons.foreach_set("loop_start", np.arange(len(m.f), dtype=np.int32) * 3); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def only(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def drop(o): me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
def join(meshes):
    at = np.cumsum([0] + [len(m.v) for m in meshes]); return Mesh(np.vstack([m.v for m in meshes]), np.vstack([m.f + k for m, k in zip(meshes, at)]), 0, np.concatenate([m.u for m in meshes]), np.concatenate([m.edge for m in meshes]))

def weld(m, near=2e-4):
    """One point for each place, no triangles without size, and no points without triangles: stray points would show up in the paint."""
    _, first, to = np.unique(np.round(m.v / near).astype(np.int64), axis=0, return_index=True, return_inverse=True); f = to.reshape(-1)[m.f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]; used = np.unique(f); at = np.full(len(first), -1); at[used] = np.arange(len(used)); i = first[used]
    out = Mesh(m.v[i], at[f], m.color, m.u[i], m.edge[i]); return out

def flat(parts):
    """Blocks out of lists in lists, however deep: `tuft` and `leg` give back several."""
    return [m for g in parts for m in (flat(g) if isinstance(g, (list, tuple)) else [g])]

class Creature:
    def __init__(self, id, seed=0):
        self.id, self.pieces, self.rng, self.marks = id, [], np.random.default_rng(seed), []
        self.slant = 1.0  # how far the painted light comes from its left; 0 for creatures that are seen from the side

    # --- making pieces ---
    def add(self, name, *parts, mat="hide", rough=0.09, fine=0.012, **more):
        """Puts blocks into the creature. They may push into each other: the painter inks where they meet. `rough` is how unevenly they are cut."""
        light = []
        for m in flat(parts): light.append(weld(hewn((self._hull(m) if m.hull else m).outward(), 0 if mat in ("eye", "crystal") else rough, self.rng)))
        return self._keep(name, [weld(self._finer(m, fine)) for m in light], light, mat, **more)

    def mark(self, names, path, wide, color, strength=0.9, taper=(0.15, 0.1)):
        """
        One deliberate stroke of the brush, where an artist would put it: shine that runs down a glaze, a plane of light on a neck. `path` runs
        near the surface and is laid onto it, `wide` is half its width, `taper` how wide it still is at its start and end, `names` the pieces it may touch.
        """
        q = spline(path, 28); u = np.linspace(0, 1, 28); w = wide * np.clip(np.minimum(taper[0] + (1 - taper[0]) * np.sqrt(u / 0.35), taper[1] + (1 - taper[1]) * np.sqrt((1 - u) / 0.45)), 0, 1)
        self.marks.append(dict(names=[names] if isinstance(names, str) else list(names), path=np.column_stack([q[:, :3], w]), color=rgb(color), strength=strength))

    def _keep(self, name, meshes, light, mat, glow=None, follow=None, mode="sway", phase=0.0, finish=None, bright=1.0, fall=1.0, ground=True):
        """`follow` is (root, reach, amount): how far a point lags behind, growing with distance from the root. Or a function of points."""
        self.pieces.append(dict(name=name, meshes=meshes, light=light, mat=mat, glow=glow, follow=follow, mode=mode, phase=phase, finish=finish or {}, bright=bright, ground=ground)); return self.pieces[-1]

    # --- tools ---
    def _hull(self, m):
        b = bmesh.new()
        for p in m.v: b.verts.new(p)
        r = bmesh.ops.convex_hull(b, input=b.verts); bmesh.ops.delete(b, geom=list({g for g in r["geom_interior"] + r["geom_unused"] if isinstance(g, bmesh.types.BMVert)}), context="VERTS"); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.triangulate(b, faces=b.faces); b.verts.index_update(); v = np.array([x.co[:] for x in b.verts]); f = np.array([[x.index for x in q.verts] for q in b.faces]); b.free(); return Mesh(v, f, m.color, m.u[((v[:, None] - m.v[None]) ** 2).sum(-1).argmin(1)])

    def _finer(self, m, step):
        """Cuts long edges in half, without changing the form."""
        for _ in range(5):
            f = m.f; e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); long = np.linalg.norm(m.v[e[:, 0]] - m.v[e[:, 1]], axis=1) > step
            if not long.any(): break
            keys, back = np.unique(e, axis=0, return_inverse=True); back = back.reshape(-1); cut = np.zeros(len(keys), bool); cut[back[long]] = True; at = np.full(len(keys), -1); at[cut] = len(m.v) + np.arange(cut.sum()); a, b = keys[cut].T; mid = lambda x: np.concatenate([x, (x[a] + x[b]) / 2]); q = at[back].reshape(3, -1).T; out = []
            for (i, j, k), (x, y, z) in zip(f, q):
                c = int(x >= 0) + int(y >= 0) + int(z >= 0)
                if c == 0: out.append((i, j, k))
                elif c == 3: out += [(i, x, z), (x, j, y), (z, y, k), (x, y, z)]
                else:
                    while not (x >= 0 and (c == 1 or y >= 0)): i, j, k, x, y, z = j, k, i, y, z, x
                    out += [(i, x, k), (x, j, k)] if c == 1 else [(x, j, y), (i, x, y), (i, y, k)]
            m = Mesh(mid(m.v), np.array(out), m.color, mid(m.u), mid(m.edge))
        return m

    # --- finishing ---
    def finish(self, path):
        """Openness from Cycles, the blocks themselves, and all of it as arrays for `texture.py`."""
        pieces = self.pieces; highs = [m for p in pieces for m in p["meshes"]]; owner = np.array([k for k, p in enumerate(pieces) for _ in p["meshes"]]); high = join(highs); part = np.repeat(np.arange(len(highs)), [len(m.v) for m in highs]); piece = owner[part]; normals = np.vstack([m.normals() for m in highs])
        low = [m for p in pieces for m in p["light"]]
        whole = join(low); lv, lf = whole.v, whole.f; lpart = np.repeat(np.arange(len(low)), [len(m.v) for m in low]); lpiece = owner[lpart]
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
        np.savez(path, **marks, slant=self.slant, v=high.v.astype(np.float32), f=high.f.astype(np.int32), n=normals.astype(np.float32), color=np.clip(np.vstack([ramp(m.color, m.u) for m in highs]), 0, 1).astype(np.float32), u=high.u.astype(np.float32), rim_line=high.edge.astype(np.float32), glow=glow.astype(np.float32), ao=ao, piece=piece.astype(np.int16), part=part.astype(np.int16), bright=np.array([p["bright"] for p in pieces]), ground=np.array([p["ground"] for p in pieces]), eye=np.array([p["mat"] == "eye" for p in pieces]), names=np.array([p["name"] for p in pieces]), mats=np.array([p["mat"] for p in pieces]), shade=shade, lit=lit, **{f"p_{k}": get(k) for k in keys},
            lv=lv.astype(np.float32), lf=lf.astype(np.int32), lpart=lpart.astype(np.int16), lpiece=lpiece.astype(np.int16), motion=np.stack([follow, phase, mode], -1).astype(np.float32))
        print(f"SCULPTED {self.id}: {count} pieces, {len(lf)} triangles", flush=True)

    def _open(self, m, rays=56, reach=0.30):
        """How much sky each point sees, 0 to 1. Rays start just above the surface, and what is right behind a face doesn't count."""
        tree = BVHTree.FromPolygons(m.v.tolist(), m.f.tolist()); n = m.normals(); i = np.arange(rays) + 0.5; h = np.sqrt(i / rays); a = np.pi * (1 + 5 ** 0.5) * i; local = np.stack([np.cos(a) * h, np.sin(a) * h, np.sqrt(1 - h * h)], -1); out = np.zeros(len(m.v), np.float32); x = unit(np.cross(n, np.where(np.abs(n[:, 1:2]) < 0.9, [[0.0, 1.0, 0.0]], [[1.0, 0.0, 0.0]]))); y = np.cross(n, x)
        for k in range(len(m.v)):
            d = local[:, :1] * x[k] + local[:, 1:2] * y[k] + local[:, 2:] * n[k]; o = Vector(m.v[k] + n[k] * 0.004); free = 0.0
            for q in d.tolist(): far = tree.ray_cast(o, Vector(q), reach)[3]; free += 1.0 if far is None else (far / reach) ** 0.7
            out[k] = free / rays
        return out
