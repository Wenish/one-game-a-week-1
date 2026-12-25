"""Enkai, the Comet Ronin: a very large samurai in a space suit. The sword has been burning since he fell through his first star."""
from kit.anatomy import *

RED, SUIT, STEEL, SKIN, HAIR, STRAW, BRASS = 0xB82A30, 0x3E2C42, 0x8A86A0, 0xD89470, 0x2C1E30, 0xC8924C, 0xD89A44

def build(c):
    c.slant = 0.5; M = dict(mat="metal", rough=0.03, finish=dict(metal=0.25, gloss=0.4))
    # a wide stance: baggy trousers, plates on knees and shins, heavy boots
    for s, z in ((-1, 0.10), (1, -0.05)):
        k, f = vec([s * 0.225, 0.235, 0.070 + z]), vec([s * 0.255, 0.050, 0.010 + z])
        c.add(f"thigh {s}", block([(s * 0.110, 0.380, 0.0, 0.125, 0.130), (*(k + (0, 0.03, -0.02)), 0.112, 0.118), (*(f + (0, 0.075, -0.01)), 0.075, 0.080)], [(0, dark(SUIT)), (0.5, SUIT), (1, 0x5A4058)], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="hide", rough=0.06)
        c.add(f"boot {s}", block([(*(f + (0, 0.006, -0.085)), 0.078, 0.054), (*(f + (0, 0.010, 0.040)), 0.090, 0.058), (*(f + (0, -0.008, 0.145)), 0.066, 0.040)], [(0, 0x2A2034), (1, 0x5A4A62)], sides=7), mat="hide", rough=0.04)
        c.add(f"greave {s}", plate([k + (0, 0.090, 0.070), k + (s * 0.01, 0.0, 0.115), k + (s * 0.02, -0.075, 0.075)], 0.095, 0.040, [(0, RED), (0.8, 0xD84A44), (1, STEEL)], outline="slab", face=(s * 0.35, 0.1, 1)), plate([k + (s * 0.02, -0.065, 0.060), f + (0, 0.050, 0.085)], 0.068, 0.036, [(0, dark(RED)), (0.8, RED), (1, STEEL)], outline="slab", face=(s * 0.35, 0, 1)), **M)
    # a barrel of a body
    c.add("body", block([(0, 0.350, 0.0, 0.215, 0.165), (0, 0.470, 0.015, 0.250, 0.195), (0, 0.610, 0.0, 0.270, 0.190), (0, 0.690, -0.01, 0.205, 0.150)], [(0, dark(RED)), (0.4, RED), (1, 0xD84A44)], up=(0, 0, 1), sides=9, cap=(0, 0)), **M)
    c.add("breast", lames((0, 0.670, 0.155), (0, 0.450, 0.200), 0.175, RED, STEEL, rows=2, face=(0, 0.1, 1)), **M)
    c.add("belt", block([(0, 0.375, 0.0, 0.238, 0.186), (0, 0.435, 0.0, 0.250, 0.198)], [(0, 0x5A3A2C), (1, 0x8A5A3C)], up=(0, 0, 1), sides=9, cap=(0, 0)), mat="painted", rough=0.02); c.add("buckle", box((0, 0.405, 0.200), (0.120, 0.080, 0.040), STEEL), [box((x, 0.375, 0.165 - abs(x) * 0.25), (0.082, 0.095, 0.070), 0x7A4E38, turn=(0, x * 2.6, 0)) for x in (-0.185, 0.185)], **M)
    c.add("skirt", [lames((np.sin(a) * 0.215, 0.375, np.cos(a) * 0.170), (np.sin(a) * 0.330, 0.170 + 0.02 * abs(np.sin(a)), np.cos(a) * 0.255), 0.086, RED, STEEL, rows=3, face=(np.sin(a), 0.25, np.cos(a)), grow=0.08) for a in (0, 0.95, -0.95, 1.95, -1.95, np.pi)], **M, follow=((0, 0.38, 0), 0.5, 0.04))
    # shoulders like barn doors
    for s in (-1, 1): c.add(f"sode {s}", lames((s * 0.235, 0.715, 0.010), (s * 0.400, 0.480, 0.045), 0.150, RED, STEEL, rows=4, face=(s, 0.55, 0.15), grow=0.05, thick=0.028), **M)
    # sword arm, up and out
    f = dict(follow=((-0.26, 0.62, 0), 0.9, 0.04)); g = vec([-0.420, 0.640, 0.265]); t = vec([-0.600, 1.330, 0.060])
    c.add("arm -1", block([(-0.245, 0.610, 0.0, 0.092), (-0.395, 0.500, 0.100, 0.088), (-0.415, 0.590, 0.230, 0.068)], SUIT, sides=7), mat="hide", **f); c.add("guard -1", block([(-0.405, 0.500, 0.130, 0.092), (-0.417, 0.590, 0.225, 0.080)], [(0, RED), (0.8, 0xD84A44), (1, STEEL)], sides=6, cap=(0, 0)), **M, **f); c.add("fist -1", rock(g - (0, 0.010, 0.0), (0.135, 0.130, 0.135), SKIN, seed=4, n=13), mat="hide", rough=0, **f)
    steel, grip = katana(g + (t - g) * 0.12, t, 0.042, 0xFF9A3C, 0xFFF4C8, 0x3A2030, BRASS, face=(0.35, 0, 1), bow=-0.05, handle=0.34)
    c.add("blade", steel, mat="glow", glow=0.55, rough=0, **f); c.add("grip", grip, mat="metal", rough=0, **f)
    for i, (k, h, w) in enumerate(((0.36, 0.20, 0.060), (0.58, 0.24, 0.066), (0.80, 0.22, 0.056))): p = g + (t - g) * k + (-0.030, 0, -0.012); flame(c, f"fire {i}", tuple(p), h, w, lean=(-0.10, -0.05), seed=i + 3, tongues=2, glow=0.42, **f)
    # the other fist at the hip
    c.add("arm 1", block([(0.245, 0.610, 0.0, 0.092), (0.420, 0.470, 0.030, 0.090), (0.330, 0.395, 0.185, 0.070)], SUIT, sides=7), mat="hide"); c.add("guard 1", block([(0.408, 0.460, 0.060, 0.096), (0.340, 0.402, 0.170, 0.082)], [(0, RED), (0.8, 0xD84A44), (1, STEEL)], sides=6, cap=(0, 0)), **M); c.add("fist 1", rock((0.308, 0.385, 0.225), (0.130, 0.125, 0.130), SKIN, seed=9, n=13), mat="hide", rough=0)
    # head: hair pulled back into a knot, and a beard as big as the rest
    N = dict(follow=((0, 0.70, 0), 0.6, 0.03)); h = vec([0, 0.905, 0.020])
    c.add("head", stone([(0.110, -0.170), (0.180, -0.07), (0.185, 0.05), (0.130, 0.16)], tuple(h), color=[(0, dark(SKIN)), (0.4, SKIN), (1, 0xE8AA84)], cuts=24, seed=3, wide=(1.0, 0.92), flats=[((0, 0.02, 0.160), (0, 0, 1))]), mat="hide", rough=0, **N)
    c.add("hair", stone([(0.150, -0.120), (0.196, -0.02), (0.205, 0.060), (0.120, 0.165)], tuple(h + (0, 0.030, -0.048)), color=[(0, HAIR), (0.7, 0x4A3448), (1, 0x5E4660)], cuts=22, seed=11, wide=(1.02, 0.86)), [plate([h + (s * 0.176, 0.080, 0.055), h + (s * 0.190, -0.060, 0.055)], 0.050, 0.040, HAIR, face=(s, 0, 0.2), outline="slab") for s in (-1, 1)], mat="hide", rough=0, **N)
    c.add("knot", rock(h + (0, 0.200, -0.030), (0.105, 0.095, 0.105), 0x4A3448, seed=2, n=12), [plate([h + (0, 0.215, -0.03), h + (x, 0.285, -0.055), h + (x * 1.9, 0.290, -0.115)], 0.034, 0.024, HAIR, face=(0, 0.3, 1)) for x in (-0.045, 0.0, 0.045)], mat="hide", rough=0.03, **N)
    c.add("beard", [plate([h + (x, -0.030 - 0.01 * (abs(x) < 0.03), 0.150 - abs(x) * 0.45), h + (x * 1.05, -0.115, 0.185 - abs(x) * 0.5), h + (x * 0.62, -0.225 + abs(x) * 0.55, 0.165 - abs(x) * 0.3)], 0.062, 0.055, [(0, 0x5A4050), (0.5, HAIR), (1, 0x5A4058)], face=(x * 3, -0.1, 1), outline="leaf") for x in (-0.150, 0.150, -0.080, 0.080, 0.0)], mat="hide", rough=0.04, **N)
    c.add("moustache", [plate([h + (s * 0.008, -0.030, 0.190), h + (s * 0.070, -0.045, 0.190), h + (s * 0.130, -0.095, 0.150)], 0.026, 0.028, 0x4A3448, face=(s * 0.3, 0, 1), outline="leaf") for s in (-1, 1)], mat="hide", rough=0, **N); c.add("nose", rock(h + (0, 0.005, 0.180), (0.062, 0.080, 0.062), 0xE09A74, seed=5, n=11), mat="hide", rough=0, **N)
    eyes(c, (0.074, 0.935, 0.183), 0.056, out=0.15, up=0.02, tall=1.2, **N)
    # the helmet: a collar, a rim around the face and glass behind
    c.add("collar", turned([(0.205, 0.665), (0.245, 0.690), (0.250, 0.735), (0.215, 0.755)], (0, 0, 0.005), color=[(0, dark(STEEL)), (1, 0xB4B0C8)], sides=11), **M); c.add("rim", ring((0, 0.945, 0.045), 0.265, 0.021, [(0, 0xB4B0C8), (0.5, STEEL), (1, 0xB4B0C8)], face=(0, 0.10, 1), n=14), [turned([(0.052, -0.02), (0.060, 0.020), (0.034, 0.034)], (s * 0.262, 0.900, 0.020), (s, 0, 0), STEEL, sides=8) for s in (-1, 1)], **M, **N)
    c.add("glass", block([(0, 0.945, 0.025, 0.262, 0.262), (0, 0.945, -0.120, 0.235, 0.235), (0, 0.940, -0.215, 0.130, 0.130)], [(0, 0xA8C8E0), (0.6, 0x6A84B0), (1, 0x4A4A80)], sides=11, cap=(0, 0.1)), mat="crystal", rough=0, finish=dict(gloss=0.5), **N)
    # a rocket on his back, and the hat he can't wear with a helmet
    c.add("pack", box((0, 0.560, -0.235), (0.270, 0.270, 0.130), [(0, 0x4A4260), (1, 0x7A7290)]), [turned([(0.060, 0.0), (0.042, 0.070), (0.050, 0.110)], (x, 0.330, -0.250), color=STEEL, sides=7) for x in (-0.085, 0.085)], **M); c.add("lamp", box((0.080, 0.600, -0.305), (0.040, 0.100, 0.02), 0xFFB04C), mat="glow", glow=0.5)
    q, a = vec([0.245, 0.790, -0.270]), unit(vec([0.45, 0.30, -0.65])); S = [(0, 0x7A4E30), (0.35, STRAW), (1, 0xE8BC74)]
    c.add("hat", turned([(0.330, -0.020), (0.340, -0.004), (0.215, 0.085), (0.05, 0.075)], tuple(q), tuple(a), S, sides=11), turned([(0.225, 0.070), (0.232, 0.085), (0.095, 0.180), (0.015, 0.190)], tuple(q), tuple(a), S, sides=10), mat="painted", rough=0.05)
    c.mark("glass", [(-0.10, 1.180, 0.0), (0.02, 1.205, -0.02), (0.13, 1.165, 0.0)], 0.014, 0xFFFFFF, 0.9)
