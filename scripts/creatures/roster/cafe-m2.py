"""Espresso Cat: a black cat who has made an espresso cup its own, and walks around in it."""
from kit.anatomy import *

FUR, PLUM, CUP = 0x3E3058, 0x6A5490, 0xE8D8D0

def build(c):
    cup(c, (0, 0.13, 0), 0.40, 0.44, 0xC8536A, sides=10, handle=1, drink=0x6A3A22)
    # four paws come out below, as if the cup were its coat
    for x, z in ((-0.17, 0.15), (0.17, 0.17), (-0.18, -0.15), (0.18, -0.13)): c.add(f"paw {x} {z}", leg((x, 0.20, z), (x, 0.12, z), (x, 0.045, z), 0.066, FUR, paw=0.072, paw_color=PLUM, long=1.1), mat="hide")
    # the cat, up to its chest in coffee
    c.add("chest", block([(0, 0.44, -0.02, 0.215, 0.185), (0, 0.60, -0.01, 0.195, 0.165), (0, 0.76, 0.02, 0.150, 0.130)], [(0, dark(FUR)), (1, FUR)], up=(0, 0, 1), sides=7), mat="hide")
    c.add("bib", plate([(0, 0.76, 0.140), (0, 0.66, 0.190), (0, 0.53, 0.200)], 0.105, 0.030, [(0, 0xD8C8E0), (1, 0x9A86B4)], outline="leaf"), mat="hide")
    h = lambda m: m.turn(0, 0.10, 0.09, about=(0, 0.9, 0))
    c.add("head", h(stone([(0.10, -0.215), (0.235, -0.10), (0.285, 0.03), (0.245, 0.15), (0.12, 0.225)], (0, 0.925, 0.03), (0, 1, 0.05), [(0, dark(FUR)), (0.5, FUR), (1, 0x58447C)], cuts=26, wide=(1.08, 0.86), seed=4, flats=[((s * 0.125, 0.0, 0.205), (s * 0.35, 0.05, 1)) for s in (-1, 1)])), mat="hide", rough=0)
    c.add("cheeks", [h(rock((s * 0.052, 0.862, 0.262), (0.115, 0.090, 0.090), 0x8A72AC, seed=3, n=11)) for s in (-1, 1)], h(rock((0, 0.815, 0.250), (0.075, 0.055, 0.070), 0x7A629C, seed=5, n=9)), mat="hide", rough=0)
    c.add("nose", h(block([(0, 0.905, 0.275, 0.030, 0.018), (0, 0.900, 0.308, 0.020, 0.012)], 0xE88A9A, sides=5)), mat="ceramic")
    eyes(c, (0.128, 0.948, 0.225), 0.098, out=0.32, tall=1.15, iris=0xFFC24A, glow=0.30); c.add("pupils", [h(ball((s * 0.133, 0.947, 0.253), (0.030, 0.085, 0.022), 0x140E26, turn=(-0.1, s * 0.32, 0), n=8)) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0))
    for s in (-1, 1): c.add(f"ear {s}", [h(m) for m in ear((s * 0.165, 1.085, 0.02), (s * 0.255, 1.335, -0.02), 0.105, FUR, inside=0xC8708C, face=(s * 0.25, 0.1, 1), outline=[(0, 0.95), (0.4, 0.72), (1, 0.03)])], mat="hide", follow=((s * 0.18, 1.08, 0), 0.4, 0.04))
    # it holds on to the rim
    c.add("hands", [rock((s * 0.175, 0.575, 0.325), (0.125, 0.095, 0.120), PLUM, seed=7, n=11) for s in (-1, 1)], mat="hide", rough=0)
    c.add("tail", block([(-0.15, 0.55, -0.20, 0.055), (-0.33, 0.72, -0.34, 0.056), (-0.44, 0.92, -0.36, 0.054), (-0.40, 1.10, -0.32, 0.050), (-0.28, 1.17, -0.28, 0.030)], [(0, FUR), (0.7, 0x58447C), (1, 0xD8C8E0)], up=(0, 0, 1), sides=6), mat="hide", follow=((-0.15, 0.55, -0.2), 0.8, 0.30))
    c.mark("cup", [(-0.27, 0.50, 0.26), (-0.26, 0.38, 0.25), (-0.23, 0.27, 0.21)], 0.024, 0xFFC4C0, 0.85); c.mark("cup", [(0.12, 0.33, 0.33), (0.05, 0.26, 0.33), (0.0, 0.30, 0.34), (-0.05, 0.26, 0.33), (-0.12, 0.33, 0.33)], 0.018, 0xF4D8C0, 0.9)
