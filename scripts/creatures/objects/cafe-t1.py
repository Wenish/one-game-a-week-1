"""Stacked Coffee: three cups on top of each other, and the lowest one has doubts."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; c.add("saucer", turned([(0.20, 0), (0.44, 0.05), (0.47, 0.08), (0.38, 0.08), (0.20, 0.05)], color=[(0, dark(0xE8D8D0)), (0.5, 0xE8D8D0), (1, 0xB898A8)], sides=11), mat="ceramic")
    for i, (x, y, r, h, col, side, tilt) in enumerate(((0.0, 0.07, 0.33, 0.40, 0x2E8A94, 1, 0.0), (0.035, 0.44, 0.285, 0.35, 0xD04A5C, -1, -0.05), (-0.02, 0.755, 0.245, 0.31, 0xE8A24A, 1, 0.09))):
        n0 = len(c.pieces); cup(c, (x, y, 0), r, h, col, sides=9, handle=side, drink=None if i < 2 else 0x6A3A22, name=f"cup {i}")
        for p in c.pieces[n0:]:
            for m in p["meshes"] + p["light"]: m.turn(0, 0, tilt, about=(x, y, 0))
    eyes(c, (0.105, 0.305, 0.285), 0.085, out=0.25, up=0.25); c.add("mouth", block([(-0.05, 0.195, 0.278, 0.010), (0.0, 0.215, 0.285, 0.014), (0.05, 0.195, 0.278, 0.010)], 0x1A1030, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("cream", [rock((-0.05 + x, y, z), s, 0xFFF0DC, seed=i, n=12) for i, (x, y, z, s) in enumerate(((0, 1.07, 0, (0.30, 0.15, 0.30)), (0.02, 1.15, 0.01, (0.20, 0.13, 0.20)), (0.03, 1.215, 0.01, (0.10, 0.11, 0.10))))], mat="hide", rough=0)
    c.add("stick", block([(-0.14, 1.03, 0.04, 0.026), (-0.28, 1.36, 0.06, 0.026)], [(0, 0x6A3428), (0.5, 0xC87A44), (1, 0x8A4A30)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="painted")
