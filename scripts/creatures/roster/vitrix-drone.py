"""Nebula Drone: a small star fighter that flies itself. It has one big lens to look through and a turbine on each side."""
from kit.anatomy import *

DEEP, HULL, PALE, TRIM, PINK = 0x34367E, 0x6A7CD8, 0xC8D6FA, 0xE0A860, 0xF06AC8

def build(c):
    c.slant = 0; K = [(0, DEEP), (0.45, HULL), (1, PALE)]; T = lambda m: m.turn(-0.10, 0, 0.10, about=(0, 0.62, 0))
    # a stout pod, pale on top, with a cap over the lens and a fin on its back
    c.add("hull", T(block([(0, 0.66, -0.50, 0.110, 0.100), (0, 0.66, -0.30, 0.215, 0.190), (0, 0.64, 0.00, 0.270, 0.245), (0, 0.62, 0.24, 0.235, 0.215), (0, 0.61, 0.36, 0.175, 0.165)], K, sides=8)), mat="metal", rough=0.04)
    c.add("cap", T(plate([(0, 0.850, -0.12), (0, 0.862, 0.14), (0, 0.815, 0.40)], 0.215, 0.050, [(0, 0x5A66C4), (1, PALE)], face=(0, 1, 0.15), outline=[(0, 0.55), (0.55, 1), (1, 0.62)])), mat="metal", rough=0.03)
    c.add("fin", T(plate([(0, 0.84, -0.16), (0, 1.02, -0.32), (0, 1.22, -0.56)], 0.150, 0.050, [(0, HULL), (0.6, PALE), (1, PINK)], face=(1, 0, 0), outline=[(0, 1), (0.5, 0.75), (1, 0.12)])), mat="metal", rough=0.03)
    c.add("lens ring", T(turned([(0.150, -0.02), (0.205, 0.00), (0.210, 0.06), (0.165, 0.085), (0.150, 0.03)], (0, 0.61, 0.35), (0, -0.04, 1), [(0, dark(TRIM)), (0.6, TRIM), (1, 0xFFD89A)], sides=12)), mat="metal", rough=0.02)
    c.add("lens", T(ball((0, 0.608, 0.385), (0.300, 0.300, 0.130), [(0, 0x1E4AB0), (0.5, 0x4CC8F0), (1, 0xD8FCFF)], n=12)), mat="eye", glow=0.35); c.add("pupil", T(ball((0, 0.600, 0.440), (0.130, 0.145, 0.050), INK, n=10)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25)); c.add("spark", T(ball((0.045, 0.655, 0.462), (0.052, 0.058, 0.022), 0xF4F0FF, n=7)), mat="eye", glow=0.6)
    for s in (-1, 1):
        e = vec([s * 0.400, 0.62, -0.10])
        c.add(f"strut {s}", T(block([(s * 0.20, 0.64, -0.08, 0.070, 0.085), (s * 0.32, 0.63, -0.09, 0.060, 0.075)], DEEP, up=(0, 0, 1), sides=6)), mat="metal", rough=0.03)
        c.add(f"turbine {s}", T(turned([(0.075, 0.215), (0.120, 0.235), (0.165, 0.190), (0.180, 0.04), (0.150, -0.16), (0.105, -0.235), (0.085, -0.16)], e, (0, 0, 1), [(0, 0x24265E), (0.20, TRIM), (0.30, HULL), (0.62, PALE), (0.78, DEEP), (1, PINK)], sides=10)), mat="metal", rough=0.03)
        c.add(f"hub {s}", T(ball(e + (0, 0, 0.20), (0.150, 0.150, 0.075), [(0, 0x8A3AE0), (0.6, PINK), (1, 0xFFE0FF)], n=8)), mat="glow", glow=0.42, rough=0)
        c.add(f"jet {s}", T(block([(*(e + (0, 0, -0.19)), 0.090), (*(e + (0, 0, -0.32)), 0.085), (*(e + (0, 0.02, -0.62)), 0.006)], [(0, 0xFFF0FF), (0.35, 0xF07AF0), (1, 0x8A3AE0)], sides=6)), mat="glow", glow=0.45, rough=0.05, follow=(tuple(e), 0.6, 0.10))
        c.add(f"wing {s}", T(plate([(s * 0.52, 0.64, -0.06), (s * 0.65, 0.77, -0.12), (s * 0.72, 1.02, -0.30)], 0.185, 0.050, [(0, DEEP), (0.45, HULL), (0.75, PALE), (1, PINK)], face=(s * -0.5, 1, 0.2), outline=[(0, 0.9), (0.45, 0.85), (1, 0.12)])), mat="metal", rough=0.03, follow=((0, 0.6, 0), 0.8, 0.03))
        # the claws it lands on, tucked under
        c.add(f"claw {s}", T(block([(s * 0.13, 0.46, 0.06, 0.050), (s * 0.24, 0.34, 0.12, 0.042), (s * 0.20, 0.17, 0.18, 0.014)], [(0, DEEP), (0.6, TRIM), (1, 0xFFE0B0)], up=(0, 0, 1), sides=5)), mat="metal", rough=0.03)
    c.add("claw back", T(block([(0, 0.47, -0.22, 0.050), (0, 0.33, -0.32, 0.042), (0, 0.17, -0.27, 0.014)], [(0, DEEP), (0.6, TRIM), (1, 0xFFE0B0)], up=(1, 0, 0), sides=5)), mat="metal", rough=0.03)
