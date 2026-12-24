"""Cold Brew: it has been waiting since yesterday, so you don't have to."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; T = lambda m: m.turn(0, 0, 0.10, about=(0, 0, 0))
    c.add("bottle", T(turned([(0.24, 0.0), (0.275, 0.04), (0.275, 0.62), (0.20, 0.76), (0.115, 0.84), (0.110, 0.98)], (-0.10, 0, 0), color=[(0, 0x2A1428), (0.35, 0x5A2E38), (0.62, 0x8A4E40), (0.74, 0x9AD8F0), (1, 0xE8FCFF)], sides=9)), mat="jelly", rough=0.02)
    c.add("top", T(turned([(0.13, 0.95), (0.145, 0.97), (0.145, 1.06), (0.09, 1.09)], (-0.10, 0, 0), color=[(0, 0x2A5AC8), (1, 0x8AC8FF)], sides=8)), mat="metal", rough=0)
    c.add("label", T(turned([(0.284, 0.18), (0.294, 0.19), (0.294, 0.52), (0.284, 0.53)], (-0.10, 0, 0), color=[(0, 0x3A7AE0), (0.1, 0xE8F8FF), (0.9, 0xE8F8FF), (1, 0x3A7AE0)], sides=9)), mat="painted", rough=0)
    # a snowflake on the label
    c.add("flake", [T(block([(-0.10 - np.cos(a) * 0.115, 0.355 - np.sin(a) * 0.115, 0.306, 0.015), (-0.10 + np.cos(a) * 0.115, 0.355 + np.sin(a) * 0.115, 0.306, 0.015)], 0x3A8AF0, up=(0, 0, 1), sides=4)) for a in np.arange(3) * np.pi / 3 + np.pi / 6], T(ball((-0.10, 0.355, 0.318), 0.055, 0xFFFFFF, n=6)), mat="glow", glow=0.25, rough=0)
    c.add("frost", [T(ball((-0.10 + np.sin(a) * 0.28, y, np.cos(a) * 0.28), s, 0xE8FCFF, n=6)) for a, y, s in ((0.5, 0.60, 0.045), (0.8, 0.10, 0.05), (-0.6, 0.62, 0.04), (0.1, 0.09, 0.045), (-0.9, 0.12, 0.05))], mat="crystal", rough=0)
    # a glass with ice, and cubes that didn't fit
    c.add("glass", turned([(0.13, 0.0), (0.145, 0.02), (0.185, 0.34), (0.165, 0.34), (0.155, 0.28)], (0.36, 0, 0.20), color=[(0, 0x5A2E38), (0.45, 0x9A5E48), (0.7, 0xB8ECFF), (1, 0xF4FEFF)], sides=9), mat="jelly", rough=0)
    c.add("ice", [box((x, y, z), s, [(0, 0x7AC8F4), (1, 0xF4FEFF)], turn=t) for x, y, z, s, t in ((0.31, 0.34, 0.22, 0.13, (0.3, 0.4, 0.2)), (0.42, 0.37, 0.18, 0.12, (0.1, 0.9, 0.5)), (0.08, 0.065, 0.46, 0.13, (0, 0.5, 0)), (-0.46, 0.07, 0.24, 0.14, (0, 0.2, 0)), (0.62, 0.055, 0.36, 0.11, (0, 0.8, 0)))], mat="crystal", rough=0)
    c.add("straw", block([(0.36, 0.10, 0.16, 0.022), (0.47, 0.60, 0.12, 0.022), (0.58, 0.66, 0.12, 0.022)], [(0, 0xF05A8A), (1, 0xFFB0C8)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="ceramic", rough=0)
    c.mark("bottle", [(-0.29, 0.66, 0.16), (-0.33, 0.58, 0.16)], 0.014, 0xFFFFFF, 0.8)
