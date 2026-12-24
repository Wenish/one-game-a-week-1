"""Golden Acorn: one of a kind, and it knows it."""
from kit.anatomy import *

def build(c):
    c.slant = 0; T = lambda m: m.turn(0, 0, -0.22, about=(0, 0.5, 0)); G = [(0, 0x8A4418), (0.4, 0xE0942A), (0.75, 0xFFD050), (1, 0xFFF4B0)]
    c.add("nut", T(stone([(0.02, -0.42), (0.10, -0.34), (0.29, -0.14), (0.34, 0.08), (0.29, 0.22)], (0, 0.54, 0), (0, 1, 0), G, cuts=26, seed=5, uneven=0.05)), mat="metal", rough=0, glow=0.05)
    surf = lambda a, b: vec([np.sin(b * TAU) * (0.10 + 0.30 * np.sin(min(a, 1.0) * 1.57)), 1.02 - 0.29 * a ** 1.4, np.cos(b * TAU) * (0.10 + 0.30 * np.sin(min(a, 1.0) * 1.57))])
    c.add("cap", T(turned([(0.36, 0.70), (0.39, 0.76), (0.34, 0.90), (0.20, 1.00), (0.06, 1.03)], color=[(0, 0x4A2418), (1, 0xA8683A)], sides=10)), mat="hide", rough=0.03); c.add("scales", [T(plate([(np.sin(a) * r, y, np.cos(a) * r), (np.sin(a) * (r + 0.045), y - 0.07, np.cos(a) * (r + 0.045)), (np.sin(a) * (r + 0.05), y - 0.15, np.cos(a) * (r + 0.05))], w, 0.03, [(0, 0x6A3A24), (1, 0xD89858)], face=(np.sin(a), 0.5, np.cos(a)), outline="leaf")) for k, (r, y, n, w) in enumerate(((0.355, 0.86, 11, 0.115), (0.27, 0.96, 9, 0.10), (0.13, 1.03, 6, 0.09))) for a in np.arange(n) * TAU / n + k * 0.3], mat="painted", rough=0.04)
    c.add("stalk", T(block([(0, 1.00, 0, 0.050), (0.03, 1.12, 0, 0.040), (0.10, 1.20, 0, 0.044)], 0x7A4A2E, up=(0, 0, 1), sides=6)), mat="painted"); c.add("leaves", [T(plate([(0.02, 1.07, 0), (d * 0.24, 1.16, 0.06), (d * 0.50, 1.08, 0.12)], 0.12, 0.022, [(0, 0x4A8A2E), (0.5, 0x9ACC48), (1, 0xF0E080)], face=(0, 1, 0.4), outline=[(0, 0.2), (0.2, 0.7), (0.32, 0.5), (0.52, 1), (0.66, 0.62), (0.82, 0.7), (1, 0.05)], cup=0.2)) for d in (-1, 1)], mat="painted", rough=0.03)
    c.add("cushion", [rock((x, 0.05, z), s, [(0, 0x2A5A40), (1, 0x6ABF5A)], seed=i + 3, n=14) for i, (x, z, s) in enumerate(((0, 0, (0.70, 0.20, 0.52)), (-0.28, 0.12, (0.34, 0.16, 0.30)), (0.30, 0.10, (0.36, 0.17, 0.30)), (0.05, 0.26, (0.34, 0.14, 0.24))))], mat="hide", rough=0)
    c.mark("nut", [(-0.12, 0.66, 0.30), (-0.17, 0.50, 0.28), (-0.13, 0.34, 0.24)], 0.030, 0xFFFFE8, 1.0); c.mark("nut", [(-0.03, 0.68, 0.33), (-0.05, 0.60, 0.33)], 0.018, 0xFFFFE8, 1.0)
