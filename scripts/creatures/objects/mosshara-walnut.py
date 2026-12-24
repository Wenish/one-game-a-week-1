"""Walnut Shell: nothing gets through half a walnut. Hold it over your head and be calm."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; H = [(0, 0x6A3A24), (0.5, 0xB87A48), (1, 0xF0C890)]
    # a seedling that wears the shell like a helmet
    c.add("shell", stone([(0.44, 0.0), (0.46, 0.08), (0.40, 0.24), (0.24, 0.40), (0.08, 0.46)], (0, 0.56, 0), (0.10, 1, -0.06), H, cuts=34, seed=7, wide=(1, 0.92)), mat="hide", rough=0)
    c.add("seam", block([(np.cos(a) * 0.465 + 0.02, 0.585 + np.sin(a) * 0.45, 0.02 - np.sin(a) * 0.02, 0.055, 0.045) for a in np.linspace(0.0, np.pi, 9)], [(0, 0x8A5230), (0.5, 0xE8B878), (1, 0x8A5230)], up=(0, 0, 1), sides=6), mat="hide", rough=0.05); c.add("rim", turned([(0.42, -0.03), (0.485, -0.01), (0.475, 0.05), (0.42, 0.06)], (0, 0.57, 0), axis=(0.10, 1, -0.06), color=[(0, 0x5A3020), (0.6, 0xC88A54), (1, 0xF0C890)], sides=12, wide=(1, 0.93)), mat="hide", rough=0.05)
    c.add("wrinkles", [block([(x0, y0, z0, 0.022), ((x0 + x1) / 2 + 0.03, (y0 + y1) / 2, (z0 + z1) / 2 + 0.035, 0.026), (x1, y1, z1, 0.018)], 0x7A4628, up=(0, 0, 1), sides=5) for x0, y0, z0, x1, y1, z1 in ((-0.32, 0.72, 0.27, -0.24, 0.86, 0.22), (-0.15, 0.68, 0.40, -0.10, 0.84, 0.32), (0.14, 0.70, 0.40, 0.08, 0.86, 0.30), (0.32, 0.70, 0.27, 0.26, 0.84, 0.22))], mat="hide", rough=0.04)
    c.add("face", stone([(0.22, -0.30), (0.31, -0.14), (0.32, 0.04), (0.26, 0.16)], (0, 0.40, 0.04), color=[(0, 0x4E7A3A), (0.5, 0x8ACB54), (1, 0xC8F08A)], cuts=22, seed=3, flats=[((s * 0.14, 0.03, 0.27), (s * 0.3, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.130, 0.440, 0.325), 0.090, out=0.28, up=0.05); c.add("smile", block([(-0.05, 0.345, 0.345, 0.012), (0, 0.330, 0.352, 0.013), (0.05, 0.345, 0.345, 0.012)], 0x2A4A28, up=(0, 0, 1), sides=5), [ball((s * 0.215, 0.36, 0.290), (0.07, 0.045, 0.03), 0xF4A080, turn=(0, s * 0.5, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1): c.add(f"hand {s}", block([(s * 0.29, 0.34, 0.08, 0.055), (s * 0.44, 0.42, 0.14, 0.05), (s * 0.44, 0.56, 0.18, 0.055)], [(0, 0x5A8A3E), (1, 0xA8E068)], up=(0, 0, 1), sides=6), block([(s * 0.12, 0.05, 0.02, 0.09, 0.05), (s * 0.13, 0.045, 0.14, 0.10, 0.045)], 0x5A8A3E, sides=6), mat="hide", rough=0.02)
    # what bounced off
    c.add("pebbles", [rock((x, y, z), s, [(0, 0x5A5A6E), (1, 0xC8C8D8)], seed=i, n=11) for i, (x, y, z, s) in enumerate(((-0.56, 0.98, 0.10, 0.15), (0.60, 0.88, 0.12, 0.13), (-0.48, 0.06, 0.30, 0.12), (0.50, 0.05, 0.28, 0.10)))], mat="hide", rough=0)
