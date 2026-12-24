"""Hedgehog Marshal: a round little officer with a bramble coat, a colander helmet and a garden fork."""
from kit.anatomy import *

FACE, QUILL, STEEL, SASH = 0xE8C09A, 0x6A4A3C, 0x9AA8B8, 0xC83A4A

def build(c):
    c.add("body", stone([(0.17, 0.10), (0.29, 0.22), (0.30, 0.42), (0.23, 0.62), (0.13, 0.72)], (0, 0, -0.02), (0, 1, 0.03), shades(QUILL), cuts=20, seed=8), mat="hide", rough=0)
    c.add("belly", stone([(0.10, 0.12), (0.225, 0.24), (0.225, 0.42), (0.14, 0.60)], (0, 0, 0.10), (0, 1, 0.0), [(0, dark(FACE)), (0.4, FACE), (1, 0xF6DCBC)], cuts=16, seed=3, wide=(1, 0.9)), mat="hide", rough=0)
    # quills: thick, cut like wood, in rows over the back
    Q = []
    for k, (y, n, r, l) in enumerate(((0.24, 7, 0.25, 0.20), (0.40, 8, 0.27, 0.24), (0.56, 7, 0.22, 0.25))):
        for i in range(n): a = np.pi + (i - (n - 1) / 2) * 3.7 / n + (0.12 if k % 2 else 0); d = unit(vec([np.sin(a), 0.42 + 0.12 * k, np.cos(a)])); p = vec([np.sin(a) * r, y, -0.02 + np.cos(a) * r * 0.95]); Q.append(horn([tuple(p - d * 0.04), tuple(p + d * l * 0.5), tuple(p + d * l + (0, 0.03, 0))], 0.056, QUILL, tip=0xF0C890, sides=4))
    c.add("quills", Q, mat="hide", rough=0.05)
    c.add("head", block([(0, 0.76, -0.03, 0.160, 0.150), (0, 0.775, 0.09, 0.205, 0.180), (0, 0.745, 0.20, 0.155, 0.130), (0, 0.715, 0.310, 0.080, 0.070), (0, 0.725, 0.385, 0.045, 0.040)], [(0, 0xB08A6C), (0.4, FACE), (1, 0xF6DCBC)], sides=8), mat="hide", rough=0.06)
    c.add("nose", rock((0, 0.738, 0.418), (0.090, 0.078, 0.072), 0x2A1424, seed=3, n=10), mat="ceramic", rough=0)
    eyes(c, (0.115, 0.790, 0.218), 0.086, out=0.55)
    # whiskers worth a rank
    c.add("moustache", [block([(s * 0.012, 0.675, 0.340, 0.030), (s * 0.090, 0.655, 0.335, 0.036), (s * 0.165, 0.680, 0.290, 0.022), (s * 0.205, 0.735, 0.260, 0.006)], [(0, 0xD8D0D8), (1, 0xFFF6EC)], up=(0, 0, 1), sides=5) for s in (-1, 1)], mat="hide", rough=0.06)
    for s in (-1, 1): c.add(f"ear {s}", ear((s * 0.165, 0.86, 0.04), (s * 0.275, 0.985, 0.03), 0.070, 0xB08A6C, inside=0xE09080, face=(s * 0.2, 0, 1), outline=[(0, 0.7), (0.5, 1), (0.85, 0.7), (1, 0.3)]), mat="hide", follow=((s * 0.16, 0.86, 0), 0.3, 0.05))
    # a colander, upside down
    c.add("helmet", turned([(0.232, 0.865), (0.236, 0.885), (0.215, 0.965), (0.150, 1.045), (0.060, 1.085)], (0, 0, 0.01), color=[(0, dark(STEEL)), (0.4, STEEL), (1, 0xD0DCE8)], sides=9), turned([(0.262, 0.850), (0.272, 0.870), (0.240, 0.888), (0.225, 0.875)], (0, 0, 0.01), color=[(0, dark(STEEL)), (1, 0xD0DCE8)], sides=9), mat="metal", rough=0.03)
    c.add("holes", [ball((np.sin(a) * r, y, 0.01 + np.cos(a) * r), (0.034, 0.034, 0.02), 0x2A2440, turn=(-0.5, a, 0), n=6) for r, y, n, o in ((0.228, 0.935, 8, 0.0), (0.180, 1.015, 6, 0.35)) for a in np.arange(n) * TAU / n + o], mat="ceramic", rough=0)
    c.add("plume", [plate([(0, 1.075, 0.02), (x * 0.5, 1.20, -0.02), (x, 1.27 - abs(x) * 0.5, -0.11)], 0.055, 0.02, [(0, 0x2E7A44), (0.6, 0x5AB04E), (1, 0xA8D868)], face=(x * 3, 0.5, 1), outline="leaf") for x in (-0.13, 0.13, 0.0)], mat="painted", follow=((0, 1.07, 0), 0.4, 0.2))
    c.add("sash", block([(-0.225, 0.590, 0.10, 0.030, 0.045), (-0.06, 0.45, 0.330, 0.030, 0.045), (0.14, 0.30, 0.310, 0.030, 0.045), (0.27, 0.22, 0.10, 0.030, 0.045)], [(0, SASH), (0.5, 0xE85A5A), (1, dark(SASH))], sides=4, up=(1, 1, 0.3), cap=(0, 0)), turned([(0.052, -0.01), (0.058, 0.014), (0.03, 0.026)], (-0.055, 0.448, 0.372), (0, 0.05, 1), [(0, 0xC88A30), (1, 0xFFE090)], sides=6), mat="painted", rough=0.03)
    for s in (-1, 1): c.add(f"foot {s}", block([(s * 0.13, 0.055, -0.02, 0.080, 0.060), (s * 0.145, 0.060, 0.12, 0.095, 0.064), (s * 0.155, 0.045, 0.24, 0.070, 0.045)], shades(0xB08A6C), sides=6), mat="hide")
    # one hand on its hip, the other holds the fork
    c.add("arm -1", arm((-0.215, 0.565, 0.05), (-0.350, 0.47, 0.10), (-0.330, 0.42, 0.215), 0.062, 0xB08A6C, fist=0.062, fist_color=FACE), mat="hide")
    c.add("arm 1", arm((0.215, 0.565, 0.05), (0.350, 0.47, 0.03), (0.235, 0.375, 0.200), 0.062, 0xB08A6C, fist=0.055, fist_color=FACE), mat="hide")
    x, z = -0.335, 0.235; way = dict(follow=((x, 0.42, z), 1.2, 0.04))
    c.add("shaft", block([(x - 0.01, 0.0, z + 0.01, 0.022), (x, 0.42, z, 0.024), (x, 0.90, z, 0.022)], [(0, 0x5A3828), (1, 0xA87248)], up=(0, 0, 1), sides=5, cap=(0, 0)), mat="hide", rough=0.04, **way)
    c.add("fork", block([(x, 0.87, z, 0.034), (x, 0.94, z, 0.036)], 0x7A8898, up=(0, 0, 1), sides=6), block([(x - 0.115, 0.965, z, 0.020), (x, 0.940, z, 0.026), (x + 0.115, 0.965, z, 0.020)], STEEL, up=(0, 0, 1), sides=5, cap=(0.4, 0.4)), [block([(x + d, 0.955, z, 0.021), (x + d, 1.10, z + 0.012, 0.018), (x + d, 1.24, z, 0.004)], [(0, STEEL), (1, 0xE8F0F8)], up=(0, 0, 1), sides=5) for d in (-0.110, 0.0, 0.110)], mat="metal", rough=0.04, **way)
