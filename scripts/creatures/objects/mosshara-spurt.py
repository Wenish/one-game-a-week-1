"""Growth Spurt: it was a seedling this morning. The pot didn't keep up."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; P = [(0, 0x8A3E2A), (0.5, 0xD8784A), (1, 0xFFB888)]
    c.add("pot", turned([(0.19, 0.0), (0.28, 0.27), (0.32, 0.28), (0.33, 0.37), (0.28, 0.38), (0.26, 0.32)], (0, 0, 0), color=P, sides=9), ball((0, 0.345, 0), (0.52, 0.06, 0.52), 0x4A2A24, n=9), mat="ceramic", rough=0.03); c.add("crack", [block([(*p, 0.013), (*q, 0.010)], 0x5A1E1A, up=(0, 0, 1), sides=4) for p, q in (((0.08, 0.30, 0.285), (0.03, 0.20, 0.265)), ((0.03, 0.20, 0.265), (0.10, 0.12, 0.240)), ((0.03, 0.20, 0.265), (-0.05, 0.14, 0.245)))], mat="painted", rough=0)
    # a stem that shot up in a spring, with leaves that get bigger
    S = spline([(0, 0.34, 0), (0.17, 0.50, 0.07), (-0.13, 0.68, 0.05), (0.10, 0.86, 0.02), (0.0, 1.02, 0.03)], 13); c.add("stem", block([(*p, 0.060 - 0.002 * i) for i, p in enumerate(S)], [(0, 0x3E7A34), (0.6, 0x7AC84E), (1, 0xB8F078)], up=(0, 0, 1), sides=6), mat="hide", rough=0.02)
    c.add("leaves", leaf((0.15, 0.51, 0.07), (0.46, 0.60, 0.16), 0.10, 0x5AAA48, bow=0.06), leaf((-0.11, 0.68, 0.05), (-0.48, 0.80, 0.14), 0.125, 0x6EC04E, bow=0.07), leaf((0.09, 0.86, 0.02), (0.50, 1.00, 0.12), 0.140, 0x86D85A, bow=0.08), mat="painted", rough=0.03)
    # the head: a bud with a face that's as surprised as you
    c.add("bud", stone([(0.11, -0.16), (0.185, -0.05), (0.180, 0.06), (0.10, 0.17)], (0, 1.10, 0.05), (0, 1, 0.1), [(0, 0x6AAE44), (0.5, 0xA8E45E), (1, 0xE8FFA8)], cuts=20, seed=8, flats=[((s * 0.08, 0.0, 0.155), (s * 0.25, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.075, 1.115, 0.218), 0.066, out=0.25, up=0.05); c.add("mouth", ball((0, 1.030, 0.215), (0.055, 0.060, 0.03), 0x3A4A20, n=8), mat="ceramic", rough=0); c.add("crest", [leaf((0, 1.25, 0.03), (d, 1.38 - abs(d) * 0.35, 0.05), 0.05, 0xC8F46A) for d in (-0.16, 0.0, 0.16)], mat="painted", rough=0.02)
    # arrows upward, and shards of the pot
    c.add("arrows", [sheet([(x, y + 0.13, 0.12), (x - 0.085, y, 0.12), (x + 0.085, y, 0.12)], 0xE8FF8A, 0.05) for x, y in ((-0.44, 0.42), (-0.44, 0.27), (0.46, 0.26))] + [], mat="glow", glow=0.45, rough=0); c.add("shards", [sheet([(x, 0.02, z), (x + 0.13, 0.03, z + 0.03), (x + 0.05, 0.10, z + 0.02)], P[1][1], 0.05) for x, z in ((-0.42, 0.28), (0.30, 0.30))], mat="ceramic", rough=0)
