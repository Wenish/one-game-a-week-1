"""Dojo Hamster: round as a dumpling, in a training jacket, mid-chop. The board is already broken. It is very pleased."""
from kit.anatomy import *

FUR, PALE, WHITE, BELT, PINK = 0xD88A48, 0xF8E4C8, 0xE8DCD8, 0xC83038, 0xE88A88

def build(c):
    c.slant = 0.5; H = dict(mat="hide", rough=0); J = dict(mat="painted", rough=0.05)
    # one lump: head and body in a jacket
    c.add("body", stone([(0.17, 0.05), (0.275, 0.14), (0.300, 0.28), (0.255, 0.42), (0.16, 0.50)], (0, 0, 0), color=[(0, dark(WHITE, 0.75)), (0.4, WHITE), (1, 0xF8F0EC)], cuts=26, seed=4, wide=(1.05, 0.95)), **J)
    c.add("lapels", [plate([(s * 0.150, 0.500, 0.190), (s * 0.040, 0.370, 0.292), (-s * 0.060, 0.235, 0.300)], 0.048, 0.024, [(0, 0xC8B8C0), (0.5, 0xFFF8F4), (1, 0xC8B8C0)], face=(s * 0.2, 0.1, 1), outline="slab") for s in (-1, 1)], **J)
    c.add("belt", block([(0, 0.190, 0, 0.306, 0.278), (0, 0.250, 0, 0.314, 0.286)], [(0, dark(BELT)), (1, BELT)], up=(0, 0, 1), sides=11, cap=(0, 0)), [plate([(0.0, 0.215, 0.298), (x, 0.140, 0.330), (x * 1.7, 0.060, 0.330)], 0.034, 0.018, [(0, BELT), (1, 0xE85A50)], outline="slab") for x in (-0.055, 0.060)], rock((0, 0.222, 0.304), (0.075, 0.066, 0.050), 0xE04A48, seed=2, n=11), **J)
    N = dict(follow=((0, 0.48, 0), 0.6, 0.04))
    c.add("head", stone([(0.19, -0.18), (0.285, -0.08), (0.292, 0.03), (0.215, 0.16), (0.10, 0.205)], (0, 0.660, 0.020), color=[(0, dark(FUR)), (0.4, FUR), (1, 0xF0B070)], cuts=26, seed=9, wide=(1.08, 0.92), flats=[((s * 0.120, 0.03, 0.225), (s * 0.35, 0.1, 1)) for s in (-1, 1)]), **H, **N)
    # full cheeks: that's where the energy is kept
    c.add("cheeks", [stone([(0.060, -0.085), (0.115, -0.04), (0.120, 0.03), (0.070, 0.085)], (s * 0.165, 0.570, 0.215), color=[(0, 0xD8B8A0), (0.5, PALE), (1, 0xFFF2E0)], cuts=16, seed=3) for s in (-1, 1)], stone([(0.040, -0.055), (0.080, -0.02), (0.075, 0.03), (0.040, 0.055)], (0, 0.605, 0.265), color=0xFFF2E0, cuts=14, seed=6), **H, **N); c.add("blush", [ball((s * 0.215, 0.585, 0.322), (0.070, 0.050, 0.030), PINK, turn=(0, s * 0.6, 0), n=8) for s in (-1, 1)], **H, **N)
    c.add("nose", ball((0, 0.648, 0.338), (0.048, 0.034, 0.034), 0xD86A70, n=6), mat="ceramic", **N); c.add("teeth", [box((s * 0.014, 0.545, 0.322), (0.024, 0.040, 0.016), 0xFFF8EC) for s in (-1, 1)], mat="ceramic", rough=0, **N)
    eyes(c, (0.110, 0.705, 0.242), 0.074, out=0.30, up=0.06, **N)
    c.add("ears", [ear((s * 0.195, 0.790, -0.010), (s * 0.270, 0.930, -0.030), 0.078, FUR, inside=PINK, face=(s * 0.3, 0.1, 1), outline=[(0, 0.7), (0.5, 1), (1, 0.45)]) for s in (-1, 1)], **H, **N)
    # the headband, knotted at the back
    c.add("band", block([(0, 0.752, 0.014, 0.312, 0.276), (0, 0.806, 0.012, 0.286, 0.252)], [(0, 0xF8F0EC), (1, 0xD8C8CC)], up=(0, 0, 1), sides=11, cap=(0, 0)), [ribbon([(0.02, 0.780, -0.225), (0.10 + x, 0.760, -0.340), (0.20 + x, 0.690 + x, -0.390)], 0.034, 0.016, 0xF0E4E4, face=(0, 1, -0.4), few=4) for x in (0.0, -0.13)], **J, **N); c.add("sun", ball((0, 0.780, 0.282), (0.066, 0.050, 0.026), BELT, n=9), **J, **N)
    # one paw forward for the chop, one at the side
    c.add("chop", block([(-0.240, 0.420, 0.080, 0.086), (-0.300, 0.420, 0.240, 0.082), (-0.255, 0.440, 0.345, 0.066)], [(0, WHITE), (1, 0xF8F0EC)], sides=7, cap=(0.2, 0)), **J, follow=((-0.24, 0.42, 0.08), 0.5, 0.08)); c.add("chop paw", block([(-0.255, 0.440, 0.340, 0.040, 0.056), (-0.215, 0.470, 0.430, 0.030, 0.050), (-0.200, 0.480, 0.480, 0.018, 0.032)], [(0, FUR), (1, PALE)], sides=6), **H, follow=((-0.24, 0.42, 0.08), 0.5, 0.08))
    c.add("arm", block([(0.250, 0.420, 0.060, 0.084), (0.350, 0.330, 0.130, 0.080), (0.270, 0.285, 0.250, 0.062)], [(0, WHITE), (1, 0xF8F0EC)], sides=7, cap=(0.2, 0)), **J); c.add("paw", rock((0.245, 0.290, 0.285), (0.096, 0.090, 0.096), PALE, seed=8, n=11), **H)
    for s in (-1, 1): c.add(f"foot {s}", block([(s * 0.150, 0.045, 0.080, 0.070, 0.048), (s * 0.165, 0.045, 0.220, 0.080, 0.048), (s * 0.170, 0.038, 0.300, 0.050, 0.034)], [(0, FUR), (1, PALE)], sides=7), **H)
    # the board
    W = [(0, 0x7A4A34), (0.6, 0xB87A50), (1, 0xE0A870)]
    c.add("board", [box((-0.300 + x, 0.045 + y, 0.440), (0.170, 0.040, 0.190), W, turn=(0.05, t, z)) for x, y, t, z in ((-0.100, 0.0, 0.5, 0.0), (0.090, 0.012, 0.15, 0.24))], [crystal((-0.270 + x, 0.03, 0.480 + z), (-0.250 + x * 2.0, 0.045, 0.500 + z * 1.6), 0.014, 0xE0A870, sides=4) for x, z in ((0.02, 0.09), (-0.05, 0.10))], mat="hide", rough=0.02)
