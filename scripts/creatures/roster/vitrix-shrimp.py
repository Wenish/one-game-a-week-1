"""Lightbulb Shrimp: a shrimp whose head is a glowing bulb, screwed into its shell. Every spell makes it brighter."""
from kit.anatomy import *

SHELL, DEEP, PINK, BRASS, GLOW = 0x3C8CD8, 0x2C3C9C, 0xE87CB4, 0xB8743A, 0xF6CC68

def build(c):
    c.slant = 0.5
    # the body curls down from the neck, forward under it, in five overlapping rings of shell
    path = [vec(p) for p in ((0, 0.70, -0.04), (0, 0.55, -0.17), (0, 0.39, -0.21), (0, 0.24, -0.14), (0, 0.155, 0.02), (0, 0.13, 0.17))]; wide = [0.165, 0.200, 0.195, 0.165, 0.128, 0.090]
    for i in range(5):
        a, b = path[i], path[i + 1]; d = b - a; c.add(f"ring {i}", block([(*(a - d * 0.08), wide[i] * 0.84, wide[i] * 0.80), (*(a + d * 0.45), wide[i], wide[i] * 0.95), (*(b + d * 0.10), wide[i + 1] * 1.10, wide[i + 1] * 1.05)], [(0, DEEP), (0.5, SHELL), (0.9, 0x8CD4F8), (1, PINK if i % 2 else 0xB0E8FF)], up=(0, 0.3, 1), sides=8, cap=(0, 0)), mat="ceramic", rough=0.05)
    c.add("fan", [plate([(0, 0.12, 0.17), (np.sin(a) * 0.12, 0.075, 0.17 + np.cos(a) * 0.12), (np.sin(a) * 0.235, 0.035, 0.17 + np.cos(a) * 0.235)], 0.062, 0.030, [(0, DEEP), (0.5, PINK), (1, 0xFFC0DC)], face=(0, 1, 0.2), outline=[(0, 0.4), (0.7, 1), (1, 0.5)]) for a in (-1.0, -0.5, 0.0, 0.5, 1.0)], mat="painted", rough=0.05)
    # swimming legs on the belly, and it stands on its curl
    c.add("legs", [horn([(s * 0.10, y, z), (s * 0.17, y - 0.07, z + 0.08), (s * 0.15, y - 0.15, z + 0.13)], 0.030, PINK) for y, z in ((0.42, -0.06), (0.33, -0.01)) for s in (-1, 1)], mat="hide", rough=0.04)
    # claws: big clubs for knocking on glass
    for s in (-1, 1):
        c.add(f"arm {s}", block([(s * 0.13, 0.63, 0.04, 0.045), (s * 0.29, 0.52, 0.10, 0.038), (s * 0.27, 0.46, 0.25, 0.045)], [(0, DEEP), (1, SHELL)], up=(0, 0, 1), sides=6), mat="ceramic", follow=((s * 0.13, 0.63, 0.04), 0.4, 0.08), phase=0.2 * s)
        c.add(f"club {s}", block([(s * 0.265, 0.47, 0.22, 0.055), (s * 0.255, 0.53, 0.31, 0.092, 0.085), (s * 0.235, 0.63, 0.345, 0.060, 0.050)], [(0, 0xC84C94), (0.5, PINK), (1, 0xFFC8E0)], up=(1, 0, 0), sides=7), mat="ceramic", rough=0.05, follow=((s * 0.13, 0.63, 0.04), 0.4, 0.08), phase=0.2 * s)
    # screw thread of brass
    c.add("socket", [turned([(0.128 + 0.002 * i, 0), (0.158, 0.022), (0.134, 0.050)], (0, 0.675 + i * 0.044, 0.005 + i * 0.006), (0, 1, 0.14), [(0, dark(BRASS)), (0.5, 0xE8A860), (1, BRASS)], sides=9, turn=0.2 * i) for i in range(3)], mat="metal", rough=0.02)
    # the bulb is its head
    h = lambda m: m.turn(-0.24, 0, 0, about=(0, 0.80, 0.03))
    c.add("bulb", h(stone([(0.110, -0.24), (0.165, -0.165), (0.262, -0.03), (0.282, 0.07), (0.225, 0.19), (0.095, 0.25)], (0, 1.030, 0.055), (0, 1, 0.10), [(0, 0xE88C4C), (0.3, 0xEEA84C), (0.65, GLOW), (1, 0xFBE4A4)], cuts=26, seed=3, uneven=0.05, flats=[((s * 0.115, 1.03 - 0.99, 0.232), (s * 0.40, 0.0, 1)) for s in (-1, 1)])), mat="jelly", rough=0, glow=0.10, finish=dict(light=0.8, edge=0.8, cells=0.14, shade=0xB04A5C))
    for s in (-1, 1):
        c.add(f"eye {s}", h(ball((s * 0.122, 1.045, 0.300), (0.092, 0.116, 0.058), INK, turn=(0, s * 0.38, 0), n=8)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25)); c.add(f"spark {s}", h(ball((s * 0.122 + 0.018, 1.073, 0.326), (0.030, 0.034, 0.018), 0xF4F0FF, n=6)), mat="eye", glow=0.6)
    c.add("smile", h(block([(-0.055, 0.965, 0.288, 0.009), (-0.028, 0.942, 0.300, 0.013), (0.0, 0.935, 0.304, 0.014), (0.028, 0.942, 0.300, 0.013), (0.055, 0.965, 0.288, 0.009)], 0x7A2C3C, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0)
    c.add("feelers", [h(horn([(s * 0.11, 1.235, 0.13), (s * 0.24, 1.37, 0.17), (s * 0.40, 1.33, 0.08), (s * 0.48, 1.18, -0.03)], 0.020, PINK, tip=0xFFD0E4)) for s in (-1, 1)], mat="hide", rough=0, follow=((0, 1.2, 0.1), 0.5, 0.30))
    c.mark("bulb", [(-0.16, 1.22, 0.05), (-0.215, 1.14, 0.07), (-0.235, 1.04, 0.07)], 0.022, 0xFFFFFF, 0.9)
