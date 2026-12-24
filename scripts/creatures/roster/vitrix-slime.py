"""Cosmic Slime: a drop of the night sky with feelers and a kind face."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; J = [(0, 0x1E3AB8), (0.45, 0x2E7AE8), (0.85, 0x6ACCFA), (1, 0xD0F8FF)]; follow = dict(follow=((0, 0.0, 0), 0.9, 0.10))
    c.add("body", stone([(0.46, 0.02), (0.44, 0.14), (0.40, 0.34), (0.32, 0.56), (0.18, 0.72), (0.06, 0.76)], (0, 0, 0), (0, 1, 0), J, cuts=30, wide=(1.05, 0.92), seed=12, flats=[((s * 0.17, 0.36, 0.33), (s * 0.35, 0.25, 1)) for s in (-1, 1)]), mat="jelly", glow=0.08, rough=0, **follow)
    c.add("skirt", [rock((np.sin(a) * 0.43, 0.075, np.cos(a) * 0.38), s, [(0, 0x1E3AB8), (0.6, 0x3A8AF0), (1, 0x9AE4FF)], seed=i + 2, n=13) for i, (a, s) in enumerate(((0.35, (0.40, 0.17, 0.28)), (1.35, (0.40, 0.19, 0.34)), (2.4, (0.38, 0.16, 0.30)), (3.6, (0.38, 0.17, 0.30)), (4.75, (0.42, 0.19, 0.34)), (5.75, (0.40, 0.16, 0.28))))], mat="jelly", glow=0.07, rough=0)
    eyes(c, (0.150, 0.375, 0.345), 0.115, out=0.28, up=0.25, tall=1.25); c.add("smile", block([(-0.045, 0.275, 0.392, 0.010), (0, 0.250, 0.402, 0.016), (0.045, 0.275, 0.392, 0.010)], 0x141040, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("cheeks", [ball((s * 0.255, 0.275, 0.330), (0.09, 0.055, 0.03), 0xC87AF0, turn=(0, s * 0.6, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s, t in ((-1, (-0.24, 1.02, 0.05)), (1, (0.21, 0.97, 0.06))): c.add(f"feeler {s}", block([(s * 0.10, 0.68, 0.02, 0.050), (s * 0.17, 0.82, 0.03, 0.036), (*t, 0.034)], J, up=(0, 0, 1), sides=6), mat="jelly", glow=0.08, follow=((s * 0.1, 0.68, 0), 0.4, 0.2), phase=0.2 * s); c.add(f"tip {s}", rock(t, 0.155, [(0, 0x6ACCFA), (1, 0xF0FFFF)], seed=4 + s, n=13), mat="glow", glow=0.32, rough=0, follow=((s * 0.1, 0.68, 0), 0.4, 0.2), phase=0.2 * s)
    # stars it has swallowed
    c.add("stars", [ball(p, k, 0xE8FFFF, n=6) for p, k in (((-0.24, 0.52, 0.255), 0.045), ((0.05, 0.60, 0.270), 0.035), ((0.29, 0.50, 0.19), 0.04), ((-0.36, 0.30, 0.18), 0.035), ((0.0, 0.15, 0.41), 0.035), ((-0.06, 0.52, 0.32), 0.028))], mat="glow", glow=0.7, rough=0, **follow); c.mark("body", [(-0.24, 0.60, 0.17), (-0.13, 0.68, 0.17)], 0.024, 0xFFFFFF, 0.95)
