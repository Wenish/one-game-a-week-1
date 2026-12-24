"""Empty the Tank: everything that's left, out through one pipe."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; R = [(0, 0x6A1420), (0.5, 0xD0342A), (1, 0xFF8A50)]; M = [(0, 0x5A4A6E), (0.5, 0xB0A4C4), (1, 0xF4ECFF)]
    # a lying barrel on two feet, with a gauge at zero
    c.add("tank", turned([(0.20, -0.42), (0.33, -0.36), (0.36, -0.28), (0.36, 0.22), (0.33, 0.30), (0.20, 0.36)], (-0.18, 0.50, 0), axis=(1, 0, 0), color=R, sides=10), mat="metal", rough=0.02); c.add("hoops", [turned([(0.355, x - 0.03), (0.385, x - 0.02), (0.385, x + 0.02), (0.355, x + 0.03)], (-0.18, 0.50, 0), axis=(1, 0, 0), color=M, sides=10) for x in (-0.22, 0.17)], mat="metal", rough=0)
    c.add("feet", [block([(x, 0.0, z * 1.2, 0.07, 0.05), (x, 0.26, z, 0.06, 0.05)], 0x4A3E60, up=(0, 0, 1), sides=4, cap=(0, 0)) for x in (-0.42, 0.02) for z in (-0.18, 0.18)], mat="metal", rough=0)
    c.add("gauge", turned([(0.165, 0), (0.175, 0.03), (0.150, 0.05)], (-0.20, 0.56, 0.335), axis=(0, 0.12, 1), color=[(0, 0xB87A30), (1, 0xFFD070)], sides=10), ball((-0.20, 0.565, 0.375), (0.28, 0.28, 0.03), 0xFFF4DC, n=12), mat="metal", rough=0); c.add("needle", block([(-0.20, 0.555, 0.396, 0.016), (-0.295, 0.505, 0.396, 0.007)], 0xE0281E, up=(0, 0, 1), sides=4), [ball((-0.20 + np.cos(a) * 0.105, 0.565 + np.sin(a) * 0.105, 0.392), 0.022, 0x5A2A30, n=6) for a in np.linspace(-0.5, 3.64, 6)], mat="ceramic", rough=0)
    c.add("cap", turned([(0.09, 0), (0.09, 0.08), (0.13, 0.08), (0.13, 0.13)], (-0.30, 0.84, 0), color=M, sides=8), mat="metal", rough=0)
    c.add("pipe", block([(0.16, 0.50, 0.0, 0.12), (0.36, 0.52, 0.04, 0.10), (0.46, 0.66, 0.06, 0.10)], M, up=(0, 0, 1), sides=8), turned([(0.10, -0.05), (0.15, 0.02), (0.15, 0.06), (0.11, 0.07)], (0.47, 0.68, 0.06), axis=(0.5, 1, 0.05), color=M, sides=8), mat="metal", rough=0)
    # and out it goes
    flame(c, "blast", (0.49, 0.72, 0.07), 0.66, 0.24, lean=(0.24, 0.04), seed=4, tongues=6, colors=(0xF0502A, 0xFFB040, 0xFFF4C0)); c.add("bolts", [ball((x, y, 0.09), s, 0xFFE48A, n=7) for x, y, s in ((0.32, 1.02, 0.07), (0.90, 1.02, 0.06), (0.84, 0.70, 0.05))], mat="glow", glow=0.6, rough=0)
