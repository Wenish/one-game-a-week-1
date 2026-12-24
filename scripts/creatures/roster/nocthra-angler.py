"""Abyss Angler: a mouth on two fins, with a lantern so that dinner finds the way."""
from kit.anatomy import *

DEEP, BLUE, BELLY, TOOTH = 0x34307C, 0x5648A8, 0x9A78B8, 0xF4E8DC

def build(c):
    c.slant = 0.5
    # everything but the jaw
    c.add("body", stone([(0.10, -0.46), (0.22, -0.34), (0.345, -0.12), (0.365, 0.08), (0.300, 0.26), (0.20, 0.33)], (0, 0.66, -0.06), (0, 0.10, 1), [(0, dark(DEEP)), (0.4, DEEP), (0.8, BLUE), (1, 0x6A5CC0)], cuts=28, wide=(0.98, 0.86), seed=7), mat="hide", rough=0)
    c.add("maw", block([(0, 0.555, 0.02, 0.27, 0.115), (0, 0.560, 0.27, 0.245, 0.120), (0, 0.560, 0.33, 0.20, 0.09)], [(0, 0x5A1040), (1, 0xA02858)], sides=8, cap=(0, 0)), mat="ceramic", rough=0.04)
    jaw = ((0, 0.45, -0.1), 0.7, 0.05)
    c.add("jaw", block([(0, 0.44, -0.24, 0.225, 0.110), (0, 0.375, -0.02, 0.330, 0.135), (0, 0.385, 0.24, 0.320, 0.115), (0, 0.415, 0.40, 0.215, 0.085)], [(0, dark(DEEP)), (0.5, BLUE), (1, BELLY)], sides=8, cap=(0.3, 0.25), belly=0.2), mat="hide", rough=0.06, follow=jaw)
    for i, (a, l) in enumerate(((-1.10, 0.10), (-0.74, 0.16), (-0.40, 0.12), (-0.12, 0.19), (0.18, 0.14), (0.46, 0.18), (0.78, 0.12), (1.12, 0.15))):
        x, z = np.sin(a) * 0.300, 0.115 + np.cos(a) * 0.330; c.add(f"tooth {i}", horn([(x, 0.455, z), (x * 1.04, 0.46 + l * 0.5, z + 0.015), (x * 0.95, 0.47 + l, z - 0.005)], 0.036, TOOTH, tip=0xFFFFFF, sides=5), mat="ceramic", rough=0.05, follow=jaw)
    c.add("upper teeth", [horn([(np.sin(a) * 0.235, 0.660, 0.035 + np.cos(a) * 0.260), (np.sin(a) * 0.245, 0.610, 0.050 + np.cos(a) * 0.265), (np.sin(a) * 0.235, 0.655 - l, 0.045 + np.cos(a) * 0.260)], 0.030, TOOTH, tip=0xFFFFFF, sides=5) for a, l in ((-0.92, 0.10), (-0.55, 0.13), (-0.2, 0.09), (0.32, 0.12), (0.66, 0.10), (0.98, 0.12))], mat="ceramic", rough=0.05)
    c.add("lip", block([(-0.290, 0.660, 0.09, 0.034), (-0.215, 0.700, 0.255, 0.040), (0, 0.720, 0.330, 0.044), (0.215, 0.700, 0.255, 0.040), (0.290, 0.660, 0.09, 0.034)], [(0, DEEP), (0.5, 0x7A68C8), (1, DEEP)], up=(0, 1, 0), sides=6), mat="hide")
    eyes(c, (0.200, 0.835, 0.190), 0.130, out=0.62, up=0.22, tall=1.0, iris=0xBFF0E0, glow=0.35)
    c.add("pupils", [ball((s * 0.232, 0.846, 0.232), (0.050, 0.055, 0.030), 0x140C2C, turn=(-0.22, s * 0.60, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0))
    # the rod and its lantern
    rod = ((0, 0.94, 0.0), 0.6, 0.18)
    c.add("rod", block([(0, 0.92, -0.05, 0.044), (0, 1.12, 0.00, 0.032), (0, 1.27, 0.15, 0.024), (0, 1.27, 0.36, 0.019), (0, 1.195, 0.465, 0.016)], [(0, DEEP), (1, 0xA080D8)], up=(1, 0, 0), sides=6), mat="hide", follow=rod)
    c.add("lantern", ball((0, 1.045, 0.485), (0.150, 0.165, 0.150), [(0, 0xFFB050), (0.5, 0xFFE090), (1, 0xFFF8D8)], n=8), mat="glow", glow=0.6, rough=0.05, follow=rod)
    c.add("lantern cap", turned([(0.078, -0.012), (0.082, 0.012), (0.036, 0.048), (0.020, 0.080)], (0, 1.115, 0.485), color=[(0, 0x9A5A34), (1, 0xE8B070)], sides=7), turned([(0.034, -0.045), (0.066, -0.020), (0.066, 0.004)], (0, 0.975, 0.485), color=0xC08048, sides=7), [block([(np.sin(a) * 0.076, 0.965, 0.485 + np.cos(a) * 0.076, 0.009), (np.sin(a) * 0.086, 1.045, 0.485 + np.cos(a) * 0.086, 0.009), (np.sin(a) * 0.076, 1.118, 0.485 + np.cos(a) * 0.076, 0.009)], 0xB07040, up=(1, 0, 0.1), sides=4) for a in (0.5, 2.07, 3.64, 5.21)], mat="metal", rough=0.03, follow=rod)
    # fins: two to walk on, one on its back, and a tail
    for s in (-1, 1):
        c.add(f"leg {s}", block([(s * 0.235, 0.36, -0.02, 0.080), (s * 0.315, 0.20, 0.00, 0.060), (s * 0.325, 0.085, 0.03, 0.054)], [(0, DEEP), (1, BLUE)], up=(0, 0, 1), sides=6), [plate([(s * 0.325, 0.080, 0.02), (s * 0.325 + x * 0.6, 0.050, 0.14), (s * 0.325 + x, 0.012, 0.27)], 0.062, 0.026, [(0, BLUE), (1, 0xD89AD0)], face=(0, 1, 0.3), outline="scale") for x in (-0.095, 0.0, 0.095)], mat="hide")
        c.add(f"side fin {s}", [plate([(s * 0.31, 0.66, -0.14), (s * (0.44), 0.70 + 0.10 * k, -0.24), (s * 0.55, 0.70 + 0.21 * k, -0.34)], 0.070, 0.020, [(0, DEEP), (0.6, 0x7A60C0), (1, 0xD89AD0)], face=(s * 0.4, 0.2, 1), outline="scale") for k in (1, 0, -1)], mat="painted", follow=((s * 0.3, 0.66, -0.14), 0.4, 0.22), phase=0.2 * s)
    c.add("back fin", [plate([(0, y, z), (0, y + 0.10, z - 0.05), (0, y + h, z - 0.13)], 0.066, 0.022, [(0, DEEP), (0.6, 0x7A60C0), (1, 0xD89AD0)], face=(1, 0, 0), outline="scale") for y, z, h in ((0.92, -0.14, 0.24), (0.87, -0.26, 0.21), (0.79, -0.37, 0.17))], mat="painted", follow=((0, 0.9, -0.2), 0.4, 0.12))
    c.add("tail", [plate([(0, 0.63, -0.46), (0, 0.63 + 0.16 * k, -0.60), (0, 0.63 + 0.31 * k, -0.74)], 0.086, 0.024, [(0, DEEP), (0.6, 0x7A60C0), (1, 0xD89AD0)], face=(1, 0, 0), outline="scale") for k in (1, 0, -1)], mat="painted", follow=((0, 0.6, -0.42), 0.4, 0.3))
