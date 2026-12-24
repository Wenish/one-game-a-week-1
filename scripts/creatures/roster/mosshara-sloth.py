"""Terrarium Sage: a sloth in a robe of moss, smiling, with a glass jar in its arms in which the next one is growing."""
from kit.anatomy import *

FUR, FACE, MOSS, GLASS = 0xA8917A, 0xF0DCC4, 0x3E8A5A, 0x7AE0B0

def build(c):
    B = shades(FUR)
    # it sits cross-legged
    c.add("body", stone([(0.22, 0.05), (0.285, 0.14), (0.250, 0.38), (0.19, 0.58), (0.11, 0.68)], (0, 0, -0.08), (0, 1, 0.05), B, cuts=18, seed=15), mat="hide", rough=0)
    c.add("legs", [block([(s * 0.150, 0.13, 0.00, 0.115, 0.095), (s * 0.350, 0.105, 0.120, 0.098, 0.088), (s * 0.180, 0.080, 0.290, 0.076, 0.066), (-s * 0.02, 0.075, 0.345, 0.058, 0.050)], B, sides=7) for s in (-1, 1)], [horn([(-s * 0.03, 0.070 + 0.0 * k, 0.345 + d), (-s * 0.12, 0.065, 0.375 + d), (-s * 0.18, 0.030, 0.375 + d)], 0.026, 0xE8DCC8, sides=4) for s in (-1, 1) for k, d in enumerate((-0.035, 0.02))], mat="hide", rough=0.05)
    # robe of moss: a cape of broad leaves, open in front
    for i, (y0, y1, r0, r1, n, w) in enumerate(((0.38, 0.11, 0.245, 0.350, 8, 0.145), (0.55, 0.30, 0.190, 0.300, 7, 0.135), (0.70, 0.47, 0.115, 0.235, 7, 0.115))):
        c.add(f"cape {i}", [plate([(np.sin(a) * r0, y0, -0.08 + np.cos(a) * r0 * 0.95), (np.sin(a) * (r0 + r1) * 0.54, (y0 + y1) * 0.5 + 0.02, -0.08 + np.cos(a) * (r0 + r1) * 0.52), (np.sin(a) * r1, y1, -0.08 + np.cos(a) * r1 * 0.95)], w, 0.034, [(0, 0x1E5A48), (0.5, MOSS), (1, (0x6AB868, 0x86CC70, 0xB0E080)[i])], face=(np.sin(a), 0.45, np.cos(a)), outline="scale", cup=-0.3) for a in np.linspace(0.85, TAU - 0.85, n)], mat="painted", follow=((0, 0.65, -0.08), 0.8, 0.04))
    # the head, tilted, with its mask and its smile
    h = lambda m: m.turn(0, 0, 0.13, about=(0, 0.78, 0))
    c.add("head", h(stone([(0.12, -0.17), (0.215, -0.07), (0.225, 0.04), (0.155, 0.16)], (0, 0.900, 0.010), (0, 1, 0.08), B, cuts=22, seed=20, wide=(1.10, 0.92), flats=[((0, -0.02, 0.185), (0, 0, 1))])), mat="hide", rough=0)
    c.add("face", h(plate([(0, 1.030, 0.160), (0, 0.905, 0.212), (0, 0.765, 0.170)], 0.185, 0.035, [(0, 0xD8B898), (0.5, FACE), (1, 0xE0C0A8)], outline=[(0, 0.35), (0.25, 0.85), (0.55, 1), (0.85, 0.7), (1, 0.3)], cup=-0.25)), mat="hide", rough=0.03)
    c.add("mask", [h(plate([(s * 0.050, 0.935, 0.240), (s * 0.115, 0.905, 0.226), (s * 0.200, 0.845, 0.160)], 0.050, 0.020, 0x5A4448, face=(s * 0.35, 0, 1), outline="petal")) for s in (-1, 1)], mat="hide", rough=0.03)
    c.add("eyes", [h(block([(s * 0.066, 0.918, 0.258, 0.009), (s * 0.098, 0.936, 0.254, 0.014), (s * 0.134, 0.910, 0.240, 0.009)], 0xFFF4E4, up=(0, 0, 1), sides=5)) for s in (-1, 1)], mat="ceramic", rough=0)
    c.add("nose", h(rock((0, 0.880, 0.258), (0.080, 0.056, 0.050), 0x2A1828, seed=2, n=10)), h(block([(-0.095, 0.842, 0.226, 0.009), (-0.04, 0.812, 0.244, 0.014), (0.04, 0.812, 0.244, 0.014), (0.095, 0.842, 0.226, 0.009)], 0x4A2430, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0)
    c.add("topknot", [h(plate([(x * 0.4, 1.050, 0.03), (x, 1.140, 0.045), (x * 2.0, 1.215 - abs(x) * 0.8, 0.075)], 0.046, 0.018, [(0, MOSS), (1, 0xB0E080)], face=(x * 3, 0.3, 1), outline="leaf")) for x in (-0.07, 0.07, 0.0)], h(ball((0.0, 1.075, 0.075), 0.062, [(0, 0xC83A5C), (1, 0xFF9AA8)], n=6)), mat="painted", follow=((0, 1.05, 0.03), 0.3, 0.10))
    # the jar: green glass, a cork, and the shape of someone inside
    J = vec([0, 0.175, 0.275]); way = {}
    c.add("jar", stone([(0.120, 0.0), (0.180, 0.035), (0.195, 0.150), (0.165, 0.260), (0.105, 0.310)], tuple(J), color=[(0, 0x1E6A5C), (0.4, GLASS), (1, 0xD8FFE8)], cuts=22, seed=3, uneven=0.04), mat="jelly", glow=0.16, rough=0)
    c.add("rim", turned([(0.105, 0.300), (0.122, 0.310), (0.122, 0.338), (0.100, 0.345)], tuple(J), color=[(0, 0x4AB094), (1, 0xE8FFF4)], sides=9), turned([(0.092, 0.330), (0.104, 0.375), (0.090, 0.400), (0.01, 0.405)], tuple(J), color=[(0, 0x8A5A38), (1, 0xE0B07C)], sides=8), mat="ceramic", rough=0.02)
    c.add("soil", stone([(0.13, 0.012), (0.190, 0.036), (0.206, 0.085), (0.200, 0.100)], tuple(J), color=[(0, 0x3A2028), (1, 0x7A4A38)], cuts=16, seed=5, uneven=0.03), mat="hide", rough=0)
    f = 0.224; c.add("seedling", rock((0, 0.335, 0.275 + f - 0.030), (0.140, 0.140, 0.075), [(0, 0x3E7A3A), (1, 0xC0E070)], seed=6, n=14), [leaf((0, 0.395, 0.275 + f - 0.030), (s * 0.075, 0.448, 0.275 + f - 0.045), 0.030, 0x4CAA4A, face=(0, 0.1, 1)) for s in (-1, 1)], mat="hide", rough=0); c.add("seedling eyes", [ball((s * 0.032, 0.340, 0.275 + f + 0.008), (0.028, 0.036, 0.012), 0x140E26, n=6) for s in (-1, 1)], mat="ceramic", rough=0)
    # long arms around it, three long claws each
    for s in (-1, 1): c.add(f"arm {s}", block([(s * 0.180, 0.570, -0.02, 0.080), (s * 0.355, 0.400, 0.110, 0.070), (s * 0.255, 0.300, 0.330, 0.060)], B, up=(0, 0, 1), sides=6), [horn([(s * 0.250, 0.300 + d, 0.335), (s * 0.190, 0.300 + d * 1.2, 0.445), (s * 0.105, 0.295 + d * 1.2, 0.485)], 0.026, 0xF0E4D0, sides=4) for d in (-0.055, 0.0, 0.055)], mat="hide", rough=0.04, follow=((s * 0.18, 0.57, 0), 0.6, 0.02))
    c.mark("jar", [(-0.10, 0.43, 0.405), (-0.135, 0.34, 0.41)], 0.014, 0xFFFFFF, 0.85)
