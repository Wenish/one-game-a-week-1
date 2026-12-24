"""Solar Rhino: gold armor with daylight in its seams, a collar like the sun's crown and a horn that shines."""
from kit.anatomy import *

SKIN, GOLD, AMBER, IVORY, SUN = 0x6A3A5A, 0xE8A63C, 0xC06A2C, 0xF8E4B8, 0xFFC04C

def build(c):
    c.slant = 0.4
    P = dict(mat="metal", rough=0.05, finish=dict(metal=0.35, gloss=0.5))
    c.add("body", block([(0, 0.440, -0.50, 0.150, 0.150), (0, 0.470, -0.38, 0.250, 0.235), (0, 0.480, -0.08, 0.290, 0.265), (0, 0.500, 0.17, 0.250, 0.240), (0, 0.510, 0.28, 0.180, 0.180)], [(0, dark(SKIN)), (0.5, SKIN), (1, SKIN)], sides=8, belly=0.10), mat="hide", rough=0.05)
    # seams of light under the plates
    c.add("seams", [block([(0, y, z - 0.020, w, h), (0, y, z + 0.020, w, h)], [(0, 0xFF9A3C), (1, 0xFFD880)], sides=8, cap=(0, 0)) for y, z, w, h in ((0.512, -0.235, 0.283, 0.266), (0.520, 0.020, 0.298, 0.272))], mat="glow", glow=0.5, rough=0)
    c.add("plates", [block([(0, y, z0, w0, h0), (0, y + 0.008, (z0 + z1) / 2, max(w0, w1) + 0.012, max(h0, h1) + 0.014), (0, y, z1, w1, h1)], [(0, AMBER), (0.5, GOLD), (1, 0xF4C060)], sides=8, cap=(0, 0)) for y, z0, z1, w0, w1, h0, h1 in ((0.530, -0.480, -0.262, 0.195, 0.286, 0.185, 0.262), (0.530, -0.208, -0.008, 0.300, 0.312, 0.272, 0.284), (0.540, 0.048, 0.215, 0.310, 0.255, 0.278, 0.240))], **P)
    # the crown: pointed rays around the neck
    C = dict(follow=((0, 0.52, 0.2), 0.6, 0.03)); cen = vec([0, 0.560, 0.235])
    c.add("collar", turned([(0.200, -0.03), (0.262, 0.0), (0.250, 0.040), (0.190, 0.055)], tuple(cen), (0, 0.12, 1), [(0, AMBER), (0.6, GOLD), (1, IVORY)], sides=11), **P, **C)
    n = 11
    for k, (lo, hi, w, z, col) in enumerate(((0.225, 0.470, 0.066, -0.034, [(0, AMBER), (0.5, GOLD), (1, IVORY)]), (0.225, 0.385, 0.052, 0.014, [(0, 0xFF8A34), (1, 0xFFD880)]))):
        c.add(f"rays {k}", [plate([cen + (np.sin(a) * lo, np.cos(a) * lo, z), cen + (np.sin(a) * (lo + hi) / 2, np.cos(a) * (lo + hi) / 2, z - 0.015), cen + (np.sin(a) * hi, np.cos(a) * hi, z - 0.050)], w, 0.026, col, face=(0, 0.1, 1), outline=[(0, 0.9), (0.35, 1), (1, 0.04)]) for a in np.linspace(-2.05, 2.05, n - k) ], mat="metal" if k == 0 else "glow", glow=None if k == 0 else 0.4, rough=0.03, **C)
    # head: long, low, with the great horn
    H = dict(follow=((0, 0.55, 0.25), 0.6, 0.04))
    c.add("head", block([(0, 0.570, 0.265, 0.165, 0.160), (0, 0.575, 0.400, 0.160, 0.150), (0, 0.510, 0.560, 0.118, 0.110), (0, 0.440, 0.700, 0.100, 0.088)], [(0, dark(SKIN)), (0.5, SKIN), (1, 0x8A5270)], sides=8, cap=(0, 0.2)), mat="hide", rough=0.06, **H)
    c.add("brow plate", plate([(0, 0.735, 0.330), (0, 0.700, 0.480), (0, 0.610, 0.610)], 0.115, 0.040, [(0, GOLD), (1, 0xF4C060)], face=(0, 1, 0.6), outline=[(0, 0.75), (0.4, 1), (1, 0.45)], cup=-0.3), **{**P, **H})
    c.add("horn seat", turned([(0.082, -0.02), (0.090, 0.015), (0.066, 0.035)], (0, 0.545, 0.685), (0, 0.75, 0.6), GOLD, sides=7), **{**P, **H})
    c.add("horn", block([(0, 0.545, 0.690, 0.066), (0, 0.670, 0.770, 0.056), (0, 0.820, 0.810, 0.036), (0, 0.960, 0.790, 0.004)], [(0, 0xF08A30), (0.4, SUN), (1, 0xFFF6D8)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), mat="glow", glow=0.45, rough=0.05, **H)
    c.add("small horn", block([(0, 0.665, 0.545, 0.044), (0, 0.760, 0.585, 0.030), (0, 0.835, 0.590, 0.004)], [(0, 0xF08A30), (1, 0xFFE8B0)], up=(0, 0, 1), sides=5, cap=(0.2, 0)), mat="glow", glow=0.35, rough=0.05, **H)
    c.add("nostrils", [ball((s * 0.056, 0.462, 0.716), (0.040, 0.032, 0.024), 0x2A1024, turn=(0, s * 0.3, 0), n=7) for s in (-1, 1)], mat="ceramic", **H)
    c.add("mouth", block([(-0.096, 0.425, 0.640, 0.008), (-0.076, 0.402, 0.700, 0.011), (0.076, 0.402, 0.700, 0.011), (0.096, 0.425, 0.640, 0.008)], 0x2A1024, up=(0, 1, 0), sides=4), mat="ceramic", rough=0, **H)
    eyes(c, (0.128, 0.590, 0.530), 0.076, out=0.85, up=0.10, **H)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.110, 0.710, 0.360), (s * 0.200, 0.850, 0.375), 0.058, SKIN, inside=0xD88A7A, face=(s * 0.2, 0, 1)), mat="hide", **H)
        for n_, x, z, d in (("front", 0.205, 0.140, 0.035 * s), ("back", 0.205, -0.360, -0.035 * s)):
            c.add(f"{n_} leg {s}", block([(s * x, 0.360, z, 0.118), (s * x * 1.05, 0.190, z + 0.01, 0.088), (s * x * 1.05, 0.0, z + d, 0.100)], shades(SKIN), up=(0, 0, 1), sides=7, cap=(0.2, 0)), mat="hide"); c.add(f"{n_} guard {s}", turned([(0.104, 0.075), (0.122, 0.095), (0.112, 0.170), (0.092, 0.180)], (s * x * 1.05, 0, z + d * 0.6), color=[(0, AMBER), (1, GOLD)], sides=7), **P)
            c.add(f"{n_} toes {s}", [rock((s * x * 1.05 + dx, 0.034, z + d + 0.098 - abs(dx) * 0.55), (0.074, 0.070, 0.066), IVORY, seed=2, n=9) for dx in (-0.058, 0.0, 0.058)], mat="ceramic", rough=0)
    c.add("tail", block([(0, 0.520, -0.50, 0.034), (0.02, 0.420, -0.585, 0.024), (0.03, 0.330, -0.600, 0.020), (0.03, 0.235, -0.590, 0.036), (0.03, 0.170, -0.580, 0.005)], [(0, SKIN), (0.6, SKIN), (0.7, GOLD), (1, IVORY)], up=(0, 0, 1), sides=5), mat="hide", follow=((0, 0.52, -0.5), 0.5, 0.2))
