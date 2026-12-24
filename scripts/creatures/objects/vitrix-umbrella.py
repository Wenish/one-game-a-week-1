"""Force Umbrella: an umbrella against everything that falls from space."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; T = lambda m: m.turn(0.16, 0, -0.20, about=(0, 0.6, 0)); n = 8
    for k in range(n):
        a, b = k * TAU / n, (k + 1) * TAU / n; p = lambda t, r, y: (np.sin(t) * r, y, np.cos(t) * r); m = (a + b) / 2; col = [(0, 0x1E4AB0), (0.6, 0x3A8AE8), (1, 0x7AD0FA)] if k % 2 else [(0, 0x1E8A98), (0.6, 0x4AD0D0), (1, 0xC0FFF0)]
        g = Mesh(np.array([(0, 1.18, 0), p(a, 0.30, 1.10), p(b, 0.30, 1.10), p(a, 0.62, 0.84), p(m, 0.555, 0.895), p(b, 0.62, 0.84), (0, 1.13, 0), p(a, 0.28, 1.06), p(b, 0.28, 1.06), p(a, 0.60, 0.80), p(m, 0.535, 0.855), p(b, 0.60, 0.80)]), [(0, 1, 2), (1, 3, 4), (1, 4, 2), (2, 4, 5), (6, 8, 7), (7, 10, 9), (7, 8, 10), (8, 11, 10), (3, 9, 10), (3, 10, 4), (4, 10, 11), (4, 11, 5), (1, 7, 9), (1, 9, 3), (2, 5, 11), (2, 11, 8), (0, 6, 7), (0, 7, 1), (0, 2, 8), (0, 8, 6)], col, np.array([0, .4, .4, .9, 1, .9, 0, .4, .4, .9, 1, .9])); c.add(f"panel {k}", T(g), mat="crystal", glow=0.10, rough=0)
        c.add(f"tip {k}", T(ball(p(a, 0.625, 0.825), 0.055, 0xFFD890, n=6)), T(block([(0, 1.185, 0, 0.012), (*p(a, 0.305, 1.108), 0.011), (*p(a, 0.62, 0.845), 0.010)], 0xE8FFFF, sides=4)), mat="metal", rough=0)
    c.add("spike", T(block([(0, 1.17, 0, 0.034), (0, 1.32, 0, 0.008)], 0xF0B060, up=(0, 0, 1), sides=6)), T(block([(0, 1.12, 0, 0.022), (0, 0.24, 0, 0.022)], [(0, 0xB8C8E8), (1, 0x6A7AB8)], up=(0, 0, 1), sides=6)), mat="metal", rough=0.02)
    c.add("grip", T(block([(0, 0.34, 0, 0.036), (0, 0.12, 0, 0.040), (0.05, 0.03, 0, 0.040), (0.14, 0.03, 0, 0.038), (0.18, 0.12, 0, 0.032)], [(0, 0x7A3428), (0.6, 0xC86A40), (1, 0xF0A060)], up=(0, 0, 1), sides=6)), mat="painted", rough=0.03)
    # what it has already kept off
    c.add("meteors", [T(rock((x, y, z), s, [(0, 0x4A2438), (1, 0xB06A50)], seed=i, n=12)) for i, (x, y, z, s) in enumerate(((-0.25, 1.20, 0.13, 0.16), (0.34, 1.13, 0.20, 0.12)))], mat="hide", rough=0); c.add("hits", [T(crystal((x, y, z), (x + dx, y + 0.02, z + dz), 0.03, 0xE8FFFF, sides=4, seed=i)) for (x, y, z) in ((-0.25, 1.125, 0.13), (0.34, 1.065, 0.20)) for i, (dx, dz) in enumerate(((0.15, 0.05), (-0.14, 0.05), (0.02, 0.16)))], mat="glow", glow=0.6, rough=0)
