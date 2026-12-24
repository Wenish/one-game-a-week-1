"""Overheat: a pressure gauge that is far beyond its red mark."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; m = vec([0, 0.66, 0])
    c.add("case", turned([(0.36, -0.14), (0.42, -0.10), (0.44, 0.08), (0.42, 0.13), (0.35, 0.13), (0.34, 0.06)], m, (0, 0, 1), [(0, 0x6A2A24), (0.4, 0xB85A2E), (0.75, 0xF0A858), (1, 0x5A2A2A)], sides=12), mat="metal", rough=0.03)
    c.add("face", turned([(0.02, 0.07), (0.35, 0.07), (0.02, 0.08)], m, (0, 0, 1), 0xF4E4D0, sides=12), mat="painted", rough=0)
    c.add("ticks", [block([(*(m + (np.sin(a) * 0.30, np.cos(a) * 0.30, 0.088)), 0.012, 0.010), (*(m + (np.sin(a) * 0.235, np.cos(a) * 0.235, 0.088)), 0.012, 0.010)], 0x4A2430, up=(0, 0, 1), sides=4) for a in np.linspace(-2.2, 0.6, 6)], mat="painted", rough=0)
    c.add("red", [block([(*(m + (np.sin(a) * 0.275, np.cos(a) * 0.275, 0.088)), 0.042, 0.012), (*(m + (np.sin(a + 0.36) * 0.275, np.cos(a + 0.36) * 0.275, 0.088)), 0.042, 0.012)], 0xE8402A, up=(0, 0, 1), sides=4, cap=(0, 0)) for a in (0.95, 1.33, 1.71, 2.09)], mat="glow", glow=0.30, rough=0)
    a = 2.35; c.add("needle", block([(*(m + (-np.sin(a) * 0.09, -np.cos(a) * 0.09, 0.105)), 0.022, 0.012), (*(m + (0, 0, 0.105)), 0.030, 0.014), (*(m + (np.sin(a) * 0.27, np.cos(a) * 0.27, 0.105)), 0.006, 0.008)], 0x2A1424, up=(0, 0, 1), sides=5), turned([(0.05, 0), (0.05, 0.03), (0.02, 0.045)], m + (0, 0, 0.10), (0, 0, 1), 0xF0A858, sides=7), mat="metal", rough=0)
    c.add("pipe", block([(0, 0.24, 0, 0.085), (0, 0.10, 0, 0.085)], 0xA84E30, up=(0, 0, 1), sides=8, cap=(0, 0)), block([(-0.45, 0.10, 0, 0.115), (0.45, 0.10, 0, 0.115)], [(0, 0x6A2A24), (0.5, 0xC8683A), (1, 0x6A2A24)], sides=8, cap=(0, 0)), [block([(x - 0.045, 0.10, 0, 0.150), (x + 0.045, 0.10, 0, 0.150)], [(0, 0x8A3A28), (1, 0xE8924A)], sides=8, cap=(0, 0)) for x in (-0.40, 0, 0.40)], mat="metal", rough=0.03)
    for i, (x, h, l) in enumerate(((-0.22, 0.26, -0.05), (0.02, 0.38, 0.02), (0.24, 0.28, 0.06))): flame(c, f"flame {i}", (x, 1.02 + (0.04 if i == 1 else -0.04), -0.02), h, 0.12, lean=(l, 0), seed=i)
    c.add("crack", [block([(*(m + a + (0, 0, 0.13)), 0.010), (*(m + b + (0, 0, 0.13)), 0.006)], 0xFFFFFF, up=(0, 0, 1), sides=4) for a, b in ((vec([0.20, -0.26, 0]), vec([0.10, -0.12, 0])), (vec([0.10, -0.12, 0]), vec([0.13, 0.02, 0])), (vec([0.10, -0.12, 0]), vec([-0.05, -0.17, 0])))], mat="crystal", glow=0.3, rough=0)
