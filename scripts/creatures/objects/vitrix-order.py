"""Wrong Order: nobody ordered this. Back to the kitchen."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; S = [(0, 0x5A6AA8), (0.5, 0xB8C8E8), (1, 0xFFFFFF)]
    # a plate with a fish that's as surprised as the guest, under a raised cover
    c.add("plate", turned([(0.26, 0.0), (0.32, 0.02), (0.52, 0.09), (0.52, 0.115), (0.34, 0.07), (0.05, 0.065)], color=[(0, 0x7A9AD8), (0.5, 0xE8F4FF), (0.62, 0x4A8AE8), (0.7, 0xF4FAFF), (1, 0xD8E8F8)], sides=12), mat="ceramic", rough=0)
    c.add("fish", stone([(0.03, -0.30), (0.12, -0.18), (0.17, 0.0), (0.14, 0.15), (0.06, 0.24)], (-0.01, 0.22, 0.05), (1, 0.05, 0.1), [(0, 0x2A6AC8), (0.5, 0x5AB8F0), (1, 0xB8F0FF)], cuts=20, seed=4, wide=(1, 0.75)), mat="hide", rough=0)
    c.add("fins", plate([(-0.26, 0.21, 0.03), (-0.36, 0.30, 0.02), (-0.44, 0.40, 0.0)], 0.07, 0.022, 0x3A8AE0, outline="petal"), plate([(-0.26, 0.20, 0.03), (-0.37, 0.17, 0.03), (-0.45, 0.10, 0.03)], 0.06, 0.022, 0x3A8AE0, outline="petal"), plate([(-0.08, 0.37, 0.03), (0.0, 0.45, 0.02), (0.02, 0.50, 0.0)], 0.07, 0.022, 0x3A8AE0, outline="petal"), mat="painted", rough=0)
    c.add("eye", ball((0.11, 0.270, 0.165), (0.10, 0.11, 0.05), 0xFFFFFF, turn=(0, 0.25, 0), n=9), ball((0.118, 0.268, 0.190), (0.050, 0.060, 0.03), INK, n=8), ball((0.215, 0.205, 0.140), (0.06, 0.07, 0.05), 0x5A1A3A, turn=(0, 0.6, 0), n=8), mat="ceramic", rough=0)
    c.add("garnish", [leaf((x, 0.09, z), (x + dx, 0.15, z + dz), 0.05, 0x4AC8A0) for x, z, dx, dz in ((0.28, 0.20, 0.14, 0.04), (0.28, 0.20, 0.06, 0.13), (-0.25, 0.24, -0.12, 0.07))], ball((0.27, 0.12, 0.20), 0.08, 0xFF6A7A, n=8), mat="painted", rough=0.02)
    T = lambda m: m.turn(0, 0, 0.30, about=(0, 0.6, 0)); c.add("cover", T(turned([(0.40, 0.60), (0.43, 0.61), (0.42, 0.66), (0.33, 0.86), (0.16, 0.97), (0.04, 1.00)], color=S, sides=12)), T(ball((0, 1.04, 0), 0.12, 0xFFD890, n=8)), mat="metal", rough=0, finish=dict(gloss=0.6))
    # the big X on it
    c.add("cross", [block([(-0.24 * s + 0.52, 0.32 + 0.0, 0.26, 0.040), (0.24 * s + 0.52, 0.80, 0.26, 0.040)], [(0, 0xE83A5A), (0.5, 0xFF6A80), (1, 0xE83A5A)], up=(0, 0, 1), sides=5) for s in (-0.8, 0.8)], mat="glow", glow=0.25, rough=0)
