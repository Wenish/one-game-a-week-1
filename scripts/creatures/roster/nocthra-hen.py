"""Jinx Raven: looks at you with three eyes. Two of them are its own."""
from kit.anatomy import *

COAL, BLUE, SHEEN, ROSE = 0x2C2660, 0x463C98, 0x7466C8, 0xE85A9C

def build(c):
    c.slant = 0.5
    c.add("body", stone([(0.06, -0.34), (0.165, -0.18), (0.220, 0.0), (0.195, 0.17), (0.11, 0.27)], (0, 0.500, -0.03), (0, 0.62, 1), [(0, dark(COAL)), (0.5, COAL), (1, BLUE)], cuts=24, seed=3), mat="hide", rough=0)
    nod = ((0, 0.66, 0.12), 0.6, 0.06)
    # a shaggy throat
    c.add("neck", block([(0, 0.600, 0.090, 0.150, 0.150), (0, 0.760, 0.155, 0.125, 0.125), (0, 0.880, 0.175, 0.120, 0.120)], [(0, COAL), (1, BLUE)], up=(0, 0, 1), sides=8), mat="hide", rough=0.06, follow=nod)
    c.add("throat", [plate([(x * 0.7, 0.840 - 0.10 * k, 0.260 - abs(x) * 0.5 + 0.015 * k), (x, 0.760 - 0.10 * k, 0.320 - abs(x) * 0.6 + 0.010 * k), (x * 1.15, 0.655 - 0.10 * k, 0.330 - abs(x) * 0.7 - 0.010 * k)], 0.066, 0.030, [(0, COAL), (0.6, BLUE), (1, SHEEN)], face=(x * 2, 0, 1), outline="blade") for k, xs in ((0.3, (-0.115, 0.0, 0.115)), (-0.4, (-0.065, 0.065))) for x in xs], mat="painted", rough=0.05, follow=nod)
    c.add("head", stone([(0.085, -0.150), (0.158, -0.05), (0.160, 0.05), (0.095, 0.14)], (0, 0.985, 0.195), color=[(0, COAL), (0.6, BLUE), (1, 0x5A4EB0)], cuts=18, wide=(0.95, 1.05), seed=8), mat="hide", rough=0, follow=nod)
    c.add("crest", [plate([(x, 1.085, 0.17), (x * 1.5, 1.150, 0.10), (x * 2.0, 1.190 - abs(x), -0.005)], 0.048, 0.026, [(0, BLUE), (1, SHEEN)], face=(x * 4, 1, 0), outline="blade") for x in (-0.045, 0.045, 0.0)], mat="painted", rough=0.04, follow=nod)
    c.add("beak", block([(0, 0.985, 0.310, 0.078, 0.066), (0, 0.985, 0.430, 0.058, 0.060), (0, 0.955, 0.540, 0.030, 0.038), (0, 0.895, 0.590, 0.006)], [(0, 0x5A4870), (0.5, 0x8A7498), (1, 0xD8C0D0)], sides=6), block([(0, 0.920, 0.310, 0.056, 0.028), (0, 0.905, 0.430, 0.036, 0.020), (0, 0.900, 0.510, 0.008)], [(0, 0x3A2E58), (1, 0x8A7498)], sides=6), mat="ceramic", rough=0.05, follow=nod)
    eyes(c, (0.128, 1.015, 0.285), 0.092, out=0.80, up=0.08, tall=1.05, iris=0xFFD0E4, glow=0.4, follow=nod); c.add("pupils", [ball((s * 0.150, 1.015, 0.306), (0.046, 0.052, 0.026), 0x140C2C, turn=(-0.08, s * 0.80, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=nod)
    # the third one hangs around its neck
    am = dict(follow=((0, 0.78, 0.25), 0.4, 0.10)); q = vec([0, 0.530, 0.292])
    c.add("chain", [block([(s * 0.145, 0.760, 0.130, 0.013), (s * 0.120, 0.670, 0.270, 0.013), (0, 0.600, 0.325, 0.013)], 0xE0A850, up=(0, 0, 1), sides=4) for s in (-1, 1)], mat="metal", rough=0, **am)
    c.add("amulet", turned([(0.088, -0.022), (0.098, 0.0), (0.082, 0.022), (0.066, 0.016)], q, (0, 0.12, 1), [(0, 0x9A5A28), (0.6, 0xE8B058), (1, 0xFFE0A0)], sides=8), mat="metal", rough=0.03, **am); c.add("evil eye", ball(q + (0, 0.004, 0.018), (0.128, 0.128, 0.044), [(0, 0xC03A80), (0.5, ROSE), (1, 0xFFB8D8)], n=9), mat="eye", glow=0.5, **am); c.add("slit", ball(q + (0, 0.004, 0.040), (0.026, 0.090, 0.016), 0x2A0A30, n=7), mat="ceramic", rough=0, **am)
    # wings folded back like a long coat
    for s in (-1, 1):
        for k, (n, w, l, col) in enumerate(((2, 0.120, 0.33, [(0, BLUE), (0.6, SHEEN), (1, 0xA094E0)]), (3, 0.098, 0.46, [(0, COAL), (0.6, BLUE), (1, SHEEN)]), (3, 0.080, 0.62, [(0, dark(COAL)), (0.6, COAL), (1, 0x6A5CC0)]))):
            fs = []
            for i in range(n):
                r = vec([s * (0.165 + 0.020 * k), 0.705 - 0.050 * k - 0.095 * i, 0.110 - 0.070 * k - 0.02 * i]); d = unit(vec([s * 0.10, -0.42 - 0.05 * i, -1])); fs.append(plate([r, r + d * l * 0.5 + (s * (0.060 - 0.012 * k), 0, 0), r + d * l], w, 0.028, col, face=(s, 0.45 - 0.2 * i, 0.15), outline="scale" if k < 2 else "feather", cup=-0.15))
            c.add(f"wing {s} {k}", fs, mat="painted", rough=0.05, finish=dict(cavity=0.5), follow=((s * 0.16, 0.66, 0.08), 0.8, 0.05 + 0.04 * k), phase=0.2 * s)
    c.add("tail", [plate([(x * 0.4, 0.360, -0.230), (x, 0.260, -0.420), (x * 1.6, 0.140, -0.620 + abs(x) * 0.5)], 0.062, 0.018, [(0, COAL), (0.6, BLUE), (1, SHEEN)], face=(0, 1, -0.4), outline="scale") for x in (-0.10, 0.10, -0.05, 0.05, 0.0)], mat="painted", rough=0.04, follow=((0, 0.36, -0.23), 0.5, 0.10))
    for s, step in ((-1, 0.04), (1, -0.03)):
        c.add(f"thigh {s}", block([(s * 0.095, 0.400, 0.0, 0.080, 0.090), (s * 0.105, 0.235, 0.020 + step * 0.5, 0.040)], [(0, COAL), (1, BLUE)], up=(0, 0, 1), sides=6), mat="hide")
        c.add(f"shank {s}", block([(s * 0.105, 0.250, 0.015 + step * 0.5, 0.020), (s * 0.110, 0.045, 0.030 + step, 0.020)], 0x8A7498, up=(0, 0, 1), sides=5), [block([(s * 0.110, 0.034, 0.030 + step, 0.024), (s * 0.110 + np.sin(a) * 0.090, 0.030, 0.030 + step + np.cos(a) * 0.090, 0.020), (s * 0.110 + np.sin(a) * 0.150, 0.004, 0.030 + step + np.cos(a) * 0.150, 0.004)], [(0, 0x8A7498), (1, 0xD8C0D0)], sides=5) for a in (-0.6, 0.0, 0.6, 3.14)], mat="ceramic", rough=0.06)
