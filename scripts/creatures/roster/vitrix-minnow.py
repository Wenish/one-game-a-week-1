"""Snapshot Minnow: a little fish that is an old camera. One flash, and it's on the other moon."""
from kit.anatomy import *

BODY, SKIN, SILVER, DARK, FIN = 0x2E7CC0, 0x24407C, 0xB4C4E0, 0x2A2450, 0x5CD0E8

def build(c):
    c.slant = 0.5
    up = dict(ground=False)
    # leather camera body, narrowing into a fish behind
    c.add("body", block([(0, 0.56, 0.15, 0.285, 0.205), (0, 0.56, -0.02, 0.292, 0.215), (0, 0.565, -0.20, 0.215, 0.180), (0, 0.575, -0.36, 0.110, 0.115), (0, 0.585, -0.44, 0.060, 0.080)], [(0, BODY), (0.4, BODY), (1, 0x5CB4E4)], sides=8, cap=(0.15, 0)), mat="hide", rough=0.03, **up)
    c.add("plate", block([(0, 0.720, 0.165, 0.268, 0.070), (0, 0.722, -0.03, 0.272, 0.072)], [(0, SILVER), (1, 0x8090C0)], sides=8, cap=(0.1, 0.1)), mat="metal", rough=0.02, **up)
    c.add("belt", block([(0, 0.385, 0.150, 0.215, 0.045), (0, 0.385, -0.03, 0.220, 0.045)], [(0, SILVER), (1, 0x8090C0)], sides=8, cap=(0.1, 0.1)), mat="metal", rough=0.02, **up)
    # one enormous eye
    c.add("barrel", turned([(0.200, 0), (0.215, 0.020), (0.215, 0.075), (0.192, 0.085), (0.192, 0.135), (0.208, 0.145), (0.208, 0.205), (0.180, 0.215), (0.160, 0.17)], (0, 0.555, 0.13), (0, 0.04, 1), [(0, DARK), (0.25, 0x4A4488), (0.45, SILVER), (0.8, 0xE4ECFA), (0.9, 0x8090C0), (1, 0x120C28)], sides=12), mat="metal", rough=0.02, **up)
    c.add("lens", ball((0, 0.562, 0.290), (0.330, 0.330, 0.120), [(0, 0x3AA4E8), (0.4, 0x6CD8F8), (0.7, 0xC8F8FF), (1, 0x8C7CF0)], n=12), mat="eye", glow=0.24, **up); c.add("pupil", ball((0.012, 0.566, 0.338), (0.140, 0.150, 0.050), INK, n=9), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.2), **up); c.add("spark", ball((0.045, 0.605, 0.362), (0.046, 0.050, 0.020), 0xFFFFFF, n=6), mat="eye", glow=0.7, **up)
    # flash, shutter and a dial, where other fish have a back fin
    c.add("flash", block([(0, 0.79, 0.05, 0.075), (0, 0.835, 0.05, 0.050)], DARK, up=(0, 0, 1), sides=6, cap=(0, 0)), block([(0, 0.875, -0.010, 0.140, 0.075), (0, 0.880, 0.100, 0.155, 0.088)], [(0, 0x5868A8), (1, SILVER)], sides=6, cap=(0, 0)), mat="metal", rough=0.02, **up); c.add("flash light", block([(0, 0.880, 0.095, 0.128, 0.066), (0, 0.880, 0.120, 0.118, 0.058)], [(0, 0xFFE8B0), (1, 0xFFFAE8)], sides=6, cap=(0, 0)), mat="glow", glow=0.45, rough=0, **up)
    c.add("shutter", turned([(0.042, 0), (0.042, 0.035), (0.030, 0.045)], (-0.185, 0.775, 0.05), color=[(0, 0xA83058), (1, 0xF06890)], sides=7), mat="ceramic", rough=0, **up); c.add("dial", turned([(0.058, 0), (0.058, 0.040), (0.046, 0.046)], (0.185, 0.772, 0.03), color=[(0, DARK), (1, SILVER)], sides=8), mat="metal", rough=0, **up)
    # fins and tail
    for s in (-1, 1): c.add(f"fin {s}", [plate([(s * 0.265, 0.52, 0.00), (s * (0.40 - 0.02 * k), 0.50 - 0.05 * k, -0.06), (s * (0.525 - 0.05 * k), 0.50 - 0.14 * k, -0.14)], 0.072, 0.020, [(0, SKIN), (0.5, 0x3CA4D8), (1, FIN)], face=(0, 0.3, 1), outline=[(0, 0.4), (0.6, 1), (1, 0.4)]) for k in (0, 1)], mat="painted", rough=0.04, follow=((s * 0.26, 0.5, 0), 0.4, 0.3), phase=0.2 * s, **up)
    c.add("tail", [plate([(0, 0.585, -0.42), (s * 0.03, 0.585 + s * 0.12, -0.55), (s * 0.05, 0.590 + s * 0.27, -0.64)], 0.095, 0.022, [(0, SKIN), (0.5, 0x3CA4D8), (1, FIN)], face=(1, 0, 0.3), outline=[(0, 0.5), (0.6, 1), (1, 0.3)]) for s in (-1, 1)], mat="painted", rough=0.04, follow=((0, 0.58, -0.35), 0.4, 0.35), **up)
    c.add("strap", block([(-0.285, 0.68, -0.02, 0.018), (-0.37, 0.50, 0.03, 0.017), (-0.33, 0.27, 0.10, 0.017), (-0.16, 0.13, 0.14, 0.018), (0.05, 0.11, 0.14, 0.018), (0.25, 0.20, 0.11, 0.017), (0.36, 0.42, 0.04, 0.017), (0.285, 0.68, -0.02, 0.018)], [(0, 0x8A3A5C), (0.5, 0xE07898), (1, 0x8A3A5C)], up=(0, 0, 1), sides=4), mat="hide", rough=0.02, follow=((0, 0.6, 0), 0.6, 0.25), **up)
    c.mark("lens", [(-0.115, 0.63, 0.33), (-0.085, 0.665, 0.33)], 0.018, 0xFFFFFF, 0.9)
