"""Clover Cub: a wolf pup sitting down, one ear up and one down, with a lucky clover on its head."""
from kit.anatomy import *

FUR, CREAM, LEAF = 0xB87A58, 0xF2DCC0, 0x3FA85A

def build(c):
    c.add("body", stone([(0.17, 0.04), (0.255, 0.14), (0.235, 0.32), (0.165, 0.52), (0.10, 0.60)], (0, 0, -0.05), (0, 1, 0.12), [(0, dark(FUR)), (0.5, FUR), (1, FUR)], cuts=20, wide=(1.0, 0.95), seed=2), mat="hide", rough=0)
    c.add("chest", block([(0, 0.545, 0.075, 0.115, 0.075), (0, 0.44, 0.130, 0.135, 0.095), (0, 0.28, 0.155, 0.085, 0.080), (0, 0.17, 0.150, 0.012, 0.02)], [(0, CREAM), (0.6, CREAM), (1, 0xC8A088)], up=(0, 0, 1), sides=7), mat="hide", rough=0.10)
    for s in (-1, 1):
        c.add(f"arm {s}", block([(s * 0.135, 0.42, 0.10, 0.068), (s * 0.140, 0.20, 0.175, 0.056), (s * 0.135, 0.075, 0.195, 0.058)], shades(FUR), up=(0, 0, 1), sides=6), block([(s * 0.135, 0.048, 0.165, 0.062, 0.046), (s * 0.135, 0.052, 0.265, 0.066, 0.050)], CREAM, sides=6), mat="hide")
        c.add(f"thigh {s}", rock((s * 0.215, 0.165, 0.02), (0.20, 0.30, 0.33), shades(FUR), seed=4, n=14), block([(s * 0.245, 0.045, 0.06, 0.062, 0.044), (s * 0.265, 0.048, 0.215, 0.068, 0.048)], CREAM, sides=6), mat="hide", rough=0.04)
    h = lambda m: m.turn(0, 0, -0.12, about=(0, 0.75, 0))
    c.add("head", h(stone([(0.12, -0.20), (0.245, -0.09), (0.275, 0.03), (0.215, 0.16), (0.10, 0.22)], (0, 0.765, 0.05), (0, 1, 0.05), [(0, dark(FUR)), (0.4, FUR), (1, 0xD09870)], cuts=24, wide=(1.10, 0.88), seed=9, flats=[((s * 0.125, 0.0, 0.215), (s * 0.35, 0.05, 1)) for s in (-1, 1)])), mat="hide", rough=0)
    c.add("cheeks", [h(plate([(s * 0.185, 0.835, 0.130), (s * 0.285, 0.760, 0.105), (s * 0.370, 0.665, 0.060)], 0.105, 0.05, [(0, FUR), (0.5, 0xD09870), (1, CREAM)], face=(s * 0.6, 0.1, 1), outline=[(0, 0.8), (0.4, 1), (1, 0.05)])) for s in (-1, 1)], mat="hide")
    c.add("muzzle", h(block([(0, 0.700, 0.235, 0.125, 0.090), (0, 0.690, 0.370, 0.080, 0.062)], [(0, CREAM), (1, 0xFFF0DC)], sides=7)), mat="hide")
    c.add("nose", h(rock((0, 0.735, 0.408), (0.078, 0.055, 0.050), 0x2A1424, seed=2, n=10)), h(block([(-0.045, 0.672, 0.400, 0.006), (0.0, 0.655, 0.420, 0.010), (0.045, 0.672, 0.400, 0.006)], 0x4A2430, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0)
    eyes(c, (0.130, 0.795, 0.252), 0.092, out=0.35)
    c.add("ear up", [h(m) for m in ear((0.170, 0.920, 0.03), (0.245, 1.205, -0.01), 0.100, FUR, inside=0xE09A8C, face=(0.25, 0.1, 1))], mat="hide", follow=((0.17, 0.92, 0), 0.4, 0.05))
    c.add("ear down", [h(plate([(-0.155, 0.935, 0.03), (-0.250, 1.055, 0.04), (-0.345, 1.040, 0.085), (-0.390, 0.930, 0.130)], 0.090, 0.028, [(0, FUR), (0.6, FUR), (1, dark(FUR))], face=(-0.3, 0.6, 1), outline=[(0, 0.75), (0.4, 1), (0.75, 0.7), (1, 0.04)]))], mat="hide", follow=((-0.16, 0.93, 0), 0.4, 0.12))
    # four leaves, each a heart of two halves
    top = vec([-0.005, 1.050, 0.115]); L = []
    for a in np.arange(4) * TAU / 4 + 0.5:
        T = euler(0.75, 0, -0.1); d = T @ vec([np.sin(a), 0, np.cos(a)]); n = T @ vec([np.cos(a), 0, -np.sin(a)]); o = T @ vec([0, 1, 0])
        for k in (-1, 1): L.append(plate([top, top + d * 0.10 + n * k * 0.030 + o * 0.035, top + d * 0.205 + n * k * 0.046 + o * 0.025], 0.054, 0.020, [(0, 0xD8F4A8), (0.30, 0x8AD07C), (0.5, LEAF), (1, 0x2E8A4E)], face=tuple(-d * 0.35 + o), outline=[(0, 0.2), (0.6, 1), (0.9, 0.72), (1, 0.35)]))
    c.add("clover", L, block([(-0.01, 0.95, 0.06, 0.018), (*top, 0.016)], LEAF, up=(0, 0, 1), sides=5), mat="painted", follow=((0, 0.95, 0.06), 0.3, 0.12))
    c.add("tail", block([(0.10, 0.12, -0.24, 0.050), (0.27, 0.13, -0.30, 0.088), (0.40, 0.22, -0.24, 0.085), (0.46, 0.35, -0.18, 0.012)], [(0, FUR), (0.55, FUR), (0.7, CREAM), (1, CREAM)], sides=6), mat="hide", follow=((0.1, 0.12, -0.24), 0.5, 0.22))
