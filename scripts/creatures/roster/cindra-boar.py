"""Grill Boar: a wild boar and a kettle grill in one. Lid open a finger's width, coals always on."""
from kit.anatomy import *

ENAMEL, BOWL, FUR, SNOUT, STEEL = 0xC03038, 0x3E3052, 0x8A4A38, 0xE8A088, 0x9A8AAC

def build(c):
    c.slant = 0.5
    o = lambda m: m.move(0, 0, -0.10); L = lambda m: o(m.scale(1.06, about=(0, 0.56, -0.05)).move(0, -0.030, -0.01).turn(-0.15, 0, 0, about=(0, 0.53, -0.40))); T = dict(follow=((0, 0.5, -0.45), 0.8, 0.03))
    c.add("bowl", o(turned([(0.14, 0.205), (0.29, 0.275), (0.375, 0.400), (0.385, 0.490), (0.345, 0.490)], color=[(0, dark(BOWL)), (0.6, BOWL), (1, 0x8A7AA0)], sides=9, wide=(0.92, 1.06))), mat="ceramic", rough=0.06, finish=dict(gloss=0.4))
    c.add("coals", o(turned([(0.340, 0.470), (0.352, 0.500), (0.345, 0.545), (0.10, 0.555)], color=[(0, 0xE8482A), (0.5, 0xFF9A3C), (1, 0xFFD070)], sides=9, wide=(0.92, 1.06))), mat="glow", glow=0.5, rough=0.05)
    c.add("lid", L(turned([(0.365, 0.560), (0.392, 0.585), (0.372, 0.690), (0.275, 0.810), (0.12, 0.875)], color=[(0, dark(ENAMEL)), (0.3, ENAMEL), (1, 0xE05848)], sides=9, wide=(0.92, 1.06))), mat="ceramic", rough=0.05, finish=dict(gloss=0.6), **T)
    c.add("handle", L(block([(-0.115, 0.840, 0, 0.024), (-0.100, 0.945, 0, 0.028), (0.100, 0.945, 0, 0.028), (0.115, 0.840, 0, 0.024)], [(0, STEEL), (0.3, 0x7A4A38), (0.7, 0x7A4A38), (1, STEEL)], up=(0, 0, 1), sides=6)), L(turned([(0.075, 0.0), (0.080, 0.02), (0.050, 0.03)], (0.17, 0.795, -0.18), (0.45, 0.8, -0.35), STEEL, sides=7)), mat="metal", rough=0.06, **T)
    c.add("hinges", [block([(s * x, 0.440, z, 0.030, 0.022), (s * (x + 0.012), 0.545, z, 0.034, 0.026), (s * (x - 0.02), 0.660, z - 0.015, 0.028, 0.020)], [(0, STEEL), (1, 0xC8B8D8)], up=(s, 0, 0), sides=5) for x, z in ((0.355, -0.20), (0.255, -0.40)) for s in (-1, 1)], mat="metal", rough=0.04)
    # bristles run from the head up to the lid
    H = dict(follow=((0, 0.5, 0.15), 0.7, 0.04))
    c.add("mane", [plate([(x, 0.655 - 0.02 * k, 0.385 - 0.055 * k), (x * 1.3, 0.735 - 0.03 * k, 0.330 - 0.065 * k), (x * 1.6, 0.800 - 0.055 * k, 0.255 - 0.055 * k)], 0.060, 0.036, [(0, dark(FUR)), (0.6, 0x5A2A3A), (1, 0xF08A3C)], face=(x * 3, 0.5, 1), outline="leaf") for k in (0, 1) for x in ((-0.09, 0.0, 0.09) if k == 0 else (-0.13, 0.13))], mat="hide", rough=0.06, **H)
    c.add("neck", block([(0, 0.450, 0.140, 0.235, 0.215), (0, 0.500, 0.300, 0.205, 0.190)], [(0, dark(FUR)), (1, FUR)], sides=8), mat="hide", **H)
    c.add("head", block([(0, 0.535, 0.260, 0.180, 0.165), (0, 0.530, 0.390, 0.190, 0.170), (0, 0.480, 0.530, 0.125, 0.115), (0, 0.440, 0.650, 0.096, 0.086)], [(0, dark(FUR)), (0.4, FUR), (1, 0xA86048)], sides=8, cap=(0.3, 0)), mat="hide", rough=0.06, **H)
    c.add("snout", turned([(0.088, -0.03), (0.118, 0.005), (0.112, 0.045), (0.07, 0.056)], (0, 0.437, 0.655), (0, -0.12, 1), [(0, 0xB86A5C), (0.6, SNOUT), (1, 0xF4BCA0)], sides=8, wide=(1.05, 0.88)), mat="hide", rough=0.04, **H)
    c.add("nostrils", [ball((s * 0.042, 0.437, 0.712), (0.034, 0.046, 0.018), 0x3A1428, n=7) for s in (-1, 1)], mat="ceramic", **H)
    c.add("tusks", [horn([(s * 0.100, 0.395, 0.610), (s * 0.185, 0.400, 0.660), (s * 0.215, 0.490, 0.680), (s * 0.200, 0.560, 0.670)], 0.036, 0xEAD8C0, tip=0xFFF8E8) for s in (-1, 1)], mat="ceramic", rough=0.04, **H)
    eyes(c, (0.128, 0.590, 0.498), 0.076, out=0.55, up=0.20, **H)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.145, 0.665, 0.330), (s * 0.290, 0.800, 0.320), 0.085, FUR, inside=0xD88870, face=(s * 0.1, 0.1, 1), outline=[(0, 0.7), (0.4, 1), (1, 0.05)]), mat="hide", **H)
        for n, x, z, d in (("front", 0.200, 0.105, 0.03 * s), ("back", 0.215, -0.330, -0.03 * s)): c.add(f"{n} leg {s}", block([(s * x, 0.330, z, 0.092, 0.098), (s * x * 1.05, 0.165, z + 0.01, 0.058), (s * x * 1.05, 0.060, z + d, 0.052)], shades(FUR), up=(0, 0, 1), sides=6), block([(s * x * 1.05, 0.075, z + d + 0.005, 0.060, 0.062), (s * x * 1.05, 0.0, z + d + 0.02, 0.070, 0.076)], [(0, 0x4A2A3C), (1, 0x2E1A30)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide")
    c.add("tail", block([(0, 0.440, -0.47, 0.030), (0.03, 0.500, -0.58, 0.026), (0.09, 0.560, -0.56, 0.024), (0.07, 0.610, -0.50, 0.022), (0.01, 0.600, -0.54, 0.018), (0.02, 0.660, -0.61, 0.010)], [(0, FUR), (1, SNOUT)], up=(1, 0, 0), sides=5), mat="hide", follow=((0, 0.44, -0.47), 0.4, 0.2))
    c.mark("lid", [(-0.19, 0.79, 0.05), (-0.26, 0.72, 0.08), (-0.30, 0.64, 0.08)], 0.024, 0xFFD0C0, 0.9)
