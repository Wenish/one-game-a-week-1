"""Spirit Koi: it has swum up a waterfall that isn't there any more, and never noticed that the water stopped."""
from kit.anatomy import *

WHITE, BLUE, AQUA, ORANGE = 0xE0E8FA, 0x2A6AD0, 0x5AE0F0, 0xF08048

def build(c):
    c.slant = 0.35; L = [(-0.02, 0.560, 0.430, 0.060, 0.060), (-0.02, 0.590, 0.330, 0.135, 0.140), (0.0, 0.600, 0.160, 0.170, 0.190), (0.03, 0.570, -0.040, 0.150, 0.175), (0.02, 0.520, -0.220, 0.100, 0.125), (-0.06, 0.520, -0.370, 0.050, 0.075)]
    G = dict(ground=False); add = c.add
    leap = lambda m: m.turn(-0.42, 0.95, 0, about=(0, 0.60, 0)).move(0.02, 0.10, 0)
    fish = lambda name, *parts, **more: add(name, *[[leap(m) for m in p] if isinstance(p, list) else leap(p) for p in parts], **more)
    class Turned:  # what the shared parts need of a creature
        add = staticmethod(fish)
    fish("body", block(L, [(0, WHITE), (0.5, 0xF4F6FF), (1, 0xA8C0F0)], sides=9, cap=(0.3, 0.2), belly=0.05), mat="hide", rough=0, **G)
    # painted like a good glaze
    fish("patches", [plate([(0.0, 0.725, 0.300), (0.010, 0.796, 0.170), (0.020, 0.770, 0.010)], 0.105, 0.022, [(0, ORANGE), (1, 0xF8B070)], face=(0, 1, 0.1), outline=[(0, 0.5), (0.4, 1), (0.8, 0.8), (1, 0.2)], cup=-0.4), plate([(0.030, 0.705, -0.110), (0.015, 0.650, -0.215), (-0.010, 0.612, -0.300)], 0.066, 0.020, [(0, ORANGE), (1, 0xF8B070)], face=(0, 1, -0.2), outline=[(0, 0.4), (0.5, 1), (1, 0.2)], cup=-0.4)], mat="painted", rough=0, **G)
    fish("scales", [plate([(s * (0.155 - 0.012 * abs(j)) + 0.012 + 0.010 * (i > 1), 0.640 - 0.085 * j - 0.014 * i, 0.155 - 0.095 * i), (s * (0.172 - 0.012 * abs(j)) + 0.014 + 0.010 * (i > 1), 0.632 - 0.085 * j - 0.014 * i, 0.100 - 0.095 * i), (s * (0.150 - 0.010 * i) + 0.020, 0.624 - 0.085 * j - 0.016 * i, 0.050 - 0.095 * i)], 0.040, 0.016, [(0, 0x78A8F0), (1, BLUE if (i + j) % 2 else 0x4A90E8)], face=(s, 0.1 * (1 - j), 0), outline="scale") for s in (-1, 1) for i in range(4) for j in range(2)], mat="ceramic", rough=0, **G)
    # face: wide lips, whiskers, calm eyes
    eyes(Turned, (0.122, 0.635, 0.350), 0.066, out=1.05, up=0.15, **G); fish("lips", ring((-0.02, 0.555, 0.462), 0.040, 0.017, 0xF8B8B0, face=(0, 0, 1), n=8), mat="hide", rough=0, **G); fish("whiskers", [block([(-0.02 + s * 0.050, 0.545, 0.430, 0.013), (-0.02 + s * 0.120, 0.470, 0.480, 0.010), (-0.02 + s * 0.180, 0.475, 0.420, 0.004)], AQUA, sides=4) for s in (-1, 1)], mat="glow", glow=0.4, rough=0, **G)
    # fins like wet silk with light in them
    F = [(0, BLUE), (0.5, AQUA), (1, 0xE8FFFF)]
    for s in (-1, 1):
        r = vec([s * 0.130, 0.500, 0.190]); fish(f"fin {s}", [plate([r, r + (s * (0.150 + 0.03 * i), -0.030 - 0.080 * i, -0.040 - 0.05 * i), r + (s * (0.330 - 0.050 * i), -0.040 - 0.130 * i, -0.140 - 0.080 * i)], 0.078, 0.018, F, face=(s * 0.3, 1, 0.3), outline="petal", cup=0.2) for i in range(3)], mat="glow", glow=0.28, rough=0.05, follow=(tuple(r), 0.5, 0.25), phase=0.3 * (s > 0), **G)
    fish("back fin", [plate([(0.012, 0.765 - 0.020 * i, 0.150 - 0.105 * i), (0.030, 0.890 - 0.030 * i, 0.070 - 0.115 * i), (0.050, 0.980 - 0.070 * i, -0.060 - 0.125 * i)], 0.066, 0.020, F, face=(1, 0, 0), outline="petal") for i in range(3)], mat="glow", glow=0.28, rough=0.05, follow=((0.01, 0.75, 0.05), 0.5, 0.12), **G)
    r = vec([-0.060, 0.520, -0.380]); fish("tail", [plate([r, r + (-0.030 + 0.050 * x, 0.120 * y, -0.150), r + (-0.040 + 0.140 * x, 0.290 * y, -0.370 + 0.07 * abs(y))], 0.095, 0.020, F, face=(1, 0, 0.1 * y), outline="petal", cup=0.15) for x, y in ((0.4, 1.05), (-0.2, 0.42), (0.5, -0.25), (-0.4, -0.95))], mat="glow", glow=0.30, rough=0.05, follow=(tuple(r), 0.6, 0.3), **G)
    # it leaps out of a crown of water: the last of the waterfall
    W = [(0, 0x1E3E9A), (0.5, 0x3A8AE0), (1, 0xB8F4FF)]
    c.add("pool", stone([(0.250, -0.030), (0.360, 0.0), (0.330, 0.040), (0.200, 0.060)], (0, 0.030, 0), color=W, cuts=22, seed=6, wide=(1.0, 0.9)), mat="crystal", rough=0, glow=0.10)
    crown = [(a, 0.230 + 0.090 * ((i * 5) % 3) / 2) for i, a in enumerate(np.arange(9) * TAU / 9 + 0.2)]
    c.add("crown", [plate([(np.sin(a) * 0.215, 0.050, np.cos(a) * 0.195), (np.sin(a) * 0.300, 0.050 + t * 0.62, np.cos(a) * 0.270), (np.sin(a) * 0.415, 0.050 + t, np.cos(a) * 0.375)], 0.082, 0.034, W, face=(np.sin(a), 0.5, np.cos(a)), outline=[(0, 1), (0.45, 0.85), (0.8, 0.5), (1, 0.08)], cup=-0.25) for a, t in crown], mat="crystal", rough=0, glow=0.14); c.add("foam", [rock((np.sin(a) * 0.425, 0.062 + t, np.cos(a) * 0.385), 0.070, 0xF4FAFF, seed=i, n=11) for i, (a, t) in enumerate(crown)], mat="hide", rough=0)
