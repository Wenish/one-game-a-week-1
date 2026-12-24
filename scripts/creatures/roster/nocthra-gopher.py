"""Gravedigger Gopher: digs up whoever you miss. No job too deep."""
from kit.anatomy import *

FUR, CREAM, EARTH, STONE, WOOD = 0xA87858, 0xF0D8C0, 0x4A3560, 0x9A90B8, 0xC89058

def build(c):
    # its hole: a ring of clods with the gopher in it
    c.add("mound", turned([(0.480, 0.0), (0.400, 0.085), (0.270, 0.180), (0.210, 0.190), (0.18, 0.12)], color=[(0, dark(EARTH)), (0.6, EARTH), (0.9, 0x6A4E80), (1, 0x2A1C40)], sides=9, wide=(1.05, 0.95)).move(0, 0.012, 0), mat="hide", rough=0.05)
    c.add("clods", [rock((np.sin(a) * r, y + 0.025, np.cos(a) * r * 0.92), s, [(0, EARTH), (1, 0x7A5C90)], seed=i, n=12) for i, (a, r, y, s) in enumerate(((0.3, 0.390, 0.070, 0.150), (1.15, 0.400, 0.065, 0.120), (-0.75, 0.420, 0.060, 0.170), (2.0, 0.430, 0.060, 0.160), (-1.6, 0.420, 0.070, 0.130), (3.6, 0.40, 0.08, 0.17)))], mat="hide", rough=0)
    # a stone it is quite proud of
    g = lambda m: m.turn(-0.12, -0.25, 0.10, about=(-0.34, 0.10, -0.24))
    c.add("grave", g(block([(-0.34, 0.012, -0.24, 0.172, 0.062), (-0.34, 0.40, -0.24, 0.166, 0.060), (-0.34, 0.53, -0.24, 0.130, 0.056), (-0.34, 0.595, -0.24, 0.060, 0.050)], [(0, dark(STONE)), (0.5, STONE), (1, 0xC4B8D4)], up=(0, 0, 1), sides=8, cap=(0, 0.1))), mat="painted", rough=0.05)
    c.add("sign", g(block([(-0.375, 0.42, -0.182, 0.010, 0.008), (-0.34, 0.385, -0.180, 0.016, 0.008), (-0.305, 0.42, -0.182, 0.010, 0.008)], 0x4A3E70, up=(0, 0, 1), sides=4)), [g(ball((-0.34 + s * 0.045, 0.475, -0.184), (0.028, 0.044, 0.014), 0x4A3E70, n=6)) for s in (-1, 1)], mat="painted", rough=0)
    nod = ((0, 0.45, 0), 0.7, 0.06)
    c.add("body", stone([(0.200, 0.0), (0.225, 0.14), (0.205, 0.32), (0.130, 0.46)], (0, 0.130, 0.0), color=[(0, dark(FUR)), (0.5, FUR), (1, FUR)], cuts=20, wide=(1, 0.92), seed=3), mat="hide", rough=0); c.add("bib", plate([(0, 0.545, 0.120), (0, 0.400, 0.202), (0, 0.215, 0.205)], 0.125, 0.040, [(0, CREAM), (1, 0xC8A498)], outline="scale"), mat="hide")
    c.add("head", stone([(0.140, -0.185), (0.245, -0.08), (0.250, 0.04), (0.185, 0.15), (0.10, 0.20)], (0, 0.755, 0.030), color=[(0, FUR), (0.5, 0xB88868), (1, 0xC89878)], cuts=22, wide=(1.05, 0.92), seed=6), mat="hide", rough=0, follow=nod)
    # cheek pouches full of who knows what, and teeth to dig with
    c.add("cheeks", [rock((s * 0.108, 0.670, 0.205), (0.225, 0.190, 0.180), [(0, 0xD8B098), (0.6, CREAM), (1, 0xFFF0E0)], seed=8, n=15) for s in (-1, 1)], mat="hide", rough=0, follow=nod); c.add("nose", ball((0, 0.755, 0.310), (0.082, 0.062, 0.058), 0x5A2C40, n=7), mat="ceramic", follow=nod)
    c.add("teeth", [box((s * 0.027, 0.575, 0.268), (0.048, 0.115, 0.026), [(0, 0xFFF8EC), (1, 0xE8D0B0)]) for s in (-1, 1)], mat="ceramic", rough=0.03, follow=nod)
    eyes(c, (0.112, 0.820, 0.238), 0.098, out=0.42, up=0.12, tall=1.2, follow=nod)
    c.add("ears", [ear((s * 0.215, 0.840, -0.02), (s * 0.300, 0.910, -0.03), 0.050, FUR, inside=0xE8A088, face=(s * 0.4, 0, 1), outline=[(0, 0.8), (0.5, 1), (1, 0.4)]) for s in (-1, 1)], mat="hide", follow=nod)
    # helmet with a candle lamp
    c.add("helmet", turned([(0.262, -0.02), (0.278, 0.0), (0.245, 0.030), (0.225, 0.100), (0.150, 0.170), (0.05, 0.190)], (0, 0.895, 0.010), color=[(0, 0xB87A28), (0.4, 0xE8A840), (1, 0xFFD880)], sides=9, wide=(1, 0.95)), mat="metal", rough=0.05, follow=nod)
    c.add("lamp", turned([(0.060, 0.0), (0.066, 0.040), (0.050, 0.048)], (0, 0.975, 0.205), (0, 0.25, 1), color=0x5A4C90, sides=8), mat="metal", rough=0.03, follow=nod); c.add("lamp light", ball((0, 0.988, 0.248), (0.098, 0.098, 0.046), [(0, 0xFFE8B0), (1, 0xFFFFFF)], n=9), mat="eye", glow=0.7, follow=nod)
    # shovel over its shoulder, the other hand on the rim
    v = dict(follow=((0.2, 0.45, 0), 0.7, 0.06)); a, b = vec([0.295, 0.215, 0.275]), vec([0.395, 1.130, -0.080]); d = b - a
    c.add("arm 1", block([(0.185, 0.480, 0.02, 0.058), (0.330, 0.395, 0.100, 0.052), (0.330, 0.480, 0.175, 0.044)], [(0, FUR), (1, 0xC89878)], sides=6), rock(a + d * 0.30, (0.105, 0.098, 0.100), 0xE8B098, seed=2, n=12), mat="hide", **v)
    c.add("shovel", block([(*a, 0.021), (*(a + d * 0.74), 0.020)], [(0, dark(WOOD)), (1, WOOD)], up=(0, 0, 1), sides=6), block([(*(a - d * 0.02 + (-0.055, 0, 0)), 0.018), (*(a - d * 0.02 + (0.055, 0, 0)), 0.018)], WOOD, sides=5), mat="painted", rough=0.04, **v)
    c.add("blade", plate([a + d * 0.70, a + d * 0.88, a + d * 1.06], 0.108, 0.026, [(0, 0x7A88B8), (0.6, 0xA8B8D4), (1, 0xE8F0F8)], face=(0.1, 0.3, 1), outline=[(0, 0.55), (0.25, 1), (0.7, 0.9), (1, 0.10)], cup=0.25), mat="metal", rough=0.04, **v)
    c.add("arm -1", block([(-0.185, 0.480, 0.03, 0.058), (-0.295, 0.360, 0.110, 0.050), (-0.225, 0.240, 0.205, 0.044)], [(0, FUR), (1, 0xC89878)], sides=6), [horn([(-0.225 + x, 0.225, 0.215), (-0.225 + x * 1.2, 0.200, 0.275), (-0.225 + x * 1.3, 0.155, 0.300)], 0.020, 0xF0D8C8, sides=4) for x in (-0.035, 0, 0.035)], mat="hide")
