"""Moon Crab: a crab that has moved into a small moon."""
from kit.anatomy import *

SHELL, PLUM, MOON, CLAW = 0x5A3C9A, 0x7A58C0, 0xD8CCD8, 0xB0528C

def build(c):
    c.add("moon", stone([(0.300, 0.0), (0.385, 0.10), (0.400, 0.24), (0.330, 0.42), (0.200, 0.54), (0.090, 0.58)], (0, 0.265, -0.060), color=[(0, 0x7A6A98), (0.35, 0xB8A8C4), (0.8, MOON), (1, 0xF2E8E4)], cuts=30, wide=(1.08, 0.95), seed=6), mat="painted", rough=0)
    for a, b, r in ((0.35, 0.75, 0.105), (-0.55, 0.62, 0.085), (1.25, 0.35, 0.090), (-1.7, 0.6, 0.100), (2.6, 0.5, 0.11)):
        n = unit(vec([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)])); p = vec([0, 0.495, -0.060]) + n * (0.425, 0.362, 0.380)
        c.add(f"crater {a}", turned([(r, -0.05), (r * 1.02, 0.010), (r * 0.76, 0.014), (r * 0.60, -0.012)], p, n, [(0, 0xB8A8C4), (0.5, 0xE4D8DC), (0.75, 0xA090B8), (1, 0x7A6A9C)], sides=7, turn=a), mat="painted", rough=0.12)
    c.add("body", block([(0, 0.255, -0.30, 0.24, 0.085), (0, 0.250, 0.02, 0.375, 0.120), (0, 0.265, 0.26, 0.290, 0.110), (0, 0.275, 0.36, 0.180, 0.075)], [(0, dark(SHELL)), (0.6, SHELL), (1, PLUM)], sides=8, cap=(0.3, 0.3)), mat="ceramic", rough=0.05)
    # eyes on stalks: it looks over everything
    for s in (-1, 1): c.add(f"stalk {s}", block([(s * 0.085, 0.31, 0.315, 0.034), (s * 0.115, 0.44, 0.385, 0.028)], [(0, SHELL), (1, PLUM)], up=(0, 0, 1), sides=6), mat="ceramic", follow=((s * 0.08, 0.31, 0.31), 0.3, 0.08))
    eyes(c, (0.122, 0.500, 0.400), 0.115, out=0.18, up=0.05, tall=1.1, follow=((0.0, 0.31, 0.31), 0.3, 0.08))
    c.add("mouth", block([(-0.055, 0.262, 0.405, 0.012), (0, 0.245, 0.418, 0.016), (0.055, 0.262, 0.405, 0.012)], 0x2A1438, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    for s in (-1, 1):
        for i, (z, out, back) in enumerate(((0.17, 0.60, 0.08), (-0.02, 0.66, -0.04), (-0.21, 0.58, -0.18))):
            c.add(f"leg {s} {i}", block([(s * 0.31, 0.26, z, 0.048), (s * (out - 0.10), 0.350 - 0.02 * i, z + back * 0.5, 0.046), (s * out, 0.170, z + back, 0.034), (s * (out + 0.02), 0.004, z + back * 1.4, 0.006)], [(0, SHELL), (0.5, PLUM), (1, 0xE0B0D0)], sides=5), mat="ceramic")
        # claws like two crescents
        c.add(f"arm {s}", block([(s * 0.25, 0.27, 0.27, 0.056), (s * 0.42, 0.300, 0.40, 0.056), (s * 0.44, 0.385, 0.49, 0.050)], [(0, SHELL), (1, CLAW)], sides=6), mat="ceramic", follow=((s * 0.25, 0.27, 0.27), 0.4, 0.08), phase=0.3 * s)
        big = 1.12 if s > 0 else 0.92; at = vec([s * 0.44, 0.43, 0.50]); q = lambda x, y, z: tuple(at + vec([s * x, y, z]) * big)
        c.add(f"claw {s}", block([(*q(0.0, -0.05, 0), 0.055 * big), (*q(0.07, 0.05, 0.01), 0.098 * big, 0.070), (*q(0.075, 0.17, 0.02), 0.070 * big, 0.055), (*q(-0.005, 0.285, 0.03), 0.010)], [(0, dark(CLAW)), (0.5, CLAW), (1, 0xF4C8D8)], up=(0, 0, 1), sides=7), block([(*q(-0.055, 0.02, 0.01), 0.052 * big), (*q(-0.115, 0.12, 0.02), 0.046 * big), (*q(-0.075, 0.225, 0.03), 0.008)], [(0, CLAW), (1, 0xF4C8D8)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.06, follow=((s * 0.25, 0.27, 0.27), 0.4, 0.08), phase=0.3 * s)
