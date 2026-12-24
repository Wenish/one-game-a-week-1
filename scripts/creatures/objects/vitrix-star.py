"""Dying Starlight: a star that has come down on a moon and breaks apart, all its light running out."""
from kit.anatomy import *

def build(c):
    c.slant = 0; m = vec([0, 0.80, 0]); S = [(0, 0xFFFFFF), (0.35, 0xCFEAFF), (0.75, 0x6A9CF0), (1, 0x3A4AC0)]
    c.add("moon", stone([(0.20, -0.22), (0.46, -0.08), (0.52, 0.06), (0.34, 0.17)], (0, 0.20, 0), (0, 1, 0), [(0, 0x3A3468), (0.6, 0x7A78B4), (1, 0xB4B4E0)], cuts=30, seed=4), mat="hide", rough=0)
    c.add("points", [crystal(m, m + (np.sin(a) * l, np.cos(a) * l, z), w, S, sides=5, shoulder=0.22, seed=i) for i, (a, l, w, z) in enumerate(((0.08, 0.68, 0.16, 0), (1.62, 0.60, 0.15, 0.02), (3.1, 0.56, 0.15, 0), (4.66, 0.62, 0.15, 0.02), (0.82, 0.38, 0.11, 0.06), (2.4, 0.36, 0.11, 0.06), (3.95, 0.36, 0.11, 0.06), (5.5, 0.40, 0.11, 0.06), (0.3, 0.30, 0.13, 0.32)))], mat="crystal", glow=0.24)
    c.add("heart", rock(m + (0, 0, 0.10), (0.34, 0.34, 0.24), 0xFFFFFF, seed=1, n=14), mat="glow", glow=0.9)
    c.add("light", [block([(x * 0.3, 0.46, 0.26, 0.035), (x * 0.8, 0.34, 0.44, 0.045), (x * 1.3, 0.14, 0.50, 0.020)], [(0, 0xFFFFFF), (1, 0x7AC0FF)], sides=5) for x in (-0.24, -0.02, 0.22)], mat="glow", glow=0.55, rough=0.08)
    c.add("shards", [crystal((x, y, z), (x * 1.25, y + h, z * 1.2), 0.06, S, sides=4, seed=i + 20) for i, (x, y, z, h) in enumerate(((0.46, 0.20, 0.22, 0.20), (-0.48, 0.18, 0.20, 0.24), (0.36, 0.24, -0.30, 0.22), (-0.34, 0.26, -0.28, 0.2)))], mat="crystal", glow=0.2)
