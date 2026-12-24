"""Pocket Meteor: a small meteor in a trouser pocket. It fits, but not for long."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; J = [(0, 0x24285A), (0.5, 0x4A5AA8), (1, 0x7A90D8)]
    tri = lambda pts, z0, z1, col: (lambda g: (setattr(g, "hull", True), g)[1])(Mesh(np.array([(x, y, z) for x, y in pts for z in (z0, z1)]), np.zeros((0, 3)), col, np.repeat([y / 0.7 for _, y in pts], 2)))
    P = [(-0.40, 0.66), (0.40, 0.66), (0.42, 0.20), (0.0, 0.0), (-0.42, 0.20)]
    c.add("back", tri([(x * 1.05, y * 1.0 + 0.05) for x, y in P], -0.22, -0.16, J), mat="hide", rough=0); c.add("pocket", tri(P, 0.10, 0.20, J), [tri([(s * 0.40, 0.66), (s * 0.42, 0.20), (s * 0.44, 0.66), (s * 0.45, 0.22)], -0.20, 0.18, J) for s in (-1, 1)], tri([(-0.42, 0.20), (0, 0), (0.42, 0.20), (0, 0.10)], -0.20, 0.18, J), mat="hide", rough=0)
    c.add("hem", box((0, 0.64, 0.155), (0.86, 0.11, 0.13), 0x6A7CC8), mat="hide", rough=0.03); c.add("stitches", [box((x, 0.605, 0.226), (0.055, 0.016, 0.012), 0xF0A858) for x in np.linspace(-0.36, 0.36, 8)] + [block([(*(a * (1 - t) + b * t), 0.009), (*(a * (1 - t - 0.09) + b * (t + 0.09)), 0.009)], 0xF0A858, up=(0, 0, 1), sides=4) for a, b in ((vec([-0.36, 0.55, 0.206]), vec([-0.37, 0.23, 0.206])), (vec([-0.37, 0.23, 0.206]), vec([0, 0.055, 0.206])), (vec([0, 0.055, 0.206]), vec([0.37, 0.23, 0.206])), (vec([0.37, 0.23, 0.206]), vec([0.36, 0.55, 0.206]))) for t in (0.04, 0.29, 0.54, 0.79)], mat="painted", rough=0); c.add("rivets", [turned([(0.036, 0), (0.030, 0.02), (0.01, 0.026)], (s * 0.37, 0.64, 0.22), (0, 0, 1), 0xF0A858, sides=7) for s in (-1, 1)], mat="metal", rough=0)
    c.add("meteor", stone([(0.08, -0.27), (0.24, -0.16), (0.30, 0.02), (0.22, 0.20), (0.07, 0.28)], (0.0, 0.76, -0.01), (0.3, 1, 0), [(0, 0x3A1C2A), (0.5, 0x7A3E38), (1, 0xB86A44)], cuts=26, seed=9), mat="hide", rough=0)
    c.add("cracks", [block([(*p, 0.020), (*q, 0.014)], 0xFFB040, up=(0, 0, 1), sides=4) for p, q in (((-0.18, 0.88, 0.205), (-0.05, 0.80, 0.285)), ((-0.05, 0.80, 0.285), (0.08, 0.84, 0.275)), ((0.08, 0.84, 0.275), (0.14, 0.96, 0.19)), ((-0.05, 0.80, 0.285), (-0.06, 0.70, 0.29)))], mat="glow", glow=0.5, rough=0)
    flame(c, "tail", (0.08, 0.96, -0.06), 0.52, 0.26, lean=(0.20, -0.10), seed=5); flame(c, "tail 2", (-0.14, 0.94, -0.06), 0.30, 0.15, lean=(0.04, -0.06), seed=8)
