"""Beacon Hermit: a hermit crab that moved into a lighthouse, and takes its job seriously."""
from kit.anatomy import *

CRAB, DEEP, PALE, WALL, BLUE, ROOF, LAMP, STONE = 0xE0644C, 0x8A2C54, 0xFFB08C, 0xE8E4F4, 0x2C6CC0, 0x30407C, 0xFFE49A, 0x5C5C94

def build(c):
    c.slant = 0.6
    # the house sits a little crooked on its back
    t = lambda m: m.turn(-0.07, 0, 0.09, about=(0, 0.35, -0.12)); hi = dict(follow=((0, 0.35, -0.12), 1.2, 0.03))
    c.add("rock", [rock((x, y, z), s, [(0, dark(STONE)), (1, 0x8484BC)], seed=i, n=14) for i, (x, y, z, s) in enumerate(((0.0, 0.36, -0.14, (0.60, 0.32, 0.54)), (0.21, 0.34, -0.05, (0.26, 0.24, 0.28)), (-0.22, 0.33, -0.08, (0.28, 0.22, 0.30))))], mat="painted", rough=0)
    y, r = [0.44, 0.575, 0.705, 0.825], [0.232, 0.205, 0.182, 0.165]
    for i in range(3): c.add(f"wall {i}", t(turned([(r[i], y[i]), (r[i + 1], y[i + 1])], (0, 0, -0.12), color=[(0, dark(WALL if i % 2 == 0 else BLUE, 0.85)), (1, WALL if i % 2 == 0 else BLUE)], sides=10)), mat="painted", rough=0.02, **hi)
    c.add("gallery", t(turned([(0.170, 0.815), (0.225, 0.835), (0.225, 0.868), (0.150, 0.880)], (0, 0, -0.12), color=[(0, dark(ROOF)), (1, 0x5C70B8)], sides=10)), [t(box((np.sin(a) * 0.210, 0.900, np.cos(a) * 0.210 - 0.12), (0.018, 0.080, 0.018), 0xE8A860)) for a in np.arange(10) * TAU / 10 + 0.31], t(block([(np.sin(a) * 0.212, 0.942, np.cos(a) * 0.212 - 0.12, 0.012) for a in np.linspace(0, TAU, 11)], 0xE8A860, sides=4, cap=(0, 0))), mat="metal", rough=0, **hi)
    c.add("lamp", t(turned([(0.128, 0.875), (0.135, 0.95), (0.128, 1.045)], (0, 0, -0.12), color=[(0, 0xF8A84C), (0.5, LAMP), (1, 0xFFF8DC)], sides=8)), mat="glow", glow=0.42, rough=0, **hi); c.add("bars", [t(block([(np.sin(a) * 0.140, 0.875, np.cos(a) * 0.140 - 0.12, 0.012), (np.sin(a) * 0.140, 1.05, np.cos(a) * 0.140 - 0.12, 0.012)], ROOF, up=(0, 0, 1), sides=4, cap=(0, 0))) for a in np.arange(8) * TAU / 8], mat="metal", rough=0, **hi)
    c.add("roof", t(turned([(0.185, 1.035), (0.195, 1.060), (0.105, 1.145), (0.030, 1.200), (0.022, 1.260)], (0, 0, -0.12), color=[(0, 0x8A2448), (0.3, 0xD0446C), (0.8, 0xF08CA4), (1, 0xE8A860)], sides=9)), mat="ceramic", rough=0.03, **hi)
    c.add("door", t(plate([(0, 0.605, 0.082), (0, 0.53, 0.098), (0, 0.45, 0.112)], 0.050, 0.020, [(0, 0x7A4440), (1, 0xA86850)], outline=[(0, 0.45), (0.25, 1), (1, 1)])), t(box((0.055, 0.755, 0.055), (0.052, 0.066, 0.020), 0xFFE49A, (0, 0.3, 0))), mat="painted", rough=0)
    # crab in front: a low broad body, eyes on stalks, one claw huge
    c.add("body", stone([(0.13, -0.10), (0.240, -0.03), (0.225, 0.06), (0.12, 0.115)], (0, 0.265, 0.190), (0, 1, 0.15), [(0, DEEP), (0.5, CRAB), (1, PALE)], cuts=18, seed=5, wide=(1.05, 0.90)), mat="ceramic", rough=0)
    for s in (-1, 1):
        c.add(f"stalk {s}", block([(s * 0.080, 0.33, 0.27, 0.032), (s * 0.115, 0.47, 0.335, 0.028)], [(0, CRAB), (1, PALE)], up=(0, 0, 1), sides=5, cap=(0, 0)), mat="ceramic", rough=0.03)
    eyes(c, (0.120, 0.515, 0.350), 0.112, out=0.25, up=0.08, tall=1.15)
    c.add("smile", block([(-0.045, 0.268, 0.405, 0.008), (-0.02, 0.250, 0.414, 0.012), (0.02, 0.250, 0.414, 0.012), (0.045, 0.268, 0.405, 0.008)], 0x4A1438, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    def claw(s, at, k):
        x, y, z = at; c.add(f"arm {s}", block([(s * 0.200, 0.255, 0.23, 0.050), (s * (x * 0.55 + 0.17), 0.20, 0.33, 0.046), (s * x, y - 0.05 * k, z - 0.02, 0.052)], [(0, DEEP), (1, CRAB)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.04, follow=((s * 0.2, 0.25, 0.23), 0.4, 0.06), phase=0.2 * s)
        c.add(f"claw {s}", block([(s * x, y - 0.06 * k, z, 0.060 * k, 0.050 * k), (s * (x + 0.02), y + 0.06 * k, z + 0.03, 0.120 * k, 0.080 * k), (s * (x + 0.070 * k), y + 0.17 * k, z + 0.05, 0.075 * k, 0.055 * k), (s * (x + 0.02), y + 0.275 * k, z + 0.06, 0.012, 0.012)], [(0, DEEP), (0.4, CRAB), (1, PALE)], up=(0, 0, 1), sides=7, cap=(0.3, 0)), horn([(s * (x - 0.065 * k), y + 0.07 * k, z + 0.04), (s * (x - 0.105 * k), y + 0.165 * k, z + 0.06), (s * (x - 0.035 * k), y + 0.250 * k, z + 0.07)], 0.050 * k, CRAB, tip=PALE), mat="ceramic", rough=0.04, follow=((s * 0.2, 0.25, 0.23), 0.4, 0.06), phase=0.2 * s)
    claw(-1, (0.415, 0.24, 0.34), 1.30); claw(1, (0.350, 0.16, 0.38), 0.80)
    c.add("legs", [block([(s * 0.21, 0.24, z, 0.040), (s * (0.40 + d), 0.27, z + d, 0.036), (s * (0.50 + d), 0.10, z + d * 1.6, 0.028), (s * (0.52 + d), 0.0, z + d * 1.8, 0.008)], [(0, DEEP), (0.6, CRAB), (1, 0x7A2448)], up=(0, 0, 1), sides=5) for s in (-1, 1) for z, d in ((0.10, 0.0), (-0.04, -0.03), (-0.18, -0.07))], mat="ceramic", rough=0.04)
