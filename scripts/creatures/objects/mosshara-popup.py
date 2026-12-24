"""Surprise Sprout: the ground opens, and somebody small says hello."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; G = 0x7CC850
    # a hole with clods thrown up around it
    c.add("mound", turned([(0.56, 0.0), (0.44, 0.13), (0.30, 0.17), (0.26, 0.08)], color=[(0, 0x5A8A3A), (0.45, 0x7A5236), (0.8, 0xA8764A), (1, 0x3A2220)], sides=11, wide=(1, 0.85)), mat="hide", rough=0.10); c.add("clods", [rock((x, y, z), s, [(0, 0x4A2E24), (1, 0xA87850)], seed=i, n=11) for i, (x, y, z, s) in enumerate(((-0.42, 0.16, 0.20, 0.16), (0.44, 0.14, 0.18, 0.15), (-0.50, 0.62, 0.05, 0.12), (0.54, 0.56, 0.08, 0.13), (-0.36, 0.92, 0.0, 0.08), (0.40, 0.90, 0.02, 0.09), (0.16, 0.12, 0.42, 0.13)))], mat="hide", rough=0)
    # the thornling: a round bud with arms in the air
    c.add("body", stone([(0.20, 0.0), (0.27, 0.16), (0.29, 0.36), (0.22, 0.56), (0.10, 0.66)], (0, 0.10, 0), color=[(0, dark(G)), (0.5, G), (1, 0xD0F490)], cuts=26, seed=6, flats=[((s * 0.12, 0.38, 0.26), (s * 0.3, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.118, 0.500, 0.268), 0.095, out=0.28, up=0.05); c.add("mouth", block([(-0.075, 0.405, 0.278, 0.013), (-0.035, 0.370, 0.292, 0.016), (0.035, 0.370, 0.292, 0.016), (0.075, 0.405, 0.278, 0.013)], 0x3A1420, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("cheeks", [ball((s * 0.205, 0.410, 0.225), (0.07, 0.045, 0.03), 0xF4A07A, turn=(0, s * 0.6, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1): c.add(f"arm {s}", block([(s * 0.24, 0.40, 0.02, 0.055), (s * 0.38, 0.52, 0.06, 0.048), (s * 0.44, 0.70, 0.08, 0.045)], shades(G), up=(0, 0, 1), sides=6), [leaf((s * 0.44, 0.69, 0.08), (s * 0.44 + dx, 0.69 + dy, 0.10), 0.045, 0x9AE060) for dx, dy in ((-0.11, 0.11), (0.0, 0.17), (0.11, 0.11))], mat="hide", rough=0.02)
    c.add("thorns", [crystal((np.sin(a) * 0.26, y, np.cos(a) * 0.26), (np.sin(a) * 0.36, y + 0.05, np.cos(a) * 0.36), 0.035, [(0, 0x6A9A3A), (1, 0xFFF0B8)], sides=5) for a, y in ((1.15, 0.32), (-1.15, 0.32), (1.9, 0.5), (-1.9, 0.5))], mat="ceramic", rough=0)
    c.add("crown", [leaf((0, 0.74, 0), (np.sin(a) * 0.27, 0.90 + 0.05 * (i % 2), np.cos(a) * 0.20 + 0.02), 0.085, (0x5AAE48, 0x8ADC58)[i % 2], bow=0.05) for i, a in enumerate(np.arange(5) * TAU / 5 + 0.6)], mat="painted", rough=0.02); c.add("bud", ball((0, 0.86, 0.01), (0.15, 0.17, 0.15), [(0, 0xE84A7A), (1, 0xFFB8CC)], n=8), mat="hide", rough=0)
