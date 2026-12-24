"""Echo Chamber: whatever you say in there, it says again."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4
    # a great spiral shell of ice glass that opens to the front
    n = 13; c.add("shell", [turned([(r * 0.70, -0.075), (r, -0.035), (r * 1.02, 0.035), (r * 0.74, 0.08)], (-0.08 + np.cos(a) * w, 0.62 + np.sin(a) * w, -0.12 + 0.02 * i), axis=(-np.sin(a), np.cos(a), 0.10), color=[(0, 0x3A4AC0), (0.5, 0x5AA0F4) if i % 2 else (0.5, 0x7AD0F8), (1, 0xD8F8FF)], sides=9) for i, (a, w, r) in enumerate(zip(np.linspace(6.6, 0.1, n), np.linspace(0.05, 0.36, n), np.linspace(0.075, 0.23, n)))], mat="ceramic", rough=0.02)
    c.add("mouth", turned([(0.20, -0.16), (0.28, -0.02), (0.40, 0.14), (0.42, 0.17), (0.36, 0.17), (0.20, 0.0)], (0.33, 0.50, 0.14), axis=(0.35, -0.15, 1), color=[(0, 0x3A6AD8), (0.35, 0x8AD8FF), (0.6, 0xFFFFFF), (0.72, 0xF4A8D8), (1, 0x5A2A8A)], sides=11), ball((0.35, 0.50, 0.18), (0.42, 0.42, 0.06), 0x2A1450, turn=(0.1, 0.33, 0), n=11), mat="ceramic", rough=0.01)
    c.add("foot", [rock((x, 0.07, z), s, [(0, 0x2A3A8E), (1, 0x8AB8F0)], seed=i, n=12) for i, (x, z, s) in enumerate(((-0.34, 0.02, 0.28), (-0.05, 0.10, 0.30), (0.20, 0.0, 0.24), (-0.18, -0.16, 0.28)))], mat="hide", rough=0)
    # the same star three times, each one further away
    d = unit(vec([0.35, 0.02, 1.0])); q = vec([0.36, 0.51, 0.24])
    for i, (k, s, col) in enumerate(((0.0, 0.10, 0xFFE07A), (0.0, 0, 0), (0.0, 0, 0))[:1]): c.add(f"star {i}", [crystal(q, q + vec([np.sin(a), np.cos(a), 0.05]) * (0.17 if j % 2 == 0 else 0.10), 0.036, [(0, 0xFFFFF0), (1, col)], sides=4, seed=j) for j, a in enumerate(np.arange(8) * TAU / 8)], mat="glow", glow=0.7, rough=0)
    for i, (x, y, s) in enumerate(((-0.52, 1.02, 0.75), (-0.10, 1.20, 0.55), (0.30, 1.16, 0.4))): c.add(f"again {i}", [crystal((x, y, 0.05), vec([x, y, 0.05]) + vec([np.sin(a), np.cos(a), 0.05]) * (0.17 if j % 2 == 0 else 0.10) * s, 0.036 * s, [(0, 0xFFFFF0), (1, 0xFFE07A)], sides=4, seed=j) for j, a in enumerate(np.arange(8) * TAU / 8)], mat="glow", glow=0.7, rough=0)
    c.add("waves", [ring((0.36, 0.51, 0.24), r, w, 0x8AF0FF, face=(0.35, -0.10, 1), n=12, arc=1.5, start=b) for r, w in ((0.50, 0.018), (0.60, 0.014)) for b in (-0.95,)], mat="glow", glow=0.5, rough=0)
