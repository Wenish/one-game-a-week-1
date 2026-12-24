"""Moonlit Invitation: a letter with a golden edge, sealed with a moon."""
from kit.anatomy import *

def build(c):
    c.slant = 0.2; T = lambda m: m.turn(-0.10, 0, -0.07, about=(0, 0.5, 0)); V = [(0, 0x2A1858), (0.5, 0x5A38A8), (1, 0x8A64D8)]
    c.add("letter", T(box((0, 0.86, -0.015), (0.84, 0.60, 0.030), [(0, 0xD8C8E8), (1, 0xFFF6EC)])), mat="painted", rough=0.02); c.add("gold edge", T(box((0, 1.165, -0.015), (0.88, 0.028, 0.040), 0xF0B858)), [T(box((s * 0.425, 0.92, -0.015), (0.028, 0.50, 0.040), 0xF0B858)) for s in (-1, 1)], mat="metal", rough=0.02)
    c.add("lines", [T(box((x, y, 0.004), (w, 0.020, 0.012), 0x6A48A8)) for x, y, w in ((0, 0.93, 0.44), (0, 0.87, 0.54))], mat="painted", rough=0); p = lambda t, r, d: (np.cos(t) * r + d, 1.055 + np.sin(t) * r, 0.010); c.add("crescent", block([(*p(t, 0.062, -0.01), max(0.004, 0.026 * np.sin((t + 4.2) / 4.6 * np.pi)), 0.012) for t in np.linspace(-4.15, 0.35, 7)], 0xE09A3C, up=(0, 0, 1), sides=5), mat="metal", rough=0)
    c.add("envelope", T(box((0, 0.42, -0.055), (1.06, 0.74, 0.040), V)), mat="hide", rough=0.03)
    tri = lambda pts, z0, z1, col: (lambda g: (setattr(g, "hull", True), g)[1])(Mesh(np.array([(x, y, z) for x, y in pts for z in (z0, z1)]), np.zeros((0, 3)), col, np.linspace(0.1, 1, len(pts) * 2)))
    c.add("side folds", [T(tri([(s * 0.53, 0.05), (s * 0.53, 0.79), (s * 0.02, 0.40)], 0.0, 0.035, [(0, 0x4A2E94), (1, 0x7A58C8)])) for s in (-1, 1)], mat="hide", rough=0); c.add("front fold", T(tri([(-0.53, 0.05), (0.53, 0.05), (0.0, 0.47)], 0.010, 0.060, [(0, 0x5A38A8), (1, 0x9A78E0)])), mat="hide", rough=0)
    c.add("piping", [T(block([(s * 0.52, 0.055, 0.058, 0.013), (0.0, 0.468, 0.066, 0.013)], 0xF0B858, up=(0, 0, 1), sides=4)) for s in (-1, 1)], mat="metal", rough=0)
    c.add("seal", T(turned([(0.150, 0), (0.158, 0.03), (0.125, 0.055), (0.115, 0.045), (0.02, 0.05)], (0, 0.42, 0.055), (0, 0, 1), [(0, 0x6A1030), (0.6, 0xD02A50), (1, 0xB01C44)], sides=11)), mat="ceramic", rough=0.10); q = lambda t: (np.cos(t) * 0.055 - 0.008, 0.42 + np.sin(t) * 0.055, 0.110); c.add("seal moon", T(block([(*q(t), max(0.004, 0.028 * np.sin((t + 4.2) / 4.6 * np.pi)), 0.012) for t in np.linspace(-4.15, 0.35, 7)], 0xFFB0B8, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0)
    c.add("ribbons", [T(plate([(d * 0.03, 0.38, 0.075), (d * 0.08, 0.22, 0.085), (d * 0.12, 0.04, 0.080)], 0.045, 0.014, [(0, 0x8A1838), (1, 0xE8506A)], outline=[(0, 0.7), (0.9, 1), (1, 0.8)])) for d in (-1, 1)], mat="painted", rough=0.02)
