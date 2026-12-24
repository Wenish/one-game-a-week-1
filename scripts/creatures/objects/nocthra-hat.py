"""Witch Hat: with a patch, a buckle, and something that lives under the brim."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; H = [(0, 0x2A1450), (0.5, 0x5A34A0), (1, 0x9A74E0)]
    # a wide, bent brim and a cone that has folded over
    n = 14; A = np.arange(n) * TAU / n; brim = lambda a, r, d=0.0: vec([np.sin(a) * r, 0.26 + 0.075 * np.sin(2 * a + 0.6) * (r / 0.66) ** 2 - 0.02 * r + d, np.cos(a) * r * 0.86])
    c.add("brim", [sheet([brim(a, 0.24), brim(a, 0.66), brim(a + TAU / n, 0.66), brim(a + TAU / n, 0.24)], [(0, 0x3E2280), (1, 0x7A54C8)], 0.05) for a in A], mat="hide", rough=0); c.add("hem", block([(*brim(a, 0.665), 0.026) for a in np.append(A, [0, TAU / n])], 0xC87AE8, up=(0, 1, 0), sides=5), mat="painted", rough=0)
    c.add("cone", block([(0, 0.24, 0, 0.315, 0.28), (0.01, 0.46, 0, 0.255, 0.23), (0.03, 0.68, 0.0, 0.185, 0.17), (0.0, 0.88, 0.0, 0.125, 0.115)], H, up=(0, 0, 1), sides=9, cap=(0, 0.2)), block([(0.0, 0.86, 0.0, 0.130, 0.12), (0.11, 1.03, 0.02, 0.095, 0.09), (0.28, 1.09, 0.04, 0.062, 0.06), (0.42, 0.99, 0.06, 0.018, 0.018)], [(0, 0x5A34A0), (1, 0xB890F0)], up=(0, 0, 1), sides=8, cap=(0.4, 0.2)), mat="hide", rough=0.04)
    c.add("band", block([(0, 0.315, 0, 0.312, 0.277), (0.004, 0.405, 0, 0.288, 0.256)], [(0, 0xC82A80), (1, 0xFF7AC0)], up=(0, 0, 1), sides=9, cap=(0, 0)), mat="painted", rough=0); c.add("buckle", [block([(x0, y0, 0.300, 0.020), (x1, y1, 0.300, 0.020)], 0xFFD070, up=(0, 0, 1), sides=5) for x0, y0, x1, y1 in ((-0.09, 0.30, 0.09, 0.30), (0.09, 0.30, 0.09, 0.43), (0.09, 0.43, -0.09, 0.43), (-0.09, 0.43, -0.09, 0.30))], mat="metal", rough=0)
    c.add("patch", sheet([(0.05, 0.60, 0.215), (0.17, 0.58, 0.185), (0.15, 0.72, 0.150), (0.04, 0.73, 0.180)], [(0, 0xE8A040), (1, 0xFFD890)], 0.03), mat="painted", rough=0); c.add("star", ball((0.44, 0.93, 0.065), 0.04, 0xFFD070, n=6), [crystal((0.45, 0.86, 0.07), (0.45 + np.sin(a) * 0.085, 0.86 + np.cos(a) * 0.085, 0.07), 0.024, [(0, 0xFFFFE0), (1, 0xFFD060)], sides=4) for a in np.arange(5) * TAU / 5], mat="glow", glow=0.6, rough=0)
    # eyes in the dark under it, and two small feet
    c.add("dark", turned([(0.30, 0.04), (0.33, 0.12), (0.30, 0.25)], color=[(0, 0x140A28), (1, 0x2A1650)], sides=10, wide=(1, 0.85)), mat="hide", rough=0); c.add("eyes", [ball((s * 0.10, 0.155, 0.275), (0.092, 0.110, 0.04), [(0, 0xE8A020), (1, 0xFFF080)], turn=(0, s * 0.25, 0), n=9) for s in (-1, 1)], mat="eye", glow=0.55); c.add("pupils", [ball((s * 0.098, 0.150, 0.298), (0.034, 0.074, 0.02), INK, turn=(0, s * 0.25, 0), n=7) for s in (-1, 1)], mat="ceramic", rough=0)
    c.add("feet", [block([(s * 0.13, 0.035, 0.20, 0.070, 0.035), (s * 0.14, 0.035, 0.33, 0.075, 0.033)], 0x2A1650, sides=6) for s in (-1, 1)], mat="hide", rough=0)
