"""Sprinkler Axolotl: a pink axolotl whose frilly gills are watering can roses, with a can for a rucksack."""
from kit.anatomy import *

PINK, PALE, TEAL, GILL = 0xE88A98, 0xF8C8C0, 0x2E8E86, 0xC0406C

def build(c):
    c.slant = 0.6
    c.add("body", block([(0, 0.27, -0.26, 0.120, 0.110), (0, 0.33, -0.10, 0.185, 0.165), (0, 0.38, 0.08, 0.180, 0.165), (0, 0.46, 0.18, 0.120, 0.120)], shades(PINK), sides=8), mat="hide")
    c.add("belly", block([(0, 0.24, -0.16, 0.12, 0.06), (0, 0.27, 0.10, 0.13, 0.08), (0, 0.38, 0.22, 0.09, 0.06)], PALE, sides=6), mat="hide")
    # a head like a wide loaf
    c.add("head", block([(0, 0.62, 0.035, 0.170, 0.120), (0, 0.63, 0.155, 0.290, 0.180), (0, 0.60, 0.310, 0.270, 0.155), (0, 0.57, 0.405, 0.170, 0.095)], [(0, dark(PINK)), (0.45, PINK), (1, PALE)], sides=9, cap=(0.4, 0.2)), mat="hide", rough=0.06)
    eyes(c, (0.205, 0.655, 0.330), 0.092, out=0.65, tall=1.1)
    c.add("mouth", block([(-0.120, 0.545, 0.412, 0.008), (-0.06, 0.515, 0.430, 0.013), (0.0, 0.508, 0.436, 0.014), (0.06, 0.515, 0.430, 0.013), (0.120, 0.545, 0.412, 0.008)], 0x5A1838, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.235, 0.565, 0.320), (0.070, 0.045, 0.026), 0xF0607C, turn=(0, s * 0.9, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    # six gills, each a pipe that ends in a rose with holes
    for s in (-1, 1):
        for i, (dy, r, up) in enumerate(((0.10, 0.34, 0.75), (0.02, 0.36, 0.22), (-0.06, 0.29, -0.28))):
            a = vec([s * 0.215, 0.655 + dy, 0.095]); d = unit(vec([s, up, -0.30])); q = a + d * r * 0.72; way = dict(follow=(tuple(a), 0.5, 0.12), phase=0.12 * i + 0.1 * s)
            c.add(f"gill {s} {i}", block([(*a, 0.042), (*(a + d * r * 0.40 + (0, 0.015, 0)), 0.032), (*q, 0.036)], [(0, PINK), (1, GILL)], up=(0, 0, 1), sides=5), turned([(0.036, 0), (0.078, 0.070), (0.082, 0.088), (0.02, 0.108)], tuple(q), tuple(d), [(0, GILL), (0.6, 0xF07090), (0.8, 0xFFC0B8), (1, 0xFFE0CC)], sides=7), mat="hide", rough=0.04, **way)
            c.add(f"holes {s} {i}", [ball(tuple(q + d * 0.102 + (vec([0, np.sin(t), np.cos(t)]) - d * (d @ vec([0, np.sin(t), np.cos(t)]))) * 0.042), 0.022, 0x5A1838, n=5) for t in np.arange(3) * TAU / 3], mat="ceramic", rough=0, **way)
    c.add("fin", plate([(0, 0.80, 0.17), (0, 0.835, 0.06), (0, 0.72, -0.05)], 0.05, 0.02, [(0, PINK), (1, GILL)], face=(1, 0, 0), outline="scale"), mat="painted")
    for s in (-1, 1):
        c.add(f"front leg {s}", leg((s * 0.150, 0.34, 0.12), (s * 0.255, 0.20, 0.17), (s * 0.240, 0.050, 0.19), 0.066, PINK), [horn([(s * 0.240, 0.045, 0.19), (s * 0.240 + np.sin(a) * 0.06, 0.035, 0.19 + np.cos(a) * 0.06), (s * 0.240 + np.sin(a) * 0.115, 0.012, 0.19 + np.cos(a) * 0.115)], 0.034, GILL, tip=0xF07090) for a in (-0.7, 0.0, 0.7)], mat="hide")
        c.add(f"back leg {s}", leg((s * 0.140, 0.27, -0.18), (s * 0.270, 0.18, -0.17), (s * 0.265, 0.050, -0.15), 0.072, PINK), [horn([(s * 0.265, 0.045, -0.15), (s * 0.265 + np.sin(a) * 0.06, 0.035, -0.15 + np.cos(a) * 0.06), (s * 0.265 + np.sin(a) * 0.115, 0.012, -0.15 + np.cos(a) * 0.115)], 0.034, GILL, tip=0xF07090) for a in (-0.7, 0.0, 0.7)], mat="hide")
    tail = dict(follow=((0, 0.27, -0.26), 0.6, 0.25))
    c.add("tail", block([(0, 0.27, -0.24, 0.095, 0.095), (0.05, 0.23, -0.42, 0.060, 0.075), (0.16, 0.26, -0.58, 0.032, 0.055), (0.27, 0.34, -0.66, 0.008, 0.012)], shades(PINK), sides=6), plate([(0.0, 0.36, -0.24), (0.06, 0.38, -0.42), (0.17, 0.40, -0.58), (0.30, 0.42, -0.68)], 0.075, 0.016, [(0, PINK), (1, GILL)], face=(1, 0, 0.35), outline="feather"), mat="hide", **tail)
    # the can on its back
    ax = (0, 1, -0.30)
    c.add("can", turned([(0.145, 0.0), (0.155, 0.02), (0.135, 0.22), (0.142, 0.24), (0.110, 0.245), (0.10, 0.20)], (0, 0.50, -0.15), ax, [(0, dark(TEAL)), (0.4, TEAL), (0.8, 0x5AC0AC), (0.9, dark(TEAL)), (1, 0x143040)], sides=9), block([(0.0, 0.72, -0.13, 0.024), (0, 0.90, -0.20, 0.024), (0, 0.84, -0.38, 0.024), (0, 0.60, -0.36, 0.024)], [(0, 0x5AC0AC), (1, TEAL)], up=(1, 0, 0), sides=5), mat="metal", rough=0.04)
    c.add("strap", [block([(s * 0.125, 0.50, -0.05, 0.022), (s * 0.150, 0.505, 0.10, 0.022), (s * 0.150, 0.38, 0.215, 0.022), (s * 0.165, 0.27, 0.06, 0.020)], 0x7A4A30, up=(1, 0, 0), sides=4, cap=(0, 0)) for s in (-1, 1)], mat="hide", rough=0.03)
