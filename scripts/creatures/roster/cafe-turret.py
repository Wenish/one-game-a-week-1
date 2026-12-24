"""Tea Turret: a teapot from the café's back room, taught to aim."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; C = [(0, 0x9A7060), (0.4, 0xE0C4A8), (1, 0xFFF0DC)]; B = [(0, 0x6A3428), (0.5, 0xC87A3C), (1, 0xFFC880)]; K = [(0, 0x2A1C38), (1, 0x7A5A78)]; H = dict(follow=((0, 0.45, 0), 0.8, 0.06))
    c.add("body", turned([(0.20, 0.50), (0.32, 0.58), (0.36, 0.74), (0.33, 0.90), (0.24, 0.98)], color=C, sides=10), mat="ceramic", rough=0.04, **H); c.add("belt", turned([(0.345, 0.60), (0.375, 0.63), (0.380, 0.69), (0.355, 0.71)], color=B, sides=10), turned([(0.26, 0.955), (0.285, 0.975), (0.27, 1.01), (0.14, 1.07), (0.06, 1.09)], color=B, sides=10), ball((0, 1.125, 0), 0.105, 0xFFC880, n=8), mat="metal", rough=0.03, **H)
    c.add("rim", turned([(0.170, 0), (0.185, 0.03), (0.180, 0.09), (0.145, 0.10), (0.135, 0.05)], (0, 0.79, 0.265), (0, 0.04, 1), B, sides=10), mat="metal", rough=0.03, **H); c.add("lens", ball((0, 0.793, 0.330), (0.275, 0.275, 0.08), [(0, 0x1E5AD0), (0.5, 0x4AB8F8), (1, 0xE8FFFF)], n=11), mat="eye", glow=0.4, **H); c.add("pupil", ball((0, 0.793, 0.360), (0.105, 0.105, 0.04), 0x141038, n=8), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0), **H)
    # spout and handle are its guns
    for s in (-1, 1): c.add(f"spout {s}", block([(s * 0.32, 0.72, 0.03, 0.075), (s * 0.45, 0.72, 0.13, 0.062), (s * 0.49, 0.78, 0.30, 0.052), (s * 0.49, 0.79, 0.44, 0.058)], C, sides=7, cap=(0, 0)), mat="ceramic", rough=0.04, **H); c.add(f"muzzle {s}", turned([(0.062, -0.02), (0.080, 0.02), (0.072, 0.05), (0.045, 0.045), (0.038, 0.0)], (s * 0.49, 0.79, 0.44), (0, 0.06, 1), [(0, 0x8A4A30), (0.6, 0xFFC880), (1, 0x2A1220)], sides=8), mat="metal", rough=0.03, **H)
    c.add("neck", turned([(0.10, 0.36), (0.15, 0.40), (0.13, 0.46), (0.19, 0.51)], color=K, sides=8), mat="metal", rough=0.03); c.add("base", turned([(0.16, 0.16), (0.25, 0.20), (0.27, 0.30), (0.18, 0.37)], color=C, sides=8), mat="ceramic", rough=0.04); c.add("lamp", box((0, 0.265, 0.262), (0.11, 0.09, 0.04), 0x7AF0F8), mat="glow", glow=0.6, rough=0)
    for i, a in enumerate((0.9, -0.9, np.pi)):
        d = vec([np.sin(a), 0, np.cos(a)]); c.add(f"leg {i}", block([(*(d * 0.20 + (0, 0.25, 0)), 0.055), (*(d * 0.40 + (0, 0.30, 0)), 0.050), (*(d * 0.50 + (0, 0.14, 0)), 0.046)], B, up=(0, 1, 0), sides=6), mat="metal", rough=0.03); c.add(f"foot {i}", rock(d * 0.53 + (0, 0.085, 0), (0.24, 0.17, 0.24), C, seed=i + 6, n=14), mat="ceramic", rough=0)
    c.mark("body", [(-0.24, 0.92, 0.17), (-0.29, 0.80, 0.18)], 0.018, 0xFFFFFF, 0.9)
