"""Stage Fright: the curtain opens, and there it stands. With all those eyes."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; R = lambda k: [(0, 0x5A1450), (0.5, (0xB83A8A, 0x942A78)[k % 2]), (1, 0xF08AC0)]
    c.add("stage", block([(-0.72, 0.05, 0.0, 0.40, 0.05), (0.72, 0.05, 0.0, 0.40, 0.05)], [(0, 0x4A2A5A), (0.5, 0x8A5A8A), (1, 0x4A2A5A)], sides=4, cap=(0, 0)), [box((x, 0.102, 0.0), (0.012, 0.008, 0.78), 0x3A1E4A) for x in np.linspace(-0.55, 0.55, 6)], mat="hide", rough=0)
    # curtains in folds, held open
    for s in (-1, 1):
        for k in range(4): c.add(f"curtain {s} {k}", block([(s * (0.30 + k * 0.125), 1.18, -0.16, 0.075, 0.06), (s * (0.40 + k * 0.095), 0.80, -0.14, 0.066, 0.06), (s * (0.56 + k * 0.045), 0.52, -0.12, 0.045, 0.06), (s * (0.50 + k * 0.070), 0.10, -0.14, 0.066, 0.06)], R(k), up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.02)
        c.add(f"cord {s}", block([(s * 0.52, 0.54, -0.05, 0.026), (s * 0.63, 0.50, -0.03, 0.028), (s * 0.74, 0.54, -0.06, 0.026)], 0xFFD070, up=(0, 0, 1), sides=5), block([(s * 0.60, 0.50, -0.02, 0.022), (s * 0.59, 0.36, 0.0, 0.040)], 0xFFD070, up=(0, 0, 1), sides=6), mat="painted", rough=0)
    c.add("top", [block([(x - 0.13, 1.20, -0.08, 0.05, 0.05), (x, 1.10, -0.06, 0.07, 0.05), (x + 0.13, 1.20, -0.08, 0.05, 0.05)], R(i), up=(0, 0, 1), sides=6) for i, x in enumerate(np.linspace(-0.56, 0.56, 5))], block([(-0.76, 1.27, -0.12, 0.05), (0.76, 1.27, -0.12, 0.05)], 0xE8A848, sides=6), mat="hide", rough=0.02)
    # the ghost that has forgotten its line, in a light that's far too bright
    c.add("ghost", stone([(0.22, 0.0), (0.20, 0.16), (0.205, 0.38), (0.15, 0.54), (0.06, 0.61)], (0, 0.15, 0.08), color=[(0, 0x8A7AC8), (0.4, 0xD8D0F8), (1, 0xFFFFFF)], cuts=24, seed=5, flats=[((0, 0.36, 0.19), (0, 0.05, 1))]), [block([(np.sin(a) * 0.16, 0.24, 0.08 + np.cos(a) * 0.16, 0.055), (np.sin(a) * 0.20, 0.12, 0.08 + np.cos(a) * 0.20, 0.038)], 0xB8ACE8, up=(0, 0, 1), sides=5) for a in np.arange(7) * TAU / 7], mat="hide", rough=0)
    c.add("eyes", [ball((s * 0.078, 0.530, 0.265), (0.095, 0.120, 0.04), INK, n=9) for s in (-1, 1)], block([(-0.055, 0.405, 0.272, 0.012), (-0.02, 0.425, 0.278, 0.013), (0.02, 0.405, 0.278, 0.013), (0.055, 0.425, 0.272, 0.012)], INK, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("sparks", [ball((s * 0.078 + d, 0.555 + d, 0.288), k, 0xFFFFFF, n=6) for s in (-1, 1) for d, k in ((0.014, 0.032), (-0.02, 0.018))], mat="eye", glow=0.7)
    c.add("hands", [block([(s * 0.17, 0.42, 0.18, 0.045), (s * 0.13, 0.33, 0.29, 0.042)], 0xF0ECFF, up=(0, 0, 1), sides=6) for s in (-1, 1)], mat="hide", rough=0.02); c.add("sweat", [ball((s * 0.24, y, 0.16), (0.04, 0.065, 0.04), 0x8AE0FF, n=6) for s, y in ((-1, 0.72), (1, 0.80), (1, 0.66))], mat="glow", glow=0.4, rough=0); c.add("pool", ball((0, 0.108, 0.08), (0.70, 0.014, 0.50), 0xFFF0C0, n=14), mat="glow", glow=0.45, rough=0)
    # the audience
    c.add("crowd", [ball((x, 0.0 + y, 0.52), (0.24, 0.24, 0.18), 0x2A1840, n=9) for x, y in ((-0.50, 0.04), (-0.18, 0.0), (0.16, 0.02), (0.50, 0.05))], mat="hide", rough=0.02); c.add("looks", [ball((x + d * 0.045, y + 0.055, 0.60), (0.032, 0.040, 0.02), 0xFFE070, n=6) for x, y in ((-0.50, 0.04), (-0.18, 0.0), (0.16, 0.02), (0.50, 0.05)) for d in (-1, 1)], mat="eye", glow=0.7)
