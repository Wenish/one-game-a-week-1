"""Brain Freeze: too much ice cream, too fast. It will be over in a moment, and in that moment the fight is."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; P = [(0, 0xC05A9A), (0.5, 0xF49AC0), (1, 0xFFD8E4)]
    # a brain that melts like a scoop, in a waffle cone cup
    c.add("cone", turned([(0.13, 0.0), (0.16, 0.02), (0.34, 0.44), (0.37, 0.46), (0.37, 0.52), (0.30, 0.52)], color=[(0, 0x9A5A2E), (0.6, 0xE8A858), (0.85, 0xFFD890), (1, 0x9A5A2E)], sides=9), mat="hide", rough=0.02); c.add("waffle", [block([(np.sin(a) * 0.15, 0.03, np.cos(a) * 0.15, 0.012), (np.sin(a + d * 0.7) * 0.352, 0.44, np.cos(a + d * 0.7) * 0.352, 0.012)], 0xB87038, up=(np.sin(a), 0, np.cos(a)), sides=4) for a in np.arange(6) * TAU / 6 for d in (-1, 1)], mat="hide", rough=0)
    c.add("scoop", stone([(0.26, -0.20), (0.36, -0.08), (0.37, 0.10), (0.26, 0.28), (0.10, 0.34)], (0, 0.70, 0), color=P, cuts=30, seed=5, wide=(1, 0.92)), mat="hide", rough=0)
    r = np.random.default_rng(6)
    for s in (-1, 1):
        for k, (x0, y0, x1, y1, z) in enumerate(((0.05, 0.98, 0.20, 1.02, 0.12), (0.06, 1.06, 0.22, 0.98, -0.05), (0.30, 0.88, 0.36, 0.72, 0.12), (0.34, 0.86, 0.35, 0.68, -0.10), (0.18, 0.92, 0.30, 0.94, 0.16))): c.add(f"fold {s} {k}", block([(s * x0, y0, z + 0.05, 0.055), (s * (x0 + x1) / 2 + s * 0.02, (y0 + y1) / 2 + 0.05, z + 0.06, 0.060), (s * x1, y1, z, 0.052)], [(0, 0xE880B0), (0.5, 0xFFB8D4), (1, 0xE880B0)], up=(0, 0, 1), sides=6), mat="hide", rough=0.02)
    c.add("drips", [block([(np.sin(a) * 0.35, 0.58, np.cos(a) * 0.33, 0.07, 0.04), (np.sin(a) * 0.385, 0.50 - h, np.cos(a) * 0.365, 0.05, 0.035)], P, up=(np.sin(a), 0, np.cos(a)), sides=6) for a, h in ((-0.9, 0.05), (-0.35, 0.14), (0.25, 0.04), (0.75, 0.12), (1.5, 0.06), (-1.6, 0.1))], mat="hide", rough=0)
    # its eyes are shut tight
    for s in (-1, 1): c.add(f"eye {s}", block([(s * 0.075, 0.74, 0.350, 0.017), (s * 0.150, 0.705, 0.345, 0.018), (s * 0.075, 0.67, 0.350, 0.017)], INK, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("mouth", block([(-0.07, 0.60, 0.350, 0.014), (-0.035, 0.625, 0.355, 0.014), (0, 0.60, 0.358, 0.014), (0.035, 0.625, 0.355, 0.014), (0.07, 0.60, 0.350, 0.014)], INK, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    # ice has grown on it
    c.add("ice", [crystal((x * 0.75, y, z), (x * 1.55, y + h, z * 1.2), w, [(0, 0x5AB8F4), (0.6, 0xB8ECFF), (1, 0xFFFFFF)], seed=i) for i, (x, y, z, h, w) in enumerate(((-0.30, 0.86, 0.10, 0.26, 0.075), (-0.20, 0.96, 0.0, 0.34, 0.080), (0.02, 1.00, -0.05, 0.36, 0.080), (0.24, 0.95, 0.0, 0.30, 0.080), (0.33, 0.84, 0.10, 0.20, 0.065)))], mat="crystal", rough=0, glow=0.12)
