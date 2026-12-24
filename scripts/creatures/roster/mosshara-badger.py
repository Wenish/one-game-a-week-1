"""Turnip Badger: a stout digger in a waistcoat of soil, carrying a turnip as big as itself on its shoulder."""
from kit.anatomy import *

COAT, WHITE, BLACK, SOIL = 0x6E7088, 0xF2E8E4, 0x2C2438, 0x8A5A3C

def build(c):
    c.add("body", stone([(0.20, 0.10), (0.300, 0.20), (0.285, 0.42), (0.21, 0.60), (0.12, 0.68)], (0, 0, -0.03), (0, 1, 0.08), shades(COAT), cuts=20, seed=12, wide=(1.05, 0.92)), mat="hide", rough=0)
    c.add("belly", stone([(0.12, 0.13), (0.235, 0.24), (0.215, 0.42), (0.13, 0.56)], (0, 0, 0.085), color=[(0, dark(BLACK)), (1, 0x4A3E58)], cuts=14, seed=5, wide=(1, 0.9)), mat="hide", rough=0)
    # a long low head with the two dark stripes
    c.add("head", block([(0, 0.76, -0.02, 0.170, 0.140), (0, 0.78, 0.11, 0.215, 0.170), (0, 0.745, 0.250, 0.150, 0.120), (0, 0.710, 0.380, 0.085, 0.075), (0, 0.710, 0.430, 0.060, 0.050)], [(0, 0xB0A8B8), (0.4, WHITE), (1, WHITE)], sides=8), mat="hide", rough=0.05)
    c.add("stripes", [plate([(s * 0.105, 0.935, -0.03), (s * 0.130, 0.905, 0.140), (s * 0.108, 0.805, 0.295), (s * 0.055, 0.745, 0.405)], 0.062, 0.030, BLACK, face=(s * 0.75, 0.8, 0.45), outline=[(0, 0.85), (0.4, 1), (0.75, 0.75), (1, 0.2)]) for s in (-1, 1)], mat="hide", rough=0.04)
    c.add("nose", rock((0, 0.735, 0.455), (0.095, 0.070, 0.070), 0x2A1424, seed=3, n=10), mat="ceramic", rough=0)
    for s in (-1, 1): c.add(f"eye {s}", ball((s * 0.150, 0.838, 0.262), (0.105, 0.115, 0.070), 0xFFF4DC, turn=(-0.12, s * 0.62, 0), n=9), ball((s * 0.166, 0.840, 0.288), (0.064, 0.082, 0.040), 0x140E26, turn=(-0.12, s * 0.62, 0), n=8), ball((s * 0.176, 0.860, 0.304), (0.024, 0.026, 0.014), 0xFFFFFF, n=5), mat="ceramic", rough=0, finish=dict(light=0.35, gloss=0, edge=0))
    for s in (-1, 1): c.add(f"ear {s}", ear((s * 0.165, 0.89, 0.0), (s * 0.255, 0.985, -0.02), 0.060, BLACK, inside=0xE8D8D8, face=(s * 0.3, 0, 1), outline=[(0, 0.7), (0.5, 1), (0.85, 0.75), (1, 0.35)]), mat="hide")
    for s in (-1, 1):
        c.add(f"leg {s}", block([(s * 0.15, 0.22, 0.0, 0.105, 0.12), (s * 0.165, 0.08, 0.02, 0.095, 0.10)], shades(BLACK), up=(0, 0, 1), sides=6), block([(s * 0.165, 0.055, 0.03, 0.090, 0.056), (s * 0.180, 0.055, 0.175, 0.085, 0.050)], shades(BLACK), sides=6), [horn([(s * 0.180 + d, 0.045, 0.19), (s * 0.182 + d, 0.030, 0.235), (s * 0.184 + d, 0.008, 0.265)], 0.022, WHITE, sides=4) for d in (-0.055, 0.0, 0.055)], mat="hide")
    # right arm holds the turnip on the shoulder, left hand is a digging claw
    c.add("arm 1", block([(0.225, 0.56, 0.02, 0.080), (0.375, 0.50, 0.10, 0.070), (0.345, 0.70, 0.17, 0.064)], shades(BLACK), up=(0, 0, 1), sides=6), rock((0.345, 0.735, 0.175), 0.150, 0x4A3E58, seed=3, n=11), mat="hide")
    c.add("arm -1", block([(-0.225, 0.56, 0.02, 0.080), (-0.350, 0.42, 0.07, 0.074), (-0.345, 0.30, 0.17, 0.070)], shades(BLACK), up=(0, 0, 1), sides=6), rock((-0.345, 0.275, 0.185), (0.165, 0.150, 0.150), 0x4A3E58, seed=5, n=11), [horn([(-0.345 + d, 0.255, 0.24), (-0.345 + d * 1.2, 0.205, 0.305), (-0.345 + d * 1.2, 0.130, 0.325)], 0.030, WHITE, sides=4) for d in (-0.055, 0.0, 0.055)], mat="hide", follow=((-0.22, 0.56, 0), 0.5, 0.05))
    T = vec([0.375, 0.945, 0.01]); ax = unit(vec([0.35, 1, -0.45])); P = lambda h: tuple(T + ax * h)
    c.add("turnip", stone([(0.03, -0.215), (0.12, -0.13), (0.205, 0.0), (0.185, 0.11), (0.07, 0.165)], tuple(T), tuple(ax), [(0, 0xD8C0C8), (0.45, 0xF6E8E4), (0.55, 0xD0508C), (1, 0xA03078)], cuts=22, seed=4), mat="ceramic", rough=0)
    c.add("root", block([(*P(-0.20), 0.034), (*(vec(P(-0.29)) + (0.02, 0, 0.03)), 0.018), (*(vec(P(-0.36)) + (0.0, -0.01, 0.07)), 0.005)], [(0, 0xD8C0C8), (1, 0xB89098)], up=(0, 0, 1), sides=5), mat="hide")
    c.add("greens", [plate([P(0.14), tuple(vec(P(0.27)) + (dx * 0.5, 0, dz * 0.5)), tuple(vec(P(0.36 + 0.05 * k)) + (dx * 1.3, -0.02, dz * 1.3))], 0.062, 0.020, [(0, 0xA84878), (0.25, 0x4A9A48), (1, 0x9AD05C)], face=(-dx * 3, 1, -dz * 3 + 0.4), outline="leaf") for k, (dx, dz) in enumerate(((0.10, 0.04), (-0.10, 0.06), (0.02, -0.12), (0.0, 0.10)))], mat="painted", follow=(P(0.14), 0.4, 0.2))
    # soil still on its knees and a patch on the coat
    c.add("tail", block([(0, 0.24, -0.27, 0.070), (0, 0.25, -0.39, 0.075), (0, 0.32, -0.50, 0.012)], [(0, COAT), (1, WHITE)], sides=6), mat="hide")
    c.add("scarf", block([(-0.20, 0.655, 0.05, 0.050, 0.045), (-0.10, 0.620, 0.190, 0.050, 0.045), (0.10, 0.620, 0.190, 0.050, 0.045), (0.20, 0.655, 0.05, 0.050, 0.045)], [(0, 0x2E8A58), (0.5, 0x58B868), (1, 0x2E8A58)], up=(0, 1, 0), sides=5, cap=(0, 0)), plate([(-0.09, 0.615, 0.235), (-0.115, 0.50, 0.265), (-0.105, 0.385, 0.270)], 0.052, 0.022, [(0, 0x2E8A58), (1, 0x7AD07C)], outline="slab"), mat="painted")
