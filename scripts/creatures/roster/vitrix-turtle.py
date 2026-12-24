"""Prism Turtle: a stubborn little turtle that grew cut crystals instead of a shell."""
from kit.anatomy import *

SKIN, DEEP, PALE, VIOLET, ICE, PINK = 0x3C94A0, 0x24486C, 0xA8E4D0, 0x7C5CE8, 0x7CDCFF, 0xE88CE0

def build(c):
    c.slant = 0.4
    c.add("belly", stone([(0.24, 0.0), (0.345, 0.06), (0.350, 0.13), (0.29, 0.18)], (0, 0.16, -0.05), color=[(0, dark(PALE)), (0.5, 0xB8C8A8), (1, 0xE8E0C0)], cuts=16, wide=(0.92, 1.08), seed=2), mat="hide", rough=0)
    c.add("rim", [rock((np.sin(a) * 0.330, 0.315, np.cos(a) * 0.385 - 0.05), (0.175, 0.115, 0.175), [(0, DEEP), (1, 0x5C6CD8)], seed=i + 3, n=12) for i, a in enumerate(np.arange(10) * TAU / 10 + 0.31)], mat="crystal", finish=dict(clear=0.1))
    # the shell: one big gem, and smaller ones that lean away from it
    gem = lambda x, z, tip, w, col, seed, y=0.30: crystal((x * 0.55, y, z * 0.55 - 0.05), tip, w, [(0, dark(col)), (0.55, col), (0.85, light(col, 0.35)), (1, 0xF4F0FF)], sides=6, shoulder=0.62, seed=seed, narrow=0.8)
    c.add("gem", gem(0, 0, (0.03, 0.965, -0.13), 0.205, VIOLET, 5), mat="crystal", glow=[(0, 0), (0.6, 0.04), (1, 0.16)])
    c.add("gems", gem(0.30, 0.10, (0.345, 0.690, 0.060), 0.135, ICE, 1), gem(-0.30, 0.06, (-0.370, 0.740, 0.02), 0.140, 0x5C9CF8, 2), gem(0.22, -0.34, (0.285, 0.735, -0.36), 0.135, PINK, 3), gem(-0.20, -0.36, (-0.230, 0.660, -0.42), 0.130, ICE, 4), gem(0.0, 0.32, (0.02, 0.620, 0.245), 0.125, PINK, 6), mat="crystal", glow=[(0, 0), (0.6, 0.04), (1, 0.12)])
    # head on a thick neck, looking up at you
    c.add("neck", block([(0, 0.265, 0.22, 0.105, 0.095), (0, 0.330, 0.38, 0.092, 0.088), (0, 0.400, 0.46, 0.095, 0.090)], [(0, DEEP), (1, SKIN)], sides=7), mat="hide")
    c.add("head", stone([(0.080, -0.150), (0.165, -0.08), (0.192, 0.02), (0.160, 0.11), (0.075, 0.165)], (0, 0.470, 0.510), (0, 1, 0.05), [(0, 0x2C6C80), (0.5, SKIN), (1, 0x64C0B4)], cuts=22, wide=(1.0, 1.04), seed=7, flats=[((s * 0.115, 0.025, 0.145), (s * 0.55, 0.12, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("beak", block([(0, 0.440, 0.640, 0.095, 0.058), (0, 0.432, 0.705, 0.066, 0.044), (0, 0.415, 0.738, 0.022, 0.020)], [(0, SKIN), (1, PALE)], sides=6), mat="hide", rough=0.04)
    eyes(c, (0.120, 0.510, 0.640), 0.094, out=0.55, up=0.10)
    for s in (-1, 1):
        c.add(f"front leg {s}", block([(s * 0.235, 0.24, 0.17, 0.090), (s * 0.360, 0.17, 0.27, 0.088), (s * 0.385, 0.055, 0.31, 0.098, 0.090)], [(0, DEEP), (0.6, SKIN), (1, PALE)], up=(0, 0, 1), sides=7, cap=(0.2, 0)), mat="hide", rough=0.05)
        c.add(f"back leg {s}", block([(s * 0.220, 0.22, -0.27, 0.090), (s * 0.315, 0.14, -0.39, 0.085), (s * 0.325, 0.050, -0.41, 0.094, 0.086)], [(0, DEEP), (0.6, SKIN), (1, PALE)], up=(0, 0, 1), sides=7, cap=(0.2, 0)), mat="hide", rough=0.05)
        c.add(f"freckles {s}", [ball((s * x, y, z), (0.032, 0.026, 0.014), PALE, turn=(0, s * 0.8, 0), n=6) for x, y, z in ((0.155, 0.430, 0.610), (0.178, 0.462, 0.570))], mat="painted", rough=0)
    c.add("tail", horn([(0, 0.24, -0.40), (0.02, 0.18, -0.52), (0.03, 0.17, -0.61)], 0.060, SKIN), mat="hide", follow=((0, 0.24, -0.4), 0.3, 0.2))
    c.mark("gem", [(0.095, 0.75, 0.02), (0.105, 0.60, 0.04)], 0.016, 0xFFFFFF, 0.8)
