"""Flashover: a fire hydrant that took its name literally."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; R = [(0, 0x6A1828), (0.5, 0xC83A30), (1, 0xF07048)]; Y = [(0, 0xA85A28), (1, 0xFFC860)]
    c.add("body", turned([(0.27, 0), (0.28, 0.07), (0.20, 0.10), (0.20, 0.60), (0.25, 0.63), (0.25, 0.69), (0.21, 0.71), (0.17, 0.82), (0.07, 0.88)], color=R, sides=9), mat="ceramic", rough=0.04); c.add("bolts", [box((np.sin(a) * 0.245, 0.10, np.cos(a) * 0.245), 0.055 * np.ones(3), 0xFFC860, turn=(0, a, 0)) for a in np.arange(7) * TAU / 7] + [turned([(0.055, 0.86), (0.055, 0.95), (0.03, 0.97)], color=Y, sides=5)], mat="metal", rough=0.03)
    for s in (-1, 1): c.add(f"side {s}", turned([(0.115, 0), (0.115, 0.10), (0.145, 0.11), (0.145, 0.17), (0.09, 0.19)], (s * 0.15, 0.44, 0), (s, 0, 0), Y, sides=8), mat="metal", rough=0.03); flame(c, f"blast {s}", (s * 0.33, 0.44, 0), 0.40, 0.17, lean=(s * 0.38, 0), seed=3 + s)
    c.add("front", turned([(0.135, 0), (0.135, 0.07), (0.165, 0.08), (0.165, 0.15), (0.115, 0.16), (0.10, 0.11)], (0, 0.36, 0.15), (0, 0, 1), [(0, 0xA85A28), (0.7, 0xFFC860), (1, 0x3A1020)], sides=9), mat="metal", rough=0.03); c.add("glut", rock((0, 0.36, 0.28), (0.20, 0.20, 0.12), 0xFFF0B0, seed=2, n=12), mat="glow", glow=0.7, rough=0)
    c.add("jet", block([(0, 0.36, 0.30, 0.090), (0, 0.27, 0.48, 0.110, 0.09), (0, 0.08, 0.60, 0.15, 0.08), (0, 0.03, 0.74, 0.20, 0.03)], [(0, 0xFFF0B0), (0.5, 0xFFA040), (1, 0xE8482A)], up=(0, 1, 0), sides=6), mat="glow", glow=0.42, rough=0.08)
    eyes(c, (0.085, 0.565, 0.180), 0.075, out=0.3)
    c.mark("body", [(-0.13, 0.76, 0.15), (-0.10, 0.80, 0.12)], 0.016, 0xFFE0C0, 0.9)
