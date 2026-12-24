"""Cabbage Rabbit: a hare hiding in a head of cabbage. The ears give it away."""
from kit.anatomy import *

OUTER, MID, HEART, FUR = 0x2E8A5E, 0x6CBC5A, 0xD4EC98, 0xE4D4D8

def build(c):
    # leaves in three rings: dark and open outside, pale and closed inside. They leave a door in front
    def ring(name, n, r0, r1, y0, y1, w, cols, off, skip=0.0, cup=0.35, sway=0.04):
        L = []
        for i in range(n):
            a = i * TAU / n + off; d = abs((a + np.pi) % TAU - np.pi)
            if d < skip: continue
            q = vec([np.sin(a), 0, np.cos(a)]); L.append(plate([tuple(q * r0 + (0, y0, 0)), tuple(q * r1 + (0, y0 + (y1 - y0) * 0.45, 0)), tuple(q * (r1 * 1.04) + (0, y1, 0))], w, 0.030, cols, face=tuple(-q + (0, 0.3, 0)), outline=[(0, 0.45), (0.35, 0.95), (0.68, 1), (0.92, 0.62), (1, 0.30)], cup=cup))
        c.add(name, L, mat="painted", follow=((0, 0, 0), 1.2, sway), finish=dict(cells=0.12))
        if name == "outer": c.add("veins", [plate([tuple(vec([np.sin(a), 0, np.cos(a)]) * r1 * k + (0, y, 0)) for k, y in ((0.98, 0.14), (1.06, y0 + (y1 - y0) * 0.5), (1.05, y1 * 0.94))], 0.022, 0.012, 0xC8E89C, face=(np.sin(a), 0, np.cos(a)), outline="blade") for a in np.arange(n) * TAU / n + off], mat="painted")
    c.add("base", stone([(0.12, 0.0), (0.25, 0.06), (0.31, 0.20), (0.27, 0.36)], color=[(0, dark(OUTER)), (1, MID)], cuts=16, seed=2), mat="hide", rough=0)
    ring("outer", 6, 0.16, 0.435, 0.05, 0.45, 0.255, [(0, 0xC8E89C), (0.25, OUTER), (0.8, 0x3E9E66), (1, 0x7AC87A)], 0.52, cup=0.30, sway=0.06)
    ring("middle", 6, 0.18, 0.365, 0.12, 0.64, 0.225, [(0, HEART), (0.4, MID), (1, 0xA8DC78)], 0.0, skip=0.4)
    ring("inner", 5, 0.16, 0.285, 0.20, 0.80, 0.200, [(0, HEART), (0.5, 0xA8DC78), (1, 0xE8F8B8)], np.pi, skip=0.9)
    # the hare
    c.add("body", stone([(0.17, 0.18), (0.21, 0.30), (0.17, 0.48), (0.10, 0.56)], (0, 0, 0.03), color=shades(FUR), cuts=14, seed=7), mat="hide", rough=0)
    c.add("head", stone([(0.11, -0.17), (0.195, -0.07), (0.205, 0.04), (0.14, 0.16)], (0, 0.690, 0.110), (0, 1, 0.08), [(0, 0xA890A8), (0.4, FUR), (1, 0xFFF4F0)], cuts=20, seed=10, wide=(1.05, 0.95), flats=[((s * 0.11, 0.02, 0.165), (s * 0.5, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.120, 0.725, 0.262), 0.098, out=0.50, tall=1.3)
    c.add("cheeks", [rock((s * 0.050, 0.632, 0.285), (0.110, 0.088, 0.085), 0xFFF4F0, seed=3, n=11) for s in (-1, 1)], mat="hide", rough=0)
    c.add("nose", block([(0, 0.678, 0.300, 0.030, 0.020), (0, 0.672, 0.332, 0.018, 0.012)], 0xF08098, sides=5), box((0, 0.575, 0.300), (0.046, 0.052, 0.018), 0xFFFFFF), mat="ceramic", rough=0)
    for s in (-1, 1):
        tip = (s * 0.150, 1.300, 0.02) if s > 0 else (-0.200, 1.120, 0.13); way = dict(follow=((s * 0.08, 0.84, 0.08), 0.6, 0.10), phase=0.15 * s)
        if s > 0: c.add("ear up", ear((0.085, 0.830, 0.080), tip, 0.090, FUR, inside=0xF0909C, face=(0.15, 0.1, 1), thick=0.028, outline=[(0, 0.45), (0.45, 1), (0.8, 0.8), (1, 0.05)]), mat="hide", **way)
        else: c.add("ear down", plate([(-0.085, 0.830, 0.080), (-0.130, 1.03, 0.055), (-0.195, 1.165, 0.080), (-0.285, 1.090, 0.170), (-0.310, 0.985, 0.215)], 0.088, 0.028, [(0, FUR), (0.55, FUR), (0.75, 0xF0909C), (1, 0xE08090)], face=(-0.15, 0.2, 1), outline=[(0, 0.45), (0.35, 0.95), (0.6, 0.9), (0.85, 0.7), (1, 0.05)]), mat="hide", **way)
    c.add("paws", [rock((s * 0.115, 0.455, 0.265), (0.115, 0.090, 0.105), 0xFFF4F0, seed=6, n=11) for s in (-1, 1)], mat="hide", rough=0)
    c.add("feet", [block([(s * 0.150, 0.045, 0.24, 0.070, 0.048), (s * 0.165, 0.050, 0.42, 0.082, 0.052)], shades(FUR), sides=6) for s in (-1, 1)], mat="hide")
