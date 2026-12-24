"""Hot Sauce: a small bottle with a very large opinion."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; T = lambda m: m.turn(0, 0, -0.16, about=(0, 0.1, 0)); R = [(0, 0x7A1420), (0.4, 0xE0301E), (1, 0xFF7A3C)]
    c.add("bottle", T(turned([(0.235, 0.0), (0.270, 0.04), (0.275, 0.56), (0.215, 0.70), (0.095, 0.80), (0.090, 0.93)], color=R, sides=9)), mat="jelly", rough=0.02, glow=0.12)
    c.add("label", T(turned([(0.283, 0.13), (0.293, 0.14), (0.293, 0.50), (0.283, 0.51)], color=[(0, 0xE8B45A), (0.1, 0xFFF0CC), (0.9, 0xFFF0CC), (1, 0xE8B45A)], sides=9)), mat="painted", rough=0)
    c.add("cap", T(turned([(0.115, 0.90), (0.125, 0.93), (0.105, 1.08), (0.050, 1.10), (0.028, 1.24)], color=[(0, 0x1E6A3A), (0.6, 0x3EAA4E), (1, 0xA8E878)], sides=8)), mat="ceramic", rough=0.03)
    # the face on the label: it's hot in there
    eyes(c, (0.095, 0.375, 0.300), 0.078, out=0.15, up=0.0, tall=1.2); c.add("mouth", ball((0.012, 0.255, 0.302), (0.130, 0.095, 0.03), [(0, 0xFF7A4A), (0.5, 0x5A1020), (1, 0x2A0A14)], n=9), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.170 + 0.01, 0.290, 0.265), (0.070, 0.045, 0.03), 0xFF8A5A, turn=(0, s * 0.5, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    # a drop on its way out, and what happened to the last ones
    c.add("drops", [turned([(0.02, 0.10), (0.052, 0.02), (0.045, -0.04), (0.02, -0.06)], q, axis=a, color=[(0, 0xFFE088), (1, 0xF0401E)], sides=7) for q, a in (((0.31, 1.27, 0.05), (-0.5, 0.8, 0)), ((0.46, 1.05, 0.10), (-0.15, 1, 0)))], mat="glow", glow=0.35, rough=0)
    flame(c, "fire a", (0.45, 0.03, 0.12), 0.46, 0.13, lean=(0.03, 0), seed=3, tongues=4); flame(c, "fire b", (-0.43, 0.03, 0.16), 0.30, 0.10, lean=(-0.03, 0), seed=8, tongues=3)
    c.add("pepper", block([(-0.18, 0.055, 0.42, 0.020), (-0.02, 0.055, 0.44, 0.052), (0.13, 0.060, 0.42, 0.045), (0.24, 0.085, 0.36, 0.008)], [(0, 0x9A1A20), (0.5, 0xF0402A), (1, 0xFF9A5A)], sides=6), block([(-0.17, 0.055, 0.42, 0.028), (-0.26, 0.085, 0.42, 0.014)], 0x4EA83E, sides=5), mat="ceramic", rough=0.03)
