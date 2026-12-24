"""Grease Fire: a pot that shouldn't have been left alone. Never put water on it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; P = [(0, 0x5A1A28), (0.5, 0xC03A2E), (0.86, 0xFF7A4A), (0.93, 0x4A1420), (1, 0x2A0E1A)]
    c.add("pot", turned([(0.36, 0.08), (0.42, 0.12), (0.45, 0.42), (0.47, 0.46), (0.42, 0.47), (0.40, 0.40)], color=P, sides=11), mat="ceramic", rough=0.03)
    for s in (-1, 1): c.add(f"ear {s}", block([(s * 0.42, 0.36, 0.08, 0.035), (s * 0.58, 0.37, 0.07, 0.035), (s * 0.58, 0.37, -0.07, 0.035), (s * 0.42, 0.36, -0.08, 0.035)], [(0, 0x6A5A80), (0.5, 0xC8B8DC), (1, 0x6A5A80)], sides=6), mat="metal", rough=0)
    c.add("feet", [turned([(0.05, 0), (0.07, 0.12)], (np.sin(a) * 0.3, 0, np.cos(a) * 0.3), color=0x4A3E60, sides=6) for a in (0.7, 2.1, 3.9, 5.5)], mat="metal", rough=0)
    # black grease that ran over the edge, and a fire far too big for the pot
    c.add("grease", ball((0, 0.44, 0), (0.80, 0.08, 0.80), 0x2A1420, n=12), [block([(np.sin(a) * 0.44, 0.47, np.cos(a) * 0.44, 0.055, 0.03), (np.sin(a) * 0.475, 0.40, np.cos(a) * 0.475, 0.055, 0.03), (np.sin(a) * 0.470, 0.40 - h, np.cos(a) * 0.470, 0.045, 0.03)], [(0, 0x4A2430), (1, 0x2A1420)], up=(np.sin(a), 0, np.cos(a)), sides=6) for a, h in ((-0.75, 0.12), (-0.1, 0.20), (0.35, 0.09), (0.95, 0.16))], mat="ceramic", rough=0)
    flame(c, "big", (0, 0.44, 0), 0.94, 0.33, lean=(0.05, 0), seed=11, tongues=6); flame(c, "left", (-0.25, 0.42, 0.10), 0.56, 0.15, lean=(-0.12, 0), seed=5, tongues=3); flame(c, "right", (0.26, 0.42, 0.10), 0.50, 0.15, lean=(0.14, 0), seed=9, tongues=3)
    c.add("lid", turned([(0.34, 0.0), (0.36, 0.02), (0.30, 0.07), (0.08, 0.10), (0.05, 0.13), (0.07, 0.17)], (0.50, 0.14, 0.42), axis=(0.55, 0.55, 0.65), color=P[:3], sides=10), mat="ceramic", rough=0.02)
