"""Chain Reaction: three bombs on one fuse, and the first one is already going off."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; K = [(0, 0x1A1028), (0.5, 0x3A2A4A), (1, 0x7A5A7A)]
    B = [vec([0.42, 0.26, 0.16]), vec([-0.06, 0.24, 0.0]), vec([-0.50, 0.20, 0.14])]; R = [0.26, 0.24, 0.20]
    for i, (p, r) in enumerate(zip(B, R)):
        c.add(f"bomb {i}", stone([(0.05, -r), (r * 0.8, -r * 0.6), (r, 0), (r * 0.8, r * 0.6), (0.05, r)], p, (0.1, 1, 0), K, cuts=26, seed=i), mat="ceramic", rough=0); c.add(f"neck {i}", turned([(r * 0.36, r * 0.86), (r * 0.40, r * 1.02), (r * 0.34, r * 1.14), (0.02, r * 1.14)], p, color=[(0, 0x8A4A30), (1, 0xF0A858)], sides=8), mat="metal", rough=0.03)
        c.add(f"glow {i}", [block([(*(p + (x * r, y * r, r * 0.98 * np.sqrt(max(0.05, 1 - x * x - y * y)))), 0.016), (*(p + (u * r, v * r, r * 0.98 * np.sqrt(max(0.05, 1 - u * u - v * v)))), 0.010)], 0xFF9A3C, up=(0, 0, 1), sides=4) for x, y, u, v in ((-0.4, 0.45, -0.1, 0.2), (-0.1, 0.2, 0.25, 0.35), (-0.1, 0.2, -0.15, -0.2))][: 3 - i], mat="glow", glow=0.5, rough=0)
    top = lambda i: B[i] + (0, R[i] * 1.1, 0); F = [(0, 0xC89A6A), (1, 0xF4D8A8)]
    c.add("fuse", block([(*top(2), 0.024), (*(top(2) + (0.05, 0.16, 0)), 0.024), (*(top(2) + (0.22, 0.20, -0.03)), 0.024), (*(top(1) + (-0.06, 0.10, 0)), 0.024), (*top(1), 0.024)], F, up=(0, 0, 1), sides=5), block([(*top(1), 0.024), (*(top(1) + (0.06, 0.20, 0)), 0.024), (*(top(1) + (0.26, 0.26, 0.04)), 0.024), (*(top(0) + (-0.06, 0.14, 0)), 0.024), (*top(0), 0.024)], F, up=(0, 0, 1), sides=5), mat="painted", rough=0.03)
    m = top(2) + (0.02, 0.10, 0.02); c.add("blast", [crystal(m, m + (np.cos(a) * l, np.sin(a) * l, z), w, [(0, 0xFFF6D0), (0.4, 0xFFC04A), (1, 0xE8482A)], sides=5, shoulder=0.3, seed=i) for i, (a, l, w, z) in enumerate(((1.9, 0.46, 0.09, 0), (1.1, 0.36, 0.075, 0.05), (2.7, 0.40, 0.085, 0.05), (3.4, 0.32, 0.07, 0.1), (0.3, 0.28, 0.07, 0.12), (2.2, 0.26, 0.08, 0.26), (1.5, 0.24, 0.08, -0.2)))], rock(m, 0.20, 0xFFFFF0, seed=1, n=12), mat="glow", glow=0.45, rough=0)
    # a real chain holds them together
    c.add("chain", [turned([(0.050, -0.012), (0.066, 0), (0.050, 0.012), (0.038, 0)], p, (0, 1, 0.2) if i % 2 else (0.1, 0.3, 1), [(0, 0x6A5A7A), (1, 0xD8C8E0)], sides=6, wide=(1.45, 1)) for i, p in enumerate([B[0] * (1 - t) + B[1] * t + (0, -0.10 - 0.07 * np.sin(np.pi * t), 0.21) for t in np.linspace(0.12, 0.92, 7)] + [B[1] * (1 - t) + B[2] * t + (0, -0.09 - 0.06 * np.sin(np.pi * t), 0.20) for t in np.linspace(0.1, 0.9, 6)])], mat="metal", rough=0)
