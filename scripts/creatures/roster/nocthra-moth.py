"""Lampshade Moth: it never got over that lamp, so now it wears the shade."""
from kit.anatomy import *

FUR, SHADE, BRASS, WING = 0x6A4E94, 0xB0406E, 0xD8A05C, 0x8A6AB8

def build(c):
    c.add("body", block([(0, 0.13, -0.06, 0.060, 0.055), (0, 0.27, -0.03, 0.130, 0.120), (0, 0.42, 0.0, 0.150, 0.135), (0, 0.58, 0.02, 0.140, 0.125)], [(0, dark(FUR)), (0.5, FUR), (1, 0x8A6CB4)], up=(0, 0, 1), sides=7), mat="hide")
    c.add("stripes", [turned([(r, -0.018), (r * 1.10, 0.0), (r * 1.02, 0.022)], (0, y, z), (0, 1, 0.1), [(0, 0xB89AC8), (1, 0xF0DCE0)], sides=8, wide=(1, 0.9)) for y, z, r in ((0.215, -0.04, 0.108), (0.315, -0.02, 0.142))], mat="hide", rough=0.08)
    c.add("ruff", [rock((np.sin(a) * 0.125, 0.555 + 0.02 * np.cos(a * 3), 0.02 + np.cos(a) * 0.110), (0.165, 0.150, 0.150), [(0, 0xB49AC0), (1, 0xF6E6E6)], seed=i + 2, n=13) for i, a in enumerate(np.arange(7) * TAU / 7)], mat="hide", rough=0, finish=dict(cavity=0.6))
    # face in the light under the shade
    c.add("head", stone([(0.10, -0.12), (0.185, -0.05), (0.195, 0.05), (0.12, 0.14)], (0, 0.735, 0.03), color=[(0, 0xA684C4), (0.5, 0xC4A4D4), (1, 0xE8C8D0)], cuts=18, wide=(1.05, 0.95), seed=3, flats=[((s * 0.09, 0.0, 0.155), (s * 0.4, 0, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.090, 0.735, 0.186), 0.125, out=0.36, up=0.02, tall=1.12)
    c.add("nose", ball((0, 0.672, 0.222), (0.040, 0.028, 0.025), 0xF0A0A8, n=6), mat="ceramic")
    lamp = ((0, 0.90, 0), 0.6, 0.08)
    c.add("light", turned([(0.05, 0.0), (0.235, 0.004), (0.190, 0.05)], (0, 0.905, 0.015), color=[(0, 0xFFF0C0), (1, 0xFFC868)], sides=10), mat="glow", glow=0.55, rough=0, follow=lamp)
    c.add("shade", turned([(0.255, -0.010), (0.300, -0.012), (0.310, 0.012), (0.215, 0.215), (0.155, 0.330), (0.120, 0.335)], (0, 0.905, 0.015), color=[(0, 0xFFD088), (0.16, 0xF08A78), (0.35, SHADE), (0.8, 0xC4588A), (1, dark(SHADE))], sides=10), mat="painted", rough=0.04, glow=0.05, follow=lamp)
    c.add("trim", turned([(0.302, -0.028), (0.326, -0.020), (0.322, 0.026), (0.295, 0.030)], (0, 0.905, 0.015), color=BRASS, sides=10), turned([(0.158, 0.310), (0.172, 0.325), (0.165, 0.350), (0.06, 0.356), (0.05, 0.400), (0.030, 0.420)], (0, 0.905, 0.015), color=[(0, BRASS), (1, 0xF4CC8C)], sides=8), mat="metal", rough=0.04, follow=lamp)
    fr = [a for a in np.arange(20) * TAU / 20 + 0.157 if not (np.cos(a) > 0.72)]
    c.add("fringe", [block([(np.sin(a) * 0.312, 0.887, 0.015 + np.cos(a) * 0.312, 0.022), (np.sin(a) * 0.318, 0.820, 0.015 + np.cos(a) * 0.318, 0.025), (np.sin(a) * 0.318, 0.802, 0.015 + np.cos(a) * 0.318, 0.010)], [(0, BRASS), (1, 0xF8D8A0)], up=(np.sin(a), 0, np.cos(a)), sides=4) for a in fr], mat="painted", rough=0.05, follow=((0, 0.90, 0), 0.4, 0.12))
    # wings: two broad ones and a short one on each side, with a moon on them
    for s in (-1, 1):
        sway = dict(follow=((s * 0.1, 0.5, -0.06), 0.8, 0.22), phase=0.1 * s)
        c.add(f"wing {s}", plate([(s * 0.08, 0.52, -0.085), (s * 0.36, 0.66, -0.150), (s * 0.68, 0.74, -0.225)], 0.235, 0.030, [(0, 0x4A3480), (0.45, WING), (0.8, 0xB48ACC), (1, 0xE8B8D8)], face=(0, 0.1, 1), outline=[(0, 0.3), (0.45, 0.85), (0.80, 1.0), (1, 0.42)], cup=0.12), mat="painted", **sway)
        c.add(f"low wing {s}", plate([(s * 0.08, 0.40, -0.105), (s * 0.30, 0.30, -0.165), (s * 0.50, 0.12, -0.225)], 0.170, 0.026, [(0, 0x4A3480), (0.5, 0x7454A4), (1, 0xC890C8)], face=(0, 0.1, 1), outline=[(0, 0.3), (0.5, 1), (0.8, 0.85), (1, 0.20)], cup=0.12), mat="painted", **sway)
        c.add(f"moon {s}", ball((s * 0.475, 0.690, -0.135), (0.165, 0.165, 0.050), [(0, 0xE8A050), (1, 0xFFE0A0)], turn=(0, -s * 0.20, 0), n=9), mat="painted", rough=0, **sway); c.add(f"moon dark {s}", ball((s * 0.505, 0.708, -0.110), (0.105, 0.105, 0.040), 0x3A2468, turn=(0, -s * 0.20, 0), n=8), mat="painted", rough=0, **sway)
        c.add(f"feeler {s}", plate([(s * 0.165, 0.770, 0.110), (s * 0.290, 0.775, 0.190), (s * 0.400, 0.660, 0.230)], 0.046, 0.014, [(0, 0xB894C0), (1, 0xF6D0D4)], face=(0, 0.3, 1), outline="leaf"), mat="painted", follow=((s * 0.16, 0.77, 0.11), 0.4, 0.2))
        c.add(f"hand {s}", block([(s * 0.11, 0.44, 0.09, 0.034), (s * 0.175, 0.36, 0.185, 0.030), (s * 0.105, 0.38, 0.235, 0.024)], [(0, FUR), (1, 0xC8A0C8)], sides=5), mat="hide")
        c.add(f"leg {s}", block([(s * 0.075, 0.24, 0.0, 0.044), (s * 0.115, 0.12, 0.03, 0.032), (s * 0.115, 0.035, 0.02, 0.028)], [(0, FUR), (1, dark(FUR))], up=(0, 0, 1), sides=5), block([(s * 0.115, 0.028, -0.01, 0.040, 0.028), (s * 0.120, 0.030, 0.105, 0.046, 0.030)], 0x4A3470, sides=6), mat="hide")
    c.mark("shade", [(0.05, 1.16, 0.18), (0.075, 1.02, 0.26), (0.09, 0.93, 0.30)], 0.020, 0xF8B0B8, 0.7)
