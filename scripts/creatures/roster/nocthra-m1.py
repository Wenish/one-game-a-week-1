"""Shadeling: a drop of night with two bright eyes, no bigger than a cushion. Others leave them behind when they go."""
from kit.anatomy import *

NIGHT, PLUM, EDGE = 0x3A2A72, 0x5C45A8, 0x9A78DC

def build(c):
    top = ((0, 0.40, 0), 0.6, 0.16)
    c.add("body", block([(0, 0.13, 0, 0.215, 0.190), (0, 0.28, 0, 0.250, 0.215), (0, 0.46, 0.005, 0.222, 0.195), (0, 0.61, -0.015, 0.145, 0.130), (0.035, 0.745, -0.055, 0.082, 0.078), (0.125, 0.835, -0.080, 0.050), (0.225, 0.805, -0.065, 0.012)], [(0, dark(NIGHT)), (0.3, NIGHT), (0.65, PLUM), (1, EDGE)], up=(0, 0, 1), sides=10, cap=(0, 0)), mat="hide", follow=top)
    # its hem: rags that it walks on
    c.add("hem", [plate([(np.sin(a) * 0.150, 0.27, np.cos(a) * 0.130), (np.sin(a) * 0.235, 0.14, np.cos(a) * 0.205), (np.sin(a + 0.12) * 0.290, 0.002, np.cos(a + 0.12) * 0.255)], 0.105, 0.030, [(0, NIGHT), (0.5, PLUM), (1, EDGE)], face=(np.sin(a), 0.2, np.cos(a)), outline=[(0, 0.8), (0.55, 1), (1, 0.06)]) for a in np.arange(9) * TAU / 9 + 0.2], mat="hide", follow=((0, 0.35, 0), 0.4, 0.10))
    c.add("collar", [plate([(np.sin(a) * 0.175, 0.400, np.cos(a) * 0.155), (np.sin(a) * 0.268, 0.300, np.cos(a) * 0.232), (np.sin(a) * 0.300, 0.185, np.cos(a) * 0.265)], 0.090, 0.028, [(0, NIGHT), (0.6, 0x6E54BC), (1, EDGE)], face=(np.sin(a), 0.2, np.cos(a)), outline="scale") for a in np.arange(9) * TAU / 9 + 0.35 if np.cos(a) < 0.72], mat="hide", follow=((0, 0.40, 0), 0.4, 0.08))
    for s in (-1, 1): c.add(f"arm {s}", block([(s * 0.180, 0.385, 0.07, 0.055), (s * 0.290, 0.350, 0.150, 0.056), (s * 0.335, 0.425, 0.205, 0.020)], [(0, NIGHT), (0.6, PLUM), (1, EDGE)], up=(0, 0, 1), sides=6), mat="hide", follow=((s * 0.18, 0.38, 0.05), 0.25, 0.10), phase=0.2 * s)
    eyes(c, (0.094, 0.455, 0.180), 0.118, out=0.28, up=0.05, tall=1.25, iris=0xF07AD8, glow=0.5)
    c.add("smile", block([(-0.040, 0.352, 0.216, 0.007), (0, 0.334, 0.224, 0.013), (0.040, 0.352, 0.216, 0.007)], 0xF07AD8, up=(0, 0, 1), sides=5), mat="glow", glow=0.4, rough=0)
