"""Thornling: a seedling the size of a mug. A fat bulb with big eyes, two root feet and one leaf it's very proud of."""
from kit.anatomy import *

SKIN, GREEN, ROSE = 0x7EA04A, 0x4C9A4A, 0xE0607C

def build(c):
    c.add("body", stone([(0.17, 0.10), (0.30, 0.20), (0.345, 0.38), (0.29, 0.58), (0.15, 0.74), (0.06, 0.84)], color=[(0, dark(SKIN)), (0.45, SKIN), (1, 0xB8CC68)], cuts=24, wide=(1.04, 0.94), seed=6, flats=[((s * 0.13, 0.42, 0.285), (s * 0.35, 0.08, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.135, 0.440, 0.292), 0.125, out=0.32, tall=1.2)
    c.add("cheeks", [ball((s * 0.235, 0.325, 0.245), (0.075, 0.050, 0.028), 0xE88C70, turn=(0, s * 0.7, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    c.add("mouth", block([(-0.055, 0.328, 0.325, 0.010), (0.0, 0.298, 0.338, 0.017), (0.055, 0.328, 0.325, 0.010)], 0x2A3018, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    for s in (-1, 1):
        c.add(f"foot {s}", block([(s * 0.13, 0.17, 0.0, 0.080), (s * 0.155, 0.070, 0.02, 0.085, 0.080), (s * 0.165, 0.040, 0.140, 0.062, 0.040)], [(0, dark(SKIN)), (1, 0x8A6A3C)], up=(0, 0, 1), sides=6), mat="hide")
        c.add(f"thorns {s}", [horn([(s * x, y, z), (s * (x + 0.045), y + 0.035, z - 0.01), (s * (x + 0.11), y + 0.095, z - 0.03)], 0.042, 0xC4525C, tip=0xF6D0A8) for x, y, z in ((0.30, 0.47, 0.0), (0.255, 0.60, -0.09), (0.30, 0.30, -0.10), (0.16, 0.60, -0.22), (0.20, 0.36, -0.27))], mat="hide")
        c.add(f"leaf {s}", leaf((s * 0.02, 0.82, 0), (s * (0.36 if s > 0 else 0.24), 1.10 if s > 0 else 1.00, 0.06), 0.115 if s > 0 else 0.08, GREEN, bow=0.06, thick=0.022, face=(-s * 0.5, 0.8, 0.5)), mat="painted", follow=((0, 0.8, 0), 0.4, 0.2), phase=0.2 * s)
    c.add("bud", block([(0, 0.80, 0, 0.040), (0, 0.90, 0.0, 0.052), (0.0, 0.985, 0.0, 0.058), (0, 1.07, 0.0, 0.008)], [(0, GREEN), (0.4, ROSE), (1, 0xFFC0B8)], up=(0, 0, 1), sides=5), mat="painted", follow=((0, 0.8, 0), 0.4, 0.1))
