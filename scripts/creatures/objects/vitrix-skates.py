"""Ice Skates: a pair of old boots on blades of real ice."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; L = [(0, 0x1E3A8A), (0.5, 0x3A78D8), (1, 0x8AC4F4)]; W = 0xF0F4FF
    for s, x, z, yaw, lean in ((-1, -0.25, -0.02, 0.9, 0.0), (1, 0.27, 0.12, 1.25, -0.10)):
        T = lambda m: m.move(0, 0.24, 0).turn(0, yaw, lean, about=(0, 0, 0)).move(x, 0, z)
        c.add(f"boot {s}", T(block([(0, 0.10, -0.20, 0.090, 0.095), (0, 0.11, -0.02, 0.108, 0.108), (0, 0.095, 0.18, 0.100, 0.085), (0, 0.075, 0.30, 0.062, 0.055)], L, sides=8)), T(block([(0, 0.14, -0.11, 0.108, 0.118), (0, 0.34, -0.13, 0.092, 0.100), (0, 0.56, -0.14, 0.108, 0.118)], L, up=(0, 0, 1), sides=8, cap=(0, 0))), mat="ceramic", rough=0.05)
        c.add(f"fur {s}", [T(rock((np.sin(a) * 0.095, 0.575, -0.14 + np.cos(a) * 0.105), 0.115, W, seed=i, n=12)) for i, a in enumerate(np.arange(7) * TAU / 7)], mat="hide", rough=0); c.add(f"sole {s}", T(block([(0, 0.0, -0.22, 0.085, 0.024), (0, 0.0, 0.10, 0.100, 0.024), (0, 0.0, 0.31, 0.060, 0.022)], 0x3A2A5A, sides=6)), T(box((0, -0.045, -0.15), (0.05, 0.08, 0.09), 0xA8B8D8)), T(box((0, -0.045, 0.14), (0.05, 0.08, 0.09), 0xA8B8D8)), mat="metal", rough=0.03)
        c.add(f"blade {s}", T(block([(0, -0.115, -0.30, 0.018, 0.045), (0, -0.140, -0.10, 0.026, 0.080), (0, -0.140, 0.20, 0.026, 0.080), (0, -0.105, 0.38, 0.020, 0.060), (0, -0.04, 0.45, 0.010, 0.020)], [(0, 0x5AB0F0), (0.5, 0xC8F6FF), (1, 0xFFFFFF)], sides=6)), mat="crystal", glow=0.24, rough=0.03)
        c.add(f"laces {s}", [T(block([(-0.070, y, zz, 0.014), (0, y + 0.02, zz + 0.026, 0.014), (0.070, y, zz, 0.014)], 0xFFC870, sides=5)) for y, zz in ((0.19, 0.06), (0.26, 0.005), (0.34, -0.03), (0.43, -0.035))], mat="painted", rough=0.02)
    c.add("ice", [rock((x, 0.0, z), q, [(0, 0x3A7AD8), (1, 0xD8F6FF)], seed=i, n=13) for i, (x, z, q) in enumerate(((-0.25, 0.0, (0.62, 0.05, 0.44)), (0.28, 0.12, (0.60, 0.05, 0.50))))], mat="crystal", glow=0.08, rough=0)
