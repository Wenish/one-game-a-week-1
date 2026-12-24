"""Lava Lynx: a cat of cooled lava, lying in wait. The cracks in its coat show how hot it is inside."""
from kit.anatomy import *

ROCK, ASH, LAVA, PALE = 0x5E4468, 0xA88098, 0xFF8A34, 0xF0D8CC

def crack(path, wide): n = len(path); return block([(*p, wide * (0.45 if i in (0, n - 1) else 1.0)) for i, p in enumerate(path)], [(0, 0xFFD070), (0.5, 0xFF9A3C), (1, 0xE8502C)], sides=4, cap=(0.2, 0.2))

def build(c):
    c.slant = 0.5
    # shoulders low, haunches high, ready to jump
    c.add("body", block([(0, 0.520, -0.48, 0.120, 0.120), (0, 0.540, -0.36, 0.195, 0.190), (0, 0.440, -0.08, 0.180, 0.170), (0, 0.380, 0.16, 0.200, 0.175), (0, 0.400, 0.30, 0.140, 0.130)], [(0, dark(ROCK)), (0.5, ROCK), (1, 0x5A486C)], sides=8, belly=0.08), mat="hide", rough=0.09)
    # slabs along the spine
    c.add("slabs", [plate([(x, y, z), (x * 1.2, y + 0.040, z - 0.090), (x * 1.1, y + 0.050 + d, z - 0.205)], w, 0.050, [(0, ROCK), (0.55, ASH), (0.8, 0xE0703C), (1, 0xFFB050)], face=(x * 3, 1, 0.2), outline=[(0, 0.7), (0.5, 1), (1, 0.45)], cup=-0.3) for x, y, z, w, d in ((0, 0.555, 0.210, 0.115, 0.02), (0, 0.605, 0.020, 0.125, 0.05), (0, 0.680, -0.170, 0.125, 0.02), (0.120, 0.530, 0.130, 0.080, 0.02), (-0.120, 0.530, 0.130, 0.080, 0.02), (0.130, 0.610, -0.150, 0.090, 0.04), (-0.130, 0.610, -0.150, 0.090, 0.04))], mat="hide", rough=0.10)
    c.add("cracks", [crack([(s * a * 1.09, b, z) for a, b, z in p], w * 1.5) for s in (-1, 1) for p, w in (([(0.170, 0.560, -0.02), (0.192, 0.470, 0.00), (0.186, 0.400, -0.05), (0.165, 0.330, -0.03)], 0.017), ([(0.186, 0.400, -0.05), (0.180, 0.420, -0.14)], 0.013), ([(0.188, 0.480, 0.180), (0.200, 0.400, 0.150), (0.180, 0.320, 0.175)], 0.015))], mat="glow", glow=0.5, rough=0)
    H = dict(follow=((0, 0.42, 0.25), 0.6, 0.05)); h = lambda m: m.move(0, -0.02, 0.02)
    c.add("head", h(stone([(0.10, -0.17), (0.180, -0.08), (0.205, 0.03), (0.170, 0.12), (0.10, 0.17)], (0, 0.545, 0.360), (0, 1, 0.10), [(0, dark(ROCK)), (0.4, ROCK), (1, ASH)], cuts=22, wide=(1.05, 0.90), seed=12, flats=[((s * 0.090, 0.570, 0.520), (s * 0.35, 0.05, 1)) for s in (-1, 1)])), mat="hide", rough=0, **H)
    c.add("ruff", [h(plate([(s * 0.150, 0.560 - 0.045 * k, 0.400 - 0.02 * k), (s * (0.235 + 0.01 * k), 0.500 - 0.060 * k, 0.385 - 0.02 * k), (s * (0.300 - 0.035 * k), 0.390 - 0.050 * k, 0.375)], 0.062, 0.036, [(0, ASH), (0.6, PALE), (1, LAVA)], face=(s * 0.5, 0, 1), outline="leaf")) for s in (-1, 1) for k in (1, 0)], mat="hide", rough=0.05, **H)
    c.add("muzzle", [h(rock((s * 0.042, 0.485, 0.530), (0.135, 0.100, 0.105), PALE, seed=3, n=12)) for s in (-1, 1)], h(rock((0, 0.445, 0.515), (0.080, 0.055, 0.070), ASH, seed=5, n=10)), mat="hide", rough=0, **H)
    c.add("mask", [h(ball((s * 0.098, 0.590, 0.505), (0.165, 0.170, 0.050), PALE, turn=(-0.1, s * 0.35, 0), n=9)) for s in (-1, 1)], mat="hide", rough=0, **H)
    c.add("nose", h(block([(0, 0.525, 0.545, 0.030, 0.018), (0, 0.518, 0.580, 0.020, 0.012)], 0xE8605A, sides=5)), mat="ceramic", **H)
    eyes(c, (0.098, 0.572, 0.533), 0.112, out=0.35, iris=0xFFB03C, glow=0.45, tall=1.05, **H); c.add("pupils", [ball((s * 0.101, 0.571, 0.566), (0.034, 0.090, 0.020), 0x1A0C20, turn=(-0.1, s * 0.35, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **H)
    for s in (-1, 1):
        E = dict(follow=((s * 0.12, 0.68, 0.34), 0.4, 0.07)); c.add(f"ear {s}", ear((s * 0.120, 0.660, 0.350), (s * 0.195, 0.885, 0.320), 0.088, ROCK, inside=0xE8704A, face=(s * 0.25, 0.1, 1), outline=[(0, 0.95), (0.4, 0.75), (1, 0.06)]), mat="hide", **E)
        flame(c, f"tuft {s}", (s * 0.192, 0.860, 0.320), 0.190, 0.040, lean=(s * 0.03, -0.02), seed=2 + s, tongues=2, **E)
    c.add("forehead", [h(crack([(x, 0.725, 0.475 - abs(x) * 0.3), (x * 0.8, 0.690, 0.515 - abs(x) * 0.3), (x * 0.9, 0.655, 0.545 - abs(x) * 0.3)], 0.018)) for x in (-0.055, 0.0, 0.055)], mat="glow", glow=0.45, rough=0, **H)
    # legs: one front paw far ahead, the elbows out, the haunches folded
    for s, z in ((-1, 0.10), (1, -0.02)):
        c.add(f"front leg {s}", block([(s * 0.165, 0.400, 0.170, 0.090, 0.100), (s * 0.235, 0.230, 0.130 + z * 0.5, 0.064), (s * 0.215, 0.070, 0.270 + z, 0.054)], shades(ROCK), up=(0, 0, 1), sides=6), block([(s * 0.215, 0.050, 0.235 + z, 0.060, 0.048), (s * 0.215, 0.058, 0.320 + z, 0.086, 0.056), (s * 0.215, 0.036, 0.405 + z, 0.066, 0.034)], [(0, ROCK), (1, ASH)], sides=6), mat="hide")
        c.add(f"haunch {s}", stone([(0.08, -0.08), (0.180, -0.02), (0.175, 0.04), (0.09, 0.09)], (s * 0.175, 0.440, -0.330), (s, 0.0, 0.1), shades(ROCK), cuts=16, wide=(1.05, 1.05), seed=5 + s), block([(s * 0.200, 0.340, -0.300, 0.080, 0.090), (s * 0.215, 0.220, -0.400 - z * 0.4, 0.056), (s * 0.215, 0.070, -0.330 - z * 0.4, 0.050)], shades(ROCK), up=(0, 0, 1), sides=6), block([(s * 0.215, 0.046, -0.350 - z * 0.4, 0.056, 0.044), (s * 0.215, 0.050, -0.260 - z * 0.4, 0.074, 0.048), (s * 0.215, 0.034, -0.200 - z * 0.4, 0.056, 0.032)], [(0, ROCK), (1, ASH)], sides=6), mat="hide", rough=0.03)
        c.add(f"claws {s}", [horn([(s * 0.215 + dx, 0.050, 0.385 + z), (s * 0.215 + dx * 1.1, 0.035, 0.440 + z), (s * 0.215 + dx * 1.1, 0.006, 0.460 + z)], 0.017, 0xFF9A3C, tip=0xFFE8B0, sides=4) for dx in (-0.045, 0.0, 0.045)], mat="ceramic", rough=0)
    T = dict(follow=((0, 0.58, -0.46), 0.4, 0.2)); c.add("tail", block([(0, 0.570, -0.47, 0.060), (0, 0.660, -0.560, 0.054), (0, 0.750, -0.575, 0.046)], [(0, ROCK), (1, ASH)], up=(1, 0, 0), sides=6), mat="hide", **T); flame(c, "tail fire", (0, 0.745, -0.575), 0.230, 0.075, lean=(0, -0.03), seed=9, **T)
