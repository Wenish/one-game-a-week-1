"""Gravity Manta: something between a ray and a starship. In its chest turns a little black hole, and everything leans toward it."""
from kit.anatomy import *

HULL, NIGHT, PANEL, TRIM, VIOLET, CORE = 0x3A3C9C, 0x1C1A4C, 0x5C6CD8, 0x6CE4F8, 0x9C64F0, 0xC890FF

def slab(points, thick, color, out=(0, 0, 1)):
    """A plate of armor through any points."""
    p = vec(points); n = unit(out) * thick; m = Mesh(np.vstack([p + n, p - n]), np.zeros((0, 3), int), color, np.tile(np.clip(np.linalg.norm(p - p[0], axis=1) / np.linalg.norm(p - p[0], axis=1).max(), 0, 1), 2)); m.hull = True; return m

def build(c):
    c.slant = 0.6
    tip = lambda m: m.turn(-0.46, 0, 0, about=(0, 0.45, 0)).turn(0, 0, -0.13, about=(0, 0.75, 0)).move(0, 0, 0.14); put = lambda n, parts, mat="hide", **k: c.add(n, [tip(m) for m in (parts if isinstance(parts, list) else [parts])], mat=mat, ground=False, **k)
    # body: a flat keel, broad at the mouth
    put("body", block([(0, 0.330, -0.02, 0.040, 0.040), (0, 0.480, 0.00, 0.120, 0.080), (0, 0.720, 0.01, 0.205, 0.125), (0, 0.960, 0.01, 0.230, 0.130), (0, 1.110, 0.02, 0.200, 0.110), (0, 1.170, 0.03, 0.150, 0.080)], [(0, NIGHT), (0.5, HULL), (1, PANEL)], up=(0, 0, 1), sides=8, cap=(0, 0.1)), rough=0.03)
    put("mouth", block([(0, 1.090, 0.130, 0.150, 0.030), (0, 1.050, 0.150, 0.140, 0.026)], 0x120C28, up=(0, 0, 1), sides=6, cap=(0, 0)), "ceramic", rough=0, finish=dict(gloss=0))
    for s in (-1, 1):
        fly = lambda k: dict(follow=((s * 0.1, 0.8, 0), 0.8, 0.10 + 0.10 * k), phase=0.12 * k)
        # wings in three plates that curl toward you, night blue behind, a line of light where they meet
        A = [(s * 0.10, 1.105, 0.02), (s * 0.375, 1.060, 0.035), (s * 0.345, 0.560, 0.035), (s * 0.08, 0.440, 0.01)]; B = [(s * 0.355, 1.075, 0.035), (s * 0.605, 0.925, 0.110), (s * 0.545, 0.640, 0.110), (s * 0.330, 0.540, 0.035)]; C = [(s * 0.590, 0.940, 0.110), (s * 0.800, 0.620, 0.275), (s * 0.780, 0.560, 0.285), (s * 0.525, 0.620, 0.115)]
        put(f"wing a {s}", slab(A, 0.045, [(0, PANEL), (1, HULL)]), rough=0, **fly(0)); put(f"wing b {s}", slab(B, 0.032, [(0, 0x6C7CE8), (1, HULL)], (-s * 0.3, 0, 1)), rough=0, **fly(1)); put(f"wing c {s}", slab(C, 0.018, [(0, 0x7C8CF0), (0.6, VIOLET), (1, 0xD4B0FF)], (-s * 0.6, 0, 1)), rough=0, **fly(2))
        put(f"seam a {s}", block([(s * 0.362, 1.065, 0.078, 0.013), (s * 0.336, 0.560, 0.078, 0.013)], [(0, 0xE4FCFF), (1, TRIM)], up=(0, 0, 1), sides=4, cap=(0, 0)), "glow", glow=0.36, rough=0, **fly(0)); put(f"seam b {s}", block([(s * 0.594, 0.925, 0.148, 0.011), (s * 0.536, 0.640, 0.144, 0.011)], [(0, 0xE4FCFF), (1, TRIM)], up=(0, 0, 1), sides=4, cap=(0, 0)), "glow", glow=0.36, rough=0, **fly(1))
        # gills cut into the chest, slanting to the core
        put(f"gills {s}", [block([(s * 0.250, y, 0.080, 0.012, 0.012), (s * 0.150, y - 0.055, 0.115, 0.014, 0.014)], 0x120C28, up=(0, 0, 1), sides=5) for y in (0.700, 0.645, 0.590)], "ceramic", rough=0, finish=dict(gloss=0))
        # horns of the mouth, curled in like hands
        put(f"horn {s}", plate([(s * 0.165, 1.120, 0.04), (s * 0.245, 1.265, 0.09), (s * 0.160, 1.390, 0.15)], 0.072, 0.050, [(0, HULL), (0.5, PANEL), (1, TRIM)], face=(s * 0.4, 0, 1), outline=[(0, 0.8), (0.45, 1), (0.8, 0.7), (1, 0.1)], cup=0.2), rough=0.03, follow=((s * 0.16, 1.1, 0), 0.4, 0.08), phase=0.3 * s)
        e = ball((s * 0.205, 1.010, 0.115), (0.092, 0.110, 0.062), [(0, 0x3CB4E0), (0.4, TRIM), (1, 0xF0FFFF)], turn=(0, s * 0.45, 0), n=8); put(f"eye {s}", e, "eye", glow=0.36, rough=0); put(f"pupil {s}", ball((s * 0.212, 1.008, 0.144), (0.036, 0.070, 0.024), 0x120C28, turn=(0, s * 0.45, 0), n=7), "ceramic", rough=0, finish=dict(gloss=0, edge=0, light=0.2))
    # the core: rings of bright metal that fall into a hole
    at = lambda z: (0, 0.810, z); ax = (0, 0.03, 1)
    put("collar", turned([(0.165, 0), (0.172, 0.030), (0.150, 0.048), (0.128, 0.030)], at(0.115), ax, [(0, NIGHT), (0.5, 0xB4C0EC), (1, 0x5C64A8)], sides=12), "metal", rough=0.02)
    put("ring", turned([(0.136, 0), (0.132, 0.030), (0.100, 0.022)], at(0.122), ax, [(0, VIOLET), (0.5, 0xF4D8FF), (1, CORE)], sides=12, turn=0), "glow", glow=0.46, rough=0)
    put("hole", ball(at(0.140), (0.196, 0.196, 0.050), [(0, 0x1A1040), (0.5, 0x08061A), (1, 0x2A1C6C)], n=12), "ceramic", rough=0, finish=dict(gloss=0, light=0.1, edge=0))
    c.mark("hole", [(-0.070, 0.845, 0.17), (0.0, 0.795, 0.17), (0.070, 0.775, 0.17)], 0.012, 0xF4D8FF, 0.95)
    # tail: a long whip with two small vanes, down to the ground
    q = [(0, 0.36, -0.02), (0.02, 0.24, -0.08), (-0.03, 0.12, -0.05), (0.05, 0.045, 0.06), (0.17, 0.035, 0.12)]; c.add("tail", block([(*(tip(ball(p, 0.001)).v.mean(0) if i == 0 else vec(p) + (-0.055, 0, 0)), 0.040 - 0.006 * i) for i, p in enumerate(q)], [(0, HULL), (0.6, NIGHT), (1, TRIM)], up=(0, 0, 1), sides=5, cap=(0.3, 0.5)), [plate([(-0.075, 0.150, -0.055), (-0.075 + s * 0.09, 0.170, -0.075), (-0.075 + s * 0.17, 0.115, -0.10)], 0.052, 0.016, [(0, HULL), (1, VIOLET)], outline="petal") for s in (-1, 1)], mat="hide", rough=0.03, ground=False, follow=((0, 0.36, 0), 0.5, 0.25))
    for s in (-1, 1): c.mark("body", [(s * 0.055, 0.60, 0.13), (s * 0.030, 0.50, 0.10), (s * 0.012, 0.42, 0.07)], 0.012, TRIM, 0.85)
