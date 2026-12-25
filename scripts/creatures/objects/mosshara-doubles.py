"""Seedling Doubles: one of them is real and the other two are leaves. Even they aren't sure which."""
from kit.anatomy import *

def sprout(c, i, x, z, k, real):
    """A small ninja of seed and leaf; the copies come out of a puff of leaves and still have leaf for skin."""
    S = lambda m: m.scale(k).move(x, 0.10, z); A, B, C = (0x4A7A3E, 0x7AB858, 0xC8E888) if real else (0x3A8A7A, 0x6AD0A8, 0xD0FFE0); g = dict(glow=0.16) if not real else {}
    c.add(f"body {i}", S(stone([(0.110, 0.05), (0.160, 0.12), (0.140, 0.25), (0.080, 0.34)], (0, 0, 0), color=[(0, A), (1, B)], cuts=16, seed=4)), *[S(block([(s * 0.065, 0.090, 0.0, 0.050), (s * 0.090, 0.028, 0.060, 0.050, 0.034)], A, sides=6)) for s in (-1, 1)], mat="hide", rough=0, **g)
    c.add(f"head {i}", S(stone([(0.120, -0.150), (0.225, -0.05), (0.225, 0.05), (0.110, 0.165)], (0, 0.480, 0.010), color=[(0, A), (0.5, B), (1, C)], cuts=22, seed=9, wide=(1.05, 0.95), flats=[((s * 0.090, -0.01, 0.185), (s * 0.3, 0, 1)) for s in (-1, 1)])), mat="hide", rough=0, **g); c.add(f"band {i}", S(block([(0, 0.530, 0.012, 0.236, 0.216), (0, 0.585, 0.010, 0.212, 0.194)], [(0, 0xB83A40), (1, 0xE86058)], up=(0, 0, 1), sides=10, cap=(0, 0))), *[S(ribbon([(0.02, 0.555, -0.180), (0.15 + d, 0.590, -0.260), (0.28 + d, 0.500 + d, -0.320)], 0.036, 0.016, 0xE86058, face=(0, 1, -0.3), few=4)) for d in (0, 0.06)], S(plate([(-0.075, 0.558, 0.205), (0, 0.560, 0.228), (0.075, 0.558, 0.205)], 0.030, 0.022, 0xD8E8D8, face=(0, 0.1, 1), outline="slab")), mat="painted", rough=0.02)
    for s in (-1, 1): c.add(f"eye {i} {s}", S(ball((s * 0.092, 0.462, 0.212), (0.066, 0.088, 0.042), INK, turn=(0, s * 0.3, 0), n=8)), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0, light=0.25)); c.add(f"spark {i} {s}", S(ball((s * 0.092 + 0.012, 0.484, 0.234), (0.024, 0.028, 0.012), 0xFFFFFF, n=6)), mat="eye", glow=0.7)
    c.add(f"leaves {i}", *[S(leaf((0, 0.630, 0), (s * 0.170, 0.790 + 0.03 * s, 0.02), 0.068, 0x8AD458 if real else 0x8AF0C0, bow=0.04, face=(0, 0.3, 1))) for s in (-1, 1)], S(block([(0, 0.610, 0, 0.022), (0, 0.670, 0, 0.018)], A, up=(0, 0, 1), sides=5)), mat="painted", rough=0.02, **g)
    # hands folded into the sign that does it
    c.add(f"hands {i}", *[S(block([(s * 0.130, 0.270, 0.020, 0.044), (s * 0.170, 0.200, 0.120, 0.038), (s * 0.025, 0.245, 0.205, 0.034)], [(0, A), (1, B)], sides=6)) for s in (-1, 1)], S(block([(0, 0.255, 0.205, 0.028), (0, 0.335, 0.210, 0.018)], C, up=(0, 0, 1), sides=5)), mat="hide", rough=0, **g)

def build(c):
    c.slant = 0.4; c.add("ground", stone([(0.34, -0.06), (0.62, -0.01), (0.58, 0.04), (0.40, 0.070)], (0, 0.075, 0), color=[(0, 0x3A2C3C), (0.6, 0x5A4A48), (1, 0x8ABA58)], cuts=26, seed=3, wide=(1.0, 0.62)), mat="hide", rough=0)
    sprout(c, 0, 0.0, 0.140, 1.15, True); sprout(c, 1, -0.430, -0.100, 0.90, False); sprout(c, 2, 0.430, -0.100, 0.90, False)
    c.add("puff", [leaf((s * 0.430 + np.sin(a) * 0.200, 0.330 + np.cos(a) * 0.250, -0.180), (s * 0.430 + np.sin(a + 0.35) * 0.370, 0.360 + np.cos(a + 0.35) * 0.440, -0.150), 0.052, 0x7ACC52 if (i % 2) else 0xB0F0A0, face=(0.2, 0.2, 1)) for s in (-1, 1) for i, a in enumerate(np.arange(-1.6, 1.61, 0.53))], mat="painted", rough=0.02, glow=0.08)
