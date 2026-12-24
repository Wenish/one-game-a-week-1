"""Honeydipper Bee: a round bumblebee in a flight cap, whose sting is a honey dipper, dripping."""
from kit.anatomy import *

GOLD, COCOA, WING, HONEY = 0xF0AC34, 0x4A2C34, 0xC8E8E8, 0xE8841E

def build(c):
    c.slant = 0.6
    B = [(0, 0.60, -0.36, 0.150, 0.140), (0, 0.63, -0.22, 0.240, 0.225), (0, 0.66, -0.02, 0.270, 0.255), (0, 0.68, 0.15, 0.220, 0.215)]
    c.add("abdomen", block(B, [(0, COCOA), (0.13, COCOA), (0.16, GOLD), (1, 0xFFC860)], sides=9, cap=(0.4, 0.2)), mat="hide", rough=0.04)
    c.add("stripes", [block([(0, 0.632 + (z + 0.22) * 0.13, z - 0.036, 0.255 + e, 0.240 + e), (0, 0.632 + (z + 0.22) * 0.13, z + 0.036, 0.262 + e, 0.247 + e)], [(0, dark(COCOA)), (1, 0x6A4048)], sides=9, cap=(0, 0)) for z, e in ((-0.170, 0.004), (0.035, 0.022))], mat="hide", rough=0.04)
    c.add("ruff", [rock((np.sin(a) * 0.150, 0.73 + np.cos(a) * 0.140, 0.185), (0.175, 0.165, 0.155), [(0, 0xD8A048), (1, 0xFFE4A0)], seed=i, n=12) for i, a in enumerate(np.arange(7) * TAU / 7)], mat="hide", rough=0)
    c.add("head", stone([(0.10, -0.17), (0.205, -0.08), (0.220, 0.04), (0.14, 0.17)], (0, 0.755, 0.330), (0, 1, 0.05), [(0, 0xB87A34), (0.4, 0xF0B850), (1, 0xFFD078)], cuts=20, wide=(1.1, 0.9), seed=11), mat="hide", rough=0)
    c.add("mask", block([(0, 0.715, 0.440, 0.150, 0.100), (0, 0.705, 0.525, 0.105, 0.070)], [(0, 0xF0C880), (1, 0xFFEEC8)], sides=8), mat="hide")
    for s in (-1, 1):
        c.add(f"eye {s}", ball((s * 0.150, 0.790, 0.475), (0.150, 0.185, 0.100), INK, turn=(-0.1, s * 0.55, 0), n=9), ball((s * 0.165, 0.835, 0.525), (0.050, 0.056, 0.024), 0xF4F0FF, turn=(-0.1, s * 0.55, 0), n=6), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0, light=0.25, rim=0.1))
        c.add(f"antenna {s}", block([(s * 0.07, 0.94, 0.38, 0.016), (s * 0.115, 1.06, 0.44, 0.014), (s * 0.165, 1.08, 0.54, 0.014)], COCOA, up=(0, 0, 1), sides=4), ball((s * 0.17, 1.082, 0.548), 0.055, 0xFFC860, n=6), mat="hide", follow=((s * 0.07, 0.94, 0.38), 0.3, 0.2), phase=0.1 * s)
    c.add("smile", block([(-0.045, 0.668, 0.540, 0.008), (0.0, 0.646, 0.552, 0.013), (0.045, 0.668, 0.540, 0.008)], 0x5A1C28, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    # an old pilot's cap and goggles pushed up
    c.add("cap", turned([(0.222, 0.0), (0.232, 0.03), (0.195, 0.125), (0.110, 0.180)], (0, 0.835, 0.315), (0, 1, -0.22), [(0, 0x6A3420), (0.4, 0x9A5230), (1, 0xC07848)], sides=9, wide=(1.02, 0.94)), mat="hide", rough=0.05)
    c.add("goggles", [turned([(0.066, -0.02), (0.074, 0.02), (0.058, 0.034)], (s * 0.082, 0.985, 0.425), (s * 0.2, 0.75, 1), [(0, 0x8A5A2C), (1, 0xE8B860)], sides=8) for s in (-1, 1)], [ball((s * 0.086, 1.000, 0.445), (0.096, 0.096, 0.03), [(0, 0x3AA0A8), (1, 0xC8F4F0)], turn=(-0.64, s * 0.2, 0), n=8) for s in (-1, 1)], mat="metal", rough=0)
    # four wings of glass
    for s in (-1, 1):
        root = vec([s * 0.12, 0.88, 0.02])
        for i, (d, l, w) in enumerate(((unit(vec([s * 1.0, 0.95, -0.25])), 0.50, 0.135), (unit(vec([s * 1.0, 0.25, -0.70])), 0.38, 0.105))): c.add(f"wing {s} {i}", plate([root - (0, 0.03, 0.10 * i), root + d * l * 0.5 + (0, 0.02, 0), root + d * l], w, 0.018, [(0, 0x7AB0C0), (0.4, WING), (1, 0xF4FFFF)], face=(-s * 0.12, 0.6, 0.8), outline=[(0, 0.2), (0.45, 0.85), (0.75, 1), (0.95, 0.6), (1, 0.3)]), mat="crystal", follow=(tuple(root), 0.5, 0.40), phase=0.1 * i, finish=dict(clear=0.1))
    # the dipper
    ax = unit(vec([0, -0.55, -1])); P = lambda h: tuple(vec([0, 0.60, -0.42]) + ax * h)
    c.add("handle", turned([(0.036, 0), (0.032, 0.13)], P(0), ax, [(0, 0x6A4028), (1, 0xB88050)], sides=6), mat="hide", rough=0.03)
    c.add("dipper", [turned([(0.040, 0), (r, 0.012), (r, 0.030), (0.040, 0.042)], P(0.115 + 0.047 * i), ax, [(0, 0x8A5A34), (0.5, 0xD8A468), (1, 0x8A5A34)], sides=8) for i, r in enumerate((0.072, 0.094, 0.100, 0.088, 0.060))], mat="hide", rough=0.02)
    q = vec(P(0.27)); c.add("honey", block([(0, q[1] - 0.02, q[2] + 0.01, 0.085, 0.080), (0, q[1] - 0.115, q[2], 0.052, 0.05), (0, q[1] - 0.19, q[2], 0.028), (0, q[1] - 0.25, q[2], 0.040), (0, q[1] - 0.29, q[2], 0.012)], [(0, HONEY), (0.6, 0xFFB838), (1, 0xFFE08A)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.04)
    for i, z in enumerate((0.16, 0.0, -0.17)):
        for s in (-1, 1): c.add(f"leg {s} {i}", block([(s * 0.13, 0.48, z, 0.036), (s * 0.24, 0.36, z + 0.05, 0.034), (s * 0.20, 0.21 + 0.03 * i, z + 0.07, 0.040), (s * 0.19, 0.15 + 0.03 * i, z + 0.10, 0.030)], [(0, COCOA), (1, dark(COCOA))], up=(0, 0, 1), sides=5), mat="hide", follow=((s * 0.13, 0.48, z), 0.4, 0.06), phase=0.1 * i)
