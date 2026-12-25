"""Thousand Cranes: fold a thousand and you get a wish. These are the first five; the other nine hundred and ninety-five are on their way."""
from kit.anatomy import *

def crane(c, i, at, k, yaw, roll, col, glow=0.0):
    """Folded from one sheet: a body, two wings, a neck with a bent head, a tail."""
    M = lambda m: m.scale(k).turn(0.10, yaw, roll).move(*at); A, B, C = col; W = [(0, C), (0.5, B), (1, A)]; add = lambda n, *p, m="painted": c.add(f"{n} {i}", *[M(x) for x in p], mat=m, rough=0, **(dict(glow=glow) if glow else {}))
    add("body", block([(0, 0.0, 0.17, 0.010, 0.012), (0, -0.015, 0.03, 0.082, 0.080), (0, 0.0, -0.15, 0.010, 0.012)], [(0, A), (0.5, B), (1, A)], sides=4, turn=0.0))
    for s in (-1, 1): add(f"wing {s}", sheet([(s * 0.010, 0.045, 0.110), (s * 0.300, 0.265, 0.075), (s * 0.560, 0.350, -0.090), (s * 0.010, 0.045, -0.105)], W, 0.018), sheet([(s * 0.012, 0.028, 0.115), (s * 0.290, 0.225, 0.090), (s * 0.012, 0.028, -0.02)], [(0, C), (1, B)], 0.014))
    add("neck", block([(0, 0.0, 0.130, 0.034, 0.040), (0, 0.150, 0.240, 0.022, 0.028), (0, 0.270, 0.300, 0.012, 0.014)], [(0, B), (1, A)], up=(0, 0, 1), sides=4, turn=0.0), block([(0, 0.265, 0.290, 0.016, 0.018), (0, 0.215, 0.400, 0.003, 0.004)], 0xE8485A if i < 3 else A, sides=4, turn=0.0)); add("tail", block([(0, 0.0, -0.120, 0.034, 0.040), (0, 0.120, -0.270, 0.018, 0.024), (0, 0.230, -0.360, 0.003, 0.004)], [(0, B), (1, A)], up=(0, 0, -1), sides=4, turn=0.0))

def build(c):
    c.slant = 0.2; WHITE, SKY, DEEP, GOLD = (0xFFFFFF, 0xD0E0FA, 0x7A98E0), (0xC8FFFF, 0x5CC8F0, 0x2A6AC8), (0xA0B8FF, 0x4A68D8, 0x263A98), (0xFFF0C0, 0xF0B860, 0xB87840)
    crane(c, 0, (0.0, 0.600, 0.120), 1.00, 0.45, 0.10, WHITE); crane(c, 1, (-0.460, 1.090, -0.180), 0.56, 0.80, -0.20, SKY); crane(c, 2, (0.490, 1.150, -0.200), 0.50, 0.20, 0.25, GOLD); crane(c, 3, (0.480, 0.330, -0.080), 0.46, 0.55, 0.15, DEEP); crane(c, 4, (-0.480, 0.300, 0.0), 0.42, 0.90, -0.15, GOLD)
    c.add("thread", block([(-0.420, 0.220, 0.02, 0.006), (-0.220, 0.300, 0.10, 0.007), (0.05, 0.440, 0.10, 0.007), (0.330, 0.720, -0.02, 0.007), (0.460, 1.060, -0.18, 0.006)], 0xE8485A, up=(0, 0, 1), sides=4), mat="painted", rough=0)
