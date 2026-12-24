"""Obsidian Shell: a tortoise shell of black glass, with straps to wear it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; N, V = 0x2A1C54, 0x7A50D8
    c.add("dome", stone([(0.42, -0.06), (0.47, 0.03), (0.42, 0.20), (0.27, 0.36), (0.08, 0.42)], (0, 0.52, 0), (0, 0.16, 1), [(0, 0x140C2C), (0.5, N), (1, 0x4A3290)], cuts=30, wide=(0.88, 1.05), seed=5), mat="crystal", rough=0)
    P = [(0, 0.60, 0.40, 0.20, 0), (0, 0.90, 0.24, 0.17, 0.2), (0, 0.28, 0.24, 0.17, 0.1)] + [(s * 0.255, y, 0.27, 0.165, s * 0.2) for s in (-1, 1) for y in (0.74, 0.42)]
    for i, (x, y, z, r, t) in enumerate(P): n = unit(vec([x * 1.9, (y - 0.56) * 1.4, 0.55])); c.add(f"plate {i}", turned([(r, 0), (r * 0.94, 0.045), (r * 0.60, 0.085), (0.02, 0.105)], vec([x, y, z]) - n * 0.03, n, [(0, 0x1A1038), (0.45, 0x4A2EA0), (0.75, V), (1, 0xC0A0FF)], sides=6, turn=t), mat="crystal", glow=0.05, rough=0.04)
    c.add("rim", [block([(np.sin(a) * 0.42, 0.51 + np.cos(a) * 0.50, 0.0, 0.075, 0.055), (np.sin(a + 0.46) * 0.42, 0.51 + np.cos(a + 0.46) * 0.50, 0.0, 0.075, 0.055)], [(0, 0x3A2670), (1, 0x6A4AB8)], up=(0, 0, 1), sides=6, cap=(0.1, 0.1)) for a in np.arange(12) * TAU / 12], mat="crystal", rough=0.05)
    c.add("straps", [block([(s * 0.20, 0.86, -0.06, 0.055, 0.022), (s * 0.27, 0.76, -0.26, 0.055, 0.022), (s * 0.26, 0.44, -0.28, 0.050, 0.022), (s * 0.20, 0.18, -0.06, 0.045, 0.022)], [(0, 0xB8703A), (0.5, 0xE0A05A), (1, 0x8A4A30)], up=(0, 0, -1), sides=5) for s in (-1, 1)], mat="painted")
    for x, y in ((-0.05, 0.70), (0.20, 0.86)): c.mark(["plate 0", "plate 1", "plate 3"], [(x, y, 0.42), (x + 0.05, y - 0.08, 0.44)], 0.014, 0xE8DCFF, 0.9)
