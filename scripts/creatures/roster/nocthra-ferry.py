"""Nebula Ferryman: rows whoever got lost back to the dock, in a gondola as old as the river."""
from kit.anatomy import *

HULL, GOLD, CLOAK, LINING = 0x2E2660, 0xE0A860, 0x6A4CA8, 0xC05A9A

def build(c):
    c.slant = 0.4
    # hull: a trough that rises at both ends
    zs = [(-0.66, 0.50, 0.022), (-0.55, 0.285, 0.105), (-0.36, 0.170, 0.205), (-0.08, 0.130, 0.250), (0.22, 0.135, 0.235), (0.46, 0.195, 0.150), (0.62, 0.360, 0.060)]
    c.add("hull", block([(0, y, z, w, 0.052 + w * 0.42) for z, y, w in zs], [(0, 0x5A4AA0), (0.3, HULL), (0.7, 0x3A3074), (1, 0x5A4AA0)], sides=8, cap=(0, 0)), mat="ceramic", rough=0.04)
    rail = lambda s: block([(s * w * 0.93, y + 0.052 + w * 0.30, z, 0.030, 0.024) for z, y, w in zs], [(0, 0xF0C88C), (0.5, GOLD), (1, 0xF0C88C)], sides=5)
    c.add("rails", rail(1), rail(-1), mat="metal", rough=0.03)
    c.add("planks", block([(0, 0.265, -0.40, 0.160, 0.016), (0, 0.232, -0.08, 0.215, 0.016), (0, 0.238, 0.24, 0.200, 0.016), (0, 0.290, 0.44, 0.115, 0.016)], [(0, 0x8A5A6A), (0.5, 0xA87068), (1, 0x8A5A6A)], sides=4, turn=0.5, cap=(0, 0)), mat="painted", rough=0.03)
    # the iron comb on its prow, and a lantern hanging from it
    c.add("prow", block([(0, 0.34, 0.600, 0.026, 0.060), (0, 0.52, 0.680, 0.022, 0.058), (0, 0.70, 0.680, 0.020, 0.062), (0, 0.80, 0.610, 0.016, 0.040), (0, 0.80, 0.52, 0.010, 0.016)], [(0, GOLD), (1, 0xFFE0A8)], up=(0, 0, 1), sides=6), [block([(0, y, 0.690, 0.014, 0.018), (0, y, 0.775, 0.012, 0.018)], GOLD, sides=4, cap=(0, 0.2)) for y in (0.46, 0.535, 0.61)], mat="metal", rough=0.04)
    c.add("stern", block([(0, 0.47, -0.655, 0.022, 0.040), (0, 0.62, -0.690, 0.020, 0.034), (0, 0.72, -0.62, 0.014, 0.022), (0, 0.67, -0.565, 0.006)], [(0, GOLD), (1, 0xFFE0A8)], up=(0, 0, 1), sides=6), mat="metal", rough=0.04)
    lamp = dict(follow=((0, 0.80, 0.52), 0.4, 0.16))
    c.add("lamp", ball((0, 0.630, 0.500), (0.120, 0.150, 0.120), [(0, 0xF07AC0), (0.5, 0xFFC0D8), (1, 0xFFF0F0)], n=8), mat="glow", glow=0.6, rough=0.04, **lamp); c.add("lamp frame", turned([(0.066, -0.010), (0.072, 0.010), (0.030, 0.046), (0.014, 0.100)], (0, 0.700, 0.500), color=GOLD, sides=6), turned([(0.028, -0.036), (0.056, -0.012), (0.056, 0.006)], (0, 0.565, 0.500), color=GOLD, sides=6), mat="metal", rough=0.02, **lamp)
    # the ferryman: a cloak, a hood, and two lights inside
    B = (0, 0.24, -0.20); lean = dict(follow=(B, 1.0, 0.07))
    c.add("cloak", block([(0, 0.235, -0.20, 0.205, 0.185), (0, 0.42, -0.195, 0.185, 0.165), (0, 0.66, -0.175, 0.155, 0.135), (0, 0.84, -0.150, 0.180, 0.135), (0, 0.92, -0.130, 0.110, 0.100)], [(0, dark(CLOAK)), (0.4, CLOAK), (1, 0x8468C0)], up=(0, 0, 1), sides=8), mat="hide", rough=0.07, **lean)
    c.add("folds", [plate([(np.sin(a) * 0.150, 0.80, -0.165 + np.cos(a) * 0.125), (np.sin(a) * 0.185, 0.55, -0.185 + np.cos(a) * 0.155), (np.sin(a) * 0.235, 0.245, -0.200 + np.cos(a) * 0.205)], 0.095, 0.030, [(0, 0x8468C0), (0.5, CLOAK), (1, 0x4A3888)], face=(np.sin(a), 0, np.cos(a)), outline=[(0, 0.5), (0.6, 0.85), (1, 1)]) for a in (-2.5, -1.7, -0.95, 0.95, 1.7, 2.5)], mat="hide", **lean)
    c.add("sash", plate([(0, 0.84, 0.010), (0, 0.60, -0.020), (0, 0.27, -0.005)], 0.070, 0.030, [(0, LINING), (1, 0xE88AB8)], outline=[(0, 0.5), (0.85, 1), (1, 0.1)]), mat="painted", **lean)
    c.add("face", ball((0, 1.045, -0.055), (0.225, 0.250, 0.190), 0x140C2C, n=8), mat="hide", rough=0, **lean)
    c.add("hood", [plate([(0, 1.255, 0.030), (s * 0.175, 1.115, 0.045), (s * 0.090, 0.885, 0.010)], 0.080, 0.052, [(0, 0x8468C0), (0.5, 0x9A80D0), (1, CLOAK)], face=(s * 0.8, 0.1, 1), outline=[(0, 0.55), (0.5, 1), (1, 0.6)]) for s in (-1, 1)], block([(0, 0.93, -0.190, 0.150, 0.110), (0, 1.075, -0.165, 0.182, 0.165), (0, 1.210, -0.160, 0.125, 0.150), (0, 1.300, -0.215, 0.055, 0.070), (0, 1.310, -0.320, 0.012)], [(0, CLOAK), (0.6, 0x8468C0), (1, 0xA890DC)], up=(0, 0, 1), sides=8), mat="hide", rough=0.05, **lean)
    eyes(c, (0.052, 1.055, 0.040), 0.076, out=0.12, up=0.0, tall=1.2, iris=0xFFC8E8, glow=0.6, **lean)
    # hands on a long oar that dips beside the boat
    oar = lambda t: vec([0.185, 1.30, 0.10]) * (1 - t) + vec([0.415, 0.05, -0.20]) * t
    c.add("oar", block([(*oar(0.0), 0.022), (*oar(0.72), 0.019)], [(0, 0xC88858), (1, 0xE0B078)], up=(0, 0, 1), sides=6), block([(*oar(0.68), 0.024, 0.018), (*oar(0.78), 0.062, 0.018), (*oar(0.96), 0.066, 0.016), (*oar(1.0), 0.050, 0.012)], [(0, 0xE0B078), (0.5, LINING), (1, 0xF0A0C8)], up=(0, 0, 1), sides=6, cap=(0, 0)), ball(tuple(oar(-0.01)), 0.060, GOLD, n=7), mat="painted", rough=0.03, **lean)
    for s, t, el in ((1, 0.30, (0.255, 0.735, -0.10)), (-1, 0.46, (-0.170, 0.640, 0.045))):
        h = oar(t); c.add(f"sleeve {s}", block([(s * 0.145, 0.835, -0.145, 0.066), (*el, 0.070), (*(vec(el) * 0.25 + h * 0.75), 0.078)], [(0, 0x8468C0), (0.8, CLOAK), (1, LINING)], sides=7, cap=(0.3, 0)), mat="hide", **lean); c.add(f"hand {s}", rock(h, (0.090, 0.080, 0.085), 0xE8D8E0, seed=4 + s, n=12), mat="hide", rough=0, **lean)
