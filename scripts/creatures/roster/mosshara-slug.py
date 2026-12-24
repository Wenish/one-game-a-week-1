"""Blossom Slug: a sea slug dressed for spring. Its back is a row of petals, and its feelers are two buds."""
from kit.anatomy import *

PLUM, CREAM, ROSE, GOLD = 0x7E4A8C, 0xFFE4DC, 0xF0688C, 0xFFC458

def build(c):
    c.slant = 0.4
    # the tail lies flat, the front rises up to look around
    c.add("body", block([(-0.14, 0.060, -0.62, 0.030, 0.030), (-0.06, 0.120, -0.42, 0.130, 0.105), (0, 0.170, -0.14, 0.200, 0.160), (0.02, 0.230, 0.12, 0.195, 0.185), (0.01, 0.400, 0.27, 0.170, 0.170), (0, 0.600, 0.325, 0.185, 0.165), (0, 0.720, 0.300, 0.110, 0.100)], [(0, dark(PLUM)), (0.5, PLUM), (1, 0x9A62A4)], sides=8, cap=(0, 0.3)), mat="hide", rough=0.07)
    c.add("belly", block([(0.02, 0.13, 0.260, 0.120, 0.080), (0.02, 0.27, 0.335, 0.125, 0.085), (0.01, 0.40, 0.405, 0.110, 0.080), (0, 0.47, 0.420, 0.070, 0.060)], [(0, 0xE0A8B4), (0.4, CREAM), (1, CREAM)], up=(0, 0, 1), sides=6), mat="hide", rough=0.03, finish=dict(cavity=0.5))
    rim = [(-0.14, -0.60, 0.05), (-0.05, -0.42, 0.15), (0, -0.16, 0.22), (0.02, 0.08, 0.215)]
    c.add("frill", [plate([(x + s * w * 0.75, 0.085, z), (x + s * (w + 0.065), 0.075, z - 0.01), (x + s * (w + 0.125), 0.028, z - 0.03)], 0.115, 0.024, [(0, PLUM), (0.6, ROSE), (1, GOLD)], face=(0, 1, 0), outline="petal") for x, z, w in rim[1:] for s in (-1, 1)], mat="painted", follow=((0, 0.1, 0), 0.6, 0.06))
    eyes(c, (0.105, 0.620, 0.448), 0.100, out=0.40)
    c.add("mouth", block([(-0.050, 0.515, 0.480, 0.009), (0.0, 0.492, 0.492, 0.015), (0.050, 0.515, 0.480, 0.009)], 0x3A1430, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.150, 0.535, 0.425), (0.060, 0.042, 0.024), 0xF08CA0, turn=(0, s * 0.7, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1): c.add(f"feeler {s}", block([(s * 0.080, 0.700, 0.300, 0.036), (s * 0.135, 0.850, 0.320, 0.028), (s * 0.165, 0.930, 0.330, 0.062), (s * 0.185, 1.010, 0.335, 0.066), (s * 0.200, 1.100, 0.335, 0.008)], [(0, PLUM), (0.45, 0x9A62A4), (0.55, ROSE), (1, GOLD)], up=(0, 0, 1), sides=6), mat="painted", follow=((s * 0.08, 0.7, 0.3), 0.4, 0.14), phase=0.2 * s)
    # petals along the back, biggest in the middle, each row pointing outwards
    for i, (x, y, z, r) in enumerate(((0.01, 0.50, 0.130, 0.30), (0.01, 0.35, -0.03, 0.42), (-0.02, 0.28, -0.24, 0.38), (-0.06, 0.20, -0.42, 0.26))):
        P = [plate([(x + np.sin(a) * 0.03, y - 0.03, z), (x + np.sin(a) * r * 0.62, y + np.cos(a) * r * 0.62, z - 0.06), (x + np.sin(a) * r * 0.95, y + np.cos(a) * r, z - 0.15)], r * 0.38, 0.028, [(0, 0x8A2A5C), (0.45, ROSE), (1, 0xFFC4C4)], face=(-np.sin(a) * 0.5, 0.4, 1), outline="petal", cup=0.25) for a in ((-1.05, -0.36, 0.36, 1.05) if i in (1, 2) else (-0.7, 0.0, 0.7))]
        c.add(f"petals {i}", P, mat="painted", follow=((x, y, z), 0.5, 0.10), phase=0.12 * i)
    c.mark("body", [(0.17, 0.42, 0.36), (0.18, 0.56, 0.40), (0.15, 0.68, 0.38)], 0.014, 0xD8A8D8, 0.7)
