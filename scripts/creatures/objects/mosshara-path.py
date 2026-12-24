"""Garden Path: a wooden gate with roses, and stepping stones that lead to it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; W = [(0, 0x5A3A34), (0.5, 0xC09064), (1, 0xE8C08A)]
    c.add("posts", [block([(s * 0.36, 0, -0.30, 0.050), (s * 0.35, 0.86, -0.30, 0.044)], W, up=(0, 0, 1), sides=5) for s in (-1, 1)], block([(np.cos(a) * 0.36, 0.84 + np.sin(a) * 0.32, -0.30, 0.046) for a in np.linspace(0, np.pi, 7)], W, up=(0, 0, 1), sides=5), mat="painted", rough=0.05)
    G = lambda m: m.turn(0, -0.75, 0, about=(-0.32, 0, -0.28)); c.add("gate", [G(box((-0.24 + 0.115 * i, 0.27 + 0.03 * np.sin(i / 4 * np.pi), -0.28), (0.075, 0.50 + 0.06 * np.sin(i / 4 * np.pi), 0.035), 0xF4E4CC)) for i in range(5)] + [G(box((0.0, y, -0.305), (0.56, 0.055, 0.03), 0xD8C0A8)) for y in (0.15, 0.40)], mat="painted", rough=0.04)
    c.add("hedge", [rock((s * (0.62 + 0.10 * k), 0.20, -0.32 + 0.08 * k), (0.42, 0.44 - 0.1 * k, 0.32), [(0, 0x24584A), (1, 0x5AAA4C)], seed=k * 3 + s, n=15) for s in (-1, 1) for k in (0, 1)], mat="hide", rough=0)
    r = np.random.default_rng(3); c.add("vine", [leaf((np.cos(a) * 0.36, 0.84 + np.sin(a) * 0.32, -0.27), (np.cos(a) * 0.36 + r.uniform(-0.13, 0.13), 0.84 + np.sin(a) * 0.32 + r.uniform(-0.05, 0.12), -0.17), 0.060, 0x5AAE48, face=(0, 0.3, 1)) for a in np.linspace(-0.2, np.pi + 0.2, 17)], mat="painted", rough=0.04)
    c.add("roses", [rock((np.cos(a) * 0.37, 0.84 + np.sin(a) * 0.33, -0.19), s, [(0, 0xB0305A), (1, 0xFF9AB0)], seed=i, n=12) for i, (a, s) in enumerate(((0.15, 0.13), (0.7, 0.16), (1.35, 0.14), (1.95, 0.17), (2.6, 0.14), (3.1, 0.13)))], mat="hide", rough=0)
    c.add("stones", [turned([(r0, 0), (r0, 0.05), (r0 * 0.8, 0.075), (0.02, 0.08)], (x, 0, z), color=[(0, 0x3A3A54), (1, 0xA8A0B8)], sides=7, wide=(1.25, 0.8), turn=x * 5) for x, z, r0 in ((0.03, -0.12, 0.11), (-0.08, 0.10, 0.13), (0.10, 0.34, 0.15), (-0.06, 0.62, 0.17))], mat="hide", rough=0.08)
    # something has already gone ahead
    c.add("grass", [horn([(x, 0, z), (x + 0.01, 0.07, z), (x + d, 0.15, z + 0.02)], 0.022, 0x4AA048, 0xA8E070) for x, z, d in ((0.32, 0.20, 0.05), (0.37, 0.22, 0.09), (-0.34, 0.36, -0.05), (-0.30, 0.38, 0.02), (0.36, 0.56, 0.06), (-0.40, 0.10, -0.06))], mat="hide", rough=0.03); c.add("lamps", [ball((x, 0.13, z), 0.075, 0xFFF0A0, n=8) for x, z in ((0.27, 0.10), (-0.32, 0.22))], mat="eye", glow=0.6); c.add("lamp sticks", [block([(x, 0, z, 0.016), (x, 0.10, z, 0.016)], 0x5A3A34, up=(0, 0, 1), sides=5) for x, z in ((0.27, 0.10), (-0.32, 0.22))], mat="painted")
