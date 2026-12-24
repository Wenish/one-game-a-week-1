"""Backdraft: somebody opened the door."""
from kit.anatomy import *

def build(c):
    c.slant = 0; W = [(0, 0x4A2028), (0.5, 0x9A4A34), (1, 0xD0784A)]; S0 = [(0, 0x3A2438), (0.5, 0x6A4A5A), (1, 0x9A7480)]
    c.add("frame", box((-0.37, 0.56, 0), (0.12, 1.12, 0.20), S0), box((0.37, 0.56, 0), (0.12, 1.12, 0.20), S0), box((0, 1.17, 0), (0.92, 0.14, 0.24), S0), box((0, 0.03, 0.05), (0.96, 0.06, 0.40), S0), mat="hide", rough=0.05)
    c.add("fire room", box((0, 0.58, -0.05), (0.62, 1.04, 0.04), [(0, 0xFFF0B0), (0.5, 0xFFB040), (1, 0xF0602A)]), mat="glow", glow=0.6, rough=0)
    D = lambda m: m.turn(0, -1.0, 0, about=(-0.31, 0, 0.08)); c.add("door", [D(box((-0.31 + 0.10 + 0.155 * i, 0.58, 0.10), (0.145, 1.02, 0.055), W)) for i in range(4)], mat="painted", rough=0.05); c.add("irons", [D(box((-0.02, y, 0.135), (0.60, 0.07, 0.025), 0x3A2438)) for y in (0.28, 0.90)] + [D(ball((0.24, 0.57, 0.17), 0.085, 0xFFC860, n=8))], mat="metal", rough=0.02)
    c.add("blast", [crystal((x * 0.3, y, 0.0), (x, y + dy, z), w, [(0, 0xFFF6D0), (0.4, 0xFFB040), (0.85, 0xE8482A), (1, 0xA82A3A)], sides=5, shoulder=0.35, seed=i) for i, (x, y, dy, z, w) in enumerate(((0.10, 0.45, 0.05, 0.78, 0.15), (0.45, 0.55, 0.28, 0.66, 0.12), (0.52, 0.28, -0.02, 0.60, 0.12), (0.05, 0.75, 0.38, 0.60, 0.12), (-0.02, 0.25, -0.12, 0.66, 0.12), (0.28, 0.85, 0.42, 0.40, 0.10), (0.30, 0.42, 0.10, 0.75, 0.10)))], mat="glow", glow=0.42, rough=0)
    c.add("planks", [box((x, y, z), (0.07, 0.30, 0.045), 0x9A4A34, turn=t) for x, y, z, t in ((0.62, 0.10, 0.55, (0.3, 0.5, 1.2)), (0.30, 0.05, 0.72, (1.4, 0.4, 0.2)))], mat="painted", rough=0.05)
