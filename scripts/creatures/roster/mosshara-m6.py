"""Canopy Titan: a mountain of stone and bark on its knuckles, with a whole wood on its shoulders and a cottage in it."""
from kit.anatomy import *

ROCKC, BARK, LEAF, SUN = 0x7A7688, 0x7A5038, 0x3E8E46, 0xB4DC5C

def build(c):
    S = [(0, dark(ROCKC)), (0.5, ROCKC), (1, 0xA8A4B0)]; T = [(0, dark(BARK)), (0.5, BARK), (1, 0xA87850)]
    c.add("hips", stone([(0.12, 0.20), (0.205, 0.27), (0.215, 0.40), (0.15, 0.50)], (0, 0, -0.14), color=S, cuts=14, seed=3), mat="hide", rough=0)
    c.add("chest", stone([(0.17, -0.20), (0.300, -0.08), (0.325, 0.06), (0.24, 0.20)], (0, 0.620, 0.0), (0, 1, 0.32), S, cuts=20, seed=11, wide=(1.10, 0.86)), mat="hide", rough=0, finish=dict(crack=0.5))
    # roots grow over the stone like straps
    c.add("roots", [block([(s * 0.08, 0.83, 0.20, 0.034), (s * 0.150, 0.70, 0.290, 0.036), (s * 0.110, 0.55, 0.300, 0.030), (s * 0.170, 0.42, 0.190, 0.020)], T, up=(0, 0, 1), sides=5) for s in (-1, 1)], block([(-0.13, 0.62, 0.300, 0.022), (0.0, 0.585, 0.325, 0.026), (0.13, 0.62, 0.300, 0.022)], T, up=(0, 0, 1), sides=5), mat="hide", rough=0.10)
    # an old kind face, low between the shoulders
    c.add("head", block([(0, 0.800, 0.180, 0.135, 0.125), (0, 0.795, 0.290, 0.160, 0.142), (0, 0.765, 0.385, 0.128, 0.108)], S, sides=8, cap=(0.2, 0.25)), mat="hide", rough=0.05)
    c.add("sockets", [ball((s * 0.080, 0.815, 0.385), (0.115, 0.125, 0.06), 0x2A2440, turn=(-0.05, s * 0.35, 0), n=8) for s in (-1, 1)], mat="ceramic", rough=0)
    eyes(c, (0.082, 0.815, 0.406), 0.082, out=0.35, tall=1.1, iris=0xC8F060, glow=0.5)
    c.add("beard", [plate([(x, 0.745 - abs(x) * 0.2, 0.395 - abs(x) * 0.5), (x * 1.15, 0.620, 0.425 - abs(x) * 0.5), (x * 0.9, 0.470 + abs(x) * 1.3, 0.385 - abs(x) * 0.3)], 0.062, 0.035, [(0, 0x3A7A44), (0.6, 0x6AB058), (1, SUN)], face=(x * 4, 0.1, 1), outline="petal") for x in (-0.095, 0.095, -0.040, 0.045)], mat="painted", follow=((0, 0.74, 0.39), 0.4, 0.08))
    c.add("nose", block([(0, 0.800, 0.410, 0.032, 0.030), (0, 0.755, 0.450, 0.044, 0.034)], S, up=(0, 0, 1), sides=5), mat="hide")
    for s in (-1, 1):
        w = dict(follow=((s * 0.3, 0.75, 0.05), 0.8, 0.02))
        c.add(f"shoulder {s}", rock((s * 0.360, 0.735, 0.020), (0.310, 0.290, 0.320), S, seed=6 + s, n=15), mat="hide", rough=0, finish=dict(crack=0.5))
        c.add(f"arm {s}", block([(s * 0.390, 0.680, 0.03, 0.098), (s * 0.475, 0.450, 0.10, 0.082), (s * 0.460, 0.235, 0.205, 0.105)], T, up=(0, 0, 1), sides=6, cap=(0, 0)), [block([(s * 0.40, 0.62, 0.12, 0.020), (s * 0.505, 0.44, 0.165, 0.024), (s * 0.43, 0.27, 0.300, 0.018)], T, up=(0, 0, 1), sides=5)], mat="hide", rough=0.08)
        c.add(f"fist {s}", rock((s * 0.455, 0.135, 0.235), (0.285, 0.265, 0.290), S, seed=12 + s, n=15), [rock((s * (0.375 + 0.080 * i), 0.090, 0.360), (0.100, 0.150, 0.110), S, seed=20 + i, n=11) for i in range(3)], mat="hide", rough=0, finish=dict(crack=0.5))
        c.add(f"leg {s}", block([(s * 0.150, 0.32, -0.17, 0.105), (s * 0.185, 0.10, -0.15, 0.100)], T, up=(0, 0, 1), sides=6), rock((s * 0.190, 0.075, -0.110), (0.230, 0.150, 0.290), S, seed=30 + s, n=14), mat="hide", rough=0)
        c.add(f"moss {s}", rock((s * 0.375, 0.860, 0.045), (0.250, 0.090, 0.270), [(0, 0x3A7A44), (1, 0x8AC85C)], seed=9 + s, n=12), mat="hide", rough=0)
    # the wood: a short trunk and seven crowns, lit from above
    c.add("trunk", block([(0, 0.78, -0.10, 0.130), (0, 0.98, -0.13, 0.085), (0, 1.08, -0.13, 0.090)], T, up=(0, 0, 1), sides=7), [block([(0, 0.93, -0.12, 0.045), (x * 0.6, 1.02, z * 0.6 - 0.05, 0.036), (x, 1.10, z, 0.026)], T, up=(0, 0, 1), sides=5) for x, z in ((0.22, -0.05), (-0.22, -0.08), (0.05, 0.10))], mat="hide", rough=0.08)
    G = [(0, 0x1E5A3C), (0.45, LEAF), (1, SUN)]
    c.add("crown", [rock(p, s, G, seed=i + 50, n=16) for i, (p, s) in enumerate((((0.0, 1.255, -0.13), (0.46, 0.36, 0.44)), ((0.285, 1.150, -0.07), (0.36, 0.27, 0.35)), ((-0.285, 1.165, -0.10), (0.37, 0.28, 0.35)), ((0.10, 1.135, 0.115), (0.34, 0.25, 0.28)), ((-0.14, 1.130, 0.095), (0.31, 0.24, 0.27)), ((0.10, 1.120, -0.345), (0.37, 0.27, 0.28)), ((-0.16, 1.130, -0.335), (0.32, 0.25, 0.26))))], mat="hide", rough=0, finish=dict(loose=1.0, cells=0.06), follow=((0, 0.95, -0.12), 1.0, 0.03))
    # somebody lives up there
    H = vec([0.185, 1.335, 0.050]); c.add("cottage", box(tuple(H), (0.120, 0.100, 0.105), 0xF0DCB8, turn=(0, 0.35, 0)), [box(tuple(H + (0.0, 0.072, 0.0) + euler(0, 0.35, 0) @ vec([s * 0.036, 0, 0])), (0.095, 0.022, 0.135), 0xC84A3C, turn=(0, 0.35, 0)).turn(0, 0, -s * 0.70, about=tuple(H + (0.0, 0.072, 0.0) + euler(0, 0.35, 0) @ vec([s * 0.036, 0, 0]))) for s in (-1, 1)], mat="painted", rough=0)
    c.add("window", box(tuple(H + euler(0, 0.35, 0) @ vec([0.0, 0.0, 0.054])), (0.042, 0.050, 0.010), 0xFFD060, turn=(0, 0.35, 0)), mat="glow", glow=0.6, rough=0)
