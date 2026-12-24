"""Pepper Grinder: a turned wooden mill with something hot in its window."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; W = [(0, 0x4A1E24), (0.5, 0xA8482E), (1, 0xE0804A)]
    c.add("body", turned([(0.24, 0), (0.25, 0.06), (0.20, 0.12), (0.15, 0.24), (0.14, 0.36), (0.185, 0.50), (0.20, 0.60), (0.15, 0.66)], color=W, sides=9), mat="painted", rough=0.04); c.add("ring", turned([(0.16, 0.65), (0.185, 0.67), (0.185, 0.71), (0.15, 0.73)], color=[(0, 0x8A4A30), (1, 0xFFD080)], sides=9), mat="metal", rough=0.02)
    c.add("head", turned([(0.12, 0.72), (0.20, 0.78), (0.215, 0.88), (0.15, 0.99), (0.05, 1.03)], color=W, sides=9), mat="painted", rough=0.04); c.add("knob", ball((0, 1.07, 0), 0.115, 0xF0B060, n=8), mat="metal", rough=0)
    c.add("crank", block([(0, 1.06, 0, 0.026), (0.16, 1.10, 0.06, 0.024), (0.34, 1.07, 0.12, 0.024)], 0xE8A050, sides=5), block([(0.34, 1.06, 0.12, 0.030), (0.34, 1.20, 0.12, 0.042), (0.34, 1.24, 0.12, 0.02)], 0x7A2E28, up=(0, 0, 1), sides=6), mat="metal", rough=0.03)
    c.add("window", turned([(0.085, -0.02), (0.095, 0.03), (0.07, 0.035)], (0, 0.55, 0.17), (0, 0, 1), 0xF0B060, sides=8), mat="metal", rough=0.03); c.add("heat", ball((0, 0.55, 0.195), (0.135, 0.135, 0.04), 0xFFB040, n=8), mat="eye", glow=0.6)
    for i, (x, z, t) in enumerate(((0.36, 0.22, 0.4), (0.24, 0.40, -0.5), (-0.36, 0.26, 1.0))): c.add(f"pepper {i}", block([(x, 0.055, z, 0.045), (x + 0.10 * np.cos(t), 0.060, z + 0.10 * np.sin(t), 0.052), (x + 0.20 * np.cos(t), 0.045, z + 0.20 * np.sin(t), 0.034), (x + 0.28 * np.cos(t), 0.070, z + 0.28 * np.sin(t), 0.006)], [(0, 0xA81E28), (0.6, 0xF0482E), (1, 0xFFA060)], sides=6), mat="ceramic", rough=0.03); c.add(f"stalk {i}", block([(x, 0.055, z, 0.028), (x - 0.07 * np.cos(t), 0.09, z - 0.07 * np.sin(t), 0.014)], 0x5A9A3C, sides=5), mat="hide")
    c.add("grains", [rock((np.cos(a) * r, 0.022, np.sin(a) * r), 0.05, 0xFFA040, seed=i, n=9) for i, (a, r) in enumerate(((0.9, 0.33), (1.3, 0.38), (1.7, 0.32), (2.1, 0.40), (1.5, 0.48)))], mat="glow", glow=0.35, rough=0)
