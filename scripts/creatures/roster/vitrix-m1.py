"""Boba Wisp: a little cup of bubble tea with a spirit in it. Pearls below, a fat straw on top, two short feet."""
from kit.anatomy import *

TEA, MILK, GLASS, PEARL, PINK = 0x6E9CF0, 0xC8D4FF, 0x9CEBFF, 0x2A1C50, 0xE86AB0

def build(c):
    c.add("body", stone([(0.225, 0.095), (0.262, 0.20), (0.315, 0.44), (0.345, 0.62), (0.345, 0.70)], color=[(0, 0x3C3CA8), (0.30, 0x4A5CD0), (0.55, TEA), (0.88, MILK), (1, 0xF0F4FF)], cuts=22, seed=6, uneven=0.05, flats=[((s * 0.125, 0.50, 0.29), (s * 0.34, -0.10, 1)) for s in (-1, 1)]), mat="jelly", rough=0, finish=dict(light=0.9, edge=0.7, cells=0.15))
    # pearls crowd against the glass at the bottom
    r = np.random.default_rng(4)
    c.add("pearls", [ball((np.sin(a) * w, y, np.cos(a) * w), 0.098 + 0.018 * r.random(), [(0, 0x140C30), (0.6, PEARL), (1, 0x6A4CA0)], n=7, turn=(r.random(), r.random(), 0)) for y, w, n, o in ((0.165, 0.235, 8, 0.0), (0.262, 0.262, 8, 0.38)) for a in np.arange(n) * TAU / n + o], mat="ceramic", rough=0)
    c.add("rim", turned([(0.352, 0.665), (0.388, 0.690), (0.388, 0.735), (0.350, 0.752)], color=[(0, 0x4A9CE8), (0.5, GLASS), (1, 0xE8FCFF)], sides=11), mat="ceramic", rough=0.03, glow=0.05)
    c.add("lid", turned([(0.345, 0.740), (0.318, 0.835), (0.225, 0.920), (0.090, 0.950)], color=[(0, 0x5AB4F4), (0.5, 0x86D4FF), (1, 0xD0F4FF)], sides=9), mat="jelly", rough=0.05, finish=dict(edge=1.2))
    # the straw: three bands, bent at the top
    p = [vec(q) for q in ((0.055, 0.86, -0.02), (0.105, 1.03, -0.035), (0.150, 1.18, -0.045), (0.290, 1.290, 0.00))]
    for i in range(3): c.add(f"straw {i}", block([(*p[i], 0.062), (*p[i + 1], 0.062)], [(0, dark((PINK, 0xF0E0F4, PINK)[i], 0.8)), (0.5, (PINK, 0xF0E0F4, PINK)[i]), (1, light((PINK, 0xF0E0F4, PINK)[i]))], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="ceramic", rough=0.02, follow=((0.05, 0.9, 0), 0.6, 0.06))
    c.add("straw hole", block([(*(p[3] - unit(p[3] - p[2]) * 0.01), 0.040), (*(p[3] + unit(p[3] - p[2]) * 0.006), 0.040)], 0x2A1440, up=(0, 0, 1), sides=7, cap=(0, 0)), mat="ceramic", rough=0, follow=((0.05, 0.9, 0), 0.6, 0.06))
    eyes(c, (0.128, 0.515, 0.302), 0.092, out=0.33, up=-0.08, tall=1.25)
    c.add("mouth", ball((0, 0.440, 0.318), (0.062, 0.050, 0.026), [(0, 0xE86A9C), (0.6, 0x3A1050), (1, 0x240A3A)], n=7), mat="ceramic", finish=dict(gloss=0))
    c.add("cheeks", [ball((s * 0.222, 0.445, 0.232), (0.066, 0.042, 0.022), 0xF08CD0, turn=(0.1, s * 0.72, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1):
        c.add(f"foot {s}", block([(s * 0.125, 0.045, -0.03, 0.078, 0.046), (s * 0.130, 0.048, 0.11, 0.090, 0.050), (s * 0.132, 0.036, 0.20, 0.060, 0.034)], [(0, 0x3438A0), (1, TEA)], sides=7), mat="hide")
        c.add(f"arm {s}", plate([(s * 0.300, 0.46, 0.09), (s * 0.420, 0.43, 0.13), (s * 0.500, 0.54, 0.16)], 0.060, 0.045, [(0, TEA), (1, GLASS)], face=(s * 0.2, 0.3, 1), outline=[(0, 0.7), (0.5, 1), (0.85, 0.75), (1, 0.3)]), mat="jelly", follow=((s * 0.3, 0.46, 0.09), 0.3, 0.12), phase=0.2 * s)
    c.mark("body", [(-0.225, 0.64, 0.24), (-0.215, 0.52, 0.225), (-0.195, 0.40, 0.21)], 0.020, 0xF4FAFF, 0.85); c.mark("lid", [(0.10, 0.90, 0.20), (0.20, 0.85, 0.20)], 0.016, 0xFFFFFF, 0.9)
