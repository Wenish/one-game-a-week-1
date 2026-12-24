"""
Builds the arena the matches are played on and bakes its light. Run with Blender:
  blender -b --factory-startup -P scripts/art/arena.py -- <out dir> [picture size] [samples]
Out: arena.glb (one mesh, one set of UVs) and arena-raw.npz (shade, the light the neon throws, and the neon itself), from
which finish.py makes arena-color.webp and arena-glow.webp. Units are the game's: the table is 4 x 2.6, y is up, +z is towards you. In here z is up and y is away.
"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector, noise

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "public/assets"
SIZE = int(args[1]) if len(args) > 1 else 2048
SAMPLES = int(args[2]) if len(args) > 2 else 96
W, D = 4.0, 2.6
MOONS = (-0.95, 0.95)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
scene = bpy.context.scene

def srgb(h):
    return tuple(((c / 255) / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4) for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255)) + (1,)

# --- what it's made of ---
def stone(name, dark, light, edge, rough=0.75, scale=2.2):
    """Hand-painted stone: big tonal patches, brush strokes, worn edges that catch violet, and dark cracks."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out = n["Material Output"]; b = n["Principled BSDF"]
    geo = n.new("ShaderNodeNewGeometry")
    patches = n.new("ShaderNodeTexNoise"); patches.inputs["Scale"].default_value = scale; patches.inputs["Detail"].default_value = 5; patches.inputs["Distortion"].default_value = 0.8
    stretch = n.new("ShaderNodeMapping"); stretch.inputs["Rotation"].default_value = (0.3, 0.2, 0.7); stretch.inputs["Scale"].default_value = (3, 22, 9)
    strokes = n.new("ShaderNodeTexNoise"); strokes.inputs["Scale"].default_value = 1.6; strokes.inputs["Detail"].default_value = 3
    cracks = n.new("ShaderNodeTexVoronoi"); cracks.feature = "DISTANCE_TO_EDGE"; cracks.inputs["Scale"].default_value = 1.7
    warp = n.new("ShaderNodeMixRGB"); warp.inputs[0].default_value = 0.16
    for t in (patches, stretch): l.new(geo.outputs["Position"], t.inputs["Vector"])
    l.new(stretch.outputs[0], strokes.inputs["Vector"])
    l.new(geo.outputs["Position"], warp.inputs[1]); l.new(patches.outputs["Color"], warp.inputs[2]); l.new(warp.outputs[0], cracks.inputs["Vector"])
    tone = n.new("ShaderNodeMath"); tone.operation = "MULTIPLY_ADD"; tone.inputs[1].default_value = 0.6
    l.new(patches.outputs["Fac"], tone.inputs[0])
    part = n.new("ShaderNodeMath"); part.operation = "MULTIPLY"; part.inputs[1].default_value = 0.42; l.new(strokes.outputs["Fac"], part.inputs[0]); l.new(part.outputs[0], tone.inputs[2])
    ramp = n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.36; ramp.color_ramp.elements[1].position = 0.68
    ramp.color_ramp.elements[0].color = srgb(dark); ramp.color_ramp.elements[1].color = srgb(light); l.new(tone.outputs[0], ramp.inputs[0])
    worn = n.new("ShaderNodeValToRGB"); worn.color_ramp.elements[0].position = 0.515; worn.color_ramp.elements[1].position = 0.6; l.new(geo.outputs["Pointiness"], worn.inputs[0])
    mix = n.new("ShaderNodeMixRGB"); mix.inputs[2].default_value = srgb(edge); l.new(worn.outputs[0], mix.inputs[0]); l.new(ramp.outputs[0], mix.inputs[1])
    line = n.new("ShaderNodeValToRGB"); line.color_ramp.elements[0].color = (0.16, 0.16, 0.16, 1); line.color_ramp.elements[1].position = 0.014; l.new(cracks.outputs[0], line.inputs[0])
    dark2 = n.new("ShaderNodeMixRGB"); dark2.blend_type = "MULTIPLY"; dark2.inputs[0].default_value = 0.75; l.new(mix.outputs[0], dark2.inputs[1]); l.new(line.outputs[0], dark2.inputs[2])
    l.new(dark2.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.5; bump.inputs["Distance"].default_value = 0.02
    l.new(tone.outputs[0], bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    return m

def neon(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.01, 0.01, 0.02, 1); b.inputs["Emission Color"].default_value = srgb(color); b.inputs["Emission Strength"].default_value = strength
    return m

FLOOR = stone("floor", 0x1c1730, 0x3d3158, 0x6d5a96)
FRAME = stone("frame", 0x171326, 0x34284c, 0x8a70b8, 0.6, 3.2)
ROCK = stone("rock", 0x110e1e, 0x2f2240, 0x6a4f8c, 0.85, 1.6)
PINK, CYAN, VIOLET = neon("pink", 0xFF2F95, 9), neon("cyan", 0x22E6CE, 9), neon("violet", 0x9A50FF, 6)
CRYSTAL = neon("crystal", 0xFF3FA0, 3.2)

parts = []
def obj(name, bm, material, bevel=0.0, smooth=False):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); me.materials.append(material)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL"); mod.width = bevel; mod.segments = 2; mod.limit_method = "ANGLE"; mod.angle_limit = 0.6
    if smooth: me.shade_smooth()
    parts.append(o); return o

def prism(points, low, high, material, name="prism", bevel=0.012):
    """A flat outline (x, y) pulled up from `low` to `high`."""
    bm = bmesh.new()
    a, b = [bm.verts.new((x, y, low)) for x, y in points], [bm.verts.new((x, y, high)) for x, y in points]
    bm.faces.new(b); bm.faces.new(a[::-1])
    for i in range(len(points)): j = (i + 1) % len(points); bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj(name, bm, material, bevel)

def ring(cx, cy, r0, r1, low, high, material, start=0.0, end=math.tau, steps=72, bevel=0.0):
    """A ring, or an arc of one, with a flat top."""
    full = end - start > math.tau - 1e-3; count = steps if full else max(2, int(steps * (end - start) / math.tau)); bm = bmesh.new(); rows = []
    for i in range(count + (0 if full else 1)):
        a = start + (end - start) * i / count; c, s = math.cos(a), math.sin(a)
        rows.append([bm.verts.new((cx + c * r, cy + s * r, z)) for r, z in ((r0, low), (r0, high), (r1, high), (r1, low))])
    for i in range(count if full else count):
        p, q = rows[i], rows[(i + 1) % len(rows)]
        for k in range(4): bm.faces.new((p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4]))
    if not full: bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj("ring", bm, material, bevel)

def strip(x0, y0, x1, y1, width, z, material, high=0.006):
    d = Vector((x1 - x0, y1 - y0)).normalized(); n = Vector((-d.y, d.x)) * width / 2
    return prism([(x0 + n.x, y0 + n.y), (x0 - n.x, y0 - n.y), (x1 - n.x, y1 - n.y), (x1 + n.x, y1 + n.y)], z - 0.012, z + high, material, "strip", 0)

def octagon(w, d, cut): return [(-w + cut, -d), (w - cut, -d), (w, -d + cut), (w, d - cut), (w - cut, d), (-w + cut, d), (-w, d - cut), (-w, -d + cut)]

# --- the floor: slabs with grooves between them, so the light has something to catch ---
w, d = W / 2, D / 2
prism([(-w, -d), (w, -d), (w, d), (-w, d)], -0.12, -0.012, FRAME, "bed", 0)
bed = 0.0
# the two docks, the middle, and the two courts around the moons are slabs of their own
G = 0.012
for y0, y1 in ((-d + 0.02, -0.80), (0.80, d - 0.02)):
    for x0, x1 in ((-w + 0.02, -1.5), (-1.5, 1.5), (1.5, w - 0.02)):
        prism([(x0 + G, y0 + G), (x1 - G, y0 + G), (x1 - G, y1 - G), (x0 + G, y1 - G)], -0.05, bed, FLOOR, "dock", 0.01)
for x0, x1 in ((-w + 0.02, 0), (0, w - 0.02)):
    prism([(x0 + G, -0.8 + G), (x1 - G, -0.8 + G), (x1 - G, 0.8 - G), (x0 + G, 0.8 - G)], -0.05, bed, FLOOR, "court", 0.01)
# carved circles around both moons and across the middle, thin enough to walk over
for x in MOONS:
    for r, h in ((0.70, 0.004), (0.76, 0.003)): ring(x, 0, r, r + 0.012, -0.01, h, FRAME, bevel=0.002)
    ring(x, 0, 0.40, 0.50, -0.01, 0.016, FRAME, bevel=0.005); ring(x, 0, 0.0001, 0.40, -0.01, 0.008, FRAME)
    for i in range(8):
        a = i * math.tau / 8 + math.tau / 16; ring(x, 0, 0.53, 0.66, -0.01, 0.005, FRAME, a - 0.05, a + 0.05, bevel=0.002)
ring(0, 0, 0.34, 0.35, -0.01, 0.004, FRAME); ring(0, 0, 0.10, 0.12, -0.01, 0.004, FRAME)
for a in range(4): t = a * math.tau / 4 + math.tau / 8; ring(0, 0, 0.14, 0.32, -0.01, 0.004, FRAME, t - 0.12, t + 0.12)
# a thin line of each side's light in front of its dock
for y, m in ((-0.80, CYAN), (0.80, PINK)): strip(-1.42, y, 1.42, y, 0.007, 0.0, m, 0.003)

# --- the frame: a raised rim with neon set into it ---
rim_w, top = 0.10, 0.045
for sign, m in ((-1, CYAN), (1, PINK)):
    y = sign * (d + rim_w / 2 + 0.012)
    prism([(-w - 0.02, y - rim_w / 2), (w + 0.02, y - rim_w / 2), (w + 0.02, y + rim_w / 2), (-w - 0.02, y + rim_w / 2)], -0.14, top, FRAME, "rim", 0.014)
    strip(-w + 0.18, y, w - 0.18, y, 0.022, top, m); strip(-w + 0.1, sign * (d + rim_w + 0.022), w - 0.1, sign * (d + rim_w + 0.022), 0.012, -0.02, m, 0.012)
for sign in (-1, 1):
    x = sign * (w + rim_w / 2 + 0.012)
    prism([(x - rim_w / 2, -d - 0.02), (x + rim_w / 2, -d - 0.02), (x + rim_w / 2, d + 0.02), (x - rim_w / 2, d + 0.02)], -0.14, top, FRAME, "rim", 0.014)
    strip(x, -d + 0.2, x, -0.12, 0.014, top, CYAN); strip(x, 0.12, x, d - 0.2, 0.014, top, PINK)
    for y0 in (-0.62, 0.62): prism([(x - 0.07, y0 - 0.05), (x + 0.07, y0 - 0.05), (x + 0.07, y0 + 0.05), (x - 0.07, y0 + 0.05)], -0.14, top + 0.018, FRAME, "clamp", 0.012)
# corner blocks, with a crystal in each: pink theirs, cyan yours
for sx in (-1, 1):
    for sy, m in ((-1, CYAN), (1, PINK)):
        cx, cy = sx * (w + 0.085), sy * (d + 0.085)
        prism([(cx + x, cy + y) for x, y in octagon(0.15, 0.15, 0.05)], -0.2, 0.10, FRAME, "corner", 0.018)
        prism([(cx + x, cy + y) for x, y in octagon(0.085, 0.085, 0.03)], 0.08, 0.118, m, "light", 0)

# --- the island it stands on, floating in the void ---
def slate(p, seed):
    """How far a rock's surface is from round: layers split off along planes, worn smooth, and small chips."""
    q = p * 1.3 + Vector((seed * 7.1, seed * 3.3, seed)); big = noise.noise(q) + 0.5 * noise.noise(q * 2.1)
    layer = big * 3.2; step = math.floor(layer); t = layer - step; t = t * t * t * (t * (t * 6 - 15) + 10)
    return (step + t) / 3.2 + 0.10 * noise.noise(q * 5.3) + 0.035 * noise.noise(q * 13)
def boulder(cx, cy, cz, sx, sy, sz, seed, material=ROCK, cuts=4, rough=0.3):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=cuts, radius=1)
    for v in bm.verts:
        p = v.co.copy(); k = 1 + rough * slate(p, seed); v.co = Vector((cx + p.x * k * sx, cy + p.y * k * sy, cz + p.z * k * sz))
    return obj("rock", bm, material, smooth=True)
boulder(0, 0.05, -0.75, 2.75, 1.95, 0.62, 1, cuts=5, rough=0.2)
boulder(0.2, 0.1, -1.5, 1.9, 1.3, 0.9, 2, cuts=4)
rocks = [(-2.62, 0.95, -0.2, .42, .5, .34), (-2.75, 0.1, -0.35, .4, .55, .3), (-2.6, -0.85, -0.42, .5, .5, .3), (2.68, 0.75, -0.24, .45, .5, .36), (2.78, -0.2, -0.36, .38, .5, .3), (2.6, -1.05, -0.45, .5, .45, .28),
         (-1.7, 1.72, -0.2, .5, .3, .3), (-0.5, 1.8, -0.25, .55, .3, .26), (0.8, 1.78, -0.2, .5, .3, .3), (1.95, 1.72, -0.12, .45, .35, .38), (-1.2, -1.75, -0.5, .8, .3, .28), (0.9, -1.78, -0.5, .9, .3, .28)]
for i, r in enumerate(rocks): boulder(*r, 10 + i)
def spire(cx, cy, h, r, seed):
    """A worn pillar with a broken top."""
    bm = bmesh.new(); n, rows = 14, []
    for j in range(8):
        t = j / 7; row = []
        for i in range(n):
            a = i * math.tau / n; k = (1 - 0.36 * t) * (1 + 0.34 * slate(Vector((math.cos(a), math.sin(a), t * 2.2)), seed)); z = -0.6 + (h + 0.6) * t + (0.1 * noise.noise(Vector((i * 1.1, seed, 4))) if j == 7 else 0)
            row.append(bm.verts.new((cx + math.cos(a) * r * k, cy + math.sin(a) * r * k, z)))
        rows.append(row)
    top = bm.verts.new((cx, cy, h - 0.03))
    for j in range(7):
        for i in range(n): bm.faces.new((rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i]))
    for i in range(n): bm.faces.new((rows[7][i], rows[7][(i + 1) % n], top))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj("spire", bm, ROCK, smooth=True)
for i, s in enumerate([(-2.75, 1.5, .42, .2), (-2.42, 1.78, .24, .17), (2.7, 1.4, .5, .22), (2.42, 1.75, .3, .16), (3.05, 1.0, .2, .2), (-3.05, 0.9, .16, .2)]): spire(*s, i)
def shard(cx, cy, z, h, r, lean, a, m=CRYSTAL):
    bm = bmesh.new(); axis = Vector((math.cos(a) * lean, math.sin(a) * lean, 1)).normalized(); u = axis.orthogonal().normalized(); v = axis.cross(u); rows = []
    for t, k in ((0, 0.75), (0.68, 1)): rows.append([bm.verts.new(Vector((cx, cy, z)) + axis * h * t + (u * math.cos(i * math.tau / 6) + v * math.sin(i * math.tau / 6)) * r * k) for i in range(6)])
    tip = bm.verts.new(Vector((cx, cy, z)) + axis * h)
    for i in range(6): j = (i + 1) % 6; bm.faces.new((rows[0][i], rows[0][j], rows[1][j], rows[1][i])); bm.faces.new((rows[1][i], rows[1][j], tip))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return obj("shard", bm, m)
for cx, cy, z, k, m in ((-2.5, 1.3, -0.02, 1, CRYSTAL), (2.45, 1.52, 0.0, .9, CRYSTAL), (-0.9, 1.68, -0.08, .55, CRYSTAL), (2.62, 0.3, -0.12, .7, VIOLET), (-2.62, -0.35, -0.16, .7, VIOLET), (2.55, -0.95, -0.2, .6, CYAN), (-2.5, -1.2, -0.2, .6, CYAN)):
    for i in range(5): shard(cx + 0.09 * k * math.cos(i * 2.4) * (i > 0), cy + 0.07 * k * math.sin(i * 2.4) * (i > 0), z, k * (0.34 - i * 0.045), k * (0.05 - i * 0.005), 0.12 + 0.13 * i, i * 2.4, m)

HAZE = stone("haze", 0x1d1638, 0x3f2d62, 0x7a4f9c, 0.9, 0.9)
for i, (x, y, z, k) in enumerate([(-4.6, 3.6, -1.6, 1), (-6.2, 2.2, -2.6, 1.3), (4.5, 4.0, -1.2, 1.1), (6.0, 2.6, -2.2, 1.2), (3.3, 5.6, -2.6, .8), (-2.9, 6.0, -2.4, .8), (-4.4, -1.6, -3.0, .9), (4.5, -1.8, -3.0, .9)]):
    boulder(x, y, z, .95 * k, .8 * k, .42 * k, 40 + i, HAZE, 4, 0.36)
    for j in range(3):
        bm_h = (0.9 - j * 0.24) * k; a = i * 1.3 + j * 2.1
        o = spire(x + math.cos(a) * .42 * k, y + math.sin(a) * .34 * k, z + bm_h + 0.3, .2 * k, 60 + i * 5 + j); o.data.materials[0] = HAZE
        for v in o.data.vertices:
            if v.co.z < z: v.co.z = z
    for j in range(3): shard(x + 0.3 * k * math.cos(j * 2.2 + i), y - 0.35 * k, z + 0.32 * k, k * (0.42 - j * .09), k * .06, .15 + .15 * j, j * 2.4, (CRYSTAL, VIOLET, CRYSTAL, VIOLET)[i % 4])

# --- one mesh, one unwrap ---
bpy.ops.object.select_all(action="DESELECT")
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.convert(target="MESH"); bpy.ops.object.join()
arena = bpy.context.object; arena.name = "arena"
# nobody sees it from below
bm = bmesh.new(); bm.from_mesh(arena.data)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -0.35 or (f.calc_center_median().z < -1.3 and f.calc_center_median().xy.length < 3.4)], context="FACES"); bm.to_mesh(arena.data); bm.free()
# the floor is what's looked at, so it gets most of the picture
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=0.0015); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode="OBJECT")
uv = arena.data.uv_layers.active.data
for poly in arena.data.polygons:
    c = poly.center; up = poly.normal.z > 0.5; k = 0.12 if c.z < -0.011 and abs(c.x) < 2.0 and abs(c.y) < 1.3 else 1.0 if up and c.z > -0.03 and abs(c.x) < 2.3 and abs(c.y) < 1.6 else 0.4
    if k < 1:
        for li in poly.loop_indices: uv[li].uv = uv[li].uv * k
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT")
bpy.ops.uv.pack_islands(margin=0.0015, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
print("ARENA", len(arena.data.vertices), "points", len(arena.data.polygons), "faces")

# --- light, only for the bake: cool sky, pink from behind on the left, cyan from the front on the right ---
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = srgb(0x8A80C0); world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
def area(loc, color, power, size, target=(0, 0, 0)):
    li = bpy.data.lights.new("a", "AREA"); li.color = srgb(color)[:3]; li.energy = power; li.size = size
    o = bpy.data.objects.new("a", li); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); scene.collection.objects.link(o); return o
lights = [area((-3.8, 2.8, 1.5), 0xFF4FAD, 95, 1.4), area((3.8, -2.4, 1.7), 0x40E5D0, 70, 1.4), area((0.4, 0.6, 4.6), 0xD8C4FF, 120, 1.6)]

# --- bake ---
scene.render.engine = "CYCLES"; scene.cycles.device = "CPU"; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = False
scene.render.bake.margin = 6
def bake(name, kind, passes=None):
    img = bpy.data.images.new(name, SIZE, SIZE, float_buffer=True)
    for m in arena.data.materials:
        n = m.node_tree.nodes.new("ShaderNodeTexImage"); n.image = img; m.node_tree.nodes.active = n
    bpy.ops.object.bake(type=kind, **({"pass_filter": passes} if passes else {}))
    return img
import numpy as np
def pixels(img): a = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(a); return a.reshape(SIZE, SIZE, 4)
shade = pixels(bake("shade", "DIFFUSE", {"DIRECT", "INDIRECT", "COLOR"}))
for o in lights: o.hide_render = True
world.node_tree.nodes["Background"].inputs[1].default_value = 0
spill = pixels(bake("spill", "DIFFUSE", {"DIRECT", "INDIRECT", "COLOR"})); lamp = pixels(bake("lamp", "EMIT"))
np.savez_compressed(os.path.join(os.environ.get("ARENA_RAW", OUT), "arena-raw.npz"), shade=shade[..., :3].astype(np.float16), spill=spill[..., :3].astype(np.float16), lamp=lamp[..., :3].astype(np.float16))

# --- out ---
flat = bpy.data.materials.new("arena"); flat.use_nodes = True
arena.data.materials.clear(); arena.data.materials.append(flat)
for p in arena.data.polygons: p.material_index = 0
bpy.ops.object.select_all(action="DESELECT"); arena.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "arena.glb"), use_selection=True, export_materials="NONE", export_animations=False, export_yup=True)
