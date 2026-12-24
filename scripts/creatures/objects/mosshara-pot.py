"""Flower Pot: worn as a hat, with whatever grows in it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; T = [(0, 0x7A3428), (0.5, 0xC86A40), (1, 0xF0A068)]
    c.add("pot", turned([(0.20, 0), (0.22, 0.03), (0.31, 0.40), (0.36, 0.42), (0.37, 0.56), (0.31, 0.57), (0.28, 0.48)], color=[(0, 0x7A3428), (0.5, 0xC86A40), (0.8, 0xF0A068), (1, 0x3A1E24)], sides=10), mat="ceramic", rough=0.05); c.add("soil", rock((0, 0.53, 0), (0.58, 0.14, 0.58), [(0, 0x3A2028), (1, 0x6A4438)], seed=2, n=14), mat="hide", rough=0)
    c.add("band", turned([(0.278, 0.18), (0.300, 0.20), (0.312, 0.27), (0.300, 0.29)], color=[(0, 0x3E8A48), (1, 0x8AD05A)], sides=10), mat="painted", rough=0.03)
    eyes(c, (0.105, 0.325, 0.265), 0.085, out=0.3, up=-0.1); c.add("smile", block([(-0.05, 0.150, 0.250, 0.010), (0, 0.128, 0.250, 0.015), (0.05, 0.150, 0.250, 0.010)], 0x3A1420, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("stem", block([(0, 0.54, 0, 0.036), (-0.05, 0.72, 0.02, 0.032), (0.02, 0.90, 0.05, 0.028)], [(0, 0x3E8A48), (1, 0x9AE068)], up=(0, 0, 1), sides=5), mat="hide"); c.add("leaves", leaf((-0.03, 0.66, 0.01), (0.30, 0.76, 0.14), 0.10, 0x6ABF4C, bow=0.06), leaf((-0.03, 0.66, 0.01), (-0.34, 0.70, 0.12), 0.10, 0x5AAE48, bow=0.06), mat="painted", rough=0.04)
    m = vec([0.03, 0.98, 0.09]); c.add("petals", [plate([m, m + (np.cos(a) * 0.14, np.sin(a) * 0.14, 0.03), m + (np.cos(a) * 0.27, np.sin(a) * 0.27, 0.02)], 0.105, 0.028, [(0, 0xC8385A), (0.5, 0xF8708A), (1, 0xFFC0C0)], outline=[(0, 0.4), (0.6, 1), (1, 0.45)], cup=0.25) for a in np.arange(7) * TAU / 7 + 0.2], mat="painted", rough=0.04); c.add("heart", rock(m + (0, 0, 0.04), (0.20, 0.20, 0.12), 0xFFD860, seed=3, n=13), mat="hide", glow=0.15, rough=0)
    c.add("strap", [block([(s * 0.35, 0.44, 0.0, 0.022, 0.034), (s * 0.40, 0.22, 0.06, 0.022, 0.034), (s * 0.30, 0.02, 0.18, 0.022, 0.034)], 0x8A5A40, up=(0, 0, 1), sides=5) for s in (-1, 1)], [turned([(0.055, 0), (0.05, 0.03), (0.02, 0.04)], (s * 0.345, 0.46, 0), (s, 0, 0), 0xF0B060, sides=7) for s in (-1, 1)], mat="hide", rough=0.03)
