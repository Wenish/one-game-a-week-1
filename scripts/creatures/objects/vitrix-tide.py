"""High Tide: a wave as tall as a house, and a rubber duck that has waited for it all its life."""
from kit.anatomy import *

def build(c):
    c.slant = 0; W = [(0, 0x123A7A), (0.4, 0x1E6AC0), (0.8, 0x3AB4E8), (1, 0xC8F8FF)]
    for i, (x, h, col) in enumerate(((-0.62, 0.72, 0), (-0.38, 0.92, 1), (-0.13, 1.04, 0), (0.13, 1.00, 1), (0.38, 0.86, 0), (0.62, 0.66, 1))):
        c.add(f"wave {i}", block([(x, 0.02, 0.0, 0.17, 0.26), (x, h * 0.38, -0.12, 0.17, 0.17), (x, h * 0.74, -0.06, 0.16, 0.115), (x, h * 0.98, 0.12, 0.145, 0.090), (x, h * 0.90, 0.30, 0.105, 0.055)], [(0, 0x123A7A), (0.4, (0x1E6AC0, 0x2A7AD0)[col]), (0.8, 0x4AC0EC), (1, 0xD8FAFF)], up=(0, 0, 1), sides=6), mat="jelly", glow=0.06, rough=0.08)
        c.add(f"foam {i}", [rock((x + d * 0.08, h * (0.90 - 0.03 * k), 0.30 + 0.05 * k), 0.17 - 0.03 * k, 0xF0FBFF, seed=i * 3 + k, n=12) for k, d in enumerate((-1, 1, 0))], mat="hide", rough=0)
    c.add("sea", [rock((x, 0.04, z), s, W, seed=i + 40, n=14) for i, (x, z, s) in enumerate(((-0.45, 0.42, (0.55, 0.20, 0.42)), (0.0, 0.50, (0.62, 0.18, 0.44)), (0.45, 0.40, (0.55, 0.20, 0.42))))], mat="jelly", glow=0.05, rough=0)
    # the duck
    Y = [(0, 0xD88A20), (0.5, 0xFFC83A), (1, 0xFFF0A0)]; T = lambda m: m.turn(0.0, 0.5, 0.12, about=(0.05, 0.2, 0.50)); c.add("duck", T(stone([(0.08, -0.10), (0.16, -0.02), (0.15, 0.06), (0.06, 0.11)], (0.05, 0.20, 0.50), (0, 1, 0), Y, cuts=20, wide=(0.85, 1.2), seed=3)), T(stone([(0.04, -0.09), (0.095, -0.02), (0.085, 0.05), (0.03, 0.09)], (0.05, 0.375, 0.57), (0, 1, 0), Y, cuts=18, seed=5)), T(plate([(0.05, 0.24, 0.36), (0.05, 0.31, 0.28), (0.05, 0.37, 0.24)], 0.07, 0.04, Y, face=(0, 1, 0.5), outline="leaf")), mat="ceramic", rough=0)
    c.add("bill", T(block([(0.05, 0.355, 0.635, 0.048, 0.020), (0.05, 0.350, 0.71, 0.034, 0.012)], 0xF0683A, sides=6)), mat="ceramic", rough=0); c.add("duck eyes", [T(ball((0.05 + s * 0.058, 0.405, 0.635), (0.036, 0.046, 0.03), 0x1A1030, n=7)) for s in (-1, 1)], mat="ceramic", rough=0)
