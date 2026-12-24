"""Kettle Hound: a dachshund that is a long enamel teapot. Its tail is the handle, and it pours when it's happy."""
from kit.anatomy import *

TEAL, CREAM, BRASS, NIGHT = 0x2E8A94, 0xF0DCC4, 0xB8703A, 0x2A2450

def build(c):
    c.slant = 0.4
    c.add("body", block([(0, 0.40, -0.46, 0.115, 0.110), (0, 0.42, -0.36, 0.190, 0.185), (0, 0.43, -0.06, 0.205, 0.200), (0, 0.45, 0.20, 0.190, 0.195), (0, 0.47, 0.31, 0.120, 0.130)], [(0, dark(TEAL)), (0.3, TEAL), (0.7, 0x3AA0A4), (1, TEAL)], sides=8, cap=(0.5, 0.3), belly=0.12), mat="ceramic", rough=0.05)
    c.add("bands", [block([(0, 0.425 + 0.02 * (z > 0), z - 0.020, 0.214, 0.209), (0, 0.425 + 0.02 * (z > 0), z + 0.020, 0.214, 0.209)], BRASS, sides=8, cap=(0, 0), belly=0.12) for z in (-0.27, 0.14)], mat="metal", rough=0.03)
    # lid on its back
    c.add("lid", turned([(0.165, 0.605), (0.172, 0.632), (0.115, 0.685), (0.040, 0.705)], (0, 0, -0.065), color=[(0, dark(TEAL)), (0.3, CREAM), (1, 0xE0B898)], sides=9), mat="ceramic", rough=0.06)
    c.add("knob", ball((0, 0.735, -0.065), (0.092, 0.085, 0.092), [(0, dark(BRASS)), (1, 0xE8A860)], n=8), mat="metal")
    # neck and head
    c.add("neck", block([(0, 0.50, 0.24, 0.125, 0.120), (0, 0.66, 0.33, 0.098, 0.100), (0, 0.80, 0.365, 0.100, 0.100)], [(0, TEAL), (1, 0x3AA0A4)], up=(0, 0, 1), sides=7), mat="ceramic")
    c.add("collar", block([(0, 0.655, 0.330, 0.118, 0.120), (0, 0.695, 0.345, 0.116, 0.118)], 0xD04A5C, up=(0, 0, 1), sides=7, cap=(0, 0)), ball((0, 0.625, 0.465), 0.066, [(0, dark(BRASS)), (1, 0xFFD080)], n=8), mat="metal")
    c.add("head", block([(0, 0.875, 0.235, 0.095, 0.090), (0, 0.895, 0.330, 0.152, 0.138), (0, 0.880, 0.430, 0.140, 0.125), (0, 0.845, 0.500, 0.086, 0.082)], [(0, dark(TEAL)), (0.5, TEAL), (1, 0x48B0AE)], sides=8, cap=(0.4, 0)), mat="ceramic", rough=0.06)
    # its long nose is a spout
    c.add("spout", block([(0, 0.840, 0.470, 0.082, 0.078), (0, 0.835, 0.600, 0.062, 0.058), (0, 0.865, 0.700, 0.058, 0.055)], [(0, 0x48B0AE), (0.6, CREAM), (1, CREAM)], sides=7, cap=(0, 0)), mat="ceramic", rough=0.06)
    c.add("nose", turned([(0.055, -0.02), (0.074, 0.012), (0.066, 0.036), (0.040, 0.034), (0.030, 0.0)], (0, 0.872, 0.705), (0, 0.32, 1), [(0, BRASS), (0.7, 0xE8A860), (1, 0x1A1030)], sides=7), mat="metal", rough=0.05)
    eyes(c, (0.098, 0.935, 0.432), 0.066, out=0.55, up=0.25)
    c.add("brow spots", [ball((s * 0.075, 1.000, 0.405), (0.045, 0.030, 0.030), CREAM, turn=(-0.6, s * 0.4, 0), n=6) for s in (-1, 1)], mat="ceramic")
    for s in (-1, 1): c.add(f"ear {s}", plate([(s * 0.110, 0.990, 0.310), (s * 0.215, 0.930, 0.315), (s * 0.235, 0.780, 0.330), (s * 0.215, 0.665, 0.345)], 0.092, 0.030, [(0, 0x1E6470), (0.5, 0x246E7A), (1, dark(TEAL))], face=(s, 0.2, 0.2), outline=[(0, 0.5), (0.45, 0.85), (0.8, 1), (1, 0.45)]), mat="hide", follow=((s * 0.11, 0.98, 0.31), 0.4, 0.14), phase=0.1 * s)
    four_legs(c, (0.115, 0.31, 0.20), (0.115, 0.30, -0.30), 0.074, TEAL, paw=0.070, paw_color=CREAM, mat="ceramic")
    c.add("handle", block([(0, 0.50, -0.42, 0.045), (0, 0.70, -0.56, 0.040), (0, 0.88, -0.55, 0.036), (0, 0.94, -0.42, 0.030), (0, 0.88, -0.33, 0.018)], [(0, TEAL), (0.25, BRASS), (0.8, 0xD08A4A), (1, 0xE8A860)], up=(1, 0, 0), sides=6), mat="metal", follow=((0, 0.5, -0.42), 0.6, 0.22))
    for s in (-1, 1): c.mark("body", [(s * 0.145, 0.575, 0.16), (s * 0.160, 0.560, -0.02), (s * 0.155, 0.545, -0.20)], 0.016, 0xC4F4EC, 0.85)
    c.mark("lid", [(0.09, 0.66, 0.02), (0.13, 0.65, -0.04)], 0.012, 0xFFFFFF, 0.8)
