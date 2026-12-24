"""Comet Phoenix: a comet that lands as a bird. White hot in front, and its tail still streams behind it."""
from kit.anatomy import *

HOT, GOLD, FIRE, EMBER, NIGHT = 0xFFF0C8, 0xF8BC4C, 0xEE6A2C, 0xB82C48, 0x4A2068

def build(c):
    c.slant = 0.2
    G = dict(finish=dict(cavity=0.35, cells=0.10))
    c.add("body", stone([(0.060, -0.27), (0.130, -0.14), (0.172, 0.0), (0.150, 0.12), (0.080, 0.20)], (0, 0.560, 0.00), (0, 0.75, 1), [(0, EMBER), (0.5, FIRE), (1, GOLD)], cuts=22, seed=3), mat="hide", rough=0)
    # breast: rows of short feathers, lighter as they go up
    c.add("breast", [plate([(x, y, z), (x * 1.15, y - 0.075, z + 0.022), (x * 1.05, y - 0.160, z - 0.004)], 0.058, 0.026, col, face=(x * 3, 0.1, 1), outline="feather", cup=-0.2) for y, z, xs, col in ((0.560, 0.150, (-0.05, 0.05), [(0, FIRE), (1, GOLD)]), (0.650, 0.170, (-0.09, 0.0, 0.09), [(0, FIRE), (1, GOLD)]), (0.745, 0.165, (-0.05, 0.05), [(0, GOLD), (1, HOT)])) for x in xs], mat="painted", **G)
    N = dict(follow=((0, 0.7, 0.1), 0.6, 0.07))
    c.add("neck", block([(0, 0.690, 0.085, 0.112, 0.105), (0, 0.840, 0.155, 0.074, 0.074), (0, 0.960, 0.165, 0.074, 0.074)], [(0, FIRE), (0.5, GOLD), (1, HOT)], up=(0, 0, 1), sides=7), mat="hide", **N)
    c.add("head", block([(0, 1.010, 0.075, 0.056, 0.054), (0, 1.030, 0.165, 0.104, 0.092), (0, 1.010, 0.260, 0.076, 0.066)], [(0, GOLD), (1, HOT)], sides=8), mat="hide", rough=0.05, **N)
    c.add("beak", block([(0, 1.008, 0.280, 0.054, 0.050), (0, 0.998, 0.350, 0.036, 0.036), (0, 0.950, 0.405, 0.006, 0.010)], [(0, 0x7A2440), (0.6, 0xC8503C), (1, 0xF8A050)], sides=6), mat="ceramic", rough=0.04, **N)
    eyes(c, (0.080, 1.046, 0.232), 0.074, out=0.80, up=0.05, **N)
    c.add("mask", [plate([(s * 0.050, 0.985, 0.280), (s * 0.098, 0.990, 0.200), (s * 0.118, 1.010, 0.080)], 0.030, 0.016, [(0, EMBER), (1, NIGHT)], face=(s, 0.3, 0.3), outline="leaf") for s in (-1, 1)], mat="painted", rough=0.03, **N)
    c.add("crest", [block([(x * 0.4, 1.085, 0.120, 0.034, 0.040), (x, 1.190 - abs(x), 0.045, 0.036, 0.046), (x * 1.8, 1.270 - abs(x) * 1.6, -0.090, 0.024, 0.030), (x * 2.2, 1.380 - abs(x) * 2.6, -0.200, 0.004, 0.004)], [(0, HOT), (0.3, GOLD), (0.7, FIRE), (1, EMBER)], up=(1, 0, 0), sides=5) for x in (-0.065, 0.065, 0.0)], mat="glow", glow=0.28, follow=((0, 1.08, 0.1), 0.4, 0.20))
    # wings held high and open: fire at the shoulder, night at the tips
    for s in (-1, 1):
        r = vec([s * 0.110, 0.735, 0.030]); W = lambda k, a: dict(follow=(tuple(r), 0.8, a), phase=0.12 * k + (0.1 if s > 0 else 0))
        wrist = r + (s * 0.250, 0.195, -0.035); tip = r + (s * 0.385, 0.325, -0.060)
        rows = ((6, 0.0, 0.060, [(0, FIRE), (0.35, EMBER), (1, NIGHT)], 0.100, (0.38, 0.45, 0.50, 0.48, 0.42, 0.30)), (5, 0.030, 0.070, [(0, GOLD), (0.4, FIRE), (1, EMBER)], 0.082, (0.32, 0.37, 0.37, 0.33, 0.26)), (4, 0.095, 0.074, [(0, HOT), (0.5, GOLD), (1, FIRE)], 0.0, (0.19, 0.23, 0.23, 0.20)))
        for k, (n, z, wide, col, _, long) in enumerate(rows):
            fs = []
            for i in range(n):
                u = i / (n - 1); at = tip * (1 - u) + (r + (s * 0.02, -0.03, 0)) * u + (0, 0.02 * np.sin(np.pi * u), z); ang = 0.20 + 1.62 * u; d = vec([s * np.sin(ang + 0.25) * 0.95, np.cos(ang + 0.25), -0.22]); d = d / np.linalg.norm(d); l = long[i] * 1.02
                fs.append(plate([at - d * 0.03, at + d * l * 0.55 + (0, 0.012, 0.01), at + d * l], wide, 0.018, col, face=(0.1 * s, 0.1, 1), cup=-0.2, outline="feather"))
            c.add(f"wing {s} {k}", fs, mat="painted", **G, **W(k, 0.22 - 0.05 * k))
        c.add(f"wing {s} arm", block([(*(r + (0, 0, 0.040)), 0.070), (*(wrist + (0, 0, 0.040)), 0.046), (*(tip + (0, 0, 0.030)), 0.018)], [(0, GOLD), (1, FIRE)], up=(0, 0, 1), sides=5), mat="hide", **W(0, 0.10))
    # the comet's tail: long flat streams that sweep down and to one side
    for i, (x, l, w, col) in enumerate(((-0.10, 0.85, 0.058, [(0, FIRE), (0.5, EMBER), (1, NIGHT)]), (0.10, 0.85, 0.058, [(0, FIRE), (0.5, EMBER), (1, NIGHT)]), (0.0, 1.0, 0.068, [(0, HOT), (0.3, GOLD), (0.7, FIRE), (1, EMBER)]))):
        c.add(f"stream {i}", ribbon([(x * 0.4, 0.440, -0.150), (x * 1.6 + 0.05 * l, 0.300, -0.300 * l), (x * 2.6 + 0.20 * l, 0.130, -0.420 * l), (x * 2.8 + 0.42 * l, 0.100, -0.430 * l), (x * 2.4 + 0.64 * l, 0.220, -0.340 * l)], w, 0.024, col, face=(-0.2, 0.9, -0.5), few=7), mat="glow" if i == 2 else "painted", glow=0.24 if i == 2 else None, follow=((0, 0.44, -0.15), 0.9, 0.30), phase=0.12 * i)
    for s, z in ((-1, 0.06), (1, 0.00)):
        c.add(f"thigh {s}", block([(s * 0.070, 0.440, 0.0, 0.070, 0.080), (s * 0.085, 0.270, 0.01 + z * 0.4, 0.034)], [(0, FIRE), (1, GOLD)], up=(0, 0, 1), sides=6), mat="hide")
        c.add(f"leg {s}", block([(s * 0.085, 0.290, 0.01 + z * 0.4, 0.021), (s * 0.090, 0.045, z, 0.021)], 0x7A2440, up=(0, 0, 1), sides=5), [block([(s * 0.090, 0.034, z, 0.024, 0.024), (s * 0.090 + np.sin(a) * l * 0.65, 0.026, z + np.cos(a) * l * 0.65, 0.020, 0.020), (s * 0.090 + np.sin(a) * l, 0.006, z + np.cos(a) * l, 0.004, 0.005)], [(0, 0x7A2440), (0.7, 0xB84040), (1, GOLD)], sides=5) for a, l in ((-0.6, 0.140), (0, 0.160), (0.6, 0.140), (np.pi, 0.09))], mat="ceramic", rough=0.05)
