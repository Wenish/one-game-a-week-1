"""Seed Bomb: a seed as round as a bomb, with a sprout where the fuse should burn."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; H = [(0, 0x3A2430), (0.5, 0x8A5A3A), (1, 0xC89058)]
    c.add("shell", stone([(0.10, -0.42), (0.32, -0.30), (0.42, -0.05), (0.36, 0.20), (0.18, 0.36), (0.09, 0.39)], (0, 0.44, 0), (0.05, 1, 0), H, cuts=30, seed=6), mat="hide", rough=0)
    c.add("cracks", [block([(*p, 0.022), (*q, 0.016)], 0xC8F05A, up=(0, 0, 1), sides=4) for p, q in (((-0.16, 0.66, 0.30), (-0.06, 0.55, 0.385)), ((-0.06, 0.55, 0.385), (-0.13, 0.42, 0.405)), ((-0.06, 0.55, 0.385), (0.08, 0.52, 0.40)), ((0.08, 0.52, 0.40), (0.15, 0.62, 0.34)), ((-0.13, 0.42, 0.405), (-0.06, 0.30, 0.385)))], mat="glow", glow=0.45, rough=0)
    c.add("cap", turned([(0.17, 0.76), (0.18, 0.82), (0.12, 0.88), (0.07, 0.885)], color=[(0, 0x3E6A34), (1, 0x8AC850)], sides=8), mat="ceramic", rough=0.05)
    c.add("fuse", block([(0, 0.86, 0, 0.034), (0.05, 1.00, 0, 0.030), (0.0, 1.13, 0.02, 0.026), (0.07, 1.24, 0.03, 0.022)], [(0, 0x4A7A3A), (1, 0xA8E060)], up=(0, 0, 1), sides=5), mat="hide"); c.add("leaves", leaf((0.06, 1.22, 0.03), (0.36, 1.36, 0.08), 0.11, 0x7ACC52, bow=0.07), leaf((0.06, 1.22, 0.03), (-0.18, 1.42, 0.06), 0.10, 0x9AE068, bow=0.05), leaf((0.03, 1.02, 0.01), (0.26, 1.02, 0.12), 0.06, 0x5AAA48), mat="painted", rough=0.04); c.add("spark", ball((0.08, 1.27, 0.04), 0.085, 0xFFF8A0, n=8), mat="eye", glow=0.7)
    # two that couldn't wait
    for s, k in ((-1, 0.9), (1, 0.75)):
        x, z = s * 0.46, 0.22; c.add(f"seedling {s}", rock((x, 0.11 * k, z), 0.24 * k, H, seed=5 + s, n=13), mat="hide", rough=0); [c.add(f"dot {s} {t}", ball((x + t * 0.045 * k, 0.125 * k, z + 0.112 * k), (0.045 * k, 0.056 * k, 0.03), INK, n=7), mat="ceramic", rough=0) for t in (-1, 1)]
        c.add(f"tuft {s}", [leaf((x, 0.20 * k, z), (x + d * 0.15 * k, 0.36 * k, z + 0.03), 0.06 * k, 0x7ACC52) for d in (-1, 1)], mat="painted", rough=0.04)
