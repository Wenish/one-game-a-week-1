"""Night Echo: a gramophone that plays what is gone."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; W = [(0, 0x3A1E34), (0.5, 0x7A4450), (1, 0xA8685C)]
    c.add("box", box((0, 0.17, 0), (0.62, 0.24, 0.50), W), box((0, 0.045, 0), (0.70, 0.09, 0.58), [(0, 0x2A1430), (1, 0x5A3048)]), box((0, 0.31, 0), (0.67, 0.05, 0.55), 0x8A5058), mat="painted", rough=0.03); c.add("panel", [box((x, 0.17, 0.252), (0.14, 0.13, 0.02), 0xE0A050) for x in (-0.18, 0.0, 0.18)], mat="metal", rough=0.03)
    c.add("record", turned([(0.02, 0), (0.25, 0), (0.25, 0.022), (0.02, 0.024)], (-0.04, 0.345, 0.02), color=[(0, 0x140C24), (1, 0x3A2A5A)], sides=14), turned([(0.02, 0.024), (0.085, 0.024), (0.02, 0.03)], (-0.04, 0.345, 0.02), color=0xD04A9A, sides=9), mat="ceramic", rough=0)
    a = unit(vec([-0.42, 0.38, 0.85])); o = vec([0.12, 0.72, -0.08]); P = [(0, 0x4A2A8A), (0.45, 0x8A54D0), (0.8, 0xD08AF0), (1, 0xFFE0FF)]
    c.add("neck", block([(0.24, 0.35, -0.10, 0.034), (0.31, 0.56, -0.20, 0.036), (0.24, 0.70, -0.20, 0.044), (*o, 0.060)], [(0, 0xB8703A), (1, 0xFFD080)], up=(1, 0, 0), sides=6), mat="metal", rough=0.03)
    x = unit(np.cross([0, 1, 0], a)); y = np.cross(a, x)
    c.add("throat", turned([(0.05, 0), (0.085, 0.12), (0.16, 0.26), (0.25, 0.34)], o, a, P, sides=9), mat="ceramic", rough=0.03)
    c.add("horn", [plate([o + a * 0.20 + (x * np.cos(t) + y * np.sin(t)) * 0.13, o + a * 0.36 + (x * np.cos(t) + y * np.sin(t)) * 0.27, o + a * 0.42 + (x * np.cos(t) + y * np.sin(t)) * 0.47], 0.155, 0.022, P, face=a - (x * np.cos(t) + y * np.sin(t)) * 0.5, outline=[(0, 0.42), (0.5, 0.80), (0.85, 1), (1, 0.70)], cup=0.15) for t in np.arange(9) * TAU / 9], mat="ceramic", rough=0.03)
    c.add("dark", turned([(0.02, 0.30), (0.20, 0.33), (0.02, 0.31)], o, a, 0x1A0C34, sides=9), mat="hide", rough=0)
    # the last one who was played
    g = o + a * 0.40; c.add("echo", block([(*(g - a * 0.10), 0.075), (*(g + a * 0.02), 0.125, 0.12), (*(g + a * 0.12), 0.08)], [(0, 0x8A6AF0), (1, 0xF4ECFF)], sides=8), mat="jelly", glow=0.3, rough=0.04)
    for s in (-1, 1): c.add(f"eye {s}", ball(g + a * 0.115 + x * s * 0.042 + y * 0.02, (0.040, 0.055, 0.04), 0x1A1030, n=7), mat="ceramic", rough=0)
    c.add("crank", block([(0.34, 0.17, 0.0, 0.020), (0.44, 0.17, 0.0, 0.020), (0.44, 0.28, 0.0, 0.020), (0.51, 0.28, 0.0, 0.026)], 0xF0B060, up=(0, 0, 1), sides=5), mat="metal", rough=0)
