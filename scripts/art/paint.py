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
STEP = {c: int(step) for c, _, step, *_ in LINES}
PAINTED = {c for c, _, _, *more in LINES if more}  # made by scripts/creatures, with light and wear already in their color
TURNS = {"vitrix-heron": -0.85}  # who has a best side. Otherwise it's chance

def rgb(h, k=1.0):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]; return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) * k for x in c)

"""Each planet's light. `key` is the only one that isn't pink or cyan. The stages are in scripts/creatures/sets.py."""
WORLDS = {
    "cindra": dict(key=(0xFFD0A0, 1.0), fill=0x7A2A3A, accent=0xFF8A3C),
    "vitrix": dict(key=(0xD8E8FF, 1.05), fill=0x2A4A9E, accent=0x40E5D0),
    "mosshara": dict(key=(0xF4FFC8, 1.3), fill=0x2A5A4A, accent=0xB4FF6A),
    "nocthra": dict(key=(0xE0CCFF, 1.1), fill=0x4A2A7E, accent=0xFF4FAD),
    "cafe": dict(key=(0xFFD8B0, 1.05), fill=0x7A3A4A, accent=0xFFB45E),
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

def painted_skin(own_light=0.80, lamps=0.45):
    """For creatures of scripts/creatures: their paint is finished, so it only gets lamps, a little light of its own, and depth where it's clear."""
    m, t = new_material("skin"); attr = lambda n: node(t, "ShaderNodeAttribute", attribute_name=n); col, finish = node(t, "ShaderNodeGamma", {"Color": attr("tint").outputs["Color"], "Gamma": 1.22}), attr("finish"); f = node(t, "ShaderNodeSeparateColor", {0: finish.outputs["Color"]}); glow, rough, metal, rim = f.outputs[0], f.outputs[1], f.outputs[2], finish.outputs["Alpha"]; clear = maths(t, "MULTIPLY", maths(t, "SUBTRACT", rim, 0.6), 2.5, clamp=True); facing = node(t, "ShaderNodeLayerWeight", {"Blend": 0.35}).outputs[1]
    own = maths(t, "ADD", maths(t, "MULTIPLY", glow, 4.2), own_light); light = blend(t, 1.0, col.outputs["Color"], node(t, "ShaderNodeCombineColor", {0: own, 1: own, 2: own}).outputs[0], "MULTIPLY"); light = blend(t, maths(t, "MULTIPLY", clear, maths(t, "POWER", facing, 2.0)), light, (0.35, 0.75, 1.0, 1))
    p = node(t, "ShaderNodeBsdfPrincipled", {"Base Color": blend(t, 1 - lamps, col.outputs["Color"], (0, 0, 0, 1)), "Roughness": rough, "Metallic": maths(t, "MULTIPLY", metal, 0.6), "Emission Color": light, "Emission Strength": 1.0, "Coat Weight": maths(t, "MULTIPLY", clear, 0.12), "Coat Roughness": 0.3, "Specular IOR Level": 0.15}); thin = node(t, "ShaderNodeBsdfTransparent", {"Color": (0.45, 0.65, 1, 1)})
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

def load(path):
    """Reads what sculpt.ts wrote. The game's y is up; here it's z."""
    data = open(path, "rb").read(); end = data.index(b"end_header\n") + 11; head = data[:end].decode(); n = int(head.split("element vertex ")[1].split()[0]); f = int(head.split("element face ")[1].split()[0])
    v = np.frombuffer(data, "<f4", n * 14, end).reshape(n, 14); faces = np.frombuffer(data, np.dtype([("n", "u1"), ("i", "<i4", 3)]), f, end + n * 56)["i"]
    me = bpy.data.meshes.new("figure"); me.vertices.add(n); me.vertices.foreach_set("co", np.column_stack([v[:, 0], -v[:, 2], v[:, 1]]).ravel()); me.loops.add(f * 3); me.loops.foreach_set("vertex_index", faces.ravel()); me.polygons.add(f); me.polygons.foreach_set("loop_start", np.arange(f, dtype=np.int32) * 3); me.polygons.foreach_set("use_smooth", np.ones(f, bool)); me.update()
    me.normals_split_custom_set_from_vertices(np.column_stack([v[:, 3], -v[:, 5], v[:, 4]]))
    lin = np.where(v[:, 6:9] <= 0.04045, v[:, 6:9] / 12.92, ((v[:, 6:9] + 0.055) / 1.055) ** 2.4)
    for name, a in (("tint", np.column_stack([lin, v[:, 9]])), ("finish", v[:, 10:14])): me.attributes.new(name, "FLOAT_COLOR", "POINT").data.foreach_set("color", a.astype(np.float32).ravel())
    ob = bpy.data.objects.new("figure", me); bpy.context.collection.objects.link(ob); return ob, np.column_stack([v[:, 0], -v[:, 2], v[:, 1]])

def stage(planet, step, turn, mirror):
    """The world behind the figure, made by scripts/creatures/sets.py. It turns with the camera, so its middle always stays free."""
    ob, _ = load(f"{WORK}/ply/set-{planet}-{step}.ply"); ob.name = "stage"; ob.scale = (2 * mirror, 2, 2); ob.rotation_euler = (0, 0, turn); m = painted_skin(0.80, 0.16); ob.data.materials.append(m); return ob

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
    d.dof.use_dof = True; d.dof.focus_distance = dist - hi[2] * 0.5; d.dof.aperture_fstop = 5.0 / max(dist / 3, 0.6); return dist

todo = [c for c in (only or CARDS) if c in CARDS and os.path.exists(f"{WORK}/ply/{c}.ply")]; todo = todo[PART::PARTS]; os.makedirs(f"{WORK}/raw", exist_ok=True)
for card in todo:
    out = f"{WORK}/raw/{card}.npz"; source = f"{WORK}/ply/{card}.ply"
    if os.path.exists(out) and os.path.getmtime(out) > max(os.path.getmtime(source), 0 if not only else 9e9): continue
    began = time.time(); planet = card.split("-")[0]; world = WORLDS[planet]; rng = np.random.default_rng(zlib.crc32(card.encode())); result = {}
    turn = rng.choice([-1, 1]) * rng.uniform(0.22, 0.5); pitch = rng.uniform(0.04, 0.16); turn = TURNS.get(card, turn); mirror = rng.choice([-1, 1]); tag = f"{WORK}/raw/{card}-{os.getpid()}.exr"
    for kind in (["framed"] if CARDS[card] == "framed" else ["figure", "back"]):
        bpy.ops.wm.read_factory_settings(use_empty=True) if False else [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; bpy.data.orphans_purge(do_recursive=True)
        ob, points = load(source); ob.data.materials.append(painted_skin() if card in PAINTED else skin(planet))
        if card.endswith(tuple(f"-e{i}" for i in range(1, 5))): pitch = 0.05
        if kind == "framed":
            camera(points, turn, pitch, 0.83, 640 / 527, (0, -0.035)); lights(world, turn); stage(planet, STEP[card], turn, mirror); size = (640, 527)
        elif kind == "figure":
            camera(points, turn * 0.7, 0.12, 0.88, 1.0); bpy.context.scene.camera.data.dof.use_dof = False; lights(world, turn * 0.7); size = (560, 560)
        else:
            camera(points, turn, 0.10, 0.5, 450 / 624, (0, -0.16)); bpy.data.objects.remove(ob); lights(world, turn); stage(planet, STEP[card], turn, mirror); size = (450, 624)
        image, depth = shoot(tag, *size, SAMPLES if kind != "back" else max(8, SAMPLES // 2)); result[kind] = image; result[f"{kind}_z"] = depth
    result["turn"], result["step"], result["painted"] = turn, STEP[card], card in PAINTED; np.savez_compressed(out + ".tmp.npz", **result); os.replace(out + ".tmp.npz", out); print(f"PAINT {card} {time.time() - began:.1f}s", flush=True)
