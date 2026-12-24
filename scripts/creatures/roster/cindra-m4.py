"""Oven Golem: a brick pizza oven that grew arms. The fire is its big happy mouth."""
from kit.anatomy import *

CLAY, BRICK, SOOT, STONE = 0xD89870, 0xB04A34, 0x2A1428, 0x6A5470

def build(c):
    c.add("dome", stone([(0.395, 0.215), (0.430, 0.40), (0.410, 0.62), (0.320, 0.83), (0.16, 0.945)], color=[(0, 0x8A4A44), (0.4, 0xC07A5C), (1, 0xECC09A)], cuts=30, wide=(1.0, 0.82), seed=6, flats=[((0, 0.44, 0.318), (0, 0.06, 1)), *[((s * 0.17, 0.765, 0.235), (s * 0.25, 0.42, 1)) for s in (-1, 1)]]), mat="hide", rough=0, finish=dict(cells=0.13))
    c.add("base", turned([(0.36, 0.135), (0.435, 0.165), (0.440, 0.235), (0.40, 0.255)], color=[(0, dark(STONE)), (1, STONE)], sides=9, wide=(1.02, 0.86)), mat="hide", rough=0.10)
    # the mouth: soot, a ring of bricks, a slab as a lip, and the fire
    c.add("soot", ball((0, 0.445, 0.300), (0.370, 0.350, 0.110), [(0, 0x3A1428), (1, SOOT)], n=10), mat="hide", rough=0)
    n = 9; c.add("arch", [box((np.sin(a) * 0.212, 0.415 + np.cos(a) * 0.205, 0.345), (0.102, 0.092, 0.085), (BRICK, 0xC86040, 0x98402F)[i % 3], turn=(0, 0, -a)) for i, a in enumerate(np.linspace(-1.62, 1.62, n))], mat="painted", rough=0.10, finish=dict(edge=1.0))
    c.add("lip", block([(-0.275, 0.305, 0.360, 0.062, 0.038), (0, 0.300, 0.400, 0.075, 0.040), (0.275, 0.305, 0.360, 0.062, 0.038)], [(0, STONE), (0.5, 0x8A7090), (1, STONE)], sides=5, cap=(0, 0)), mat="hide", rough=0.08)
    flame(c, "fire", (-0.045, 0.325, 0.345), 0.250, 0.115, seed=3, tongues=2); flame(c, "small fire", (0.085, 0.325, 0.350), 0.160, 0.075, seed=8, tongues=2)
    c.add("logs", block([(-0.13, 0.350, 0.375, 0.028), (0.10, 0.342, 0.385, 0.030)], [(0, 0xE88A4A), (0.1, 0x6A3430), (1, 0x5A2A30)], sides=6, cap=(0, 0)), mat="painted")
    eyes(c, (0.165, 0.770, 0.262), 0.098, out=0.25, up=0.32)
    # loose bricks show where the plaster fell off
    c.add("bricks", [box(p, (0.125, 0.062, 0.05), col, turn=(-0.18, t, r)) for p, t, r, col in (((0.340, 0.575, 0.190), 0.95, 0.04, BRICK), ((0.360, 0.505, 0.175), 1.05, -0.03, 0xC86040), ((-0.300, 0.690, 0.185), -0.85, 0.12, 0xC86040), ((-0.345, 0.620, 0.170), -1.0, 0.05, BRICK), ((-0.02, 0.905, 0.170), 0.0, 0.06, BRICK))], mat="painted", rough=0.10)
    # chimney
    c.add("chimney", turned([(0.108, 0.86), (0.100, 1.09)], (-0.12, 0, -0.08), color=[(0, dark(BRICK)), (1, BRICK)], sides=6), turned([(0.128, 1.075), (0.140, 1.105), (0.132, 1.155), (0.088, 1.155), (0.078, 1.09)], (-0.12, 0, -0.08), color=[(0, STONE), (0.6, 0x9A80A0), (0.8, SOOT), (1, 0xC8482C)], sides=6), mat="painted", rough=0.08)
    for s in (-1, 1):
        c.add(f"leg {s}", block([(s * 0.21, 0.20, 0.0, 0.110), (s * 0.215, 0.075, 0.03, 0.125, 0.150), (s * 0.215, 0.0, 0.04, 0.130, 0.165)], [(0, dark(STONE)), (0.6, STONE), (1, dark(STONE))], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.10)
        A = dict(follow=((s * 0.36, 0.66, 0), 0.6, 0.06), phase=0.2 * s); lift = 0.20 if s > 0 else 0.0
        c.add(f"arm {s}", rock((s * 0.425, 0.640, 0.02), (0.190, 0.200, 0.200), CLAY, seed=4, n=13), block([(s * 0.46, 0.585, 0.04, 0.066), (s * 0.545, 0.500 + lift * 0.5, 0.10, 0.074)], [(0, dark(CLAY)), (1, CLAY)], up=(0, 0, 1), sides=6), mat="hide", rough=0.05, **A)
        y = 0.385 + lift; c.add(f"hand {s}", [box((s * 0.560 + dx, y + dy, 0.145 + dz), (0.115, 0.135, 0.120), col, turn=(0.1 * dx, s * 0.2, 0.06 * dy)) for dx, dy, dz, col in ((-0.055, 0.03, 0.0, BRICK), (0.058, 0.04, 0.01, 0xC86040))], box((s * 0.560, y - 0.065, 0.155), (0.205, 0.095, 0.125), 0x98402F, turn=(0.05, s * 0.2, 0.0)), mat="painted", rough=0.12, **A)
