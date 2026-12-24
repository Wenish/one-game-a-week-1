"""Candle Rat: someone put a candle on its head, and it has been very serious about it ever since."""
from kit.anatomy import *

FUR, BELLY, WAX, PINK = 0x7468A0, 0xC8B4D0, 0xF2E0CC, 0xE88FA0

def build(c):
    c.add("body", stone([(0.175, 0.0), (0.262, 0.10), (0.255, 0.24), (0.175, 0.40), (0.11, 0.47)], (0, 0.045, -0.03), color=[(0, dark(FUR)), (0.5, FUR), (1, 0x8E80B8)], cuts=22, wide=(1, 0.95), seed=5), mat="hide", rough=0)
    c.add("belly", plate([(0, 0.440, 0.125), (0, 0.275, 0.232), (0, 0.090, 0.215)], 0.135, 0.040, [(0, BELLY), (1, 0xA890BC)], outline=[(0, 0.4), (0.55, 1), (1, 0.6)]), mat="hide")
    nod = ((0, 0.52, 0), 0.6, 0.06)
    c.add("head", block([(0, 0.640, -0.150, 0.105, 0.095), (0, 0.660, -0.010, 0.185, 0.160), (0, 0.630, 0.135, 0.150, 0.128), (0, 0.590, 0.265, 0.080, 0.074), (0, 0.580, 0.345, 0.045, 0.042)], [(0, FUR), (0.5, 0x8E80B8), (1, 0xB4A4C8)], sides=9, cap=(0.4, 0)), mat="hide", rough=0.05, follow=nod)
    c.add("nose", ball((0, 0.592, 0.370), (0.066, 0.056, 0.050), PINK, n=7), mat="ceramic", follow=nod); c.add("teeth", box((0, 0.512, 0.312), (0.054, 0.066, 0.018), 0xF8F0E8, taper=1.1), mat="ceramic", rough=0, follow=nod)
    eyes(c, (0.120, 0.690, 0.152), 0.100, out=0.55, up=0.12, tall=1.2, follow=nod)
    c.add("whiskers", [block([(s * 0.060, 0.580, 0.290, 0.006), (s * 0.200, 0.580 + d, 0.310, 0.003)], 0xE8DCF0, up=(0, 0, 1), sides=3) for s in (-1, 1) for d in (-0.035, 0.03)], mat="painted", rough=0, follow=nod)
    for s in (-1, 1):
        c.add(f"ear {s}", [turned([(0.128, -0.014), (0.136, 0.006), (0.110, 0.018), (0.090, 0.004)], (s * 0.200, 0.835, -0.040), (s * 0.42, 0.12, 1), [(0, FUR), (0.5, 0x8E80B8), (0.8, PINK), (1, PINK)], sides=9)], mat="hide", rough=0.06, follow=nod)
        c.add(f"arm {s}", block([(s * 0.165, 0.415, 0.080, 0.050), (s * 0.200, 0.320, 0.200, 0.044), (s * 0.075, 0.345, 0.290, 0.034)], [(0, FUR), (0.8, 0x8E80B8), (1, PINK)], sides=6), rock((s * 0.045, 0.350, 0.295), (0.075, 0.066, 0.062), PINK, seed=3, n=11), mat="hide")
        c.add(f"foot {s}", block([(s * 0.155, 0.040, 0.050, 0.060, 0.040), (s * 0.165, 0.036, 0.215, 0.066, 0.036), (s * 0.165, 0.020, 0.285, 0.044, 0.020)], [(0, FUR), (0.4, PINK), (1, 0xF4B0B8)], sides=6), mat="hide")
    c.add("tail", block([(0.03, 0.090, -0.250, 0.046), (0.160, 0.040, -0.370, 0.036), (0.340, 0.036, -0.300, 0.030), (0.430, 0.040, -0.120, 0.024), (0.400, 0.090, 0.040, 0.016), (0.430, 0.190, 0.090, 0.006)], [(0, 0xB86A88), (1, 0xF4B0B8)], sides=6), mat="hide", follow=((0.0, 0.09, -0.25), 0.8, 0.05))
    # the candle: short, thick, and running down over its brows
    k = dict(follow=nod)
    c.add("candle", turned([(0.150, 0.0), (0.128, 0.035), (0.120, 0.250), (0.108, 0.272), (0.070, 0.262)], (0, 0.785, -0.020), color=[(0, 0xC8A8A8), (0.4, WAX), (1, 0xFFF6E0)], sides=9), mat="ceramic", rough=0.05, **k)
    c.add("wax", [block([(np.sin(a) * 0.108, 1.055, -0.020 + np.cos(a) * 0.108, 0.034, 0.024), (np.sin(a) * 0.128, 0.980, -0.020 + np.cos(a) * 0.128, 0.032, 0.022), (np.sin(a) * 0.150, 0.835, -0.020 + np.cos(a) * 0.150, 0.034, 0.024), (np.sin(a) * r, y, -0.020 + np.cos(a) * r, 0.026, 0.022)], [(0, 0xFFF6E0), (1, WAX)], up=(np.sin(a), 0, np.cos(a)), sides=6, cap=(0.3, 0.5)) for a, r, y in ((0.10, 0.175, 0.765), (0.95, 0.188, 0.745), (-0.85, 0.185, 0.760), (2.0, 0.195, 0.72), (3.2, 0.180, 0.75), (4.3, 0.195, 0.71))], mat="ceramic", rough=0.05, **k)
    c.add("wick", block([(0, 1.040, -0.02, 0.010), (0, 1.085, -0.02, 0.009)], 0x2A1A30, up=(0, 0, 1), sides=4), mat="painted", rough=0, **k); flame(c, "flame", (0, 1.065, -0.020), 0.230, 0.090, seed=4, tongues=3, glow=0.45)
