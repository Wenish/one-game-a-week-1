"""Topiary Ram: a hedge someone clipped into a ram, in its wooden planter, which now walks on casters."""
from kit.anatomy import *

HEDGE, TIP, WOOD, IRON = 0x3E8A4A, 0x8AC85C, 0xA8683C, 0x4A4460

def build(c):
    c.slant = 0.7
    # planter on wheels
    c.add("planter", box((0, 0.225, -0.06), (0.44, 0.20, 0.74), [(0, dark(WOOD)), (0.5, WOOD), (1, 0xC88A54)], taper=1.10), mat="hide", rough=0.02)
    c.add("frame", box((0, 0.325, -0.06), (0.52, 0.055, 0.85), 0xC88A54), [box((s * 0.232, 0.215, z), (0.045, 0.22, 0.060), 0x8A5230) for s in (-1, 1) for z in (-0.37, 0.25)], [box((x, 0.215, 0.322), (0.018, 0.19, 0.02), 0x7A4428) for x in (-0.09, 0.09)], mat="hide", rough=0.03)
    for i, (x, z) in enumerate(((-0.18, 0.20), (0.18, 0.20), (-0.18, -0.32), (0.18, -0.32))): c.add(f"wheel {i}", turned([(0.055, -0.026), (0.072, -0.018), (0.072, 0.018), (0.055, 0.026)], (x, 0.072, z), (1, 0, 0.25 * (-1) ** i), [(0, IRON), (0.5, 0x7A7490), (1, IRON)], sides=8), block([(x, 0.075, z, 0.020), (x, 0.145, z, 0.026)], IRON, up=(0, 0, 1), sides=4, cap=(0, 0)), mat="metal", rough=0.02)
    c.add("soil", box((0, 0.350, -0.06), (0.43, 0.03, 0.75), 0x3A2430), mat="hide", rough=0.03)
    # the hedge: clipped flat, in big cuts
    G = [(0, dark(HEDGE)), (0.45, HEDGE), (1, TIP)]
    c.add("legs", [block([(s * 0.115, 0.34, z, 0.060), (s * 0.120, 0.52, z, 0.085)], G, up=(0, 0, 1), sides=6, cap=(0, 0)) for s in (-1, 1) for z in (0.14, -0.27)], mat="hide", rough=0.05)
    c.add("body", stone([(0.10, -0.36), (0.225, -0.24), (0.245, 0.0), (0.235, 0.20), (0.12, 0.31)], (0, 0.655, -0.06), (0, 0.06, 1), HEDGE, cuts=26, seed=21), mat="hide", rough=0, finish=dict(loose=1.0, cells=0.05))
    c.add("clumps", [rock((x, y, z), s, G, seed=i + 40, n=13) for i, (x, y, z, s) in enumerate(((0.11, 0.835, 0.06, (0.26, 0.17, 0.27)), (-0.12, 0.820, -0.02, (0.25, 0.17, 0.28)), (0.05, 0.830, -0.22, (0.27, 0.17, 0.26)), (0.0, 0.74, -0.40, (0.24, 0.24, 0.17)), (0.205, 0.69, -0.13, (0.14, 0.25, 0.28)), (-0.205, 0.69, -0.13, (0.14, 0.25, 0.28))))], mat="hide", rough=0, finish=dict(loose=1.0, cells=0.05))
    c.add("neck", block([(0, 0.74, 0.12, 0.155, 0.150), (0, 0.90, 0.255, 0.120, 0.120)], G, up=(0, 0, 1), sides=7), mat="hide")
    c.add("head", block([(0, 1.005, 0.170, 0.095, 0.090), (0, 1.010, 0.285, 0.130, 0.128), (0, 0.945, 0.415, 0.100, 0.100), (0, 0.885, 0.500, 0.074, 0.068)], [(0, HEDGE), (0.5, 0x4E9A50), (1, TIP)], sides=7, cap=(0.3, 0.2)), mat="hide", rough=0.06, finish=dict(loose=1.0, cells=0.05))
    # eyes are two dark berries, and it chews a daisy
    eyes(c, (0.108, 1.012, 0.352), 0.088, out=0.75)
    c.add("stem", block([(-0.05, 0.862, 0.525, 0.011), (0.06, 0.835, 0.560, 0.011), (0.150, 0.850, 0.555, 0.011)], TIP, up=(0, 0, 1), sides=4), mat="hide")
    D = vec([0.185, 0.862, 0.565]); c.add("daisy", [plate([tuple(D), tuple(D + (np.sin(a) * 0.045, np.cos(a) * 0.045, 0.012)), tuple(D + (np.sin(a) * 0.092, np.cos(a) * 0.092, 0.006))], 0.028, 0.012, 0xFFF4EC, outline="petal") for a in np.arange(7) * TAU / 7], ball(tuple(D + (0, 0, 0.018)), (0.062, 0.062, 0.036), 0xFFC43C, n=7), mat="painted", rough=0, follow=((0.05, 0.85, 0.55), 0.2, 0.05))
    # horns of bent wood wound with ivy: the wire it was grown on
    for s in (-1, 1):
        H = [vec([s * x, y, z]) for x, y, z in ((0.075, 1.085, 0.235), (0.140, 1.180, 0.150), (0.215, 1.150, 0.020), (0.265, 1.000, -0.030), (0.295, 0.860, 0.050), (0.325, 0.830, 0.190), (0.350, 0.920, 0.270), (0.365, 1.000, 0.220), (0.370, 0.985, 0.150))]
        c.add(f"horn {s}", block([(*p, w) for p, w in zip(H, (0.060, 0.068, 0.070, 0.066, 0.060, 0.052, 0.042, 0.032, 0.012))], [(0, 0x7A4A30), (0.5, 0xC08A58), (1, 0xF0D0A0)], up=(1, 0, 0), sides=6, cap=(0, 0)), mat="hide", rough=0.05)
        c.add(f"ivy {s}", [plate([tuple(H[i]), tuple(H[i] + (s * 0.070, 0.045, 0.02)), tuple(H[i] + (s * 0.120, 0.075, 0.04))], 0.046, 0.014, [(0, HEDGE), (1, 0xA8DC70)], face=(s, 0.2, 0.5), outline="leaf") for i in (1, 3, 5)], mat="painted")
        c.add(f"ear {s}", leaf((s * 0.105, 1.00, 0.265), (s * 0.255, 0.920, 0.335), 0.046, HEDGE, face=(s * 0.4, 0.6, 1), thick=0.02), mat="painted")
    c.add("berries", [ball(p, 0.050, [(0, 0x8A1838), (1, 0xF05060)], n=6) for p in ((0.232, 0.72, 0.03), (0.245, 0.64, -0.03), (-0.235, 0.70, 0.02), (0.16, 0.88, -0.12), (-0.14, 0.885, 0.03), (0.09, 0.86, 0.19))], mat="ceramic", rough=0)
