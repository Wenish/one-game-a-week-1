"""Faucet Eel: a hose with a mind of its own. It rears up out of its coils, a brass tap for a face, and never quite stops running."""
from kit.anatomy import *

SKIN, DEEP, FIN, BRASS, WATER = 0x2C8CA8, 0x24346C, 0x7C5CD8, 0xB8743A, 0x8CE8FF

def build(c):
    c.slant = 0.5
    # coils on the ground, then up in one long S
    a = np.linspace(-0.6, 5.6, 11); coil = [(np.sin(t) * (0.335 - 0.012 * i), 0.10 + 0.010 * i, np.cos(t) * (0.300 - 0.012 * i) - 0.03) for i, t in enumerate(a)]
    c.add("coil", block([(*p, 0.045 + 0.075 * min(i / 4, 1)) for i, p in enumerate(coil)], [(0, FIN), (0.15, DEEP), (0.5, SKIN), (1, 0x3CA4B8)], sides=7, cap=(0.2, 0)), mat="hide", rough=0.04)
    neck = [(-0.20, 0.20, 0.20, 0.120), (0.02, 0.26, 0.20, 0.124), (0.17, 0.40, 0.08, 0.122), (0.17, 0.60, -0.06, 0.118), (0.04, 0.80, -0.10, 0.115), (0.0, 0.96, -0.02, 0.122)]
    c.add("neck", block(neck, [(0, SKIN), (0.5, 0x3CA4B8), (1, SKIN)], up=(0, 0, 1), sides=8, cap=(0.3, 0)), mat="hide", rough=0.04, follow=((0, 0.3, 0.1), 0.9, 0.08))
    # pale belly plates and a fin down the back
    sway = dict(follow=((0, 0.3, 0.1), 0.9, 0.08))
    c.add("fin", [plate([(x, y, z), (x * 1.1, y + 0.05, z - 0.10), (x * 1.2, y + 0.07, z - 0.19)], w, 0.018, [(0, DEEP), (0.6, FIN), (1, 0xC0A4FF)], face=(1, 0, 0), outline=[(0, 1), (0.6, 0.85), (1, 0.2)]) for x, y, z, w in ((0.19, 0.42, -0.02, 0.085), (0.185, 0.56, -0.13, 0.095), (0.10, 0.72, -0.19, 0.100), (0.02, 0.88, -0.17, 0.095))], mat="painted", rough=0.05, **sway)
    c.add("clamps", [block([(*(vec(p) - vec(d) * 0.022), r), (*(vec(p) + vec(d) * 0.022), r)], [(0, BRASS), (1, 0xE8A860)], up=(0, 0, 1), sides=8, cap=(0, 0)) for p, d, r in (((0.185, 0.50, 0.01), unit([0.0, 1, -0.7]), 0.138), ((0.0, 0.93, -0.035), unit([0, 1, 0.45]), 0.140))], mat="metal", rough=0.02, **sway)
    # the tap: a heavy brass body, spout bent down in front, a valve wheel on top like a little hat
    c.add("head", block([(0, 1.035, -0.13, 0.115, 0.110), (0, 1.055, -0.04, 0.172, 0.158), (0, 1.050, 0.10, 0.160, 0.146), (0, 1.030, 0.17, 0.105, 0.100)], [(0, dark(BRASS)), (0.4, BRASS), (0.8, 0xE0984E), (1, BRASS)], sides=8, cap=(0.3, 0)), mat="metal", rough=0.04, **sway)
    c.add("spout", block([(0, 1.030, 0.14, 0.092), (0, 1.030, 0.28, 0.080), (0, 0.985, 0.375, 0.076), (0, 0.885, 0.400, 0.074)], [(0, BRASS), (0.6, 0xE8A860), (1, BRASS)], sides=8, cap=(0, 0)), turned([(0.074, 0), (0.096, 0.012), (0.096, 0.050), (0.080, 0.062)], (0, 0.855, 0.402), color=[(0, dark(BRASS)), (1, 0xE8A860)], sides=8), mat="metal", rough=0.03, **sway)
    c.add("water", block([(0, 0.875, 0.402, 0.056), (0, 0.740, 0.408, 0.040), (0.004, 0.665, 0.410, 0.058), (0.004, 0.600, 0.410, 0.020)], [(0, 0x4CB4F0), (0.6, WATER), (1, 0xE0FCFF)], up=(0, 0, 1), sides=6, cap=(0, 0.3)), mat="jelly", glow=0.12, rough=0.05, follow=((0, 0.88, 0.4), 0.3, 0.2), ground=False)
    c.add("stem", turned([(0.052, 0), (0.040, 0.03), (0.034, 0.10)], (0, 1.195, 0.0), color=BRASS, sides=7), mat="metal", rough=0.02, **sway)
    c.add("wheel", [block([(np.sin(t) * 0.02, 1.300, np.cos(t) * 0.02, 0.026, 0.020), (np.sin(t) * 0.145, 1.306, np.cos(t) * 0.145, 0.024, 0.020)], 0xD0446C, sides=5, cap=(0, 0)) for t in np.arange(4) * TAU / 4 + 0.5], [ball((np.sin(t) * 0.165, 1.306, np.cos(t) * 0.165), (0.078, 0.066, 0.078), [(0, 0x8A2448), (0.5, 0xE0507C), (1, 0xFF9CB4)], n=7) for t in np.arange(4) * TAU / 4 + 0.5], ball((0, 1.312, 0), (0.075, 0.055, 0.075), 0xE8A860, n=7), mat="ceramic", rough=0, **sway)
    eyes(c, (0.142, 1.085, 0.105), 0.094, out=0.72, up=0.10, iris=0xFFF0C0, glow=0.35, follow=((0, 0.3, 0.1), 0.9, 0.08)); c.add("pupils", [ball((s * 0.164, 1.083, 0.128), (0.040, 0.070, 0.030), 0x140E26, turn=(-0.1, s * 0.72, 0), n=7) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **sway)
    c.mark("spout", [(0.04, 1.095, 0.24), (0.045, 1.05, 0.37)], 0.013, 0xFFE0B0, 0.9)
