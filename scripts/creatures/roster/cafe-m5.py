"""Croissant Ram: its horns are two croissants fresh from the oven, and its wool is whipped cream."""
from kit.anatomy import *

CREAM, WOOL, BAKE, FACE = 0xF2E2D2, 0xD8C0B8, 0xC87A34, 0x5A3A44

def build(c):
    c.slant = 0.5
    c.add("body", stone([(0.12, -0.36), (0.25, -0.24), (0.285, 0.0), (0.26, 0.20), (0.14, 0.32)], (0, 0.555, -0.10), (0, 0.10, 1), [(0, 0xB094A8), (0.6, WOOL), (1, WOOL)], cuts=22, seed=3), mat="hide", rough=0)
    # swirls of cream in rows
    lump = lambda a, z, k, col, r=0.200, y=0.590: rock((np.sin(a) * r, y + np.cos(a) * r * 0.86, z), (0.27 * k, 0.235 * k, 0.27 * k), [(0, dark(col, 0.75)), (0.5, col), (1, light(col, 0.4))], seed=int(z * 50 + a * 9) % 60, n=14)
    c.add("wool", [lump(a, z, k, CREAM if abs(a) < 1 else WOOL) for z, k, row in ((0.10, 1.0, (-1.25, -0.42, 0.42, 1.25)), (-0.12, 1.08, (-1.45, -0.72, 0.0, 0.72, 1.45)), (-0.32, 0.98, (-1.2, -0.4, 0.4, 1.2))) for a in row], rock((0, 0.60, -0.47), (0.20, 0.20, 0.17), CREAM, seed=5, n=14), mat="hide", rough=0, finish=dict(cavity=0.6))
    c.add("chest", [rock((x, y, z), r, CREAM, seed=s, n=14) for s, (x, y, z, r) in enumerate(((-0.10, 0.70, 0.22, 0.23), (0.10, 0.69, 0.22, 0.23), (0.0, 0.58, 0.25, 0.25), (-0.13, 0.53, 0.18, 0.2), (0.13, 0.53, 0.18, 0.2)))], mat="hide", rough=0, finish=dict(cavity=0.6))
    # a long plain face
    c.add("head", block([(0, 0.910, 0.215, 0.110, 0.105), (0, 0.915, 0.330, 0.138, 0.138), (0, 0.850, 0.455, 0.105, 0.108), (0, 0.775, 0.560, 0.080, 0.078)], [(0, dark(FACE)), (0.4, FACE), (1, 0x8A5C5E)], sides=7, cap=(0.3, 0.3)), mat="hide", rough=0.06)
    c.add("snout", block([(0, 0.755, 0.560, 0.078, 0.064), (0, 0.742, 0.612, 0.058, 0.046)], [(0, 0xC89890), (1, 0xE4B8A8)], sides=7), mat="hide")
    c.add("nostrils", [ball((s * 0.026, 0.762, 0.634), (0.020, 0.014, 0.012), 0x2A1424, n=6) for s in (-1, 1)], mat="ceramic")
    eyes(c, (0.112, 0.930, 0.400), 0.062, out=0.75, up=0.12)
    c.add("fringe", [rock((x, y, z), r, CREAM, seed=s + 20, n=13) for s, (x, y, z, r) in enumerate(((-0.055, 1.05, 0.26, 0.15), (0.06, 1.055, 0.25, 0.16), (0.0, 1.035, 0.34, 0.135)))], mat="hide", rough=0)
    for s in (-1, 1):
        # croissants: fat in the middle, thin at the ends, in overlapping rolls
        cen, rad = vec([s * 0.300, 0.900, 0.240]), 0.175; a = np.linspace(2.35, -2.35, 9); p = [cen + vec([s * 0.10 * (1 - np.cos(t)) * 0.5, rad * np.sin(t + 0.35), -rad * np.cos(t + 0.35) * -1 * 0.0 + 0]) + vec([s * -rad * np.cos(t) * 0.92, 0, 0.10 * np.sin(t * 0.5)]) for t in a]; w = [0.040, 0.070, 0.094, 0.110, 0.116, 0.110, 0.092, 0.066, 0.034]
        for i in range(8): q0, q1 = p[i], p[i + 1]; w0, w1 = (w[i], w[i + 1]); m = (q0 + q1) / 2; c.add(f"croissant {s} {i}", block([(*(q0 - (q1 - q0) * 0.12), w0 * 0.90), (*m, max(w0, w1) * 1.07), (*(q1 + (q1 - q0) * 0.05), w1 * 0.90)], [(0, 0x7E3E1E), (0.4, BAKE), (0.7, 0xE8A652), (1, 0x9A5226)], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="painted", rough=0.05, finish=dict(edge=0.8))
        c.add(f"ear {s}", ear((s * 0.115, 0.915, 0.250), (s * 0.235, 0.790, 0.290), 0.050, FACE, inside=0xC88A84, face=(s * 0.3, 0.2, 1)), mat="hide", follow=((s * 0.11, 0.91, 0.25), 0.3, 0.08))
    four_legs(c, (0.150, 0.42, 0.12), (0.150, 0.42, -0.30), 0.072, FACE, paw=0.060, paw_color=0x3A2430)
    c.mark("head", [(0.0, 0.995, 0.40), (0.0, 0.930, 0.495), (0.0, 0.865, 0.570)], 0.018, 0xC49088, 0.7)
