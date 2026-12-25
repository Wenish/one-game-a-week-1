"""Astral Kitsune: a fox the color of moss at night. It starts with one tail; by the time you see the others, it's too late."""
from kit.anatomy import *

FUR, CREAM, DEEP, GOLD, TEAL, RED = 0x5AA878, 0xF0F4DC, 0x2A5A5A, 0xF0C860, 0x70F0C0, 0xD84A48

def build(c):
    c.slant = 0.35; H = dict(mat="hide", rough=0.05)
    # sitting, one paw lifted
    c.add("body", block([(0, 0.170, -0.220, 0.160, 0.150), (0, 0.300, -0.140, 0.165, 0.165), (0, 0.470, 0.0, 0.130, 0.135), (0, 0.590, 0.060, 0.090, 0.090)], [(0, DEEP), (0.4, FUR), (1, 0x7CC890)], up=(0, 0, 1), sides=8), **H); c.add("ruff", [plate([(x, 0.590 - 0.03 * abs(x) * 10 * 0.3, 0.100), (x * 1.5, 0.470, 0.175 - abs(x) * 0.4), (x * 0.9, 0.330 + abs(x) * 0.7, 0.150 - abs(x) * 0.2)], 0.060, 0.034, [(0, CREAM), (1, 0xFFFFF0)], face=(x * 4, 0.1, 1), outline="leaf") for x in (-0.100, 0.100, -0.050, 0.050, 0.0)], **H)
    for s in (-1, 1): c.add(f"haunch {s}", block([(s * 0.110, 0.260, -0.200, 0.100, 0.130), (s * 0.170, 0.140, -0.090, 0.082, 0.100), (s * 0.165, 0.060, -0.060, 0.050, 0.054)], [(0, FUR), (1, DEEP)], sides=7), block([(s * 0.165, 0.040, -0.080, 0.048, 0.038), (s * 0.172, 0.040, 0.060, 0.056, 0.036)], DEEP, sides=6), **H)
    c.add("leg", block([(0.080, 0.430, 0.060, 0.066, 0.072), (0.090, 0.230, 0.110, 0.046, 0.050), (0.090, 0.050, 0.100, 0.038, 0.040)], [(0, FUR), (0.6, FUR), (1, DEEP)], up=(0, 0, 1), sides=6), block([(0.090, 0.034, 0.090, 0.042, 0.034), (0.092, 0.034, 0.180, 0.050, 0.032)], DEEP, sides=6), **H)
    c.add("leg up", block([(-0.080, 0.430, 0.060, 0.066, 0.072), (-0.110, 0.330, 0.220, 0.046, 0.050), (-0.105, 0.420, 0.330, 0.036, 0.038)], [(0, FUR), (0.6, FUR), (1, DEEP)], up=(0, 1, 0), sides=6), block([(-0.105, 0.430, 0.330, 0.042, 0.036), (-0.102, 0.410, 0.400, 0.040, 0.034)], DEEP, sides=6), **H, follow=((-0.08, 0.43, 0.06), 0.5, 0.08))
    N = dict(follow=((0, 0.58, 0.06), 0.6, 0.05)); h = vec([0, 0.735, 0.120])
    c.add("head", stone([(0.090, -0.115), (0.170, -0.05), (0.178, 0.03), (0.100, 0.115)], tuple(h), color=[(0, CREAM), (0.4, FUR), (1, 0x7CC890)], cuts=22, seed=6, wide=(1.10, 0.92), flats=[((s * 0.090, 0.01, 0.130), (s * 0.45, 0.1, 1)) for s in (-1, 1)]), mat="hide", rough=0, **N)
    c.add("snout", block([tuple(h + (0, -0.030, 0.100)) + (0.080, 0.060), tuple(h + (0, -0.050, 0.205)) + (0.042, 0.034), tuple(h + (0, -0.056, 0.250)) + (0.020, 0.018)], [(0, FUR), (1, CREAM)], sides=6), [plate([h + (s * 0.150, 0.0, 0.060), h + (s * 0.200, -0.050, 0.040), h + (s * 0.215, -0.130, 0.0)], 0.052, 0.032, CREAM, face=(s * 0.6, 0, 1), outline="leaf") for s in (-1, 1)], **H, **N); c.add("nose", ball(h + (0, -0.042, 0.262), (0.034, 0.026, 0.024), INK, n=6), mat="ceramic", rough=0, **N)
    eyes(c, (0.090, 0.752, 0.246), 0.052, out=0.42, up=0.06, tall=1.15, **N)
    # the red marks of a shrine fox and a golden leaf on its brow
    c.add("marks", [plate([h + (s * 0.122, -0.022 - 0.024 * i, 0.126 - 0.006 * i), h + (s * 0.160, -0.016 - 0.030 * i, 0.092 - 0.006 * i)], 0.009, 0.012, RED, face=(s * 0.8, 0, 1), outline="leaf") for s in (-1, 1) for i in range(2)], plate([h + (0, 0.108, 0.120), h + (0, 0.082, 0.152), h + (0, 0.044, 0.164)], 0.022, 0.016, RED, face=(0, 0.4, 1), outline="leaf"), mat="painted", rough=0, **N)
    c.add("ears", [ear(h + (s * 0.105, 0.080, 0.0), h + (s * 0.185, 0.330, -0.030), 0.078, FUR, inside=CREAM, face=(s * 0.25, 0.1, 1), outline=[(0, 0.9), (0.4, 0.8), (1, 0.03)]) for s in (-1, 1)], **H, **N); c.add("ear tips", [plate([h + (s * 0.158, 0.240, -0.016), h + (s * 0.187, 0.338, -0.030)], 0.036, 0.034, DEEP, face=(s * 0.25, 0.1, 1), outline=[(0, 1), (1, 0.03)]) for s in (-1, 1)], **H, **N)
    # a rope collar with a bell
    c.add("rope", ring((0, 0.605, 0.075), 0.112, 0.024, [(0, RED), (0.5, 0xF07060), (1, RED)], face=(0, 1, 0.35), n=10), mat="painted", rough=0.03, **N); c.add("bell", ball((0, 0.545, 0.195), (0.072, 0.072, 0.066), GOLD, n=9), mat="metal", rough=0, **N)
    # five tails open like a fan, the tips full of night sky
    r = vec([0, 0.190, -0.300]); F = [(0, FUR), (0.45, 0x7CC890), (0.66, CREAM), (0.74, 0x3AA898), (1, TEAL)]
    for i, a in enumerate((-1.15, -0.58, 0.0, 0.58, 1.15)):
        d = vec([np.sin(a), np.cos(a) * 0.95 + 0.10, -0.10]); side = vec([np.cos(a), -np.sin(a), 0]) * (0.05 * np.sign(a)); L = 0.86 - 0.06 * abs(i - 2); k = [r, r + d * L * 0.30 - (0, 0, 0.13) + side, r + d * L * 0.68 - (0, 0, 0.15) + side * 1.4, r + d * L - (0, 0, 0.05)]
        c.add(f"tail {i}", block([(*k[0], 0.040, 0.040), (*k[1], 0.092, 0.076), (*k[2], 0.108, 0.086), (*k[3], 0.010, 0.010)], F, up=(0, 0, 1), sides=6, cap=(0.2, 0)), mat="hide", rough=0.04, glow=[(0, 0), (0.70, 0.0), (0.78, 0.35), (1, 0.6)], follow=(tuple(r), 1.0, 0.16), phase=0.17 * i)
