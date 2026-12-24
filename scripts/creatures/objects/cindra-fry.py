"""Flash Fry: one second in the basket, and they're already jumping out."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; M = [(0, 0x5A4A6E), (0.5, 0xB8B0CC), (1, 0xF4ECFF)]
    # a wire basket with a long handle
    for y, w, d in ((0.10, 0.31, 0.24), (0.28, 0.345, 0.27), (0.46, 0.38, 0.30)): c.add(f"hoop {y}", block([(x * w, y, z * d, 0.017) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1), (1, -1))], M, up=(0, 1, 0), sides=5), mat="metal", rough=0)
    c.add("wires", [block([(x * 0.31, 0.10, z * 0.24, 0.011), (x * 0.38, 0.46, z * 0.30, 0.011)], M, up=(0, 0, 1), sides=4) for x, z in [(u, 1) for u in np.linspace(-1, 1, 8)] + [(u, -1) for u in np.linspace(-1, 1, 5)] + [(s, v) for s in (-1, 1) for v in (-0.4, 0.3)]], block([(-0.31, 0.10, 0, 0.24, 0.012), (0.31, 0.10, 0, 0.24, 0.012)], 0x6A5A80, sides=4, cap=(0, 0)), mat="metal", rough=0)
    c.add("handle", block([(0.36, 0.44, -0.10, 0.026), (0.60, 0.60, -0.18, 0.026)], M, sides=6), block([(0.58, 0.585, -0.175, 0.045), (0.84, 0.76, -0.26, 0.050)], [(0, 0x5A1A20), (0.5, 0xC83A2A), (1, 0xFF7A4A)], sides=6), mat="metal", rough=0.02)
    # fries: standing in it, and three that got away
    r = np.random.default_rng(5); F = [(0, 0xC87A28), (0.4, 0xFFC040), (1, 0xFFE89A)]
    c.add("fries", [block([(x * 0.27, 0.16, z * 0.18, 0.042), (x * 0.33 + r.uniform(-0.03, 0.03), 0.62 + r.uniform(-0.09, 0.12) - abs(x) * 0.06, z * 0.20, 0.042)], F, up=(0, 0, 1), sides=4, cap=(0, 0), turn=0.5 + r.uniform(-0.15, 0.15)) for x in np.linspace(-0.95, 0.95, 6) for z in (-0.7, 0.1, 0.85)], mat="hide", rough=0.02)
    c.add("jumpers", [block([(x, y, z, 0.044), (x + dx, y + dy, z, 0.044)], F, up=(0, 0, 1), sides=4, cap=(0, 0)) for x, y, z, dx, dy in ((-0.26, 0.92, 0.10, -0.14, 0.26), (0.05, 0.98, 0.05, 0.07, 0.30), (0.33, 0.86, 0.08, 0.20, 0.20))], mat="hide", rough=0.02)
    eyes(c, (0.070, 0.560, 0.232), 0.066, out=0.1, up=0.1); c.add("smile", ball((0, 0.485, 0.232), (0.08, 0.05, 0.03), 0x5A1A20, n=8), mat="ceramic", rough=0)
    for i, (x, z, h, w) in enumerate(((-0.26, 0.10, 0.20, 0.08), (0.0, 0.16, 0.16, 0.08), (0.25, 0.08, 0.20, 0.08))): flame(c, f"fire {i}", (x, 0.0, z), h, w, seed=i + 2, tongues=3)
