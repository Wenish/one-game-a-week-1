"""Chandelier Moose: it lights a candle for everyone who's gone, and wears them all."""
from kit.anatomy import *

COAT, PLUM, MUZZLE, BRASS, WAX = 0x4E3A78, 0x745CA8, 0xA88CB8, 0xD89A50, 0xF4E4D4

def build(c):
    c.slant = 0.5
    c.add("body", block([(0, 0.600, -0.50, 0.120, 0.130), (0, 0.610, -0.36, 0.185, 0.185), (0, 0.620, -0.08, 0.200, 0.200), (0, 0.690, 0.14, 0.195, 0.220), (0, 0.690, 0.28, 0.125, 0.150)], [(0, dark(COAT)), (0.6, COAT), (1, PLUM)], sides=8, cap=(0.4, 0.3), belly=0.10), mat="hide", rough=0.06)
    c.add("blanket", block([(0, 0.640, -0.36, 0.198, 0.192), (0, 0.650, -0.05, 0.214, 0.212)], [(0, 0x9A2C60), (0.5, 0xC04A7C), (1, 0x9A2C60)], sides=8, cap=(0, 0), belly=-0.45), mat="painted", rough=0.04); c.add("blanket hem", [block([(0, 0.640 + 0.004 * k, z, 0.206 + 0.008 * k, 0.200 + 0.010 * k), (0, 0.640 + 0.004 * k, z + 0.035, 0.206 + 0.008 * k, 0.200 + 0.010 * k)], 0xF0C078, sides=8, cap=(0, 0), belly=-0.45) for k, z in ((0, -0.375), (1.6, -0.065))], mat="painted", rough=0.03)
    four_legs(c, (0.115, 0.56, 0.17), (0.115, 0.54, -0.38), 0.062, COAT, paw=0.060, paw_color=0x2C2048, step=0.05)
    nod = ((0, 0.72, 0.24), 0.8, 0.05)
    c.add("neck", block([(0, 0.720, 0.18, 0.135, 0.170), (0, 0.830, 0.380, 0.100, 0.125)], [(0, COAT), (1, PLUM)], sides=7), mat="hide", follow=nod); c.add("beard", plate([(0, 0.690, 0.300), (0, 0.590, 0.350), (0, 0.440, 0.345)], 0.060, 0.050, [(0, PLUM), (1, MUZZLE)], face=(1, 0, 0), outline="leaf"), mat="hide", follow=nod)
    # long heavy nose
    c.add("head", block([(0, 0.930, 0.330, 0.085, 0.085), (0, 0.930, 0.430, 0.110, 0.112), (0, 0.865, 0.560, 0.085, 0.092), (0, 0.775, 0.675, 0.092, 0.092), (0, 0.710, 0.735, 0.082, 0.070)], [(0, COAT), (0.45, PLUM), (0.75, MUZZLE), (1, 0xC8B0CC)], sides=8, cap=(0.4, 0.3)), mat="hide", rough=0.05, follow=nod)
    c.add("nostrils", [ball((s * 0.044, 0.752, 0.772), (0.034, 0.028, 0.020), 0x221638, n=6) for s in (-1, 1)], mat="ceramic", follow=nod)
    eyes(c, (0.106, 0.940, 0.480), 0.082, out=0.85, up=0.12, tall=1.15, follow=nod)
    for s in (-1, 1): c.add(f"ear {s}", ear((s * 0.085, 0.990, 0.340), (s * 0.235, 0.965, 0.300), 0.045, COAT, inside=0xC88AAC, face=(0, 0.2, 1)), mat="hide", follow=nod)
    # antlers: two arms of a chandelier, with candles and drops of glass
    B = vec([0, 1.005, 0.380])
    c.add("mount", turned([(0.052, -0.02), (0.076, 0.0), (0.060, 0.030), (0.030, 0.055), (0.036, 0.090), (0.010, 0.120)], B + (0, 0.015, 0), color=[(0, dark(BRASS)), (1, 0xF0C080)], sides=7), mat="metal", rough=0.03, follow=nod)
    seed = 0
    for s in (-1, 1):
        A = [B + (s * 0.03, 0.03, 0), B + (s * 0.15, -0.005, -0.01), B + (s * 0.29, 0.03, -0.02), B + (s * 0.385, 0.115, -0.02)]
        c.add(f"antler {s}", block([(*p, w) for p, w in zip(A, (0.030, 0.034, 0.030, 0.022))], [(0, dark(BRASS)), (0.5, BRASS), (1, 0xF0C080)], up=(0, 0, 1), sides=6), block([(*A[1], 0.028), (*(B + (s * 0.185, 0.085, 0.10)), 0.024), (*(B + (s * 0.190, 0.150, 0.125)), 0.020)], BRASS, up=(0, 0, 1), sides=6), block([(*A[1], 0.028), (*(B + (s * 0.175, 0.090, -0.115)), 0.024), (*(B + (s * 0.180, 0.175, -0.140)), 0.020)], BRASS, up=(0, 0, 1), sides=6), mat="metal", rough=0.04, follow=nod)
        for k, p in enumerate((A[3], B + (s * 0.190, 0.150, 0.125), B + (s * 0.180, 0.175, -0.140))):
            c.add(f"dish {s} {k}", turned([(0.016, -0.02), (0.056, 0.008), (0.060, 0.026), (0.040, 0.020)], p, color=[(0, dark(BRASS)), (0.6, BRASS), (1, 0xF0C080)], sides=7), mat="metal", rough=0.03, follow=nod); h = (0.115, 0.080, 0.100)[k]; c.add(f"candle {s} {k}", block([(*(p + (0, 0.015, 0)), 0.030), (*(p + (0, h, 0)), 0.026)], [(0, 0xD8B8B8), (1, WAX)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="ceramic", rough=0.04, follow=nod); seed += 1; flame(c, f"flame {s} {k}", tuple(p + (0, h + 0.004, 0)), 0.125, 0.044, seed=seed, tongues=2, glow=0.42)
        c.add(f"drops {s}", [crystal(p + (0, -0.018, 0), p + (0, -0.018 - l, 0), 0.030, [(0, 0xE8C8F8), (0.6, 0xB088F0), (1, 0xF8E8FF)], sides=5, seed=i) for i, (p, l) in enumerate(((A[1], 0.105), (A[2], 0.125), (A[3], 0.105)))], mat="crystal", rough=0, follow=((0, 1.0, 0.3), 0.5, 0.07))
    c.add("tail", plate([(0, 0.66, -0.54), (0, 0.58, -0.61), (0, 0.48, -0.60)], 0.045, 0.030, [(0, COAT), (1, MUZZLE)], face=(0, 0.3, -1)), mat="hide")
