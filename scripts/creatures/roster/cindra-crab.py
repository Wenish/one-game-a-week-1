"""Mortar Crab: grew into a siege mortar instead of a shell. It has exactly one shot, and it's very proud of it."""
from kit.anatomy import *

RED, ORANGE, IRON, BRASS, CREAM = 0xC8343A, 0xF07A3C, 0x54466C, 0xD8963C, 0xF8DCB8

def build(c):
    c.slant = 0.4
    # body: wide and low
    c.add("body", stone([(0.20, -0.115), (0.350, -0.045), (0.355, 0.035), (0.24, 0.115)], (0, 0.290, 0.02), (0, 1, 0), [(0, 0x9A3A3C), (0.4, RED), (1, 0xDC4C40)], cuts=24, wide=(1.08, 0.82), seed=6), mat="hide", rough=0)
    c.add("belly", block([(-0.23, 0.230, 0.230, 0.050, 0.060), (0, 0.225, 0.290, 0.080, 0.070), (0.23, 0.230, 0.230, 0.050, 0.060)], [(0, 0xE8A07C), (0.5, CREAM), (1, 0xE8A07C)], sides=7), mat="hide", rough=0.05)
    c.add("smile", block([(-0.080, 0.262, 0.350, 0.008), (-0.040, 0.238, 0.366, 0.013), (0.040, 0.238, 0.366, 0.013), (0.080, 0.262, 0.350, 0.008)], 0x3A1024, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    # the mortar on its back, tilted a little to the side, with the shot in it
    d = unit(vec([0.16, 1, -0.30])); o = vec([0.0, 0.370, -0.05])
    c.add("mortar", turned([(0.175, -0.05), (0.255, 0.010), (0.270, 0.120), (0.232, 0.260), (0.226, 0.345), (0.268, 0.365), (0.276, 0.430), (0.222, 0.440), (0.200, 0.36)], tuple(o), tuple(d), [(0, dark(IRON)), (0.4, IRON), (0.75, 0x7A6A94), (0.88, 0x8E80A8), (0.93, 0x22142E), (1, 0x22142E)], sides=9), mat="metal", rough=0.05, finish=dict(metal=0.3, gloss=0.45, lit=0xCDBCF4, shade=0x20133E))
    c.add("bands", [turned([(r, -0.022), (r + 0.022, -0.012), (r + 0.022, 0.016), (r, 0.026)], tuple(o + d * z), tuple(d), BRASS, sides=9) for r, z in ((0.268, 0.105), (0.232, 0.285))], mat="metal", rough=0.03)
    q = o + d * 0.440; T = dict(follow=(tuple(q), 0.5, 0.03)); c.add("shot", ball(tuple(q), (0.370, 0.360, 0.370), [(0, dark(RED)), (0.55, 0x3E2A48), (1, 0x6A5478)], n=10), mat="metal", rough=0, finish=dict(metal=0.2, gloss=0.5), **T); k = q + d * 0.170; c.add("shot cap", turned([(0.062, -0.02), (0.066, 0.025), (0.040, 0.034)], tuple(k), tuple(d), BRASS, sides=7), mat="metal", rough=0.03, **T)
    c.add("fuse", block([(*(k + d * 0.02), 0.018), (*(k + (0.02, 0.095, -0.03)), 0.018), (*(k + (0.085, 0.130, -0.03)), 0.017)], 0xE8D0A8, up=(0, 0, 1), sides=5), mat="painted", **T); flame(c, "spark", tuple(k + (0.095, 0.130, -0.03)), 0.170, 0.064, seed=6, lean=(0.02, 0), tongues=4, **T)
    # eyes on stalks
    for s in (-1, 1):
        E = dict(follow=((s * 0.11, 0.37, 0.22), 0.3, 0.10), phase=0.1 * s); c.add(f"stalk {s}", block([(s * 0.105, 0.350, 0.215, 0.036), (s * 0.130, 0.475, 0.275, 0.030)], [(0, RED), (1, ORANGE)], up=(0, 0, 1), sides=6), mat="hide", **E); p = vec([s * 0.134, 0.535, 0.290]); c.add(f"ball {s}", ball(tuple(p), 0.155, [(0, 0xD8B0A0), (0.5, 0xF8ECDC), (1, 0xFFFFFF)], n=9), mat="ceramic", rough=0, **E); c.add(f"pupil {s}", ball(tuple(p + (s * 0.004, -0.002, 0.066)), (0.082, 0.098, 0.036), INK, n=8), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0, light=0.25), **E); c.add(f"spark of {s}", ball(tuple(p + (0.020, 0.028, 0.084)), (0.026, 0.028, 0.012), 0xFFFFFF, n=6), mat="eye", glow=0.6, **E)
    # claws: one huge, one just big
    for s, k in ((-1, 1.22), (1, 0.94)):
        w = vec([s * 0.470, 0.330 + 0.05 * (k > 1), 0.270]); A = dict(follow=((s * 0.32, 0.29, 0.1), 0.6, 0.07), phase=0.25 * s); up = unit(vec([s * -0.10, 0.95, 0.35])); side = vec([s, 0, 0])
        c.add(f"arm {s}", block([(s * 0.300, 0.280, 0.130, 0.062), (s * 0.455, 0.215, 0.190, 0.066), (*w, 0.056)], shades(RED), up=(0, 0, 1), sides=6), mat="hide", **A)
        g = lambda a, b, c_=0.0: tuple(w + up * a * k + side * b * k + vec([0, 0, c_ * k]))
        c.add(f"claw {s}", block([(*g(-0.02, 0), 0.070 * k, 0.060 * k), (*g(0.110, 0.015), 0.125 * k, 0.085 * k), (*g(0.215, 0.050), 0.082 * k, 0.066 * k), (*g(0.330, 0.045), 0.048 * k, 0.042 * k), (*g(0.415, -0.010), 0.006, 0.006)], [(0, RED), (0.5, 0xDC4C40), (0.8, ORANGE), (1, CREAM)], up=(0, 0, 1), sides=7, cap=(0.2, 0)), block([(*g(0.140, -0.075), 0.050 * k, 0.050 * k), (*g(0.240, -0.115), 0.044 * k, 0.042 * k), (*g(0.345, -0.085), 0.006, 0.006)], [(0, RED), (0.6, ORANGE), (1, CREAM)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), mat="hide", rough=0.05, **A)
        for i, z in enumerate((0.07, -0.06, -0.18)): a = 0.10 - 0.42 * i; c.add(f"leg {s} {i}", block([(s * 0.290, 0.265, z, 0.044), (s * (0.445 - 0.02 * i), 0.300, z + a * 0.16, 0.040), (s * (0.530 - 0.03 * i), 0.135, z + a * 0.30, 0.030), (s * (0.560 - 0.03 * i), 0.0, z + a * 0.36, 0.006)], [(0, RED), (0.6, ORANGE), (1, 0x8A2A3A)], up=(0, 0, 1), sides=5), mat="hide", rough=0.05)
