"""Great Grove Bear: it stands as tall as the pines on its back. Its belly is a cut log, with a ring for each of its friends."""
from kit.anatomy import *

FUR, WOOD, PINE, SNOW = 0x5E4656, 0xE0AC6C, 0x2E7A66, 0xD8F0E8

def pine(c, name, at, high, wide, lean=(0, 0), seed=0):
    x, y, z = at; ax = unit(vec([lean[0], 1, lean[1]])); P = lambda h: tuple(vec(at) + ax * h)
    c.add(name, [turned([(wide * k * 0.35, 0), (wide * k, 0.012), (wide * k * 0.45, high * 0.27), (0.006, high * 0.40)], P(high * h), tuple(ax), [(0, 0x173C40), (0.25, PINE), (0.7, 0x4EA884), (1, SNOW)], sides=6, turn=seed + h * 2) for h, k in ((0.16, 1.0), (0.38, 0.78), (0.60, 0.54))], block([(*P(-0.05), wide * 0.24), (*P(high * 0.25), wide * 0.18)], 0x4A3038, up=(0, 0, 1), sides=5), mat="hide", rough=0.07, follow=(tuple(at), high * 2, 0.06), phase=seed * 0.13)

def build(c):
    B = [(0, dark(FUR)), (0.5, FUR), (1, 0x8A6A78)]
    c.add("body", stone([(0.24, 0.18), (0.350, 0.28), (0.345, 0.52), (0.285, 0.76), (0.17, 0.90)], (0, 0, -0.04), (0, 1, 0.03), B, cuts=24, seed=6, wide=(1.05, 0.90)), mat="hide", rough=0)
    # the log: bark rim, pale wood, three rings cut in, and a glowing heart
    n = unit(vec([0, 0.06, 1])); A = lambda d: tuple(vec([0, 0.500, 0.305]) + n * d)
    c.add("bark", turned([(0.215, -0.12), (0.262, -0.06), (0.262, 0.040), (0.225, 0.052)], A(0), tuple(n), [(0, 0x3A2430), (0.6, 0x7A4C3A), (1, 0xA8704C)], sides=13), mat="hide", rough=0.07)
    for i, r in enumerate((0.232, 0.176, 0.120, 0.066)): c.add(f"ring {i}", turned([(0.01, 0.0), (r, 0.0), (r * 0.985, 0.016), (0.01, 0.018)], A(0.030 + 0.012 * i), tuple(n), [(0, 0x9A6038), (0.45, 0x9A6038), (0.5, WOOD), (1, light(WOOD, 0.12 * i + 0.1))], sides=12, turn=0.5 + 0.3 * i), mat="hide", rough=0.03)
    c.add("heart", turned([(0.01, 0), (0.030, 0.0), (0.024, 0.014), (0.01, 0.016)], A(0.080), tuple(n), 0x9AF0B8, sides=8), mat="glow", glow=0.6, rough=0)
    c.add("head", stone([(0.13, -0.16), (0.230, -0.06), (0.235, 0.05), (0.15, 0.17)], (0, 1.020, 0.055), (0, 1, 0.12), B, cuts=22, seed=13, wide=(1.08, 0.95), flats=[((s * 0.12, 0.0, 0.195), (s * 0.35, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("muzzle", block([(0, 0.960, 0.235, 0.112, 0.085), (0, 0.950, 0.345, 0.082, 0.062)], [(0, 0xA88A88), (1, 0xE0C4B4)], sides=7), mat="hide")
    c.add("nose", rock((0, 0.990, 0.378), (0.095, 0.064, 0.056), 0x201428, seed=2, n=10), block([(-0.045, 0.912, 0.372, 0.006), (0.0, 0.898, 0.385, 0.010), (0.045, 0.912, 0.372, 0.006)], 0x3A2030, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    eyes(c, (0.122, 1.050, 0.248), 0.080, out=0.38)
    for s in (-1, 1):
        c.add(f"ear {s}", rock((s * 0.180, 1.195, 0.020), (0.130, 0.120, 0.085), B, seed=4, n=12), rock((s * 0.184, 1.195, 0.058), (0.080, 0.074, 0.040), 0xC89088, seed=5, n=10), mat="hide", rough=0)
        c.add(f"arm {s}", block([(s * 0.300, 0.780, 0.00, 0.115), (s * 0.430, 0.590, 0.080, 0.098), (s * 0.385, 0.430, 0.235, 0.090)], B, up=(0, 0, 1), sides=7), rock((s * 0.370, 0.405, 0.270), (0.190, 0.175, 0.170), B, seed=8 + s, n=13), [horn([(s * 0.370 + d, 0.385, 0.325), (s * 0.366 + d * 1.1, 0.345, 0.385), (s * 0.362 + d * 1.1, 0.290, 0.395)], 0.024, 0xE8DCD0, sides=4) for d in (-0.055, 0.0, 0.055)], mat="hide", rough=0.04, follow=((s * 0.3, 0.78, 0), 0.7, 0.04))
        c.add(f"leg {s}", block([(s * 0.185, 0.33, 0.02, 0.150, 0.165), (s * 0.205, 0.11, 0.04, 0.130, 0.140)], B, up=(0, 0, 1), sides=7), block([(s * 0.205, 0.065, 0.02, 0.130, 0.068), (s * 0.225, 0.075, 0.190, 0.130, 0.072)], B, sides=7), [ball((s * 0.225 + d, 0.060, 0.262), (0.056, 0.052, 0.040), 0x3A2838, n=6) for d in (-0.075, 0.0, 0.075)], mat="hide", rough=0.04)
        c.add(f"moss {s}", rock((s * 0.270, 0.905, -0.045), (0.260, 0.110, 0.290), [(0, 0x1E5A54), (0.6, 0x3E9A78), (1, 0x9AE0B0)], seed=21 + s, n=13), mat="hide", rough=0)
    # the grove
    c.add("ruff", [rock((x, y, z), s, [(0, 0x1E5A54), (0.6, 0x3E9A78), (1, 0x9AE0B0)], seed=i + 33, n=12) for i, (x, y, z, s) in enumerate(((0.0, 0.905, -0.215, (0.36, 0.17, 0.24)), (0.14, 0.72, -0.330, (0.24, 0.22, 0.14)), (-0.14, 0.68, -0.330, (0.24, 0.22, 0.14))))], mat="hide", rough=0)
    pine(c, "pine 1", (0.305, 0.930, -0.075), 0.470, 0.135, (0.16, -0.05), 1); pine(c, "pine 2", (-0.300, 0.930, -0.060), 0.390, 0.120, (-0.20, 0.0), 2); pine(c, "pine 3", (0.105, 0.930, -0.260), 0.500, 0.140, (0.05, -0.22), 3); pine(c, "pine 4", (-0.130, 0.930, -0.250), 0.480, 0.130, (-0.08, -0.20), 4)
