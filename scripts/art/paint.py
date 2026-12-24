"""
Stages a card's picture and renders it with Cycles: the sculpture, in its planet's world, under the three lights.
`cards.py` paints over the result, and `illustrate.mjs` runs all of it. Runs in Blender 4.2 or later:

  npx tsx scripts/art/sculpt.ts --ply <work>/ply 90 [id...]
  blender -b --factory-startup -P scripts/art/paint.py -- <work> [--part 0/2] [--samples 16] [id...]

It makes <work>/raw/<id>.npz for each card, and skips those that are newer than their .ply, so it can be stopped and
started again. Commons and uncommons are one picture, `framed`. A rare is two: `figure`, cut out so it can stand in
front of its card's frame, and `back`, the world behind it at the size of the card.
"""
import math
import os
import sys
import time
import zlib
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:]; WORK = args.pop(0); PART, PARTS, SAMPLES, only = 0, 1, 16, []
while args:
    a = args.pop(0)
    if a == "--part": PART, PARTS = map(int, args.pop(0).split("/"))
    elif a == "--samples": SAMPLES = int(args.pop(0))
    else: only.append(a)
LINES = [line.split() for line in open(f"{WORK}/cards.txt")]; CARDS = {c: r for c, r, *_ in LINES}
PAINTED = {c for c, _, *more in LINES if more}  # made by scripts/creatures, with light and wear already in their color
TURNS = {"vitrix-heron": -0.85}  # who has a best side. Otherwise it's chance

def rgb(h, k=1.0):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]; return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) * k for x in c)

"""Each planet's stage: its ground, what grows there, and its light. `key` is the only one that isn't pink or cyan."""
WORLDS = {
    "cindra": dict(ground=0x2E1626, rough=0.75, wet=0.0, crack=(0xFF5A2C, 3.0), key=(0xFFD0A0, 1.0), fill=0x7A2A3A, accent=0xFF8A3C, prop="spire", glow=0xFF7A3C),
    "vitrix": dict(ground=0x16264E, rough=0.18, wet=1.0, crack=None, key=(0xD8E8FF, 1.05), fill=0x2A4A9E, accent=0x40E5D0, prop="crystal", glow=0x40E5D0),
    "mosshara": dict(ground=0x1E3230, rough=0.9, wet=0.0, crack=None, key=(0xF4FFC8, 1.3), fill=0x2A5A4A, accent=0xB4FF6A, prop="mushroom", glow=0xB4FF6A),
    "nocthra": dict(ground=0x241A44, rough=0.35, wet=0.4, crack=(0xA66BFF, 1.2), key=(0xE0CCFF, 1.1), fill=0x4A2A7E, accent=0xFF4FAD, prop="shard", glow=0xFF4FAD),
    "cafe": dict(ground=0x4A2A30, rough=0.3, wet=0.5, crack=None, key=(0xFFD8B0, 1.05), fill=0x7A3A4A, accent=0xFFB45E, prop="mug", glow=0xFFB45E),
}

def node(tree, kind, inputs=None, **props):
    n = tree.nodes.new(kind)
    for k, v in props.items(): setattr(n, k, v)
    for k, v in (inputs or {}).items():
        if isinstance(v, bpy.types.NodeSocket): tree.links.new(v, n.inputs[k])
        else: n.inputs[k].default_value = v
    return n
def maths(tree, op, a, b=0.0, c=0.0, clamp=False):
    n = node(tree, "ShaderNodeMath", operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b, c)):
        if isinstance(v, bpy.types.NodeSocket): tree.links.new(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    return n.outputs[0]
def blend(tree, k, a, b, mode="MIX"):
    n = node(tree, "ShaderNodeMix", data_type="RGBA", blend_type=mode)
    for i, v in ((0, k), (6, a), (7, b)):
        if isinstance(v, bpy.types.NodeSocket): tree.links.new(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    return n.outputs[2]
def new_material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t

def painted_skin():
    """For creatures of scripts/creatures: their paint is finished, so it only gets lamps, a little light of its own, and depth where it's clear."""
    m, t = new_material("skin"); attr = lambda n: node(t, "ShaderNodeAttribute", attribute_name=n); col, finish = node(t, "ShaderNodeGamma", {"Color": attr("tint").outputs["Color"], "Gamma": 1.22}), attr("finish"); f = node(t, "ShaderNodeSeparateColor", {0: finish.outputs["Color"]}); glow, rough, metal, rim = f.outputs[0], f.outputs[1], f.outputs[2], finish.outputs["Alpha"]; clear = maths(t, "MULTIPLY", maths(t, "SUBTRACT", rim, 0.6), 2.5, clamp=True); facing = node(t, "ShaderNodeLayerWeight", {"Blend": 0.35}).outputs[1]
    own = maths(t, "ADD", maths(t, "MULTIPLY", glow, 4.2), 0.30); light = blend(t, 1.0, col.outputs["Color"], node(t, "ShaderNodeCombineColor", {0: own, 1: own, 2: own}).outputs[0], "MULTIPLY"); light = blend(t, maths(t, "MULTIPLY", clear, maths(t, "POWER", facing, 2.0)), light, (0.35, 0.75, 1.0, 1))
    p = node(t, "ShaderNodeBsdfPrincipled", {"Base Color": col.outputs["Color"], "Roughness": rough, "Metallic": maths(t, "MULTIPLY", metal, 0.6), "Emission Color": light, "Emission Strength": 1.0, "Coat Weight": maths(t, "MULTIPLY", clear, 0.6), "Coat Roughness": 0.08}); thin = node(t, "ShaderNodeBsdfTransparent", {"Color": (0.45, 0.65, 1, 1)})
    mixed = node(t, "ShaderNodeMixShader", {0: maths(t, "MULTIPLY", clear, maths(t, "MULTIPLY", maths(t, "SUBTRACT", 1.0, facing), 0.42)), 1: p.outputs[0], 2: thin.outputs[0]}); node(t, "ShaderNodeOutputMaterial", {0: mixed.outputs[0]}); return m

def skin(planet):
    """The sculpture's own colors and finish, with the surface of its planet's creatures worked into the soft parts."""
    m, t = new_material("skin"); attr = lambda n: node(t, "ShaderNodeAttribute", attribute_name=n)
    col, finish = attr("tint"), attr("finish"); f = node(t, "ShaderNodeSeparateColor", {0: finish.outputs["Color"]}); glow, rough, metal, rim = f.outputs[0], f.outputs[1], f.outputs[2], finish.outputs["Alpha"]
    place = node(t, "ShaderNodeTexCoord").outputs["Object"]; soft = maths(t, "MULTIPLY", maths(t, "GREATER_THAN", rough, 0.36), maths(t, "LESS_THAN", glow, 0.004)); clear = maths(t, "MULTIPLY", maths(t, "SUBTRACT", rim, 0.6), 2.5, clamp=True)
    big = node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 3.2, "Detail": 5.0, "Distortion": 1.2}).outputs[0]; hair = node(t, "ShaderNodeTexNoise", {"Vector": node(t, "ShaderNodeMapping", {"Vector": place, "Scale": (26, 26, 7)}).outputs[0], "Scale": 1.0, "Detail": 4.0, "Distortion": 1.6}).outputs[0]; pores = node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 34.0, "Detail": 3.0}).outputs[0]
    base = blend(t, maths(t, "MULTIPLY", maths(t, "SMOOTH_MIN", maths(t, "MULTIPLY", maths(t, "SUBTRACT", 0.62, big), 2.6, clamp=True), 1.0, 0.1), maths(t, "MULTIPLY", soft, 0.62)), col.outputs["Color"], (*rgb(0x2A1440), 1))
    base = blend(t, maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "SUBTRACT", hair, 0.52), 3.0, clamp=True), maths(t, "MULTIPLY", soft, 0.5)), base, blend(t, 0.5, col.outputs["Color"], (1, 0.86, 0.8, 1)))
    light = blend(t, 1.0, col.outputs["Color"], node(t, "ShaderNodeCombineColor", {0: glow, 1: glow, 2: glow}).outputs[0], "MULTIPLY"); extra = None
    if planet == "cindra":
        # heat in the cracks of their hide
        cells = node(t, "ShaderNodeTexVoronoi", {"Vector": blend(t, 0.12, place, node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 5.0}).outputs[1]), "Scale": 6.5}, feature="DISTANCE_TO_EDGE").outputs[0]
        extra = (maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "SUBTRACT", 0.03, cells), 34.0, clamp=True), maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.5), 5.0, clamp=True)), 0xFF6A2C, 1.5)
    elif planet == "nocthra":
        dots = node(t, "ShaderNodeTexVoronoi", {"Vector": place, "Scale": 24.0}).outputs[0]; extra = (maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "SUBTRACT", 0.11, dots), 14.0, clamp=True), maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.56), 7.0, clamp=True)), 0xC8A0FF, 1.6)
    elif planet == "vitrix":
        dots = node(t, "ShaderNodeTexVoronoi", {"Vector": place, "Scale": 17.0}).outputs[0]; extra = (maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "SUBTRACT", 0.12, dots), 12.0, clamp=True), maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.58), 7.0, clamp=True)), 0x5FF0FF, 1.1)
    elif planet == "mosshara":
        up = node(t, "ShaderNodeSeparateXYZ", {0: node(t, "ShaderNodeNewGeometry").outputs["Normal"]}).outputs[2]
        base = blend(t, maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "ADD", maths(t, "SUBTRACT", up, 0.75), maths(t, "SUBTRACT", big, 0.42)), 3.0, clamp=True), maths(t, "MULTIPLY", soft, 0.6)), base, (*rgb(0x3E7A3A), 1))
    if extra: light = blend(t, 1.0, light, blend(t, maths(t, "MULTIPLY", extra[0], soft), (0, 0, 0, 1), (*rgb(extra[1], extra[2] / 4.2), 1)), "ADD")
    height = maths(t, "ADD", maths(t, "MULTIPLY", hair, 0.6), maths(t, "MULTIPLY", pores, 0.4)); bump = node(t, "ShaderNodeBump", {"Strength": maths(t, "MULTIPLY", soft, 0.5), "Distance": 0.03, "Height": height}).outputs[0]
    p = node(t, "ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": rough, "Metallic": metal, "Normal": bump, "Emission Color": light, "Emission Strength": 4.2, "Coat Weight": maths(t, "MULTIPLY", clear, 0.8), "Coat Roughness": 0.08, "Subsurface Weight": maths(t, "MULTIPLY", soft, 0.12), "Subsurface Radius": (0.09, 0.04, 0.05), "Sheen Weight": maths(t, "MULTIPLY", soft, 0.25)})
    # clear flesh lets the light through
    thin = node(t, "ShaderNodeBsdfTransparent", {"Color": (0.55, 0.8, 1, 1)}); inside = node(t, "ShaderNodeEmission", {"Color": blend(t, 0.35, col.outputs["Color"], (0.1, 0.9, 1, 1)), "Strength": maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.42), 2.2, clamp=True)}); facing = node(t, "ShaderNodeLayerWeight", {"Blend": 0.42}).outputs[1]
    ghost = node(t, "ShaderNodeMixShader", {0: 0.62, 1: thin.outputs[0], 2: node(t, "ShaderNodeAddShader", {0: p.outputs[0], 1: inside.outputs[0]}).outputs[0]})
    mixed = node(t, "ShaderNodeMixShader", {0: maths(t, "MULTIPLY", clear, maths(t, "SUBTRACT", 1.0, facing)), 1: p.outputs[0], 2: ghost.outputs[0]}); node(t, "ShaderNodeOutputMaterial", {0: mixed.outputs[0]}); return m

def stone(world, name="stone"):
    m, t = new_material(name); place = node(t, "ShaderNodeTexCoord").outputs["Object"]; big = node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 1.7, "Detail": 8.0, "Distortion": 0.8}).outputs[0]; fine = node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 11.0, "Detail": 6.0}).outputs[0]
    c = world["ground"]; base = blend(t, maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.35), 2.6, clamp=True), (*rgb(c, 0.4), 1), (*rgb(c, 1.9), 1)); light = (0, 0, 0, 1); strength = 0.0
    if world["crack"]:
        cells = node(t, "ShaderNodeTexVoronoi", {"Vector": blend(t, 0.2, place, node(t, "ShaderNodeTexNoise", {"Vector": place, "Scale": 2.5}).outputs[1]), "Scale": 1.9}, feature="DISTANCE_TO_EDGE").outputs[0]
        k = maths(t, "MULTIPLY", maths(t, "MULTIPLY", maths(t, "SUBTRACT", 0.028, cells), 40.0, clamp=True), maths(t, "MULTIPLY", maths(t, "SUBTRACT", big, 0.47), 6.0, clamp=True)); light = blend(t, k, (0, 0, 0, 1), (*rgb(world["crack"][0]), 1)); strength = world["crack"][1]
    bump = node(t, "ShaderNodeBump", {"Strength": 0.6, "Distance": 0.12, "Height": maths(t, "ADD", big, maths(t, "MULTIPLY", fine, 0.35))}).outputs[0]
    p = node(t, "ShaderNodeBsdfPrincipled", {"Base Color": base, "Roughness": maths(t, "ADD", world["rough"] - 0.2, maths(t, "MULTIPLY", fine, 0.4)), "Normal": bump, "Emission Color": light, "Emission Strength": strength, "Coat Weight": world["wet"] * 0.6, "Coat Roughness": 0.12}); node(t, "ShaderNodeOutputMaterial", {0: p.outputs[0]}); return m
def plain(color, rough=0.5, metal=0.0, glow=0.0, name="plain"):
    m, t = new_material(name); p = node(t, "ShaderNodeBsdfPrincipled", {"Base Color": (*rgb(color), 1), "Roughness": rough, "Metallic": metal, "Emission Color": (*rgb(color), 1), "Emission Strength": glow}); node(t, "ShaderNodeOutputMaterial", {0: p.outputs[0]}); return m

def load(path):
    """Reads what sculpt.ts wrote. The game's y is up; here it's z."""
    data = open(path, "rb").read(); end = data.index(b"end_header\n") + 11; head = data[:end].decode(); n = int(head.split("element vertex ")[1].split()[0]); f = int(head.split("element face ")[1].split()[0])
    v = np.frombuffer(data, "<f4", n * 14, end).reshape(n, 14); faces = np.frombuffer(data, np.dtype([("n", "u1"), ("i", "<i4", 3)]), f, end + n * 56)["i"]
    me = bpy.data.meshes.new("figure"); me.vertices.add(n); me.vertices.foreach_set("co", np.column_stack([v[:, 0], -v[:, 2], v[:, 1]]).ravel()); me.loops.add(f * 3); me.loops.foreach_set("vertex_index", faces.ravel()); me.polygons.add(f); me.polygons.foreach_set("loop_start", np.arange(f, dtype=np.int32) * 3); me.polygons.foreach_set("use_smooth", np.ones(f, bool)); me.update()
    me.normals_split_custom_set_from_vertices(np.column_stack([v[:, 3], -v[:, 5], v[:, 4]]))
    lin = np.where(v[:, 6:9] <= 0.04045, v[:, 6:9] / 12.92, ((v[:, 6:9] + 0.055) / 1.055) ** 2.4)
    for name, a in (("tint", np.column_stack([lin, v[:, 9]])), ("finish", v[:, 10:14])): me.attributes.new(name, "FLOAT_COLOR", "POINT").data.foreach_set("color", a.astype(np.float32).ravel())
    ob = bpy.data.objects.new("figure", me); bpy.context.collection.objects.link(ob); return ob, np.column_stack([v[:, 0], -v[:, 2], v[:, 1]])

def add(kind, name, material, at, size, turn=(0, 0, 0), rough=0.0, rng=None, **options):
    getattr(bpy.ops.mesh, kind)(location=at, rotation=turn, **options); o = bpy.context.object; o.name = name; o.scale = size; o.data.materials.append(material)
    if rough:
        t = bpy.data.textures.new(name, "CLOUDS"); t.noise_scale = 0.55; t.noise_depth = 3; e = bpy.data.objects.new("seed", None); e.location = rng.random(3) * 40; bpy.context.collection.objects.link(e); d = o.modifiers.new("rough", "DISPLACE"); d.texture = t; d.strength = rough; d.mid_level = 0.5; d.texture_coords = "OBJECT"; d.texture_coords_object = e
    for p in o.data.polygons: p.use_smooth = True
    return o

def ground(planet, world, rng, rock):
    """An uneven floor that rises at the back, with the planet's own things on it."""
    xs = np.linspace(-7, 7, 180); ys = np.linspace(-3.2, 11, 180); x, y = np.meshgrid(xs, ys); s = rng.random(6) * 6.28; flat = np.clip((np.hypot(x, y) - 0.7) / 1.6, 0, 1); wave = np.sin(x * 1.3 + s[0]) * np.sin(y * 1.1 + s[1]) * 0.22 + np.sin(x * 2.9 + s[2] + y) * np.sin(y * 2.3 + s[3]) * 0.1 + np.sin(x * 6.1 + s[4]) * np.sin(y * 5.3 + s[5]) * 0.035
    amount = {"vitrix": 0.35, "cafe": 0.0, "nocthra": 0.8}.get(planet, 1.0); z = wave * flat * amount + np.clip(y - 3, 0, 9) * 0.05 * (planet != "cafe") - 0.01
    me = bpy.data.meshes.new("ground"); n = len(xs); i = np.arange((n - 1) * (n - 1)); i = i + i // (n - 1); me.from_pydata(np.column_stack([x.ravel(), y.ravel(), z.ravel()]).tolist(), [], np.column_stack([i, i + 1, i + n + 1, i + n]).tolist()); me.update(); o = bpy.data.objects.new("ground", me); bpy.context.collection.objects.link(o); me.materials.append(rock)
    for p in me.polygons: p.use_smooth = True
    def thing(x, y, s, near=False):
        kind = world["prop"]
        if kind == "spire":
            add("primitive_ico_sphere_add", "spire", rock, (x, y, s * (0.05 if near else 0.5)), (0.34 * s, 0.3 * s, 0.24 * s) if near else (0.26 * s, 0.24 * s, 0.95 * s), (rng.normal() * 0.14, rng.normal() * 0.14, 0), 0.5, rng, subdivisions=5, radius=1)
            if rng.random() < 0.5: add("primitive_ico_sphere_add", "ember", plain(world["glow"], glow=3.5), (x + 0.3 * s, y - 0.2 * s, 0.12), (0.05 * s, 0.05 * s, 0.09 * s), subdivisions=2, radius=1)
        elif kind == "crystal":
            c = [0x2A5FB8, 0x3AC8D8, 0x6A4FD8][rng.integers(3)]; m = plain(c, 0.12, 0.0, 0.28)
            for _ in range(rng.integers(2, 5)):
                h = s * (0.4 + rng.random() * 0.9); add("primitive_cone_add", "crystal", m, (x + rng.normal() * 0.16 * s, y + rng.normal() * 0.1 * s, h * 0.42), (0.13 * s, 0.13 * s, h * 0.5), (rng.normal() * 0.25, rng.normal() * 0.3, rng.random() * 6), vertices=6, radius1=1, radius2=0.55, depth=2)
        elif kind == "mushroom":
            c = [0x8A3A6A, 0x3A7A5A, 0xB8643C][rng.integers(3)]; h = s * (0.5 + rng.random() * 0.7); lean = rng.normal() * 0.12
            add("primitive_cylinder_add", "stem", plain(0xA898A8, 0.7), (x, y, h * 0.45), (0.06 * s, 0.06 * s, h * 0.5), (0, lean, 0), vertices=20, radius=1, depth=2); add("primitive_uv_sphere_add", "cap", plain(c, 0.45), (x + lean * h, y, h), (0.3 * s, 0.3 * s, 0.17 * s), (0, lean, 0), 0.12, rng, segments=32, ring_count=18, radius=1); add("primitive_torus_add", "gills", plain(world["glow"], glow=2.2), (x + lean * h, y, h - 0.03 * s), (0.2 * s, 0.2 * s, 0.1 * s), (0, lean, 0), major_radius=1, minor_radius=0.12)
        elif kind == "shard":
            up = 0.5 + rng.random() * 1.5; add("primitive_ico_sphere_add", "shard", rock, (x, y, up * s), (0.32 * s, 0.26 * s, 0.4 * s), tuple(rng.random(3) * 6), 0.6, rng, subdivisions=4, radius=1)
            if rng.random() < 0.5: add("primitive_cone_add", "crystal", plain([0xFF4FAD, 0xA66BFF][rng.integers(2)], 0.2, glow=1.5), (x, y, up * s + 0.42 * s), (0.07 * s, 0.07 * s, 0.16 * s), (rng.normal() * 0.3, rng.normal() * 0.3, 0), vertices=6, radius1=1, radius2=0.2, depth=2)
        else:
            c = [0xC8406A, 0x2A8E94, 0x6A4FA8, 0xC8783C][rng.integers(4)]; m = plain(c, 0.25); k = s * 0.5
            if rng.random() < 0.55:
                add("primitive_cylinder_add", "mug", m, (x, y, 0.24 * k), (0.2 * k, 0.2 * k, 0.24 * k), vertices=40, radius=1, depth=2); add("primitive_torus_add", "handle", m, (x + 0.22 * k, y, 0.25 * k), (0.13 * k, 0.13 * k, 0.13 * k), (math.pi / 2, 0, 0), major_radius=1, minor_radius=0.22)
            else:
                add("primitive_cylinder_add", "jar", plain(c, 0.1), (x, y, 0.4 * k), (0.17 * k, 0.17 * k, 0.4 * k), vertices=40, radius=1, depth=2); add("primitive_uv_sphere_add", "bulb", plain(world["glow"], glow=4), (x, y, 0.95 * k), (0.1 * k, 0.1 * k, 0.1 * k), radius=1)
    for _ in range(11):
        a = rng.uniform(-1, 1); y = rng.uniform(1.6, 7.5); thing(a * (1.0 + y * 0.55) + math.copysign(0.75, a), y, rng.uniform(0.7, 1.5) * (1 + y * 0.12))
    # two dark things in front, out of focus, that frame it
    for side in (-1, 1): thing(side * rng.uniform(0.95, 1.25), -0.75 - rng.random() * 0.3, rng.uniform(0.35, 0.6), True)

def lights(world, turn, strength=1.0):
    """The three lights of every picture, seen from the camera: the key from above, pink from the left, cyan from the right."""
    def area(name, at, size, color, power):
        d = bpy.data.lights.new(name, "AREA"); d.size = size; d.energy = power * strength; d.color = rgb(color); o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o)
        o.location = Matrix.Rotation(turn, 3, "Z") @ Vector(at); o.rotation_euler = (Vector((0, 0, 0.55)) - o.location).to_track_quat("-Z", "Y").to_euler()
    area("key", (-1.3, -1.9, 2.8), 0.9, world["key"][0], 82 * world["key"][1]); area("pink", (-2.4, 1.5, 1.1), 0.9, 0xFF3F9E, 150); area("cyan", (2.4, 1.4, 1.3), 0.9, 0x2FE0D8, 130); area("crown", (0.2, 2.3, 3.0), 1.6, world["accent"], 80); area("fill", (1.6, -2.6, 0.5), 2.5, world["fill"], 26)
    w = bpy.data.worlds.new("world"); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (*rgb(world["fill"]), 1); bg.inputs[1].default_value = 0.22

def shoot(path, w, h, samples):
    """Renders to linear color with alpha, and how far away each point is."""
    s = bpy.context.scene; r = s.render; r.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.cycles.max_bounces = 5; s.cycles.transparent_max_bounces = 12; s.cycles.sample_clamp_indirect = 4; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.03
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = True; r.threads_mode = "FIXED"; r.threads = max(2, ((os.cpu_count() or 4) - 2) // PARTS); s.view_settings.view_transform = "Raw"; bpy.context.view_layer.use_pass_z = True
    r.image_settings.file_format = "OPEN_EXR_MULTILAYER"; r.image_settings.color_depth = "16"; r.filepath = path; bpy.ops.render.render(write_still=True)
    import OpenImageIO as oiio
    f = oiio.ImageInput.open(path); spec = f.spec(); px = np.asarray(f.read_image(oiio.FLOAT)).reshape(spec.height, spec.width, spec.nchannels); names = list(spec.channelnames); f.close(); os.remove(path)
    pick = lambda end: px[..., next(i for i, n in enumerate(names) if n.endswith(end))]
    return np.dstack([pick(f"Combined.{c}") for c in "RGBA"]).astype(np.float16), pick("Depth.Z" if any(n.endswith("Depth.Z") for n in names) else ".Z").astype(np.float16) if any(n.endswith(".Z") for n in names) else pick("Depth.V").astype(np.float16)

def camera(points, turn, pitch, fill, aspect, shift=(0, 0)):
    """Far enough away that the figure takes up `fill` of the picture."""
    d = bpy.data.cameras.new("camera"); o = bpy.data.objects.new("camera", d); bpy.context.collection.objects.link(o); s = bpy.context.scene; s.camera = o; d.sensor_fit = "VERTICAL"; d.sensor_height = 24; d.lens = 12 / math.tan(math.radians(15))
    toward = Matrix.Rotation(turn, 3, "Z") @ Vector((0, -math.cos(pitch), math.sin(pitch))); rot = (-toward).to_track_quat("-Z", "Y").to_matrix(); local = points @ np.array(rot); lo, hi = local.min(0), local.max(0); tall, wide = hi[1] - lo[1], hi[0] - lo[0]
    half = math.tan(math.radians(15)); dist = max(tall / fill, wide / (fill * 1.04 * aspect)) / 2 / half + hi[2] * 0.6; middle = rot @ Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, 0)); o.location = middle + toward * dist; o.rotation_euler = rot.to_euler(); d.shift_x, d.shift_y = shift
    d.dof.use_dof = True; d.dof.focus_distance = dist - hi[2] * 0.5; d.dof.aperture_fstop = 1.1 / max(dist / 3, 0.6); return dist

todo = [c for c in (only or CARDS) if c in CARDS and os.path.exists(f"{WORK}/ply/{c}.ply")]; todo = todo[PART::PARTS]; os.makedirs(f"{WORK}/raw", exist_ok=True)
for card in todo:
    out = f"{WORK}/raw/{card}.npz"; source = f"{WORK}/ply/{card}.ply"
    if os.path.exists(out) and os.path.getmtime(out) > max(os.path.getmtime(source), 0 if not only else 9e9): continue
    began = time.time(); planet = card.split("-")[0]; world = WORLDS[planet]; rng = np.random.default_rng(zlib.crc32(card.encode())); result = {}
    turn = rng.choice([-1, 1]) * rng.uniform(0.22, 0.5); pitch = rng.uniform(0.04, 0.16); turn = TURNS.get(card, turn); tag = f"{WORK}/raw/{card}-{os.getpid()}.exr"
    for kind in (["framed"] if CARDS[card] == "framed" else ["figure", "back"]):
        bpy.ops.wm.read_factory_settings(use_empty=True) if False else [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; bpy.data.orphans_purge(do_recursive=True)
        ob, points = load(source); ob.data.materials.append(painted_skin() if card in PAINTED else skin(planet))
        if card.endswith(tuple(f"-e{i}" for i in range(1, 5))): pitch = 0.05
        if kind == "framed":
            camera(points, turn, pitch, 0.83, 640 / 527, (0, -0.035)); lights(world, turn); ground(planet, world, rng, stone(world)); size = (640, 527)
        elif kind == "figure":
            camera(points, turn * 0.7, 0.12, 0.88, 1.0); bpy.context.scene.camera.data.dof.use_dof = False; lights(world, turn * 0.7); size = (560, 560)
        else:
            camera(points, turn, 0.10, 0.5, 450 / 624, (0, -0.16)); bpy.data.objects.remove(ob); lights(world, turn); ground(planet, world, rng, stone(world)); size = (450, 624)
        image, depth = shoot(tag, *size, SAMPLES if kind != "back" else max(8, SAMPLES // 2)); result[kind] = image; result[f"{kind}_z"] = depth
    result["turn"] = turn; np.savez_compressed(out + ".tmp.npz", **result); os.replace(out + ".tmp.npz", out); print(f"PAINT {card} {time.time() - began:.1f}s", flush=True)
