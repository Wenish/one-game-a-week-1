"""Echo Narwhal: a round little knight of the deep. Its horn is a tuning fork of ice, and what you say to it comes back silent."""
from kit.anatomy import *

SKIN, DEEP, PALE, ARMOR, GOLD, ICE, LIGHT, PLUME = 0x7C94E0, 0x3C4894, 0xE4EAFA, 0x2C4CA8, 0xE8A860, 0x6CD8F4, 0xE8FEFF, 0xE0609C

def build(c):
    c.slant = 0.6; Y = 0.405
    # a loaf of a body, tail up behind like a flag
    c.add("body", stone([(0.140, -0.40), (0.255, -0.25), (0.325, -0.02), (0.325, 0.18), (0.265, 0.33), (0.13, 0.42)], (0, Y, 0.02), (0, 0.0, 1), [(0, DEEP), (0.4, SKIN), (1, 0xA4B8F0)], cuts=30, wide=(1.0, 0.96), seed=17, flats=[((s * 0.225, 0.325, 0.0), (s * 0.75, 1, -0.05)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("belly", stone([(0.10, -0.32), (0.205, -0.20), (0.262, 0.02), (0.250, 0.20), (0.180, 0.33), (0.08, 0.40)], (0, Y - 0.125, 0.055), (0, 0.10, 1), [(0, 0x9CACE0), (0.5, 0xC8D4F4), (1, PALE)], cuts=22, seed=5), mat="hide", rough=0)
    c.add("tail", block([(0, 0.42, -0.30, 0.175, 0.170), (0, 0.45, -0.47, 0.118, 0.115), (0, 0.58, -0.585, 0.082, 0.080), (0, 0.745, -0.590, 0.058, 0.052)], [(0, SKIN), (1, DEEP)], sides=7, cap=(0, 0.2)), [plate([(s * 0.02, 0.735, -0.595), (s * 0.155, 0.850, -0.590), (s * 0.300, 0.835, -0.600)], 0.098, 0.042, [(0, DEEP), (1, SKIN)], face=(0, 0.35, 1), outline=[(0, 0.65), (0.45, 1), (1, 0.08)]) for s in (-1, 1)], mat="hide", rough=0.03, follow=((0, 0.42, -0.3), 0.6, 0.14))
    c.add("spots", [ball((s * x, y, z), (r * 0.5, r, r), DEEP, turn=(0, 0, s * 0.3), n=6) for s, x, y, z, r in ((1, 0.312, 0.475, -0.02, 0.075), (1, 0.318, 0.390, -0.095, 0.050), (-1, 0.314, 0.470, 0.0, 0.080), (-1, 0.316, 0.395, -0.090, 0.055))], mat="painted", rough=0.05)
    # face, wide and calm
    eyes(c, (0.222, 0.445, 0.392), 0.112, out=0.55, up=0.03)
    c.add("smile", block([(-0.075, 0.345, 0.445, 0.010), (-0.035, 0.320, 0.462, 0.016), (0.035, 0.320, 0.462, 0.016), (0.075, 0.345, 0.445, 0.010)], 0x2A2450, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.215, 0.335, 0.400), (0.070, 0.044, 0.030), 0xF0A0D0, turn=(0, s * 0.6, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    # the helmet: blue steel with a golden rim, a nose guard and a crest
    ax = (0, 1, -0.04); at = lambda y: (0, 0.628 + y, 0.075 - y * 0.04)
    c.add("helmet", turned([(0.358, 0), (0.352, 0.085), (0.262, 0.180), (0.115, 0.240)], at(0), ax, [(0, 0x1E2C68), (0.35, ARMOR), (1, 0x7C9CF0)], sides=10, wide=(1.03, 1.12)), mat="metal", rough=0.04, finish=dict(metal=0.4))
    c.add("rim", turned([(0.352, -0.030), (0.386, -0.012), (0.384, 0.026), (0.348, 0.038)], at(0), ax, [(0, dark(GOLD)), (0.5, GOLD), (1, 0xFFE0A8)], sides=10, wide=(1.03, 1.12)), plate([(0, 0.735, 0.455), (0, 0.640, 0.495), (0, 0.535, 0.500)], 0.040, 0.026, [(0, 0xFFE0A8), (1, GOLD)], outline=[(0, 0.8), (0.5, 1), (1, 0.2)]), mat="metal", rough=0.02)
    c.add("crest", [plate([(0, 0.835 - 0.025 * k, 0.100 - 0.085 * k), (0, 0.950 - 0.045 * k, 0.045 - 0.115 * k), (0, 0.995 - 0.080 * k, -0.070 - 0.125 * k)], 0.066, 0.034, [(0, dark(PLUME)), (0.5, PLUME), (1, 0xFFB8D8)], face=(1, 0, 0.2), outline=[(0, 0.7), (0.6, 1), (1, 0.25)]) for k in range(3)], mat="painted", rough=0.04, follow=((0, 0.76, 0.1), 0.4, 0.12))
    # the horn: a twisted stem that splits in two prongs
    d = unit(vec([0, 0.86, 0.50])); o = vec([0, 0.775, 0.300]); H = dict(follow=((0, 0.7, 0.3), 0.8, 0.03))
    c.add("socket", turned([(0.076, -0.03), (0.098, 0.010), (0.092, 0.050), (0.066, 0.064)], tuple(o), tuple(d), [(0, dark(GOLD)), (0.6, GOLD), (1, 0xFFE0A8)], sides=9), mat="metal", rough=0.02)
    for k in range(3): c.add(f"horn {k}", block([(*(o + d * (0.030 + 0.066 * k)), 0.062 - 0.005 * k), (*(o + d * (0.104 + 0.066 * k)), 0.048 - 0.005 * k)], [(0, 0x4CA4E0), (1, LIGHT)], up=(0, 0, 1), sides=6, cap=(0, 0), turn=0.35 * k), mat="crystal", rough=0, glow=0.10, **H)
    j = o + d * 0.245; e = vec([1, 0, 0]); c.add("fork", block([(*(j - e * 0.092 + d * 0.080), 0.030), (*(j - e * 0.072), 0.034), (*(j - d * 0.012), 0.038), (*(j + e * 0.072), 0.034), (*(j + e * 0.092 + d * 0.080), 0.030)], [(0, ICE), (0.5, 0x4CA4E0), (1, ICE)], up=(0, 0, 1), sides=6, cap=(0, 0)), [crystal(j + e * s * 0.092 + d * 0.050, j + e * s * 0.098 + d * 0.330, 0.038, [(0, ICE), (1, 0xFFFFFF)], sides=5, seed=s + 2, narrow=0.85) for s in (-1, 1)], mat="crystal", rough=0, glow=[(0, 0.10), (1, 0.30)], **H)
    # flippers carry it
    for s in (-1, 1):
        c.add(f"flipper {s}", plate([(s * 0.270, 0.310, 0.13), (s * 0.420, 0.170, 0.19), (s * 0.520, 0.020, 0.22 if s > 0 else 0.13)], 0.110, 0.050, [(0, SKIN), (0.6, 0x5468B8), (1, DEEP)], face=(s * 0.5, 0.7, 0.4), outline=[(0, 0.65), (0.5, 1), (0.85, 0.85), (1, 0.4)]), mat="hide", rough=0.03, follow=((s * 0.27, 0.31, 0.13), 0.5, 0.03))
    c.mark("helmet", [(-0.16, 0.835, 0.16), (-0.25, 0.755, 0.17)], 0.018, 0xD4E4FF, 0.9)
