"""Cosmic Tanuki: straw hat, round belly, a flask of starlight. The leaf on its head is how it does the trick. Which trick? Any trick."""
from kit.anatomy import *

FUR, CREAM, MASK, STRAW, LEAF, CLAY = 0x9A6A44, 0xF0DCB4, 0x4A3438, 0xD8A858, 0x7AC850, 0x4E9A7A

def build(c):
    c.slant = 0.5; H = dict(mat="hide", rough=0.05); P = dict(mat="painted", rough=0.05)
    for s in (-1, 1): c.add(f"foot {s}", block([(s * 0.130, 0.056, -0.040, 0.076, 0.056), (s * 0.155, 0.056, 0.110, 0.092, 0.056), (s * 0.165, 0.042, 0.180, 0.064, 0.038)], shades(MASK), sides=7), **H)
    c.add("body", stone([(0.190, 0.06), (0.280, 0.16), (0.290, 0.30), (0.225, 0.44), (0.130, 0.54)], (0, 0, -0.02), color=[(0, dark(FUR)), (0.45, FUR), (1, 0xBC8A5C)], cuts=24, seed=8, wide=(1.0, 0.92)), mat="hide", rough=0)
    c.add("belly", stone([(0.140, -0.170), (0.205, -0.08), (0.205, 0.06), (0.120, 0.170)], (0, 0.275, 0.125), color=[(0, dark(CREAM)), (0.5, CREAM), (1, 0xFFF0D0)], cuts=20, seed=3, wide=(1.0, 0.72)), mat="hide", rough=0); c.add("swirl", [block([(np.sin(t) * r, 0.285 + np.cos(t) * r, 0.296 - r * r * 1.2, w * 1.3) for t, r, w in ((0.0, 0.008, 0.010), (1.6, 0.026, 0.011), (3.2, 0.044, 0.011), (4.8, 0.060, 0.010), (6.2, 0.074, 0.005))], 0xC88A58, up=(0, 0, 1), sides=4)], **{**P, "rough": 0})
    # left paw drums on the belly, right one holds the flask
    c.add("arm 1", block([(0.190, 0.460, 0.0, 0.080), (0.330, 0.360, 0.090, 0.074), (0.210, 0.310, 0.245, 0.056)], [(0, FUR), (0.6, MASK), (1, MASK)], sides=6), rock((0.190, 0.310, 0.270), (0.110, 0.100, 0.090), MASK, seed=4, n=12), **H, follow=((0.19, 0.46, 0), 0.5, 0.07))
    c.add("arm -1", block([(-0.190, 0.460, 0.0, 0.080), (-0.335, 0.340, 0.060, 0.074), (-0.370, 0.300, 0.190, 0.056)], [(0, FUR), (0.6, MASK), (1, MASK)], sides=6), rock((-0.372, 0.305, 0.215), (0.110, 0.100, 0.110), MASK, seed=6, n=12), **H)
    q = (-0.390, 0.060, 0.270); c.add("flask", turned([(0.070, 0.0), (0.102, 0.050), (0.105, 0.110), (0.046, 0.180), (0.040, 0.215), (0.056, 0.235), (0.030, 0.238)], q, color=[(0, dark(CLAY)), (0.4, CLAY), (0.7, 0x78C49A), (1, 0xC8ECC8)], sides=9), mat="ceramic", rough=0.02); c.add("starlight", rock((-0.390, 0.300, 0.270), (0.070, 0.055, 0.070), 0xFFF0A0, seed=5, n=11), crystal((-0.390, 0.155, 0.345), (-0.390, 0.158, 0.386), 0.036, 0xFFF0A0, sides=4), mat="glow", glow=0.7, rough=0); c.add("cord", ring((-0.390, 0.262, 0.270), 0.050, 0.012, 0xC83A40, face=(0, 1, 0), n=8), **P)
    N = dict(follow=((0, 0.52, 0), 0.6, 0.04)); h = vec([0, 0.680, 0.030])
    c.add("head", stone([(0.120, -0.150), (0.230, -0.06), (0.235, 0.03), (0.130, 0.140)], tuple(h), color=[(0, CREAM), (0.4, FUR), (1, 0xBC8A5C)], cuts=24, seed=13, wide=(1.10, 0.88), flats=[((s * 0.100, 0.0, 0.175), (s * 0.35, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0, **N)
    c.add("fluff", [plate([h + (s * 0.200, 0.030 - 0.070 * i, 0.050), h + (s * 0.270, 0.0 - 0.085 * i, 0.030), h + (s * (0.335 - 0.03 * i), -0.020 - 0.100 * i, 0.0)], 0.052, 0.034, [(0, CREAM), (1, 0xFFF0D0)], face=(s * 0.4, 0, 1), outline="leaf") for s in (-1, 1) for i in range(2)], **H, **N)
    c.add("mask", [ball(h + (s * 0.120, 0.002, 0.168), (0.170, 0.118, 0.052), MASK, turn=(0, s * 0.42, -s * 0.25), n=9) for s in (-1, 1)], **{**H, "rough": 0}, **N); c.add("whites", [ball(h + (s * 0.108, 0.014, 0.196), (0.072, 0.080, 0.030), 0xF8ECD8, turn=(0, s * 0.36, 0), n=8) for s in (-1, 1)], mat="ceramic", rough=0, **N); eyes(c, (0.112, 0.694, 0.244), 0.052, out=0.34, up=0.05, **N)
    c.add("muzzle", block([tuple(h + (0, -0.055, 0.140)) + (0.092, 0.066), tuple(h + (0, -0.062, 0.240)) + (0.054, 0.042)], [(0, CREAM), (1, 0xFFF0D0)], sides=7), plate([h + (0, 0.090, 0.180), h + (0, 0.030, 0.205), h + (0, -0.020, 0.235)], 0.036, 0.022, CREAM, outline="leaf"), **{**H, "rough": 0}, **N); c.add("nose", rock(h + (0, -0.042, 0.272), (0.058, 0.044, 0.040), 0x241822, seed=2, n=10), mat="ceramic", rough=0, **N)
    c.add("ears", [ear(h + (s * 0.165, 0.080, 0.050), h + (s * 0.245, 0.215, 0.050), 0.070, FUR, inside=MASK, face=(s * 0.3, 0.1, 1), outline=[(0, 0.8), (0.5, 1), (1, 0.4)]) for s in (-1, 1)], **H, **N)
    # the hat hangs back, so there is room for the leaf
    a = unit(vec([0, 0.80, -0.55])); S = [(0, dark(STRAW)), (0.4, STRAW), (1, 0xF4D088)]; c.add("hat", turned([(0.290, -0.030), (0.300, -0.012), (0.200, 0.060), (0.090, 0.130), (0.012, 0.155)], tuple(h + (0, 0.090, -0.080)), tuple(a), S, sides=11), **P, **N)
    c.add("leaf", leaf(h + (0.0, 0.130, 0.080), h + (0.110, 0.340, 0.130), 0.080, LEAF, bow=0.03, face=(0.1, 0.1, 1)), block([tuple(h + (0.0, 0.120, 0.085)) + (0.012,), tuple(h + (0.060, 0.240, 0.128)) + (0.008,), tuple(h + (0.095, 0.305, 0.138)) + (0.004,)], 0xD8F0A0, up=(0, 0, 1), sides=4), **{**P, "rough": 0.02}, follow=(tuple(h + (0, 0.13, 0.08)), 0.3, 0.2))
    # a fat, banded tail
    T = [(0.08, 0.180, -0.220, 0.076), (0.230, 0.200, -0.340, 0.120), (0.390, 0.300, -0.330, 0.128), (0.480, 0.450, -0.260, 0.090), (0.500, 0.550, -0.220, 0.030)]; f = dict(follow=((0.08, 0.18, -0.22), 0.7, 0.12))
    for i, col in enumerate((FUR, MASK, FUR, MASK)): c.add(f"tail {i}", block(T[i:i + 2], shades(col), up=(0, 0, 1), sides=7, cap=(0.2, 0.2)), **H, **f)
