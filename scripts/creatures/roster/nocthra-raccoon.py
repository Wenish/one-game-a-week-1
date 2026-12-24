"""Trashcan Raccoon: a knight of the back yard. The can is its armor, the lid its shield."""
from kit.anatomy import *

FUR, DARK, PALE, TIN = 0x8E82AE, 0x342B5C, 0xE4D8E4, 0x7E98B4

def build(c):
    # the can, dented, with straps of tin
    c.add("can", turned([(0.245, 0.0), (0.262, 0.02), (0.285, 0.46), (0.280, 0.50), (0.24, 0.49)], (0, 0.145, 0), color=[(0, dark(TIN)), (0.3, TIN), (0.85, 0x9CB4C8), (1, 0x3A3458)], sides=11), mat="metal", rough=0.05)
    c.add("hoops", [turned([(r, -0.022), (r + 0.020, -0.012), (r + 0.020, 0.012), (r, 0.022)], (0, y, 0), color=0x9CB4C8, sides=11) for y, r in ((0.185, 0.258), (0.375, 0.272), (0.620, 0.282))], mat="metal", rough=0.03)
    nod = ((0, 0.66, 0), 0.5, 0.05)
    c.add("neck", block([(0, 0.55, 0, 0.19, 0.17), (0, 0.72, 0.0, 0.175, 0.150)], [(0, DARK), (1, FUR)], up=(0, 0, 1), sides=8), mat="hide", follow=nod)
    c.add("head", stone([(0.12, -0.19), (0.255, -0.08), (0.285, 0.03), (0.225, 0.15), (0.12, 0.205)], (0, 0.880, 0.02), color=[(0, FUR), (0.5, FUR), (1, 0xB8AACC)], cuts=24, wide=(1.12, 0.84), seed=5, flats=[((s * 0.12, -0.01, 0.205), (s * 0.4, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0, follow=nod)
    for s in (-1, 1):
        # brow, mask and cheek
        c.add(f"mask {s}", plate([(s * 0.035, 0.870, 0.262), (s * 0.150, 0.865, 0.235), (s * 0.285, 0.800, 0.110)], 0.086, 0.036, [(0, DARK), (1, 0x443A6E)], face=(s * 0.45, 0.1, 1), outline=[(0, 0.55), (0.4, 1), (0.8, 0.7), (1, 0.15)]), mat="hide", rough=0.04, follow=nod)
        c.add(f"brow {s}", plate([(s * 0.030, 0.985, 0.215), (s * 0.140, 0.990, 0.200), (s * 0.275, 0.925, 0.100)], 0.042, 0.036, PALE, face=(s * 0.4, 0.4, 1), outline="leaf"), mat="hide", rough=0.04, follow=nod)
        c.add(f"ear {s}", ear((s * 0.190, 1.000, 0.0), (s * 0.285, 1.160, -0.02), 0.082, FUR, inside=PALE, face=(s * 0.25, 0.1, 1), outline=[(0, 0.9), (0.45, 1), (0.85, 0.6), (1, 0.2)]), mat="hide", follow=nod)
    eyes(c, (0.125, 0.872, 0.288), 0.104, out=0.36, up=0.06, tall=1.1, iris=0xFFD070, glow=0.35, follow=nod); c.add("pupils", [ball((s * 0.132, 0.872, 0.313), (0.050, 0.060, 0.026), 0x140C2C, turn=(-0.06, s * 0.36, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=nod)
    c.add("muzzle", block([(0, 0.810, 0.215, 0.105, 0.080), (0, 0.795, 0.330, 0.062, 0.052)], [(0, 0xC8B8D0), (1, PALE)], sides=7), mat="hide", follow=nod); c.add("nose", ball((0, 0.822, 0.352), (0.062, 0.045, 0.040), 0x1E1636, n=7), mat="ceramic", follow=nod)
    # arms out of the can: shield on its left, fork on its right
    c.add("arm 1", block([(0.255, 0.565, 0.05, 0.062), (0.385, 0.500, 0.12, 0.056), (0.400, 0.450, 0.24, 0.050)], [(0, FUR), (1, DARK)], sides=6), mat="hide", follow=((0.25, 0.56, 0), 0.5, 0.06))
    sh = dict(follow=((0.25, 0.56, 0), 0.5, 0.06)); a = unit(vec([0.35, 0.06, 1])); p = vec([0.405, 0.420, 0.270])
    c.add("lid", turned([(0.232, -0.030), (0.240, 0.0), (0.205, 0.022), (0.190, 0.012), (0.110, 0.050), (0.040, 0.060)], p, a, [(0, dark(TIN)), (0.3, 0x9CB4C8), (0.55, TIN), (1, 0xC4D4DC)], sides=12), mat="metal", rough=0.03, **sh); c.add("lid handle", block([(*(p + a * 0.050 + (-0.07, 0, 0.02)), 0.018), (*(p + a * 0.115 + (-0.04, 0, 0.01)), 0.019), (*(p + a * 0.115 + (0.04, 0, -0.01)), 0.019), (*(p + a * 0.050 + (0.07, 0, -0.02)), 0.018)], 0xD8A060, up=(0, 1, 0), sides=5), mat="metal", rough=0.03, **sh)
    fk = dict(follow=((-0.25, 0.56, 0), 0.6, 0.08), phase=0.3)
    c.add("arm -1", block([(-0.255, 0.565, 0.05, 0.062), (-0.400, 0.480, 0.10, 0.056), (-0.420, 0.570, 0.20, 0.050)], [(0, FUR), (1, DARK)], sides=6), rock((-0.420, 0.590, 0.215), (0.115, 0.105, 0.110), DARK, seed=6, n=12), mat="hide", **fk)
    c.add("fork", block([(-0.410, 0.235, 0.225, 0.020), (-0.420, 0.60, 0.220, 0.015), (-0.428, 0.885, 0.215, 0.020)], [(0, 0xE0BC84), (1, 0xD8A060)], up=(0, 0, 1), sides=5), block([(-0.428, 0.865, 0.215, 0.030, 0.014), (-0.430, 0.935, 0.215, 0.080, 0.016), (-0.430, 0.970, 0.215, 0.078, 0.016)], 0xD8A060, up=(0, 0, 1), sides=6, cap=(0, 0)), [horn([(-0.430 + x, 0.960, 0.215), (-0.430 + x, 1.040, 0.222), (-0.430 + x * 1.05, 1.130, 0.215)], 0.017, 0xE8C080, sides=4) for x in (-0.058, 0, 0.058)], mat="metal", rough=0.03, **fk)
    for s in (-1, 1): c.add(f"leg {s}", block([(s * 0.12, 0.20, 0.0, 0.082), (s * 0.13, 0.06, 0.01, 0.070)], [(0, FUR), (1, DARK)], up=(0, 0, 1), sides=6, cap=(0, 0)), block([(s * 0.13, 0.042, -0.03, 0.076, 0.042), (s * 0.135, 0.044, 0.135, 0.084, 0.042)], [(0, DARK), (1, 0x443A6E)], sides=7), mat="hide")
    # a ringed tail
    path = [(0.05, 0.27, -0.24), (0.10, 0.24, -0.38), (0.19, 0.30, -0.50), (0.26, 0.44, -0.55), (0.28, 0.60, -0.52), (0.26, 0.74, -0.46), (0.22, 0.84, -0.42)]; w = (0.052, 0.080, 0.096, 0.102, 0.098, 0.080, 0.020)
    c.add("tail", [block([(*path[i], w[i] * 0.98), (*((vec(path[i]) + vec(path[i + 1])) / 2), (w[i] + w[i + 1]) / 2 * 1.08), (*path[i + 1], w[i + 1] * 0.98)], (DARK, 0xA89AC0)[i % 2], up=(0, 0, 1), sides=7, cap=(0, 0)) for i in range(6)], mat="hide", rough=0.06, follow=((0.05, 0.27, -0.24), 0.8, 0.16))
    c.mark("can", [(-0.16, 0.58, 0.235), (-0.155, 0.45, 0.225), (-0.145, 0.24, 0.215)], 0.018, 0xE8F4F8, 0.8)
