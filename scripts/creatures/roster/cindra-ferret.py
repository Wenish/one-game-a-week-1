"""Fuse Weasel: stands up straight, wears goggles and carries far too much dynamite."""
from kit.anatomy import *

FUR, CREAM, MASK, RED, STRAP = 0xC8783C, 0xF6E0BE, 0x5A2A3C, 0xD02C38, 0x6A3A30

def stick(a, b, wide=0.052, seed=0):
    a, b = vec(a), vec(b); d = unit(b - a); up = (0, 0, 1) if abs(d[2]) < 0.8 else (0, 1, 0)
    return block([(*a, wide), (*b, wide)], [(0, dark(RED)), (0.3, RED), (1, 0xE8504A)], up=up, sides=7, cap=(0, 0)), block([(*(b - d * 0.004), wide * 0.80), (*(b + d * 0.016), wide * 0.78)], 0xF0D0A0, up=up, sides=7, cap=(0, 0))

def build(c):
    c.slant = 0.4
    # a long body in an S, standing on its hind legs
    c.add("body", block([(0, 0.110, -0.10, 0.130, 0.125), (0, 0.240, -0.085, 0.170, 0.160), (0, 0.430, -0.030, 0.145, 0.140), (0, 0.640, 0.010, 0.120, 0.120), (0, 0.800, 0.030, 0.090, 0.092)], [(0, dark(FUR)), (0.4, FUR), (1, 0xE09A54)], up=(0, 0, 1), sides=8), mat="hide", rough=0.06)
    c.add("belly", plate([(0, 0.770, 0.110), (0, 0.560, 0.135), (0, 0.330, 0.115), (0, 0.190, 0.065)], 0.098, 0.042, [(0, CREAM), (1, 0xDDB08C)], outline=[(0, 0.6), (0.3, 0.9), (0.7, 1), (1, 0.35)], cup=-0.35), mat="hide", rough=0.05)
    H = dict(follow=((0, 0.75, 0.0), 0.6, 0.06)); h = lambda m: m.turn(0.0, 0.18, 0.08, about=(0, 0.86, 0.04))
    c.add("head", h(block([(0, 0.925, -0.075, 0.095, 0.085), (0, 0.935, 0.030, 0.160, 0.130), (0, 0.915, 0.140, 0.138, 0.110), (0, 0.885, 0.235, 0.070, 0.060)], [(0, dark(FUR)), (0.4, FUR), (1, 0xE09A54)], sides=8)), mat="hide", rough=0.05, **H)
    c.add("face", [h(rock((s * 0.050, 0.862, 0.205), (0.115, 0.090, 0.110), CREAM, seed=6, n=12)) for s in (-1, 1)], [h(rock((s * 0.118, 0.880, 0.110), (0.095, 0.110, 0.130), CREAM, seed=8, n=11)) for s in (-1, 1)], mat="hide", rough=0, **H)
    c.add("mask", [h(ball((s * 0.090, 0.935, 0.168), (0.120, 0.100, 0.050), MASK, turn=(-0.2, s * 0.55, s * -0.3), n=9)) for s in (-1, 1)], mat="hide", rough=0, **H)
    c.add("nose", h(ball((0, 0.905, 0.272), (0.052, 0.042, 0.036), 0xE8788A, n=7)), mat="ceramic", **H)
    c.add("eyes", [h(ball((s * 0.096, 0.938, 0.190), (0.074, 0.088, 0.044), INK, turn=(-0.15, s * 0.5, 0), n=8)) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, edge=0, light=0.3, rim=0.2), **H); c.add("sparks", [h(ball((s * 0.102 + 0.012, 0.958, 0.210), (0.026, 0.030, 0.016), 0xFFFFFF, n=6)) for s in (-1, 1)], mat="eye", glow=0.65, **H)
    c.add("ears", [[h(m) for m in ear((s * 0.115, 1.020, 0.000), (s * 0.185, 1.105, -0.01), 0.068, FUR, inside=0xF0B0A0, face=(s * 0.3, 0.1, 1), outline=[(0, 0.75), (0.5, 1), (1, 0.4)])] for s in (-1, 1)], mat="hide", **H)
    # goggles pushed up
    c.add("goggle strap", h(block([(np.sin(a) * 0.165, 1.000 - 0.02 * np.cos(a), 0.020 + np.cos(a) * 0.110, 0.022, 0.012) for a in np.linspace(-1.9, 1.9, 7)], STRAP, up=(0, 1, 0), sides=5)), mat="hide", rough=0.03, **H)
    for s in (-1, 1): c.add(f"goggle {s}", h(turned([(0.058, -0.03), (0.070, 0.0), (0.066, 0.030), (0.046, 0.030)], (s * 0.066, 1.035, 0.105), (s * 0.12, 0.45, 1), [(0, 0xA86A34), (1, 0xE8B054)], sides=8)), mat="metal", rough=0.03, **H); c.add(f"glass {s}", h(ball((s * 0.069, 1.047, 0.132), (0.090, 0.090, 0.030), [(0, 0x3AA0A8), (1, 0xC8F4EC)], turn=(-0.42, s * 0.12, 0), n=8)), mat="eye", glow=0.15, **H)
    G = lambda m: m.scale(1.22, about=(0, 0.5, -0.17)).move(0, 0.055, -0.045).turn(0, 0, 0.50, about=(0, 0.5, -0.25))  # slung across, so it shows on both sides
    # the bundle on its back: seven sticks, straps, and one fuse for all of them
    B = lambda x, y, z=0.0: (G(box((x, 0.32 + y, -0.255 + z), 0.001)).v.mean(0)).tolist(); lean = -0.05; six = [(0, 0)] + [(np.sin(a) * 0.092, np.cos(a) * 0.092) for a in np.arange(6) * TAU / 6 + 0.3]
    for i, (dx, dz) in enumerate(six): c.add(f"stick {i}", stick(B(dx, 0.0 + 0.02 * (i % 2), dz), B(dx, 0.400 + 0.03 * (i % 3), dz + lean)), mat="painted", rough=0.02)
    c.add("straps", [G(block([(np.sin(a) * 0.146, 0.32 + y + 0.0, -0.255 + lean * y / 0.4 + np.cos(a) * 0.146, 0.012, 0.026) for a in np.arange(9) * TAU / 8], STRAP, up=(0, 1, 0), sides=4, cap=(0, 0))) for y in (0.10, 0.31)], [block([(s * 0.075, 0.700, -0.150, 0.024, 0.012), (s * 0.100, 0.770, 0.0, 0.026, 0.014), (s * 0.110, 0.660, 0.125, 0.026, 0.012), (s * 0.130, 0.470, 0.105, 0.024, 0.012), (s * 0.150, 0.400, -0.05, 0.022, 0.012)], STRAP, up=(s, 0.3, 0.3), sides=4) for s in (-1, 1)], mat="hide", rough=0.03)
    F = dict(follow=((0, 0.72, -0.30), 0.3, 0.12)); q = vec(B(0, 0.41, -0.05)); c.add("fuses", block([(*q, 0.018), (*(q + (-0.05, 0.08, 0)), 0.018), (*(q + (-0.09, 0.16, 0)), 0.017), (*(q + (-0.07, 0.23, 0)), 0.017)], [(0, 0xE8D0A8), (1, 0x9A6A50)], up=(0, 0, 1), sides=5), mat="painted", **F); flame(c, "spark", tuple(q + (-0.065, 0.235, 0)), 0.160, 0.060, lean=(0.03, 0), seed=1, tongues=4, **F)
    # one stick at the ready
    A = dict(follow=((0.11, 0.68, 0.05), 0.5, 0.08))
    c.add("right arm", block([(-0.110, 0.700, 0.030, 0.050), (-0.180, 0.570, 0.100, 0.042), (-0.120, 0.490, 0.190, 0.040)], [(0, FUR), (0.7, FUR), (1, MASK)], up=(0, 0, 1), sides=6), rock((-0.105, 0.480, 0.200), 0.088, MASK, seed=2, n=11), mat="hide", **A)
    c.add("left arm", block([(0.110, 0.700, 0.030, 0.050), (0.225, 0.640, 0.110, 0.042), (0.275, 0.755, 0.165, 0.040)], [(0, FUR), (0.7, FUR), (1, MASK)], up=(0, 0, 1), sides=6), rock((0.280, 0.780, 0.172), 0.092, MASK, seed=3, n=11), mat="hide", **A)
    c.add("held stick", stick((0.265, 0.690, 0.195), (0.305, 0.905, 0.165), 0.036), mat="painted", rough=0, **A); c.add("held fuse", block([(0.305, 0.905, 0.165, 0.012), (0.315, 0.965, 0.155, 0.012), (0.350, 1.000, 0.155, 0.011)], 0xE8D0A8, up=(0, 0, 1), sides=4), mat="painted", **A); flame(c, "held spark", (0.355, 1.000, 0.155), 0.120, 0.048, seed=7, tongues=3, **A)
    for s in (-1, 1): c.add(f"thigh {s}", stone([(0.05, -0.06), (0.115, -0.02), (0.110, 0.04), (0.06, 0.07)], (s * 0.130, 0.180, -0.035), (s, 0.1, 0.2), shades(FUR), cuts=12, wide=(1.0, 1.15), seed=4 + s), block([(s * 0.150, 0.045, -0.09, 0.048, 0.040), (s * 0.160, 0.045, 0.06, 0.060, 0.044), (s * 0.170, 0.030, 0.155, 0.045, 0.028)], shades(MASK), sides=6), mat="hide", rough=0.02)
    c.add("tail", block([(0, 0.130, -0.18, 0.070), (-0.10, 0.075, -0.32, 0.074), (-0.26, 0.085, -0.36, 0.070), (-0.40, 0.150, -0.28, 0.056), (-0.46, 0.240, -0.20, 0.010)], [(0, FUR), (0.6, FUR), (0.7, MASK), (1, dark(MASK))], sides=6), mat="hide", follow=((0, 0.13, -0.18), 0.6, 0.2))
