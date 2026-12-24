"""Cold Gust: a small cloud with full cheeks that blows ice."""
from kit.anatomy import *

def build(c):
    W = [(0, 0x4A6AB4), (0.45, 0x8AB4E4), (1, 0xE4F4FF)]; c.slant = 0.4
    c.add("cloud", [rock((x, y, z), s, W, seed=i + 3, n=15) for i, (x, y, z, s) in enumerate(((0, 0.62, 0, (0.86, 0.62, 0.62)), (-0.38, 0.56, -0.02, (0.50, 0.42, 0.44)), (0.36, 0.60, -0.10, (0.46, 0.46, 0.42)), (-0.16, 0.90, -0.04, (0.46, 0.38, 0.40)), (0.16, 0.86, -0.08, (0.42, 0.38, 0.38))))], mat="hide", rough=0)
    eyes(c, (0.175, 0.70, 0.295), 0.105, out=0.3, tall=1.1)
    c.add("cheeks", [rock((s * 0.235, 0.535, 0.275), (0.22, 0.19, 0.17), 0xF0A0C0, seed=7, n=12) for s in (-1, 1)], mat="hide", rough=0)
    c.add("lips", turned([(0.055, 0), (0.092, 0.03), (0.088, 0.075), (0.052, 0.085), (0.045, 0.04)], (0, 0.50, 0.27), (0, -0.12, 1), [(0, 0x7AA8E0), (0.6, 0xE8F4FF), (1, 0x2A2A6A)], sides=8), mat="hide", rough=0.04)
    c.add("breath", [block([(0, 0.48, 0.34, 0.035), (x * 0.35, 0.40, 0.52, 0.06), (x, 0.24 + y, 0.74, 0.055), (x * 1.6, 0.14 + y * 1.6, 0.96, 0.012)], [(0, 0xF4FCFF), (0.5, 0x9AE4F8), (1, 0x58B4F0)], sides=5) for x, y in ((-0.20, 0.02), (0.02, -0.03), (0.23, 0.04))], mat="energy", glow=0.34, rough=0.06)
    c.add("ice", [crystal((x, 0.0, z), (x * 1.15, h, z + 0.05), 0.075, [(0, 0x4A8AE0), (1, 0xD8F8FF)], sides=5, seed=i) for i, (x, h, z) in enumerate(((-0.40, 0.24, 0.92), (-0.26, 0.15, 1.02), (0.40, 0.28, 0.90), (0.05, 0.17, 1.05), (0.27, 0.16, 1.03)))], mat="crystal", glow=0.12)
