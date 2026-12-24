"""Hourglass: whoever wears it is always a grain ahead."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; W = [(0, 0x3A2468), (0.5, 0x5A5AC8), (1, 0xA8B8FF)]; G = [(0, 0xB87A30), (0.6, 0xFFC860), (1, 0xFFF0B8)]; T = lambda m: m.turn(0, 0, 0.14, about=(0, 0.6, 0))
    for y, k in ((0.0, 1), (1.10, -1)): c.add(f"disc {y}", T(turned([(0.38, 0.0), (0.42, 0.03), (0.42, 0.07), (0.34, 0.11)][::k] if k == 1 else [(0.34, -0.01), (0.42, 0.03), (0.42, 0.07), (0.38, 0.10)], (0, y, 0), color=W, sides=10)), mat="hide", rough=0.01)
    c.add("posts", [T(block([(np.sin(a) * 0.34, 0.09, np.cos(a) * 0.34, 0.032), (np.sin(a) * 0.34, 0.50, np.cos(a) * 0.34, 0.024), (np.sin(a) * 0.34, 0.60, np.cos(a) * 0.34, 0.048), (np.sin(a) * 0.34, 0.70, np.cos(a) * 0.34, 0.024), (np.sin(a) * 0.34, 1.11, np.cos(a) * 0.34, 0.032)], G, up=(0, 0, 1), sides=6)) for a in (1.0, 2.6, 4.2, 5.4)], mat="metal", rough=0)
    c.add("lower", T(turned([(0.23, 0.10), (0.27, 0.18), (0.25, 0.32), (0.12, 0.50), (0.035, 0.60)], color=[(0, 0x5AA8F0), (0.6, 0xA8E4FF), (1, 0xF4FEFF)], sides=9)), T(turned([(0.035, 0.60), (0.12, 0.70), (0.25, 0.88), (0.27, 1.02), (0.23, 1.10)], color=[(0, 0xF4FEFF), (0.4, 0xA8E4FF), (1, 0x5AA8F0)], sides=9)), mat="jelly", rough=0, finish=dict(edge=1.0))
    # the sand is stars, and it runs upwards
    c.add("sand", T(turned([(0.278, 0.14), (0.284, 0.18), (0.268, 0.29), (0.20, 0.36)], color=[(0, 0xE88A3A), (1, 0xFFE08A)], sides=9)), T(turned([(0.105, 0.70), (0.262, 0.885), (0.258, 0.93)], color=[(0, 0xFFB850), (1, 0xFFF0A8)], sides=9)), mat="glow", glow=0.25, rough=0)
    for i, (x, y, s) in enumerate(((0.46, 0.88, 0.11), (-0.50, 0.62, 0.09), (0.52, 0.52, 0.07))): c.add(f"star {i}", [crystal((x, y, 0.2), (x + np.sin(a) * s, y + np.cos(a) * s, 0.2), 0.022, 0xFFF4C0, sides=4, seed=k) for k, a in enumerate(np.arange(4) * TAU / 4)], mat="glow", glow=0.7, rough=0)
    c.mark("lower", [(-0.13, 0.98, 0.21), (-0.13, 0.88, 0.20)], 0.016, 0xFFFFFF, 0.8)
