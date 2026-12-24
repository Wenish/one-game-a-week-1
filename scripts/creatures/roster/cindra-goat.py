"""Candelabra Goat: carries the good candles on its horns and lets the wax run down its back. Very steady on its feet."""
from kit.anatomy import *

WAX, SHADE, BRASS, HOOF = 0xF4CE9C, 0xD08070, 0xC88438, 0x5A2E44

def candle(c, name, at, high, seed, H):
    x, y, z = at; c.add(f"{name} dish", turned([(0.030, -0.035), (0.062, -0.005), (0.066, 0.018), (0.040, 0.020)], at, color=[(0, dark(BRASS)), (1, 0xF0B858)], sides=7), mat="metal", rough=0.03, **H)
    c.add(f"{name} wax", block([(x, y, z, 0.034), (x, y + high, z, 0.032)], [(0, 0x9A2A40), (0.7, 0xD8483E), (1, 0xF08A60)], up=(0, 0, 1), sides=6, cap=(0, 0)), block([(x + 0.022, y + high - 0.005, z + 0.022, 0.015), (x + 0.026, y + high * 0.45, z + 0.026, 0.017), (x + 0.024, y + high * 0.30, z + 0.024, 0.008)], 0xF08A60, up=(0, 0, 1), sides=5), mat="ceramic", rough=0.02, **H); flame(c, f"{name} flame", (x, y + high + 0.005, z), 0.150, 0.050, seed=seed, tongues=1, **H)

def build(c):
    c.slant = 0.4
    c.add("body", block([(0, 0.510, -0.36, 0.090, 0.095), (0, 0.530, -0.27, 0.150, 0.150), (0, 0.530, -0.04, 0.165, 0.165), (0, 0.560, 0.13, 0.150, 0.165), (0, 0.600, 0.21, 0.100, 0.110)], [(0, 0x8A4A58), (0.5, 0xB86A5C), (1, 0xD0906C)], sides=8, belly=0.10), mat="hide", rough=0.06)
    # its coat is wax that ran and set, longest at the sides
    c.add("coat", block([(0, 0.605, -0.320, 0.118, 0.080), (0, 0.630, -0.20, 0.166, 0.085), (0, 0.635, 0.02, 0.178, 0.090), (0, 0.670, 0.16, 0.130, 0.080)], [(0, WAX), (1, 0xFFF0DC)], sides=8), [block([(s * w, 0.620, z, 0.052, 0.034), (s * (w + 0.030), 0.620 - l * 0.55, z, 0.048, 0.034), (s * (w + 0.018), 0.620 - l, z, 0.030, 0.026)], [(0, 0xFFE8C4), (0.6, WAX), (1, 0xE8A070)], up=(s, 0, 0), sides=6) for z, w, l in ((-0.26, 0.135, 0.19), (-0.155, 0.158, 0.27), (-0.05, 0.166, 0.20), (0.055, 0.162, 0.29), (0.150, 0.130, 0.18)) for s in (-1, 1)], mat="ceramic", rough=0.05, finish=dict(gloss=0.3))
    N = dict(follow=((0, 0.6, 0.15), 0.6, 0.05))
    c.add("neck", block([(0, 0.590, 0.140, 0.130, 0.130), (0, 0.750, 0.250, 0.090, 0.095), (0, 0.880, 0.290, 0.080, 0.082)], [(0, WAX), (1, 0xFFF0DC)], up=(0, 0, 1), sides=7), mat="hide", **N)
    c.add("head", block([(0, 0.965, 0.215, 0.082, 0.080), (0, 0.965, 0.305, 0.118, 0.108), (0, 0.905, 0.420, 0.086, 0.080), (0, 0.845, 0.520, 0.062, 0.054)], [(0, WAX), (0.7, 0xFFF0DC), (1, 0xE8B8A8)], sides=8, cap=(0.3, 0.2)), mat="hide", rough=0.05, **N)
    c.add("nose", block([(0, 0.860, 0.535, 0.036, 0.020), (0, 0.850, 0.566, 0.022, 0.012)], 0xD86A70, sides=5), block([(-0.050, 0.822, 0.505, 0.006), (0, 0.812, 0.555, 0.009), (0.050, 0.822, 0.505, 0.006)], 0x5A1E34, up=(0, 1, 0), sides=4), mat="ceramic", rough=0, **N)
    c.add("beard", [block([(x, 0.825, 0.470, 0.026), (x * 1.1, 0.745 - abs(x), 0.465, 0.028), (x * 0.7, 0.650 + abs(x) * 1.6, 0.445, 0.004)], [(0, WAX), (1, SHADE)], up=(0, 0, 1), sides=5) for x in (-0.034, 0.034, 0.0)], mat="ceramic", rough=0.04, **N)
    eyes(c, (0.098, 0.965, 0.375), 0.076, out=0.75, up=0.05, **N)
    c.add("ears", [ear((s * 0.095, 0.975, 0.265), (s * 0.265, 0.925, 0.275), 0.050, WAX, inside=0xE8A09A, face=(0, 0.2, 1)) for s in (-1, 1)], mat="hide", **N)
    # the candelabra: brass horns that branch
    c.add("crown", turned([(0.070, 1.030), (0.078, 1.055), (0.052, 1.080)], (0, 0, 0.255), color=[(0, dark(BRASS)), (1, 0xE8A848)], sides=7), mat="metal", rough=0.03, **N)
    for s in (-1, 1): c.add(f"horn {s}", block([(s * 0.030, 1.050, 0.255, 0.030), (s * 0.130, 1.065, 0.245, 0.028), (s * 0.185, 1.110, 0.240, 0.025), (s * 0.185, 1.165, 0.240, 0.022)], [(0, BRASS), (1, 0xF0B858)], up=(0, 0, 1), sides=6), block([(s * 0.120, 1.060, 0.245, 0.024), (s * 0.255, 1.015, 0.230, 0.024), (s * 0.345, 1.030, 0.225, 0.022), (s * 0.360, 1.085, 0.225, 0.020)], [(0, BRASS), (1, 0xF0B858)], up=(0, 0, 1), sides=6), mat="metal", rough=0.03, **N)
    c.add("stem", block([(0, 1.07, 0.255, 0.024), (0, 1.170, 0.255, 0.022)], 0xE8A848, up=(0, 0, 1), sides=6), ball((0, 1.115, 0.255), 0.066, 0xF0B858, n=7), mat="metal", rough=0, **N)
    candle(c, "middle", (0, 1.195, 0.255), 0.085, 1, N)
    for s, a, b in ((-1, 0.075, 0.10), (1, 0.095, 0.060)): candle(c, f"inner {s}", (s * 0.185, 1.185, 0.240), a * 0.8, 3 + s, N); candle(c, f"outer {s}", (s * 0.360, 1.105, 0.225), b, 7 + s, N)
    for n, x, y, z, bend in (("front", 0.105, 0.460, 0.120, 0.02), ("back", 0.110, 0.460, -0.260, -0.06)):
        for s in (-1, 1):
            d = 0.035 * s * (1 if n == "front" else -1); f = (s * x * 1.05, 0.085, z + d); c.add(f"{n} leg {s}", block([(s * x, y, z, 0.066, 0.078), (s * x * 1.05, 0.255, z + bend + d * 0.4, 0.038), (*f, 0.030)], [(0, WAX), (0.6, WAX), (1, 0x8A4A58)], up=(0, 0, 1), sides=6), block([(f[0], 0.095, f[2], 0.036), (f[0], 0.0, f[2] + 0.018, 0.050)], [(0, HOOF), (1, dark(HOOF))], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.05)
    c.add("tail", plate([(0, 0.615, -0.355), (0, 0.690, -0.430), (0, 0.680, -0.510)], 0.058, 0.048, [(0, WAX), (1, 0xFFF0DC)], face=(0, 0.6, -1), outline="leaf"), mat="ceramic", follow=((0, 0.6, -0.35), 0.3, 0.25))
