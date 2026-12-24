"""Moonbloom: a flower that opens at night, with a small moon in the middle."""
from kit.anatomy import *

def build(c):
    m = vec([0, 0.86, 0.04]); c.slant = 0.2
    for k, (n, l, w, z, up, col) in enumerate(((8, 0.60, 0.17, -0.06, 0.02, [(0, 0x5A2468), (0.5, 0xA8488E), (1, 0xE88AB4)]), (8, 0.47, 0.145, 0.03, 0.12, [(0, 0x7A3080), (0.5, 0xD06AA4), (1, 0xFFB8CC)]), (6, 0.34, 0.115, 0.10, 0.20, [(0, 0xA8488E), (0.5, 0xF09AB8), (1, 0xFFE4E0)]))):
        c.add(f"petals {k}", [plate([m + (np.sin(a) * 0.08, np.cos(a) * 0.08, z), m + (np.sin(a) * l * 0.55, np.cos(a) * l * 0.55, z + up * 0.5), m + (np.sin(a) * l, np.cos(a) * l, z + up)], w, 0.028, col, outline=[(0, 0.35), (0.5, 0.95), (0.75, 1), (1, 0.08)], cup=0.3) for a in np.arange(n) * TAU / n + k * 0.4], mat="painted", rough=0.05)
    c.add("moon", stone([(0.05, -0.19), (0.16, -0.10), (0.195, 0.0), (0.16, 0.10), (0.05, 0.19)], m + (0, 0, 0.14), (0, 1, 0), [(0, 0xB8B4DC), (0.6, 0xF0ECFF), (1, 0xFFFFFF)], cuts=30, seed=2), mat="glow", glow=0.30, rough=0); c.add("craters", [ball(m + (x, y, z), (s, s, s * 0.4), 0x9A94C8, turn=(-y * 3, x * 3, 0), n=7) for x, y, z, s in ((0.07, 0.07, 0.305, 0.085), (-0.08, -0.02, 0.315, 0.065), (0.04, -0.09, 0.300, 0.05))], mat="hide", rough=0.05)
    c.add("stem", block([(0, 0.82, -0.10, 0.045), (0.06, 0.52, -0.08, 0.042), (-0.02, 0.24, -0.02, 0.048), (0, 0.0, 0, 0.062)], [(0, 0x7ACC52), (0.5, 0x3E8A48), (1, 0x24504A)], up=(0, 0, 1), sides=6), mat="hide")
    c.add("leaves", leaf((0.03, 0.32, -0.03), (0.44, 0.40, 0.12), 0.13, 0x4AA050, bow=0.10), leaf((0.0, 0.18, 0), (-0.46, 0.30, 0.10), 0.14, 0x3E8A48, bow=0.10), leaf((0, 0.05, 0), (0.28, 0.06, 0.24), 0.11, 0x2E6A4C, bow=0.06), leaf((0, 0.05, 0), (-0.24, 0.05, 0.26), 0.10, 0x347A4C, bow=0.06), mat="painted", rough=0.05)
