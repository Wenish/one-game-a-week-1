"""Matchbox Mimic: a matchbox that bites. The matches are its teeth and its legs, and one is already lit."""
from kit.anatomy import *

PAPER, STRIKE, WOOD, HEAD, CARD = 0xD8443A, 0x4A2A3C, 0xE8BC84, 0xC02A3C, 0xE8CDA0

def match(a, b, wide=0.024, head=HEAD):
    a, b = vec(a), vec(b); d = unit(b - a); return [block([(*a, wide), (*b, wide * 0.95)], [(0, 0xB87C50), (1, WOOD)], up=(0.1, 0.2, 1), sides=4, cap=(0, 0)), block([(*(b - d * 0.02), wide * 1.1), (*(b + d * 0.03), wide * 1.75), (*(b + d * 0.075), wide * 1.0)], [(0, dark(head)), (0.6, head), (1, light(head, 0.4))], up=(0.1, 0.2, 1), sides=6)]

def build(c):
    c.slant = 0.4
    top = lambda m: m.move(0, -0.045, 0).turn(-0.36, 0, 0, about=(0, 0.40, -0.26)); low = lambda m: m.turn(0.10, 0, 0, about=(0, 0.36, -0.26)); T = dict(follow=((0, 0.42, -0.26), 0.7, 0.10))
    # sleeve: the upper jaw
    c.add("sleeve", top(box((0, 0.660, 0.02), (0.660, 0.040, 0.600), [(0, dark(PAPER)), (1, PAPER)])), [top(box((s * 0.315, 0.545, 0.02), (0.040, 0.235, 0.600), STRIKE)) for s in (-1, 1)], top(box((0, 0.545, -0.265), (0.64, 0.225, 0.035), dark(PAPER))), mat="painted", rough=0.05, **T)
    c.add("label", top(box((0, 0.683, 0.02), (0.470, 0.016, 0.420), CARD)), mat="painted", rough=0.03, **T); c.add("sun", top(ball((0, 0.695, 0.02), (0.215, 0.022, 0.215), [(0, 0xE8862C), (1, 0xF0A840)], n=8)), [top(plate([(np.sin(a) * 0.10, 0.697, 0.02 + np.cos(a) * 0.10), (np.sin(a) * 0.178, 0.697, 0.02 + np.cos(a) * 0.178)], 0.030, 0.012, 0xE8862C, face=(0, 1, 0), outline=[(0, 1), (1, 0.05)])) for a in np.arange(8) * TAU / 8], mat="painted", rough=0, **T)
    c.add("gum", top(box((0, 0.622, 0.02), (0.60, 0.040, 0.55), [(0, 0x8A2038), (1, 0x5A1230)])), mat="hide", rough=0, **T)
    c.add("upper teeth", [m for x, l in ((-0.235, 0.13), (-0.12, 0.10), (0.0, 0.12), (0.12, 0.10), (0.235, 0.13)) for m in (top(q) for q in match((x, 0.62, 0.265), (x, 0.62 - l, 0.275)))], mat="ceramic", rough=0, **T)
    # drawer: the lower jaw
    c.add("drawer", low(box((0, 0.275, 0.10), (0.590, 0.040, 0.640), [(0, dark(CARD)), (1, CARD)])), [low(box((s * 0.280, 0.330, 0.10), (0.036, 0.140, 0.640), CARD)) for s in (-1, 1)], low(box((0, 0.325, 0.405), (0.590, 0.130, 0.036), CARD)), low(box((0, 0.335, -0.205), (0.590, 0.150, 0.036), CARD)), mat="painted", rough=0.05)
    c.add("tongue", low(block([(0, 0.325, -0.12, 0.165, 0.050), (0, 0.345, 0.10, 0.175, 0.048), (0, 0.365, 0.29, 0.140, 0.042), (0, 0.360, 0.355, 0.070, 0.026)], [(0, 0x7A1838), (0.6, 0xE0586A), (1, 0xF08484)], sides=6)), mat="ceramic", rough=0.05)
    c.add("lower teeth", [m for x, l in ((-0.225, 0.150), (-0.08, 0.110), (0.08, 0.110), (0.225, 0.150)) for m in (low(q) for q in match((x, 0.30, 0.375), (x, 0.36 + l, 0.385)))], mat="ceramic", rough=0)
    c.add("hinge", block([(0, 0.27, -0.215, 0.280, 0.022), (0, 0.38, -0.255, 0.300, 0.028), (0, 0.52, -0.300, 0.300, 0.022)], [(0, CARD), (1, dark(PAPER))], up=(0, 0, 1), sides=4, cap=(0, 0)), mat="painted", rough=0.05)
    # eyes sit on the front edge
    c.add("whites", [top(ball((s * 0.165, 0.735, 0.285), (0.180, 0.185, 0.130), [(0, 0xD8B8A8), (0.5, 0xF8ECDC), (1, 0xFFFFFF)], n=9)) for s in (-1, 1)], mat="ceramic", rough=0, **T)
    c.add("pupils", [top(ball((s * 0.156, 0.722, 0.343), (0.090, 0.108, 0.036), INK, n=8)) for s in (-1, 1)], mat="ceramic", rough=0, finish=dict(gloss=0, edge=0, light=0.25), **T); c.add("sparks", [top(ball((s * 0.156 + 0.020, 0.752, 0.358), (0.030, 0.034, 0.014), 0xFFFFFF, n=6)) for s in (-1, 1)], mat="eye", glow=0.6, **T)
    # legs are four spent matches with feet of char
    c.add("legs", [m for x, z, f, g in ((-0.21, 0.26, -0.27, 0.32), (0.21, 0.26, 0.27, 0.27), (-0.21, -0.10, -0.27, -0.14), (0.21, -0.10, 0.27, -0.19)) for m in match((x, 0.30, z), (f, 0.075, g), 0.032, 0x3A2440)], mat="ceramic", rough=0)
    # one lit match, struck on its own side
    c.add("lit match", [top(m) for m in match((0.255, 0.60, -0.12), (0.300, 0.900, -0.13), 0.028)], mat="ceramic", rough=0, **T); e = top(box((0.302, 0.925, -0.13), (0.01, 0.01, 0.01))).v.mean(0); flame(c, "flame", tuple(e), 0.260, 0.082, seed=5, **T)
