"""Stand Behind Me: an old stump with a big heart steps in front of the small ones."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; B = [(0, 0x4A2E28), (0.5, 0x946040), (1, 0xD09A64)]
    # the stump, with bark in slabs and arms spread wide
    c.add("trunk", turned([(0.40, 0.0), (0.34, 0.12), (0.315, 0.40), (0.32, 0.70), (0.335, 0.86)], (0, 0, 0.02), color=B, sides=9, wide=(1, 0.8)), mat="hide", rough=0.07); c.add("rings", turned([(0.31, 0.83), (0.33, 0.87), (0.29, 0.89)], color=[(0, 0x946040), (1, 0xF4D8A0)], sides=11, wide=(1, 0.8)), ring((0, 0.888, 0.02), 0.17, 0.014, 0xB8844E, face=(0, 1, 0), n=10), ring((0, 0.888, 0.02), 0.08, 0.014, 0xB8844E, face=(0, 1, 0), n=8), mat="hide", rough=0)
    for s in (-1, 1):
        c.add(f"arm {s}", block([(s * 0.26, 0.58, 0.04, 0.095), (s * 0.50, 0.66, 0.08, 0.080), (s * 0.66, 0.82, 0.10, 0.070)], B, up=(0, 0, 1), sides=6), [horn([(s * 0.65, 0.80, 0.10), (s * (0.65 + dx), 0.80 + dy, 0.12)], 0.045, 0x946040, sides=5) for dx, dy in ((0.13, 0.05), (0.09, 0.17), (-0.03, 0.20))], mat="hide", rough=0.04)
        c.add(f"root {s}", block([(s * 0.18, 0.12, 0.10, 0.11, 0.09), (s * 0.34, 0.05, 0.22, 0.09, 0.05), (s * 0.44, 0.025, 0.30, 0.035, 0.022)], B, sides=6), mat="hide", rough=0.04)
        c.add(f"twig {s}", leaf((s * 0.52, 0.72, 0.08), (s * 0.44, 0.93, 0.10), 0.065, 0x7ACC52, bow=0.03), mat="painted", rough=0.02)
    eyes(c, (0.115, 0.600, 0.285), 0.100, out=0.12, up=0.0, tall=1.15); c.add("mouth", block([(-0.09, 0.44, 0.288, 0.017), (0, 0.425, 0.292, 0.019), (0.09, 0.44, 0.288, 0.017)], 0x3A1E20, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("moss", [tuft((x, y, z), s, [(0, 0x4A7A34), (1, 0xA8D860)], n=3, seed=i) for i, (x, y, z, s) in enumerate(((-0.22, 0.90, 0.10, 0.20), (0.24, 0.86, 0.02, 0.16), (-0.27, 0.20, 0.20, 0.14)))], mat="hide", rough=0)
    # arrows in it that were meant for others
    c.add("arrows", [block([(x, y, 0.22, 0.012), (x + dx, y + dy, 0.62, 0.012)], 0xE8C898, up=(0, 1, 0), sides=5) for x, y, dx, dy in ((-0.17, 0.32, -0.12, 0.05), (0.19, 0.27, 0.13, 0.07))], [plate([(x + dx * 0.8, y + dy * 0.8, 0.55), (x + dx * 1.1, y + dy * 1.1, 0.68)], 0.035, 0.014, 0xE8506A, face=f, outline="slab") for x, y, dx, dy in ((-0.17, 0.32, -0.12, 0.05), (0.19, 0.27, 0.13, 0.07)) for f in ((0, 1, 0), (1, 0, 0))], mat="painted", rough=0)
    # two little ones that look out from behind
    for s, col in ((-1, 0xF0A8C0), (1, 0x9AD0F0)): c.add(f"small {s}", stone([(0.10, 0.0), (0.145, 0.10), (0.13, 0.22), (0.05, 0.30)], (s * 0.44, 0.0, -0.10), color=shades(col), cuts=16, seed=4 + s), leaf((s * 0.44, 0.28, -0.10), (s * 0.56, 0.42, -0.08), 0.05, 0x7ACC52), mat="hide", rough=0); [c.add(f"small eye {s} {t}", ball((s * 0.44 + t * 0.05, 0.165, 0.035), (0.045, 0.058, 0.03), INK, n=7), mat="ceramic", rough=0) for t in (-1, 1)]
