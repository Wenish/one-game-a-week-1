"""Second Wind: a toy pinwheel with sails of cut ice."""
from kit.anatomy import *

def build(c):
    c.slant = 0; m = vec([0, 0.92, 0.0]); n = 6
    for k in range(n):
        a = k * TAU / n + 0.2; d = vec([np.cos(a), np.sin(a), 0]); q = vec([-np.sin(a), np.cos(a), 0]); A = [(0, 0x2A5AC0), (0.5, 0x4AA0EC), (1, 0xA8ECFF)] if k % 2 else [(0, 0x18707E), (0.5, 0x3AC8C4), (1, 0xC4FFF0)]
        c.add(f"sail {k}", plate([m + d * 0.05, m + d * 0.28 + q * 0.02 + (0, 0, 0.03), m + d * 0.52 + q * 0.14 + (0, 0, 0.10)], 0.155, 0.026, A, face=(q[0] * 0.5, q[1] * 0.5, 1), outline=[(0, 0.25), (0.45, 1), (0.8, 0.9), (1, 0.05)], cup=0.6), mat="crystal", glow=0.10, rough=0.03)
        c.add(f"fold {k}", plate([m + d * 0.45 + q * 0.13 + (0, 0, 0.09), m + d * 0.28 + q * 0.14 + (0, 0, 0.13), m + d * 0.05 + (0, 0, 0.10)], 0.060, 0.022, [(0, 0xE8FCFF), (1, 0x7AD8F4)], face=(0, 0, 1), outline=[(0, 0.3), (0.4, 1), (1, 0.25)]), mat="ceramic", rough=0.03)
    c.add("hub", turned([(0.10, 0), (0.10, 0.05), (0.06, 0.09)], m + (0, 0, 0.09), (0, 0, 1), [(0, 0xB8703A), (1, 0xFFD890)], sides=8), mat="metal", rough=0.03)
    c.add("pin", ball(m + (0, 0, 0.19), 0.07, 0xFFF4D0, n=8), mat="eye", glow=0.7)
    c.add("stick", block([(0, 0.94, -0.03, 0.030), (0.01, 0.45, -0.03, 0.032), (0, 0.05, -0.03, 0.034)], [(0, 0xE8DCF0), (0.5, 0xB8A8D4), (1, 0x7A6AA8)], up=(0, 0, 1), sides=6), mat="painted", rough=0.04)
    c.add("stripes", [block([(0.004, y, -0.03, 0.039), (0.004, y + 0.055, -0.03, 0.039)], 0x3A7AD8, up=(0, 0, 1), sides=6, cap=(0, 0)) for y in (0.20, 0.36, 0.52)], mat="painted", rough=0.03)
    c.add("foot", [rock((x, 0.05, z), s, 0x3A4A94, seed=i, n=12) for i, (x, z, s) in enumerate(((0, 0, (0.34, 0.18, 0.28)), (0.15, 0.08, (0.20, 0.13, 0.18)), (-0.16, 0.05, (0.20, 0.14, 0.18))))], mat="hide", rough=0)
