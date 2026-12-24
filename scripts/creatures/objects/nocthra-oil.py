"""Midnight Oil: one more page. Just one more. The lamp has bags under its eyes."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; B = [(0, 0x5A3048), (0.5, 0xC8843E), (1, 0xFFDC90)]
    # an oil lamp with a glass chimney
    c.add("foot", turned([(0.27, 0.10), (0.28, 0.13), (0.12, 0.19), (0.09, 0.24), (0.22, 0.31), (0.26, 0.41), (0.21, 0.51), (0.12, 0.54), (0.12, 0.59)], (0.10, 0.0, 0), color=B, sides=10), ring((0.40, 0.40, 0), 0.10, 0.026, B, n=9), mat="metal", rough=0.01, finish=dict(gloss=0.5)); c.add("collar", turned([(0.14, 0.58), (0.17, 0.60), (0.17, 0.65), (0.14, 0.66)], (0.10, 0, 0), color=[(0, 0x7A3AB0), (1, 0xE0B0FF)], sides=9), mat="metal", rough=0)
    c.add("chimney", ring((0.10, 0.66, 0), 0.135, 0.014, 0xE8DCFF, face=(0, 1, 0), n=10), ring((0.10, 0.86, 0), 0.175, 0.012, 0xE8DCFF, face=(0, 1, 0), n=10), ring((0.10, 1.20, 0), 0.105, 0.016, 0xE8DCFF, face=(0, 1, 0), n=10), [block([(0.10 + np.sin(a) * 0.135, 0.66, np.cos(a) * 0.135, 0.008), (0.10 + np.sin(a) * 0.175, 0.86, np.cos(a) * 0.175, 0.008), (0.10 + np.sin(a) * 0.105, 1.20, np.cos(a) * 0.105, 0.008)], 0xE8DCFF, up=(0, 0, 1), sides=4) for a in (0.9, 2.2, 4.0, 5.4)], mat="crystal", rough=0, glow=0.15)
    flame(c, "flame", (0.10, 0.64, 0), 0.44, 0.11, seed=3, tongues=3, colors=(0xC83AD0, 0xFF8AE0, 0xFFF4D0), glow=0.6)
    # tired, awake
    for s in (-1, 1): c.add(f"eye {s}", ball((0.10 + s * 0.090, 0.425, 0.238), (0.10, 0.10, 0.04), 0xFFF6E0, turn=(0, s * 0.35, 0), n=9), ball((0.10 + s * 0.088, 0.412, 0.258), (0.050, 0.055, 0.03), INK, turn=(0, s * 0.35, 0), n=8), block([(0.10 + s * 0.035, 0.455, 0.262, 0.014, 0.022), (0.10 + s * 0.145, 0.455, 0.235, 0.014, 0.022)], 0xA8683A, sides=5), block([(0.10 + s * 0.045, 0.365, 0.246, 0.008), (0.10 + s * 0.09, 0.352, 0.244, 0.010), (0.10 + s * 0.135, 0.365, 0.226, 0.008)], 0x7A3A58, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("mouth", block([(0.065, 0.325, 0.232, 0.010), (0.135, 0.325, 0.232, 0.010)], 0x4A1E38, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    # books and pages, a pen, and a cup that's been empty for hours
    c.add("book", box((0.08, 0.05, 0), (0.86, 0.10, 0.62), [(0, 0x3A1E6A), (1, 0x8A5AC8)], turn=(0, 0.1, 0)), box((0.095, 0.05, 0.0), (0.85, 0.065, 0.625), 0xF0E0D0, turn=(0, 0.1, 0)), mat="hide", rough=0); P = [(0, 0xE8D8F0), (1, 0xFFFFFF)]
    c.add("pages", [box((x, y, z), (0.24, 0.012, 0.32), P, turn=(a, b, d)) for x, y, z, a, b, d in ((-0.44, 0.012, 0.32, 0, 0.4, 0), (-0.52, 0.36, -0.10, 0.6, 0.2, 0.5), (-0.36, 0.70, -0.08, 0.9, -0.3, -0.4), (-0.52, 1.00, -0.12, 1.1, 0.4, 0.3))], mat="painted", rough=0); c.add("lines", [box((-0.44 + 0.02, 0.020, 0.24 + k * 0.05), (0.15, 0.006, 0.012), 0x7A5AA8, turn=(0, 0.4, 0)) for k in range(4)], mat="painted", rough=0)
    cup(c, (0.50, 0, 0.34), 0.115, 0.17, 0xE05AA0, sides=8, handle=1, drink=None); c.add("pen", plate([(-0.33, 0.10, 0.36), (-0.25, 0.30, 0.30), (-0.22, 0.50, 0.24)], 0.050, 0.014, [(0, 0x5A2A8A), (1, 0xE8B8FF)], outline="feather"), block([(-0.36, 0.025, 0.38, 0.005), (-0.32, 0.12, 0.355, 0.012)], 0xFFD070, up=(0, 0, 1), sides=5), mat="painted", rough=0)
