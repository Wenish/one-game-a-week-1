"""Overbloom: a flower far too big for its pot."""
from kit.anatomy import *

def build(c):
    c.slant = 0; m = vec([0.02, 0.92, 0.10])
    for k, (n, l, w, z, up, col) in enumerate(((9, 0.70, 0.165, -0.05, 0.0, [(0, 0x8A1E48), (0.5, 0xD0405A), (1, 0xFF9A7A)]), (9, 0.55, 0.145, 0.03, 0.10, [(0, 0xA82A50), (0.5, 0xF06A5A), (1, 0xFFC090)]), (7, 0.38, 0.120, 0.09, 0.17, [(0, 0xC8443A), (0.5, 0xFF9A5A), (1, 0xFFE4A8)]))):
        c.add(f"petals {k}", [plate([m + (np.sin(a) * 0.10, np.cos(a) * 0.10, z), m + (np.sin(a) * l * 0.6, np.cos(a) * l * 0.6, z + up * 0.6), m + (np.sin(a) * l, np.cos(a) * l, z + up)], w, 0.028, col, outline=[(0, 0.4), (0.55, 1), (0.8, 0.85), (1, 0.06)], cup=0.3) for a in np.arange(n) * TAU / n + k * 0.35], mat="painted", rough=0.05)
    c.add("disc", stone([(0.10, -0.03), (0.20, 0.02), (0.16, 0.09), (0.05, 0.12)], m + (0, 0, 0.10), (0, 0, 1), [(0, 0x6A3A1E), (1, 0xD89038)], cuts=22, seed=3), mat="hide", rough=0); c.add("seeds", [ball(m + (np.cos(i * 2.4) * 0.042 * np.sqrt(i), np.sin(i * 2.4) * 0.042 * np.sqrt(i), 0.205 - 0.0035 * i), 0.042, 0xFFF0A0, n=6) for i in range(15)], mat="glow", glow=0.45, rough=0)
    c.add("stem", block([(0, 0.90, -0.02, 0.05), (0.07, 0.60, -0.10, 0.045), (0, 0.32, -0.02, 0.050)], [(0, 0x86C850), (1, 0x2E6A44)], up=(0, 0, 1), sides=6), mat="hide"); c.add("leaves", leaf((0.03, 0.42, -0.04), (0.42, 0.42, 0.10), 0.10, 0x5AAE48, bow=0.12), leaf((0.0, 0.40, -0.02), (-0.40, 0.36, 0.12), 0.10, 0x4A9A44, bow=0.12), mat="painted", rough=0.04)
    c.add("pot", turned([(0.12, 0), (0.18, 0.24), (0.21, 0.25), (0.215, 0.33), (0.17, 0.34), (0.15, 0.28)], color=[(0, 0x7A3428), (0.5, 0xC86A40), (0.8, 0xE89058), (1, 0x3A1E24)], sides=9), mat="ceramic", rough=0.05); c.add("soil", rock((0, 0.31, 0), (0.30, 0.10, 0.30), 0x3A2028, seed=2, n=13), mat="hide", rough=0)
