"""Safety Net: woven from vines, tied to two mushrooms. Whoever falls is caught, and gets a leaf to sleep under."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; V = [(0, 0x4E7A3A), (0.5, 0x8ACB54), (1, 0xD0F490)]
    # two tall mushrooms as posts
    for s, col, h in ((-1, 0xE8586A, 1.00), (1, 0xF09A4A, 0.90)):
        x = s * 0.62; c.add(f"stalk {s}", turned([(0.13, 0.0), (0.085, 0.12), (0.075, h - 0.12), (0.10, h)], (x, 0, -0.06), color=[(0, 0xC8A888), (0.5, 0xF4E4CC), (1, 0xFFF8E8)], sides=8), mat="hide", rough=0.03); c.add(f"hat {s}", turned([(0.10, -0.05), (0.27, -0.06), (0.28, 0.0), (0.21, 0.13), (0.08, 0.20)], (x, h, -0.06), axis=(s * 0.12, 1, 0.12), color=[(0, 0xFFE8D0), (0.35, dark(col)), (0.6, col), (1, light(col))], sides=10), mat="hide", rough=0.03)
        c.add(f"dots {s}", [ball((x + s * 0.02 + np.sin(a) * r, h + y, np.cos(a) * r - 0.04), (d, d, 0.03), 0xFFF8E8, turn=(-0.7, a, 0), n=8) for a, r, y, d in ((-0.4, 0.225, 0.09, 0.085), (0.6, 0.215, 0.105, 0.065), (0.1, 0.13, 0.19, 0.06))], mat="painted", rough=0)
    # the net: a grid of vines that hangs between them
    P = lambda u, v: vec([(u - 0.5) * 1.14, 0.66 - np.sin(u * np.pi) * (0.30 + 0.05 * np.sin(v * np.pi)) + (0.10 if v in (0, 1) else 0.0) * 0.5, (v - 0.5) * 0.62 * (0.35 + 0.65 * np.sin(np.clip(u, 0.04, 0.96) * np.pi)) + 0.0])
    U = np.linspace(0, 1, 9); c.add("long", [block([(*P(u, v), 0.026 if v in (0, 1) else 0.018) for u in U], V, sides=5) for v in np.linspace(0, 1, 5)], mat="hide", rough=0.02); c.add("cross", [block([(*P(u, v), 0.018) for v in np.linspace(0, 1, 5)], V, up=(0, 1, 0), sides=5) for u in np.linspace(0.12, 0.88, 7)], mat="hide", rough=0.02)
    c.add("ties", [ring((s * 0.60, 0.67, -0.04), 0.095, 0.030, V, face=(0.15, 1, 0), n=9) for s in (-1, 1)], [leaf((s * 0.56, 0.66, 0.05), (s * 0.44, 0.52, 0.16), 0.055, 0x7ACC52) for s in (-1, 1)], mat="hide", rough=0.02)
    # the one who fell: asleep already, under a leaf
    c.add("sleeper", stone([(0.12, -0.20), (0.21, -0.10), (0.22, 0.06), (0.13, 0.18)], (-0.05, 0.55, 0.02), (1, 0.18, 0), [(0, 0xC8864A), (0.5, 0xF4C078), (1, 0xFFE8B8)], cuts=22, seed=5), mat="hide", rough=0); c.add("blanket", plate([(-0.32, 0.60, 0.06), (-0.10, 0.80, 0.03), (0.09, 0.78, 0.02)], 0.25, 0.025, [(0, 0x5AAE48), (1, 0xA8E868)], face=(-0.2, 1, 0.35), outline="petal", cup=-0.3), mat="painted", rough=0)
    c.add("ears", [rock((0.115, 0.80 - k * 0.02, z), (0.10, 0.13, 0.08), 0xE0A058, seed=2, n=10) for k, z in enumerate((-0.09, 0.12))], mat="hide", rough=0); c.add("lids", [block([(0.075 + d * 0.085, 0.640, 0.215 - d * 0.04, 0.012), (0.105 + d * 0.085, 0.622, 0.222 - d * 0.045, 0.013), (0.135 + d * 0.085, 0.640, 0.205 - d * 0.05, 0.012)], INK, up=(0, 0, 1), sides=5) for d in (0, 1)], mat="ceramic", rough=0)
    # fireflies keep watch
    c.add("flies", [ball((x, y, z), s, 0xF4FF9A, n=7) for x, y, z, s in ((-0.24, 1.08, 0.1, 0.055), (0.20, 1.16, 0.0, 0.065), (0.32, 0.92, 0.16, 0.045), (-0.02, 1.26, 0.05, 0.045))], mat="glow", glow=0.8, rough=0); c.add("floor", [tuft((x, 0.05, z), s, [(0, 0x3A5E30), (1, 0x8AC04E)], n=3, seed=i) for i, (x, z, s) in enumerate(((-0.40, 0.20, 0.20), (0.10, 0.12, 0.22), (0.45, 0.22, 0.18)))], mat="hide", rough=0)
