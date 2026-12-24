"""Compost: yesterday's coffee is tomorrow's forest. The bin is very proud of it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; W = lambda k: [(0, dark(0xA8744A)), (0.5, (0xA8744A, 0xC08A58, 0x986640)[k % 3]), (1, 0xE8BC84)]
    # a slatted crate with a face on it
    for k, y in enumerate((0.10, 0.27, 0.44)): c.add(f"slats {k}", [box((0, y, s * 0.27), (0.82, 0.135, 0.05), W(k), turn=(0, 0, 0.015 * (1 if k % 2 else -1))) for s in (-1, 1)], [box((s * 0.385, y, 0), (0.05, 0.135, 0.52), W(k + 1)) for s in (-1, 1)], mat="hide", rough=0.02)
    c.add("posts", [box((x * 0.39, 0.28, z * 0.28), (0.085, 0.58, 0.085), [(0, 0x5A3424), (1, 0xC89868)]) for x in (-1, 1) for z in (-1, 1)], box((0, 0.27, 0), (0.72, 0.44, 0.48), 0x3A2420), mat="hide", rough=0.01)
    eyes(c, (0.120, 0.355, 0.300), 0.088, out=0.05, up=0.0); c.add("smile", ball((0, 0.225, 0.300), (0.13, 0.085, 0.03), 0x4A1E20, n=9), mat="ceramic", rough=0)
    # soil, with everything that turns into soil
    c.add("soil", stone([(0.36, 0.0), (0.32, 0.10), (0.18, 0.19), (0.06, 0.21)], (0, 0.50, 0), color=[(0, 0x3A2220), (0.6, 0x6A4230), (1, 0x9A6A44)], cuts=22, seed=5, wide=(1, 0.68)), mat="hide", rough=0.05)
    c.add("peel", [ribbon([(-0.26, 0.60, 0.16), (-0.32, 0.68, 0.22), (-0.42, 0.62, 0.28), (-0.44, 0.46, 0.32)], 0.050, 0.018, [(0, 0xFFF0A0), (1, 0xF4C030)], face=(-0.3, 0.6, 1), few=5), ribbon([(-0.26, 0.60, 0.16), (-0.18, 0.70, 0.22), (-0.12, 0.62, 0.29), (-0.10, 0.50, 0.33)], 0.045, 0.018, [(0, 0xFFF0A0), (1, 0xF4C030)], face=(0.3, 0.6, 1), few=5)], mat="painted", rough=0)
    c.add("core", turned([(0.075, 0.0), (0.040, 0.05), (0.040, 0.10), (0.080, 0.15), (0.05, 0.17)], (0.24, 0.62, 0.14), axis=(0.4, 1, 0.2), color=[(0, 0xE84A3A), (0.35, 0xFFF0C8), (0.65, 0xFFF0C8), (1, 0xE84A3A)], sides=8), rock((0.06, 0.69, 0.16), (0.14, 0.10, 0.10), 0xF4ECDC, seed=2, n=10), mat="hide", rough=0)
    c.add("beans", [ball((x, y, z), (0.075, 0.05, 0.05), 0x5A2E20, turn=(0, x * 9, 0.3), n=7) for x, y, z in ((-0.02, 0.665, 0.20), (0.15, 0.64, 0.22), (-0.30, 0.05, 0.42), (0.34, 0.03, 0.40))], mat="ceramic", rough=0)
    # and out of it, a proud young sprout with a leaf of energy
    c.add("sprout", block([(0.0, 0.66, -0.03, 0.035), (-0.03, 0.88, -0.03, 0.030), (0.02, 1.06, -0.02, 0.022)], [(0, 0x4E8A3A), (1, 0xB8F070)], up=(0, 0, 1), sides=6), leaf((0.01, 1.04, -0.02), (0.34, 1.20, 0.05), 0.125, 0x8ADC58, bow=0.07), leaf((0.01, 1.04, -0.02), (-0.30, 1.24, 0.03), 0.120, 0xA8F070, bow=0.07), mat="painted", rough=0.03)
    c.add("worm", block([(0.30, 0.545, 0.26, 0.035), (0.36, 0.62, 0.32, 0.036), (0.42, 0.56, 0.36, 0.036), (0.45, 0.47, 0.37, 0.026)], [(0, 0xC86A7A), (1, 0xFFB8C0)], up=(0, 0, 1), sides=6), mat="hide", rough=0.03)
