"""Return to Sender: the letter comes back, and this time it's addressed to you."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; T = lambda m: m.turn(-0.16, 0, 0.12, about=(0, 0.55, 0)); W = [(0, 0xB8D0F4), (0.5, 0xF0F8FF), (1, 0xFFFFFF)]
    c.add("letter", T(box((0, 0.56, 0), (1.04, 0.70, 0.08), W)), T(sheet([(-0.51, 0.90, 0.050), (0.51, 0.90, 0.050), (0, 0.50, 0.075)], [(0, 0xFFFFFF), (1, 0xA8C8F4)], 0.03)), mat="painted", rough=0); c.add("folds", [T(block([(s * 0.50, 0.23, 0.045, 0.010), (s * 0.12, 0.53, 0.050, 0.010)], 0x8AACE0, up=(0, 0, 1), sides=4)) for s in (-1, 1)], mat="painted", rough=0)
    # airmail edges
    c.add("edge", [T(sheet([(x, y, 0.046), (x + 0.075, y, 0.046), (x + 0.045, y + 0.045 * k, 0.046), (x - 0.03, y + 0.045 * k, 0.046)], 0x3A7AE8 if i % 2 else 0xF0506A, 0.018)) for y, k in ((0.215, 1),) for i, x in enumerate(np.linspace(-0.47, 0.41, 8))], mat="painted", rough=0)
    c.add("seal", T(turned([(0.125, 0.0), (0.135, 0.03), (0.105, 0.055)], (0, 0.51, 0.075), axis=(0, 0, 1), color=[(0, 0x9A1A4A), (0.6, 0xE8406A), (1, 0xFF8AA0)], sides=9)), T(ring((0, 0.51, 0.135), 0.065, 0.013, 0xFFC0CC, n=8)), mat="ceramic", rough=0.03)
    # wings, and the big arrow that turns it around
    for s in (-1, 1):
        for i in range(3): c.add(f"feather {s} {i}", T(plate([(s * 0.50, 0.70 - i * 0.09, -0.02), (s * (0.68 - i * 0.03), 0.80 - i * 0.13, -0.05), (s * (0.84 - i * 0.07), 0.98 - i * 0.18, -0.08)], 0.080, 0.022, [(0, 0x5A9AF0), (0.6, 0xB8E0FF), (1, 0xFFFFFF)], face=(-s * 0.2, 0.2, 1), outline="feather")), mat="painted", rough=0)
    A = [(0, 0x1EA8D8), (0.6, 0x4AE8E8), (1, 0xE8FFFF)]; c.add("arrow", block([(np.cos(a) * 0.66, 0.50 + np.sin(a) * 0.46, 0.20, 0.050, 0.035) for a in np.linspace(-2.72, -0.35, 10)], A, up=(0, 0, 1), sides=6), mat="glow", glow=0.35, rough=0)
    p = vec([np.cos(-0.35) * 0.66, 0.50 + np.sin(-0.35) * 0.46, 0.20]); d = unit([0.35, 0.94, 0]); x = unit([0.94, -0.35, 0]); c.add("head", sheet([p + d * 0.24, p - x * 0.15 - d * 0.02, p + x * 0.15 - d * 0.02], [(0, 0xE8FFFF), (1, 0x3AD8E8)], 0.07), mat="glow", glow=0.35, rough=0)
