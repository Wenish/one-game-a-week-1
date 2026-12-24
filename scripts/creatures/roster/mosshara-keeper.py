"""Scarecrow Keeper: a field robot in an old straw hat. Its arms are the crossbar, and a sprout grows from its chest."""
from kit.anatomy import *

TIN, RUST, STRAW, CLOTH = 0x7E9A96, 0xB0583A, 0xE0B050, 0x3A5E9A

def build(c):
    # one leg: a post with a ball joint and a spring, on a wide foot
    c.add("post", block([(0, 0.10, 0, 0.040), (0, 0.44, 0, 0.040)], [(0, 0x5A3828), (1, 0x9A6844)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.04)
    c.add("spring", [turned([(0.056, 0), (0.082, 0.012), (0.082, 0.026), (0.056, 0.038)], (0, 0.13 + 0.052 * i, 0), (0.12 * (-1) ** i, 1, 0), [(0, 0x4A4460), (1, 0xA8A0B8)], sides=8) for i in range(5)], mat="metal", rough=0)
    c.add("foot", turned([(0.200, 0), (0.215, 0.025), (0.150, 0.080), (0.070, 0.115)], color=[(0, dark(RUST)), (0.5, RUST), (1, 0xD8805A)], sides=9), [ball((np.sin(a) * 0.165, 0.072, np.cos(a) * 0.165), 0.038, 0xE8B070, n=6) for a in np.arange(5) * TAU / 5 + 0.3], mat="metal", rough=0.03)
    # a barrel body in a ragged blue shirt
    c.add("body", block([(0, 0.42, 0, 0.130, 0.110), (0, 0.50, 0, 0.180, 0.150), (0, 0.72, 0, 0.200, 0.160), (0, 0.80, 0, 0.130, 0.110)], [(0, dark(TIN)), (0.5, TIN), (1, 0xB0C8C0)], up=(0, 0, 1), sides=8, cap=(0, 0)), mat="metal", rough=0.04)
    c.add("shirt", [plate([(np.sin(a) * 0.17, 0.80, np.cos(a) * 0.135), (np.sin(a) * 0.222, 0.64, np.cos(a) * 0.180), (np.sin(a) * 0.235, 0.44 + 0.05 * (i % 2), np.cos(a) * 0.195)], 0.112, 0.022, [(0, CLOTH), (0.6, 0x4A74B8), (1, dark(CLOTH, 0.8))], face=(np.sin(a), 0, np.cos(a)), outline=[(0, 0.7), (0.3, 1), (0.85, 0.85), (1, 0.15)]) for i, a in enumerate((0.95, 1.6, 2.35, 3.14, 3.95, 4.7, 5.35))], mat="painted")
    c.add("window", turned([(0.090, -0.01), (0.105, 0.02), (0.084, 0.034), (0.078, 0.01)], (0, 0.615, 0.150), (0, 0.0, 1), [(0, dark(RUST)), (1, 0xE09060)], sides=9), mat="metal", rough=0.02)
    c.add("glow", ball((0, 0.615, 0.160), (0.160, 0.160, 0.05), [(0, 0x3A8A3C), (0.6, 0x9AE070), (1, 0xF0FFC0)], n=9), mat="eye", glow=0.4)
    c.add("sprout", block([(0, 0.565, 0.190, 0.010), (0.0, 0.620, 0.200, 0.010)], 0x1E5A34, up=(0, 0, 1), sides=4), [plate([(0, 0.615, 0.200), (s * 0.030, 0.645, 0.205), (s * 0.058, 0.655, 0.200)], 0.020, 0.008, 0x1E5A34, outline="leaf") for s in (-1, 1)], mat="painted", rough=0)
    # the crossbar, straw sticking out of the cuffs, and three-fingered hands
    for s in (-1, 1):
        way = dict(follow=((s * 0.15, 0.76, 0), 0.7, 0.07), phase=0.2 * s); e = vec([s * 0.50, 0.80 + (0.06 if s > 0 else -0.02), 0.03])
        c.add(f"sleeve {s}", block([(s * 0.13, 0.755, 0, 0.070), (s * 0.27, 0.775, 0.01, 0.078), (*(e - (s * 0.09, 0, 0)), 0.098)], [(0, CLOTH), (0.7, 0x4A74B8), (1, dark(CLOTH, 0.8))], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="painted", **way)
        c.add(f"straw {s}", [horn([tuple(e - (s * 0.10, 0, 0) + (0, np.cos(a) * 0.05, np.sin(a) * 0.05)), tuple(e + (0, np.cos(a) * 0.075, np.sin(a) * 0.075)), tuple(e + (s * 0.045, np.cos(a) * 0.110, np.sin(a) * 0.110))], 0.022, STRAW, sides=4) for a in np.arange(6) * TAU / 6], mat="hide", rough=0, **way)
        c.add(f"hand {s}", ball(tuple(e + (s * 0.02, 0, 0)), 0.095, [(0, dark(TIN)), (1, 0xB0C8C0)], n=7), [block([(*(e + (s * 0.04, d * 0.4, 0)), 0.020), (*(e + (s * 0.115, d, 0.01)), 0.018), (*(e + (s * 0.150, d * 1.1 - 0.02, 0.055)), 0.014)], [(0, TIN), (1, 0xC8DCD4)], up=(0, 0, 1), sides=5) for d in (-0.055, 0.0, 0.055)], mat="metal", rough=0.03, **way)
    # head: a sack around a lantern face, two lamp eyes and a stitched smile
    c.add("neck", block([(0, 0.79, 0, 0.060), (0, 0.88, 0.0, 0.060)], 0x4A4460, up=(0, 0, 1), sides=6, cap=(0, 0)), mat="metal")
    head = dict(follow=((0, 0.84, 0), 0.5, 0.05)); h = lambda m: m.turn(0, 0.0, 0.09, about=(0, 0.86, 0))
    c.add("head", h(stone([(0.10, -0.15), (0.185, -0.08), (0.205, 0.03), (0.17, 0.14)], (0, 1.00, 0.01), color=[(0, 0x8A6038), (0.5, 0xC89A5C), (1, 0xE8C48C)], cuts=20, seed=17, wide=(1.08, 0.96), flats=[((s * 0.09, 0.02, 0.175), (s * 0.3, 0, 1)) for s in (-1, 1)])), mat="hide", rough=0, **head)
    c.add("rims", [h(turned([(0.058, -0.015), (0.068, 0.014), (0.052, 0.024)], (s * 0.085, 1.010, 0.185), (s * 0.3, 0.05, 1), [(0, dark(RUST)), (1, 0xD8805A)], sides=8)) for s in (-1, 1)], mat="metal", rough=0.02, **head)
    c.add("eyes", [h(ball((s * 0.088, 1.011, 0.199), (0.096, 0.096, 0.04), [(0, 0xE89A2C), (0.5, 0xFFD060), (1, 0xFFF6C8)], turn=(-0.05, s * 0.3, 0), n=9)) for s in (-1, 1)], mat="eye", glow=0.45, **head)
    c.add("stitches", h(block([(-0.080, 0.918, 0.185, 0.007), (0, 0.892, 0.198, 0.008), (0.080, 0.918, 0.185, 0.007)], 0x4A2430, up=(0, 0, 1), sides=4)), [h(box((x, 0.892 + abs(x) * 0.33, 0.200 - abs(x) * 0.12), (0.010, 0.044, 0.012), 0x4A2430)) for x in (-0.055, -0.018, 0.018, 0.055)], mat="hide", rough=0, **head)
    c.add("hat", h(turned([(0.335, 1.065), (0.345, 1.085), (0.200, 1.135), (0.175, 1.260), (0.110, 1.330), (0.02, 1.345)], color=[(0, dark(STRAW)), (0.25, STRAW), (1, 0xF8DC8C)], sides=9, wide=(1.05, 1.0))), mat="hide", rough=0.09, **head)
    c.add("band", h(turned([(0.200, 1.130), (0.212, 1.140), (0.200, 1.185), (0.180, 1.190)], color=[(0, dark(RUST)), (1, 0xD86848)], sides=9, wide=(1.05, 1.0))), h(plate([(0.17, 1.16, 0.10), (0.26, 1.24, 0.12), (0.33, 1.35, 0.10)], 0.045, 0.014, [(0, 0x3E8A4A), (1, 0xA8DC70)], face=(-0.3, 0.2, 1), outline="leaf")), mat="painted", rough=0.03, **head)
