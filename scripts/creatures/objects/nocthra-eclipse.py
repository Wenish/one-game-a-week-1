"""Total Eclipse: a black moon in front of the sun, on the stand of an old astronomer."""
from kit.anatomy import *

def build(c):
    c.slant = 0; m = vec([0, 0.84, 0]); BR = [(0, 0x5A2A34), (0.5, 0xB87040), (1, 0xF8C878)]
    c.add("sun", [crystal(m, m + (np.cos(a) * l, np.sin(a) * l, -0.08), w, [(0, 0xFFF8E0), (0.55, 0xFFD070), (0.8, 0xF07A5A), (1, 0x9A3AB0)], sides=4, shoulder=0.55, seed=i) for i, (a, l, w) in enumerate([(k * TAU / 18 + 0.05, 0.62 if k % 2 == 0 else 0.50, 0.095 if k % 2 == 0 else 0.070) for k in range(18)])], turned([(0.02, 0), (0.40, 0), (0.39, 0.04), (0.02, 0.05)], m - (0, 0, 0.08), (0, 0, 1), 0xFFF0C0, sides=16), mat="glow", glow=0.5, rough=0)
    c.add("moon", stone([(0.06, -0.33), (0.26, -0.20), (0.335, 0.0), (0.26, 0.20), (0.06, 0.33)], m + (0, 0, 0.06), (0, 1, 0), [(0, 0x0E081E), (0.6, 0x241848), (1, 0x4A3888)], cuts=32, seed=7), mat="hide", rough=0); c.add("craters", [ball(m + (0, 0, 0.06) + unit(vec(d)) * 0.318, (s, s, 0.05), 0x160E2C, turn=(-d[1] * 0.9, np.arctan2(d[0], d[2]), 0), n=7) for d, s in (((0.4, 0.35, 1), 0.15), ((-0.45, -0.1, 1), 0.12), ((0.1, -0.5, 1), 0.10), ((-0.2, 0.55, 1), 0.08))], mat="hide", rough=0.05)
    c.add("stand", turned([(0.28, 0), (0.30, 0.05), (0.20, 0.10), (0.06, 0.14), (0.05, 0.22)], color=BR, sides=9), block([(0, 0.20, 0, 0.05), (0, 0.34, 0.02, 0.040)], 0xC87A40, up=(0, 0, 1), sides=6), block([(np.cos(a) * 0.53, 0.84 + np.sin(a) * 0.53, 0.02, 0.030, 0.045) for a in np.linspace(-np.pi - 0.25, 0.25, 13)], BR, up=(0, 0, 1), sides=5), [ball((s * 0.52, 0.985, 0.02), 0.095, 0xFFD890, n=8) for s in (-1, 1)], mat="metal", rough=0.03)
    c.add("bead", crystal(m + (0.24, 0.24, 0.10), m + (0.33, 0.33, 0.13), 0.07, 0xFFFFFF, sides=4, shoulder=0.5), mat="glow", glow=1.0)
