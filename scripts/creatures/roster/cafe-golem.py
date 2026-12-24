"""Astro Golem: an old boulder from the asteroid belt, with a violet reactor where the heart is."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; G = [(0, 0x2E2A5A), (0.5, 0x6A649C), (1, 0xB0A8D0)]; L = [(0, 0x4A4678), (0.5, 0x8A82B0), (1, 0xD8CCE4)]; P = [(0, 0xB02AC0), (0.5, 0xF06AF0), (1, 0xFFE0FF)]
    c.add("body", stone([(0.12, -0.42), (0.36, -0.30), (0.475, -0.02), (0.40, 0.26), (0.18, 0.42)], (0, 0.60, 0), (0, 1, 0.18), G, cuts=26, wide=(1.05, 0.95), seed=33), mat="hide", rough=0, finish=dict(crack=0.7))
    c.add("back", [rock((x, y, z), s, L, seed=i + 4, n=13) for i, (x, y, z, s) in enumerate(((-0.24, 0.92, -0.12, (0.34, 0.26, 0.34)), (0.22, 0.95, -0.16, (0.36, 0.26, 0.34)), (0.0, 0.78, -0.36, (0.42, 0.40, 0.28)), (-0.38, 0.62, -0.18, (0.24, 0.36, 0.34)), (0.40, 0.60, -0.16, (0.22, 0.36, 0.34))))], mat="hide", rough=0, finish=dict(crack=0.6))
    # the reactor
    c.add("housing", turned([(0.255, -0.06), (0.270, 0.03), (0.225, 0.07), (0.190, 0.03), (0.175, -0.02)], (0, 0.56, 0.405), (0, 0.04, 1), [(0, 0x1E1838), (0.5, 0x5A4A8A), (0.8, 0x2A1E4A), (1, 0x120A24)], sides=10), mat="metal", rough=0.04); c.add("reactor", crystal((0, 0.565, 0.30), (0, 0.575, 0.53), 0.150, P, sides=8, shoulder=0.72, narrow=0.9, seed=2), mat="crystal", glow=0.55, rough=0)
    # a head like a small mountain with two peaks
    c.add("head", stone([(0.14, -0.13), (0.235, -0.03), (0.225, 0.08), (0.10, 0.16)], (0, 1.075, 0.115), (0, 1, 0), L, cuts=20, wide=(1.1, 0.95), seed=9, flats=[((s * 0.10, 0.0, 0.19), (s * 0.30, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0, finish=dict(crack=0.5)); c.add("peaks", crystal((-0.12, 1.12, 0.06), (-0.22, 1.43, 0.00), 0.105, L, sides=5, seed=3, shoulder=0.3), crystal((0.13, 1.12, 0.06), (0.24, 1.34, 0.02), 0.085, L, sides=5, seed=6, shoulder=0.3), mat="hide", rough=0)
    eyes(c, (0.105, 1.075, 0.300), 0.082, out=0.28, up=0.05, tall=0.95, iris=0x7AE8FF, glow=0.6); c.add("jaw", block([(-0.13, 0.975, 0.255, 0.045, 0.05), (0, 0.955, 0.315, 0.055, 0.055), (0.13, 0.975, 0.255, 0.045, 0.05)], G, up=(0, 0, 1), sides=6), mat="hide", rough=0.05)
    for s in (-1, 1):
        w = dict(follow=((s * 0.42, 0.85, 0), 0.8, 0.05), phase=0.2 * (s > 0)); c.add(f"shoulder {s}", rock((s * 0.475, 0.80, 0.03), (0.32, 0.30, 0.32), L, seed=14 + s, n=14), mat="hide", rough=0, **w); c.add(f"arm {s}", rock((s * 0.60, 0.54, 0.10), (0.24, 0.32, 0.25), G, seed=17 + s, n=13), mat="hide", rough=0, **w); c.add(f"fist {s}", rock((s * 0.62, 0.27, 0.19), (0.35, 0.32, 0.35), L, seed=20 + s, n=15), mat="hide", rough=0, **w); c.add(f"seam {s}", ball((s * 0.565, 0.685, 0.11), (0.09, 0.05, 0.09), 0xF080F0, n=7), mat="glow", glow=0.5, rough=0, **w)
        c.add(f"leg {s}", rock((s * 0.23, 0.13, 0.05), (0.33, 0.28, 0.38), G, seed=25 + s, n=15), mat="hide", rough=0)
    c.add("veins", [block([(*p, 0.013), (*q, 0.007)], 0xF080F0, up=(0, 0, 1), sides=4) for p, q in (((-0.20, 0.76, 0.375), (-0.28, 0.86, 0.29)), ((0.20, 0.74, 0.385), (0.30, 0.82, 0.29)), ((0.19, 0.38, 0.405), (0.28, 0.28, 0.335)))], mat="glow", glow=0.4, rough=0)
