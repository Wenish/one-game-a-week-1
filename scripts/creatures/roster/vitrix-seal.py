"""Snow Globe Seal: a chubby pup balancing its snow globe on its nose, very proud and very careful."""
from kit.anatomy import *

FUR, PALE, DEEP, BRASS = 0x8CA8E0, 0xDCE4FA, 0x4A5CB4, 0xB8743A

def build(c):
    c.slant = 0.6
    # it sits up: fat at the bottom, neck stretched up
    c.add("body", stone([(0.20, 0.02), (0.315, 0.10), (0.330, 0.26), (0.265, 0.44), (0.185, 0.58), (0.120, 0.68)], (0, 0, -0.06), (0, 1, 0.10), [(0, DEEP), (0.25, 0x6C84D0), (0.6, FUR), (1, 0xA8BEEE)], cuts=26, wide=(1.0, 0.98), seed=5), mat="hide", rough=0)
    c.add("belly", plate([(0, 0.60, 0.145), (0, 0.38, 0.260), (0, 0.12, 0.290)], 0.200, 0.045, [(0, 0xF0F2FF), (0.6, PALE), (1, 0xA8B4E4)], outline=[(0, 0.35), (0.45, 0.85), (0.8, 1), (1, 0.6)]), mat="hide", rough=0.04)
    h = lambda m: m.turn(-0.42, 0, 0, about=(0, 0.76, 0.02)); n = (0, 0.74, 0.02)
    c.add("head", h(stone([(0.11, -0.185), (0.215, -0.09), (0.248, 0.03), (0.215, 0.14), (0.11, 0.205)], (0, 0.775, 0.040), (0, 1, 0), [(0, 0x6C84D0), (0.5, FUR), (1, 0xB4C8F4)], cuts=24, wide=(1.08, 0.98), seed=8, flats=[((s * 0.130, -0.005, 0.182), (s * 0.46, 0.05, 1)) for s in (-1, 1)])), mat="hide", rough=0)
    c.add("muzzle", [h(rock((s * 0.058, 0.735, 0.268), (0.135, 0.110, 0.110), PALE, seed=2, n=12)) for s in (-1, 1)], h(rock((0, 0.685, 0.250), (0.09, 0.07, 0.08), 0xB4BEE8, seed=6, n=10)), mat="hide", rough=0)
    c.add("nose", h(ball((0, 0.805, 0.300), (0.082, 0.056, 0.055), INK, n=7)), mat="ceramic")
    for s in (-1, 1):
        c.add(f"eye {s}", h(ball((s * 0.142, 0.765, 0.222), (0.104, 0.124, 0.060), INK, turn=(-0.1, s * 0.42, 0), n=8)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25, rim=0.1)); c.add(f"spark {s}", h(ball((s * 0.142 + 0.018, 0.798, 0.252), (0.030, 0.034, 0.016), 0xF4F0FF, n=6)), mat="eye", glow=0.6)
        c.add(f"brow {s}", h(ball((s * 0.105, 0.870, 0.205), (0.034, 0.026, 0.020), PALE, n=6)), mat="hide", rough=0)
        # flippers prop it up in front, and the tail peeks out behind
        c.add(f"flipper {s}", plate([(s * 0.235, 0.36, 0.06), (s * 0.375, 0.20, 0.13), (s * 0.440, 0.035, 0.235)], 0.095, 0.050, [(0, FUR), (0.5, 0x6C84D0), (1, DEEP)], face=(s * 0.6, 0.6, 0.5), outline=[(0, 0.7), (0.5, 0.9), (0.85, 1), (1, 0.5)]), mat="hide", rough=0.05)
        c.add(f"tail {s}", plate([(s * 0.04, 0.10, -0.32), (s * 0.12, 0.07, -0.46), (s * 0.22, 0.05, -0.50)], 0.075, 0.040, [(0, FUR), (1, DEEP)], face=(0, 1, 0), outline="petal"), mat="hide", rough=0.05)
    # the globe stands on its nose: glass, half full of snow, on a brass foot
    G = (0.0, 1.235, 0.270); hold = dict(follow=((0, 0.86, 0.25), 0.5, 0.05), ground=False)
    c.add("foot", turned([(0.060, 0), (0.110, 0.025), (0.116, 0.060), (0.100, 0.095), (0.100, 0.12)], (0, 0.945, 0.272), (0, 1, -0.05), [(0, dark(BRASS)), (0.4, BRASS), (1, 0xE8A860)], sides=10), mat="metal", rough=0.03, **hold)
    c.add("globe", stone([(0.110, -0.185), (0.182, -0.11), (0.214, 0.0), (0.182, 0.11), (0.080, 0.19)], G, (0, 1, -0.05), [(0, 0xD8E8FF), (0.36, 0xF8FAFF), (0.40, 0xE8F4FF), (0.44, 0x3C9CE8), (0.75, 0x58C4F8), (1, 0xA8ECFF)], cuts=26, seed=9, uneven=0.04), mat="jelly", rough=0, glow=[(0, 0.10), (1, 0.03)], finish=dict(light=0.8, edge=0.9, cells=0.12), **hold)
    # a fir tree in the snow, painted on the glass
    for y, w in ((1.20, 0.052), (1.245, 0.040), (1.285, 0.026)): c.mark("globe", [(-w, y - 0.018, 0.49), (0, y + 0.012, 0.50), (w, y - 0.018, 0.49)], 0.024, 0x1C6A6C, 1.0, (0.4, 0.4))
    c.mark("globe", [(0.0, 1.20, 0.49), (0.0, 1.165, 0.49)], 0.012, 0x6A3A34, 1.0, (1, 1)); c.mark("globe", [(-0.115, 1.35, 0.37), (-0.165, 1.28, 0.39)], 0.018, 0xFFFFFF, 0.95)
