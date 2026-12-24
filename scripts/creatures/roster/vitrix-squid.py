"""Saucer Squid: a flying saucer from very far away. What looks like its landing gear is the pilot."""
from kit.anatomy import *

HULL, DEEP, GLASS, SKIN, LAMP = 0x8C98C8, 0x3C3C80, 0x4CD4DC, 0xE0609C, 0xFFE08A

def build(c):
    tip = lambda m: m.turn(0.10, 0, -0.10, about=(0, 0.75, 0)); hull = dict(ground=False)
    c.add("saucer", tip(turned([(0.10, 0.585), (0.250, 0.605), (0.470, 0.690), (0.560, 0.755), (0.560, 0.790), (0.440, 0.850), (0.280, 0.900), (0.240, 0.900)], color=[(0, 0x2A2860), (0.30, DEEP), (0.50, 0x5C64A8), (0.60, 0xDCE4F8), (0.66, 0xDCE4F8), (0.72, HULL), (1, 0xB4C0E4)], sides=14)), mat="metal", rough=0.02, **hull)
    c.add("ring", tip(turned([(0.260, 0.885), (0.305, 0.895), (0.300, 0.930), (0.255, 0.940)], color=[(0, dark(0xB8743A)), (0.5, 0xE8A860), (1, 0xB8743A)], sides=12)), mat="metal", rough=0.02, **hull)
    # lamps round the rim
    c.add("lamps", [tip(ball((np.sin(a) * 0.548, 0.773, np.cos(a) * 0.548), (0.082, 0.062, 0.082), [(0, 0xE88C3C), (0.5, LAMP), (1, 0xFFF8D8)], n=8)) for a in np.arange(10) * TAU / 10 + 0.2], mat="glow", glow=0.42, rough=0, **hull)
    # the pilot under glass, squid head and all
    c.add("dome", tip(stone([(0.262, 0.0), (0.270, 0.06), (0.262, 0.19), (0.205, 0.34), (0.095, 0.44), (0.035, 0.47)], (0, 0.905, 0), color=[(0, 0x2A84B4), (0.4, GLASS), (0.8, 0x8CF0E8), (1, 0xE0FFF8)], cuts=26, seed=11, uneven=0.05, flats=[((s * 0.110, 0.155, 0.235), (s * 0.38, 0.08, 1)) for s in (-1, 1)])), mat="jelly", rough=0, glow=0.04, finish=dict(edge=0.8, light=0.85), **hull)
    for s in (-1, 1):
        c.add(f"eye {s}", tip(ball((s * 0.112, 1.065, 0.236), (0.125, 0.150, 0.070), INK, turn=(-0.08, s * 0.38, -s * 0.14), n=9)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25), **hull); c.add(f"spark {s}", tip(ball((s * 0.112 + 0.020, 1.102, 0.272), (0.038, 0.044, 0.020), 0xF4F0FF, n=6)), mat="eye", glow=0.6, **hull)
        c.add(f"fin {s}", tip(plate([(s * 0.110, 1.235, -0.02), (s * 0.235, 1.265, -0.06), (s * 0.320, 1.185, -0.09)], 0.080, 0.026, [(0, 0xB43C80), (1, 0xFF9CC4)], face=(0, 0.2, 1), outline=[(0, 0.6), (0.4, 1), (1, 0.2)])), mat="hide", follow=((0, 1.2, 0), 0.4, 0.12), phase=0.2 * s, **hull)
    # arms hang from the hatch, two of them long, with paddles
    c.add("hatch", tip(turned([(0.150, 0.52), (0.190, 0.545), (0.205, 0.600)], color=[(0, 0xB43C80), (1, 0x2A2860)], sides=9)), mat="hide", rough=0.04, **hull)
    for i in range(6):
        a = i * TAU / 6 + 0.5; r = 0.105; d = vec([np.sin(a), 0, np.cos(a)]); p = [d * r + (0, 0.55, 0), d * (r + 0.09) + (0, 0.38, 0), d * (r + 0.06) + (0, 0.22, 0), d * (r + 0.17) + (0, 0.13, 0)]
        c.add(f"arm {i}", block([(*q, 0.052 * (1 - 0.24 * k)) for k, q in enumerate(p)], [(0, 0x8A2C6C), (0.5, SKIN), (1, 0xFFA8CC)], up=(0, 0, 1), sides=5, cap=(0, 0.4)), mat="hide", rough=0.05, follow=(tuple(p[0]), 0.5, 0.35), phase=i / 6, **hull)
    for s in (-1, 1):
        p = [vec(q) for q in ((s * 0.07, 0.55, 0.09), (s * 0.20, 0.34, 0.20), (s * 0.16, 0.14, 0.27), (s * 0.30, 0.055, 0.34))]; c.add(f"long arm {s}", block([(*q, 0.034) for q in p], [(0, 0x8A2C6C), (1, SKIN)], up=(0, 0, 1), sides=5, cap=(0, 0)), plate([p[3] + (s * -0.03, 0, -0.02), p[3] + (s * 0.07, 0.015, 0.05), p[3] + (s * 0.15, 0.06, 0.09)], 0.062, 0.034, [(0, SKIN), (1, 0xFFB8D4)], face=(0, 1, 0.4), outline="petal"), mat="hide", rough=0.04, follow=(tuple(p[0]), 0.6, 0.30), phase=0.3 * s, **hull)
    c.mark("dome", [(-0.12, 1.27, 0.16), (-0.19, 1.19, 0.17), (-0.225, 1.10, 0.16)], 0.018, 0xFFFFFF, 0.9)
