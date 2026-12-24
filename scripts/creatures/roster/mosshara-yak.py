"""Haystack Yak: a haystack that got up. Under it are four hooves, in front of it a nose, and somewhere two eyes."""
from kit.anatomy import *

HAY, GOLD, HIDE, HORNC = 0xC89038, 0xF4CC68, 0x5A3440, 0xE8DCD0

def build(c):
    c.slant = 0.6
    c.add("body", stone([(0.17, -0.44), (0.285, -0.28), (0.315, 0.0), (0.285, 0.22), (0.17, 0.34)], (0, 0.60, -0.06), (0, 0.06, 1), [(0, 0x8A5A2C), (0.5, HAY), (1, HAY)], cuts=20, seed=9, wide=(1.0, 1.02)), mat="hide", rough=0)
    # hay in three thatched rows, long at the bottom: it nearly hides the legs
    G = [(0, 0x9A6428), (0.45, HAY), (1, GOLD)]
    T = []
    for r, (y0, out, y1, n, w, l) in enumerate(((0.62, 0.300, 0.165, 9, 0.120, 0), (0.79, 0.255, 0.42, 8, 0.125, 1), (0.92, 0.135, 0.63, 6, 0.120, 2))):
        for i in range(n):
            a = (i + 0.5 * (r % 2)) * TAU / n; q = vec([np.sin(a), 0, np.cos(a) * 1.30]); base = vec([0, 0, -0.07])
            if r < 2 and np.cos(a) > 0.80: continue
            T.append(plate([tuple(base + q * out * 0.86 + (0, y0, 0)), tuple(base + q * out * 1.14 + (0, (y0 + y1) / 2 + 0.03, 0)), tuple(base + q * out * 1.24 + (0, y1 + 0.035 * ((i * 7 + r) % 3), 0))], w, 0.050, G, face=tuple(q + (0, 0.35, 0)), outline=[(0, 0.6), (0.4, 1), (0.8, 0.8), (1, 0.25)], cup=-0.3))
    c.add("thatch", T, mat="hide", rough=0.05, finish=dict(cells=0.05, loose=1.0), follow=((0, 0.9, 0), 1.0, 0.05))
    c.add("top", rock((0, 0.945, -0.10), (0.34, 0.17, 0.46), G, seed=4, n=14), [horn([(x, 0.98, z), (x * 1.6, 1.06, z - 0.02), (x * 2.6, 1.10, z - 0.05)], 0.022, GOLD, sides=4) for x, z in ((0.07, 0.0), (-0.08, -0.12), (0.05, -0.24), (-0.04, 0.08))], mat="hide", rough=0)
    # the head hangs low, dark, with a fringe over it
    c.add("head", block([(0, 0.720, 0.245, 0.135, 0.140), (0, 0.690, 0.370, 0.155, 0.155), (0, 0.585, 0.480, 0.120, 0.115), (0, 0.500, 0.550, 0.108, 0.090)], [(0, dark(HIDE)), (0.5, HIDE), (1, 0x8A5A5C)], sides=7, cap=(0.3, 0.15)), mat="hide")
    c.add("muzzle", block([(0, 0.488, 0.540, 0.112, 0.082), (0, 0.475, 0.600, 0.092, 0.060)], [(0, 0xD8A898), (1, 0xF0C8B4)], sides=7), [ball((s * 0.040, 0.500, 0.625), (0.030, 0.022, 0.016), 0x3A1828, n=6) for s in (-1, 1)], mat="hide", rough=0.03)
    eyes(c, (0.128, 0.655, 0.462), 0.090, out=0.55, up=0.0)
    c.add("fringe", [plate([(x * 0.6, 0.855, 0.300 - abs(x) * 0.3), (x * 1.05, 0.815, 0.460 - abs(x) * 0.6), (x * 1.3, 0.700 - 0.02 * (1 - abs(x) * 8), 0.548 - abs(x) * 0.9)], 0.058, 0.032, G, face=(x * 2, 0.7, 1), outline="petal") for x in (-0.150, 0.150, -0.055, 0.055)], mat="hide", rough=0.04, follow=((0, 0.85, 0.3), 0.4, 0.08))
    for s in (-1, 1):
        c.add(f"horn {s}", block([(s * 0.110, 0.795, 0.335, 0.055), (s * 0.270, 0.820, 0.350, 0.048), (s * 0.390, 0.905, 0.380, 0.036), (s * 0.415, 1.050, 0.400, 0.006)], [(0, 0x6A5068), (0.4, HORNC), (1, 0xFFFAF0)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.05)
        c.add(f"ear {s}", plate([(s * 0.135, 0.735, 0.340), (s * 0.235, 0.695, 0.355), (s * 0.310, 0.620, 0.360)], 0.050, 0.025, [(0, HIDE), (1, 0x8A5A5C)], face=(0, 0.4, 1), outline="leaf"), mat="hide", follow=((s * 0.13, 0.73, 0.34), 0.3, 0.10))
        for z in (0.17, -0.31): c.add(f"leg {s} {z}", block([(s * 0.170, 0.36, z, 0.085), (s * 0.170, 0.09, z + 0.03 * s, 0.070)], [(0, dark(HIDE)), (1, HIDE)], up=(0, 0, 1), sides=6, cap=(0, 0)), block([(s * 0.170, 0.110, z + 0.03 * s, 0.075), (s * 0.170, 0.0, z + 0.03 * s + 0.01, 0.092)], [(0, 0x8A7080), (1, 0x3A2838)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.04)
    # the fork is still in it, and a field mouse moved in
    c.add("fork", block([(-0.13, 0.86, -0.22, 0.018), (-0.32, 1.27, -0.36, 0.018)], [(0, 0x5A3828), (1, 0xB87A4C)], up=(0, 0, 1), sides=5), mat="hide", rough=0.03)
    M = vec([0.115, 1.045, -0.02]); c.add("mouse", rock(tuple(M), (0.115, 0.110, 0.125), [(0, 0x8A7890), (1, 0xC8B8C8)], seed=3, n=13), block([(*(M + (0, -0.005, 0.045)), 0.030, 0.026), (*(M + (0, -0.012, 0.085)), 0.010, 0.010)], [(0, 0xC8B8C8), (1, 0xF08098)], sides=5), [plate([tuple(M + (s * 0.028, 0.045, 0.01)), tuple(M + (s * 0.050, 0.080, 0.012)), tuple(M + (s * 0.060, 0.110, 0.010))], 0.034, 0.010, 0xF0A0A8, outline="petal") for s in (-1, 1)], [ball(tuple(M + (s * 0.032, 0.018, 0.052)), 0.022, 0x140E26, n=6) for s in (-1, 1)], mat="hide", rough=0, follow=(tuple(M), 0.3, 0.08))
    c.add("tail", block([(0, 0.74, -0.47, 0.030), (0.04, 0.60, -0.60, 0.024), (0.05, 0.42, -0.62, 0.050), (0.04, 0.27, -0.60, 0.010)], [(0, HIDE), (0.5, HIDE), (0.7, HAY), (1, GOLD)], up=(1, 0, 0), sides=5), mat="hide", follow=((0, 0.74, -0.47), 0.6, 0.2))
