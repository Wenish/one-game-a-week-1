"""Bubble Helmet: a space helmet that used to be a fishbowl. The fish came with it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4
    c.add("collar", turned([(0.36, 0), (0.42, 0.04), (0.42, 0.12), (0.35, 0.18), (0.30, 0.20)], color=[(0, 0x6A3A34), (0.4, 0xC8783E), (0.8, 0xF0B060), (1, 0x8A4A30)], sides=10), mat="metal", rough=0.03)
    c.add("bolts", [ball((np.sin(a) * 0.43, 0.08, np.cos(a) * 0.43), 0.06, 0xFFD890, n=6) for a in np.arange(8) * TAU / 8 + 0.2], mat="metal", rough=0)
    c.add("water", turned([(0.28, 0.17), (0.40, 0.30), (0.445, 0.48), (0.435, 0.62)], color=[(0, 0x1E4AA0), (0.6, 0x2E82D0), (1, 0x5AC8EC)], sides=11), mat="jelly", glow=0.05, rough=0.03)
    c.add("glass", turned([(0.437, 0.625), (0.40, 0.78), (0.31, 0.90), (0.255, 0.93), (0.285, 0.965), (0.27, 0.99), (0.20, 0.98), (0.19, 0.92)], color=[(0, 0x9AD8F0), (0.5, 0xC8F0FA), (0.8, 0xF4FFFF), (1, 0x4A7AB8)], sides=11), mat="jelly", glow=0.12, rough=0.03)
    # the fish looks out
    O = 0xF08A3A; c.add("fish", block([(0.13, 0.46, 0.33, 0.045, 0.06), (0.04, 0.47, 0.435, 0.050, 0.115), (-0.08, 0.47, 0.455, 0.050, 0.115), (-0.17, 0.47, 0.42, 0.040, 0.06)], [(0, 0xFFD090), (0.4, O), (1, 0xF8B060)], sides=7), mat="ceramic", glow=0.06); c.add("fish fins", plate([(0.12, 0.47, 0.37), (0.20, 0.53, 0.38), (0.27, 0.58, 0.36)], 0.06, 0.018, [(0, O), (1, 0xFFE0A8)], face=(0.3, 0, 1), outline="leaf"), plate([(0.12, 0.46, 0.37), (0.20, 0.41, 0.38), (0.26, 0.35, 0.36)], 0.055, 0.018, [(0, O), (1, 0xFFE0A8)], face=(0.3, 0, 1), outline="leaf"), plate([(-0.02, 0.57, 0.43), (0.03, 0.64, 0.42), (0.08, 0.67, 0.40)], 0.05, 0.018, [(0, O), (1, 0xFFE0A8)], face=(0, 0, 1), outline="leaf"), mat="ceramic", rough=0.03)
    c.add("fish eye", ball((-0.105, 0.50, 0.505), (0.075, 0.085, 0.04), 0x171030, n=8), mat="ceramic", rough=0); c.add("fish spark", ball((-0.095, 0.517, 0.525), (0.026, 0.030, 0.014), 0xFFFFFF, n=6), mat="eye", glow=0.7)
    c.add("hoses", [block([(s * 0.36, 0.16, -0.10, 0.045), (s * 0.55, 0.24, -0.08, 0.042), (s * 0.55, 0.48, -0.08, 0.042), (s * 0.41, 0.56, -0.08, 0.040)], [(0, 0x3A3468), (0.5, 0x7A78C0), (1, 0x3A3468)], up=(0, 0, 1), sides=6) for s in (-1, 1)], mat="hide"); c.add("caps", [turned([(0.085, -0.02), (0.09, 0.04), (0.05, 0.06)], (s * 0.40, 0.56, -0.08), (s, 0, 0), 0xE8A050, sides=8) for s in (-1, 1)], mat="metal", rough=0.03)
    for p in ([(-0.28, 0.80, 0.22), (-0.345, 0.70, 0.25), (-0.35, 0.60, 0.27)],): c.mark(["glass", "water"], p, 0.028, 0xFFFFFF, 0.95)
    c.mark(["glass"], [(-0.17, 0.88, 0.27), (-0.12, 0.90, 0.27)], 0.020, 0xFFFFFF, 0.9)
