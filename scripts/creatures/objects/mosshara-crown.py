"""Flower Crown: roses, daisies and leaves on a ring of twigs."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; T = lambda m: m.turn(0.55, 0, 0, about=(0, 0.4, 0)); R = 0.50; at = lambda a, r=R, y=0.40: vec([np.sin(a) * r, y, np.cos(a) * r])
    c.add("twigs", [T(block([(*at(a + k * 2.1, R + 0.03 * np.sin(a * 5 + k * 2), 0.40 + 0.03 * np.cos(a * 5 + k * 2)), 0.026) for a in np.linspace(0, TAU, 19)], [(0, 0x5A3A34), (0.5, 0xA87850), (1, 0x5A3A34)], sides=5)) for k in range(2)], mat="painted", rough=0.04)
    c.add("leaves", [T(leaf(at(a), at(a + 0.17, R + 0.17 * (1 if i % 3 else -0.6), 0.46 + 0.06 * (i % 2)), 0.080, (0x4A9A44, 0x6ABF4C, 0x36804A)[i % 3])) for i, a in enumerate(np.arange(20) * TAU / 20)], mat="painted", rough=0.04)
    for i, a in enumerate(np.arange(8) * TAU / 8):
        p = at(a, R + 0.02, 0.45); col = ([(0, 0xA8285A), (1, 0xFF8AA8)], [(0, 0xE8B8A8), (1, 0xFFF8EC)], [(0, 0x6A3AB0), (1, 0xC8A0FF)], [(0, 0xD0622A), (1, 0xFFC070)])[i % 4]; s = 0.115 if i % 2 == 0 else 0.10; up = unit(vec([np.sin(a) * 0.5, 0.8, np.cos(a) * 0.5 + 0.2])); x = unit(np.cross(up, [0.1, 0, 1])); y = np.cross(up, x)
        c.add(f"flower {i}", [T(plate([p, p + (x * np.cos(t) + y * np.sin(t)) * s * 0.9 + up * 0.05, p + (x * np.cos(t) + y * np.sin(t)) * s * 1.6 + up * 0.03], s * 0.62, 0.02, col, face=up, outline=[(0, 0.4), (0.6, 1), (1, 0.35)], cup=0.25)) for t in np.arange(6) * TAU / 6], mat="painted", rough=0.03)
        c.add(f"heart {i}", T(rock(p + up * 0.05, 0.105, 0xFFD870, seed=i, n=11)), mat="hide", rough=0, glow=0.10)
