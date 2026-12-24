"""Mushroom Queen: her cap is her crown, her gown is made of gills, and her staff glows in the dark."""
from kit.anatomy import *

CAPC, STEM, GILL, GLOW = 0xC0304C, 0xF0DCC8, 0xD898A8, 0x7AF0C0

def build(c):
    # the gown: three tiers of gills, each a frilled bell
    for i, (y, h, r0, r1, cols) in enumerate(((0.0, 0.30, 0.215, 0.375, (0x7A3058, 0xB85078, 0xF0A0A8)), (0.20, 0.24, 0.165, 0.290, (0x8A3860, 0xD06A88, 0xFFC0B8)), (0.36, 0.18, 0.115, 0.205, (0x9A4068, 0xE88A98, 0xFFD8C8)))):
        n = 11 - i * 2; c.add(f"tier {i}", [plate([(np.sin(a) * r0, y + h, np.cos(a) * r0), (np.sin(a) * (r0 * 0.45 + r1 * 0.55), y + h * 0.55, np.cos(a) * (r0 * 0.45 + r1 * 0.55)), (np.sin(a) * r1, y + 0.012 + 0.018 * (k % 2), np.cos(a) * r1)], r1 * 0.335, 0.034, [(0, cols[0]), (0.55, cols[1]), (1, cols[2])], face=(np.sin(a), 0.5, np.cos(a)), outline=[(0, 0.55), (0.5, 0.85), (0.92, 1), (1, 0.7)], cup=-0.25) for k, a in enumerate(np.arange(n) * TAU / n + 0.2 * i)], turned([(r0 * 0.9, h * 0.98), (r0 * 0.98, h), (r1 * 0.82, 0.04), (0.02, 0.03)], (0, y, 0), color=cols[0], sides=9), mat="painted", rough=0.03, follow=((0, y + h, 0), 0.8, 0.06), phase=0.12 * i)
    c.add("waist", block([(0, 0.46, 0, 0.110, 0.095), (0, 0.55, 0, 0.082, 0.072), (0, 0.67, 0.0, 0.120, 0.098), (0, 0.735, 0.0, 0.070, 0.062)], [(0, 0xC890A0), (0.4, STEM), (1, 0xFFF0E0)], up=(0, 0, 1), sides=8), mat="hide")
    c.add("collar", [plate([(np.sin(a) * 0.080, 0.715, np.cos(a) * 0.070), (np.sin(a) * 0.165, 0.725, np.cos(a) * 0.150), (np.sin(a) * 0.235, 0.755, np.cos(a) * 0.215)], 0.062, 0.018, [(0, 0xD06A88), (1, 0xFFD8C8)], face=(-np.sin(a), 1, -np.cos(a)), outline="scale") for a in np.linspace(1.0, TAU - 1.0, 8)], mat="painted")
    # face: pale, calm, with two big dark eyes
    c.add("head", stone([(0.085, -0.155), (0.165, -0.08), (0.185, 0.03), (0.15, 0.13)], (0, 0.885, 0.015), color=[(0, 0xF0D0C4), (0.4, 0xFFF0E0), (1, 0xFFFAF0)], cuts=20, seed=19, wide=(1.05, 0.95), flats=[((s * 0.09, 0.0, 0.155), (s * 0.35, 0.02, 1)) for s in (-1, 1)]), mat="hide", rough=0, finish=dict(cavity=0.4))
    eyes(c, (0.090, 0.890, 0.180), 0.092, out=0.32, tall=1.45)
    c.add("lashes", [block([(s * 0.128, 0.930, 0.178, 0.008), (s * 0.165, 0.952, 0.150, 0.007), (s * 0.185, 0.978, 0.130, 0.004)], 0x2A1430, up=(0, 0, 1), sides=4) for s in (-1, 1)], ball((0, 0.798, 0.166), (0.046, 0.030, 0.022), 0xC8405C, n=7), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.135, 0.828, 0.148), (0.050, 0.034, 0.018), 0xF09098, turn=(0, s * 0.6, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    # the cap: broad, uneven, with gills under it and lights on it
    A, ax = (0, 1.000, -0.010), (-0.06, 1, 0.02); way = dict(follow=((0, 0.95, 0), 0.8, 0.03))
    c.add("gills", turned([(0.120, -0.02), (0.340, 0.035), (0.365, 0.050), (0.02, 0.09)], A, ax, [(0, 0xB87088), (0.6, 0xF0B8B0), (1, 0xC87890)], sides=14), [plate([(np.sin(a) * 0.150, 0.985, np.cos(a) * 0.150), (np.sin(a) * 0.24, 1.000, np.cos(a) * 0.24), (np.sin(a) * 0.345, 1.030, np.cos(a) * 0.345)], 0.020, 0.012, 0xFFD8C8, face=(np.cos(a), 0, -np.sin(a)), outline="blade") for a in np.arange(12) * TAU / 12], mat="painted", rough=0, **way)
    c.add("cap", stone([(0.375, 0.035), (0.410, 0.070), (0.375, 0.170), (0.255, 0.290), (0.09, 0.365)], A, ax, [(0, 0x6A1840), (0.35, CAPC), (1, 0xF06A5C)], cuts=26, seed=23, uneven=0.07), mat="ceramic", rough=0, **way)
    P = lambda a, h, r: tuple(vec(A) + (np.sin(a) * r, h, np.cos(a) * r))
    c.add("spots", [turned([(k, -0.030), (k * 0.92, 0.012), (k * 0.6, 0.022)], P(a, h, r), (np.sin(a) * v, 1 - v * 0.4, np.cos(a) * v), [(0, 0x3AA088), (0.5, GLOW), (1, 0xE8FFF0)], sides=7) for a, h, r, k, v in ((0.30, 0.165, 0.355, 0.070, 1.0), (-0.55, 0.225, 0.300, 0.056, 0.9), (1.35, 0.205, 0.320, 0.058, 0.9), (-1.50, 0.150, 0.365, 0.064, 1.1), (2.4, 0.180, 0.345, 0.066, 1.0), (3.6, 0.200, 0.325, 0.060, 0.9), (0.6, 0.310, 0.190, 0.046, 0.5))], mat="glow", glow=0.42, rough=0, **way)
    # a crown of small gold mushrooms
    c.add("crown", turned([(0.105, 0.335), (0.120, 0.345), (0.116, 0.385), (0.098, 0.385)], A, ax, [(0, 0xA8702C), (1, 0xFFE090)], sides=9), [block([P(a, 0.37, 0.108) + (0.016,), P(a, 0.395 + 0.02 * (i % 2), 0.122) + (0.012,)], 0xF0B848, up=(0, 0, 1), sides=5) for i, a in enumerate(np.arange(5) * TAU / 5)], [turned([(0.034, 0), (0.038, 0.010), (0.020, 0.034), (0.004, 0.040)], P(a, 0.385 + 0.02 * (i % 2), 0.122), (np.sin(a) * 0.2, 1, np.cos(a) * 0.2), [(0, 0xC88A30), (1, 0xFFF0B0)], sides=6) for i, a in enumerate(np.arange(5) * TAU / 5)], mat="metal", rough=0, **way)
    # one arm on the staff, one hand out, granting an audience
    c.add("arm 1", block([(0.115, 0.675, 0, 0.040), (0.225, 0.560, 0.05, 0.034), (0.330, 0.590, 0.150, 0.028)], [(0, STEM), (1, 0xFFF0E0)], up=(0, 0, 1), sides=6), rock((0.345, 0.600, 0.165), 0.078, 0xFFF0E0, seed=4, n=11), mat="hide")
    c.add("arm -1", block([(-0.115, 0.675, 0, 0.040), (-0.245, 0.555, 0.04, 0.034), (-0.350, 0.620, 0.170, 0.028)], [(0, STEM), (1, 0xFFF0E0)], up=(0, 0, 1), sides=6), rock((-0.365, 0.630, 0.185), 0.080, 0xFFF0E0, seed=5, n=11), mat="hide")
    x, z = -0.375, 0.200; c.add("staff", block([(x, 0.0, z, 0.018), (x + 0.012, 0.35, z, 0.022), (x - 0.006, 0.70, z, 0.020), (x + 0.010, 0.915, z, 0.020)], [(0, 0x7A5A68), (1, STEM)], up=(0, 0, 1), sides=5, cap=(0, 0)), mat="hide", rough=0.08)
    c.add("lamp", turned([(0.025, 0.885), (0.105, 0.890), (0.112, 0.910), (0.070, 0.985), (0.016, 1.025)], (x + 0.010, 0, z), color=[(0, 0x2E8A78), (0.4, GLOW), (1, 0xF0FFF4)], sides=8), turned([(0.018, 0.720), (0.050, 0.724), (0.052, 0.735), (0.012, 0.775)], (x + 0.028, 0, z + 0.03), color=[(0, 0x2E8A78), (1, GLOW)], sides=7), mat="glow", glow=0.5, rough=0.05)
