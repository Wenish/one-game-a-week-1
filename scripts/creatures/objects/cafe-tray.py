"""Serving Tray: it carries cups all day. Today it stops a meteor."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; S = [(0, 0x6A6088), (0.5, 0xB8B0D0), (1, 0xFFFFFF)]; q = vec([0.04, 0.60, 0.05]); d = unit(vec([-0.12, 0.10, 1]))
    c.add("tray", turned([(0.46, -0.05), (0.53, -0.02), (0.55, 0.04), (0.50, 0.05), (0.46, 0.01)], q, axis=d, color=[(0, 0x5A4A78), (0.4, 0xE8A848), (0.7, 0xFFE4A0), (1, 0xC88840)], sides=14), mat="metal", rough=0, finish=dict(gloss=0.5)); c.add("face", turned([(0.47, 0.0), (0.30, 0.012), (0.10, 0.016)], q, axis=d, color=[(0, 0x8A80B0), (0.5, 0xC8C0E0), (1, 0xF4F0FF)], sides=14), mat="metal", rough=0, finish=dict(gloss=0.7))
    # what hit it: a dent with rays, and the meteor in pieces
    h = q + (0.10, 0.12, 0.05); c.add("dent", [block([(*(h + vec([np.cos(a), np.sin(a), 0]) * r0), 0.016), (*(h + vec([np.cos(a), np.sin(a), 0.0]) * r1), 0.005)], 0xFFC060, up=(0, 0, 1), sides=4) for a, r0, r1 in [(a, 0.12, 0.24 if i % 2 else 0.31) for i, a in enumerate(np.arange(9) * TAU / 9)]], mat="glow", glow=0.5, rough=0)
    c.add("meteor", [rock(tuple(h + vec(o)), s, [(0, 0x4A2438), (0.6, 0xA85A48), (1, 0xFFA05A)], seed=i, n=13) for i, (o, s) in enumerate((((0.02, 0.02, 0.14), 0.23), ((0.24, 0.13, 0.24), 0.12), ((-0.17, 0.19, 0.22), 0.10), ((0.20, -0.14, 0.25), 0.09), ((-0.13, -0.13, 0.22), 0.07)))], mat="hide", rough=0, glow=0.08)
    # behind it a little cup is quite safe
    c.add("arm", block([(-0.52, 0.10, 0.0, 0.08), (-0.40, 0.34, -0.02, 0.075), (-0.24, 0.48, -0.03, 0.07)], [(0, 0x3A2448), (0.7, 0x5A3A6A), (1, 0xFFFFFF)], up=(0, 0, 1), sides=7), mat="hide", rough=0.02)
    cup(c, (-0.46, 0.0, 0.34), 0.165, 0.25, 0xE8604A, sides=9, handle=-1); c.add("cup eyes", [ball((-0.46 + s * 0.055, 0.145, 0.480), (0.042, 0.055, 0.03), INK, n=7) for s in (-1, 1)], ball((-0.46, 0.09, 0.468), (0.05, 0.03, 0.02), 0x5A1420, n=7), mat="ceramic", rough=0)
    c.add("cloth", plate([(-0.20, 0.42, 0.10), (-0.17, 0.26, 0.17), (-0.20, 0.10, 0.19)], 0.10, 0.02, [(0, 0xFFFFFF), (0.75, 0xF4F0FF), (0.8, 0xE8604A), (0.9, 0xF4F0FF)], outline="slab"), mat="painted", rough=0); c.mark("face", [(-0.25, 0.86, 0.10), (-0.31, 0.70, 0.08), (-0.32, 0.52, 0.09)], 0.030, 0xFFFFFF, 0.85)
