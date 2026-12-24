"""Telescope Heron: a tall wader whose face is a brass telescope. Long thin lines below, one heavy round thing on top."""
from kit.shape import *

PALE, MID, NIGHT, BONE = 0xCDC2DE, 0x9082BE, 0x2C2A66, 0xE4DAEA
BRONZE, BRASS, DARK = 0x8A4226, 0xB8622E, 0x38203E

def build(c):
    c.slant = 0
    HEAD = lambda m: m.scale(1.22, about=(0, 1.20, 0.20)).move(0, -0.045, 0.0); high = dict(follow=((0, 0.75, 0.2), 0.6, 0.10))
    # body: a heavy block on a slant, high at the shoulders, low at the tail
    c.add("body", stone([(0.045, -0.24), (0.110, -0.12), (0.146, 0.03), (0.130, 0.13), (0.070, 0.20)], (0, 0.700, -0.03), (0, 0.32, 1), NIGHT, cuts=24, seed=1), both(block([(0.066, 0.64, -0.02, 0.070, 0.080), (0.076, 0.54, 0.00, 0.056, 0.060), (0.08, 0.465, 0.01, 0.036, 0.038)], NIGHT, sides=5)), mat="hide")
    # neck: down from the shoulders into a heavy bib that ends in rags, then straight up
    c.add("bib", block([(0, 0.875, 0.09, 0.056, 0.052), (0, 0.800, 0.170, 0.096, 0.086), (0, 0.700, 0.232, 0.102, 0.090), (0, 0.600, 0.240, 0.070, 0.052)], [(0, MID), (0.45, PALE), (1, MID)], up=(0, 0, 1), sides=7), [plate([(x, 0.68, 0.272 - abs(x) * 0.8), (x * 1.1, 0.59, 0.272 - abs(x) * 0.8), (x * 0.9, 0.480 + abs(x) * 0.9, 0.244 - abs(x) * 0.4)], 0.060, 0.030, [(0, PALE), (1, MID)], outline="leaf") for x in (-0.055, 0.055, 0.0)], mat="hide", rough=0.12, **high)
    c.add("neck", block([(0, 0.770, 0.222, 0.070, 0.072), (0, 0.900, 0.222, 0.050, 0.054), (0, 1.050, 0.192, 0.040, 0.044), (0, 1.190, 0.180, 0.046, 0.052)], [(0, PALE), (0.5, BONE), (1, PALE)], up=(0, 0, 1), sides=6), mat="hide", rough=0.10, **high)
    c.add("skull", HEAD(block([(0, 1.216, 0.085, 0.042, 0.042), (0, 1.230, 0.155, 0.078, 0.074), (0, 1.232, 0.295, 0.090, 0.088)], [(0, MID), (1, PALE)], sides=8, cap=(0.5, 0))), mat="hide", **high)
    # wings: rows of broad feathers like roof tiles, pale at the shoulder, night blue where they make the tail's point
    for s in (-1, 1):
        def wing(a, b, s=s):
            round_ = np.sin(np.pi * np.clip(0.30 + 0.58 * a, 0, 1)) ** 0.8
            return s * (0.045 + 0.165 * round_ * (0.42 + 0.58 * np.sin(np.pi * np.clip(0.06 + 0.62 * b, 0, 1)))), 0.915 - 0.05 * a - 0.28 * a * a - b * (0.31 - 0.12 * a), 0.185 - 0.58 * a
        rows = tiles(wing, [
            dict(at=-0.05, n=2, long=0.36, wide=0.112, drop=0.24, span=(0.02, 0.68), color=[(0, MID), (0.4, PALE), (1, 0xF2EAF4)]),
            dict(at=0.13, n=3, long=0.37, wide=0.098, drop=0.26, span=(0.00, 0.74), taper=0.9, color=[(0, 0x4A4080), (0.45, PALE), (1, 0xE6DCEE)]),
            dict(at=0.32, n=3, long=0.42, wide=0.088, drop=0.30, span=(0.02, 0.72), taper=0.85, color=[(0, 0x25235C), (0.5, 0x4A4CB0), (1, 0x7C80DC)]),
            dict(at=0.48, n=3, long=0.62, wide=0.074, drop=0.40, span=(0.02, 0.62), taper=0.68, color=[(0, 0x1E1C4C), (0.5, 0x34369A), (1, 0x5A5EC8)]),
        ], side=s, lift=0.016, gap=0.013, outline=[(0, 0.6), (0.55, 1), (0.84, 0.78), (1, 0.03)])
        for name, row, sway in zip(("shoulder", "coverts", "second", "flight"), rows, (0.04, 0.08, 0.14, 0.24)): c.add(f"{name} {s}", row, mat="painted", finish=dict(cavity=0.35, cells=0.10), follow=((s * 0.12, 0.80, 0.10), 0.6, sway), phase=0.2 + 0.1 * s)
    # mantle: closes the back between the wings
    c.add("mantle", [plate([(x, 0.905 - abs(x) * 0.5 - 0.10 * k, 0.13 - 0.20 * k), (x * 1.2, 0.880 - abs(x) * 0.6 - 0.17 * k, 0.0 - 0.21 * k), (x * 1.0, 0.790 - abs(x) * 0.4 - 0.22 * k, -0.16 - 0.17 * k)], 0.075 - 0.008 * k, 0.012, cols, face=(x * 2, 1, -0.5), cup=-0.3) for k, xs, cols in ((1.5, (0.0,), [(0, 0x201E48), (0.5, 0x34327A), (1, 0x625EB4)]), (0.75, (-0.05, 0.05), [(0, 0x4A4080), (0.6, 0x7A70BC), (1, 0xA89CD4)]), (0.0, (-0.055, 0.055), [(0, MID), (0.45, PALE), (1, 0xE6DCEE)])) for x in xs], mat="painted", finish=dict(cavity=0.35, cells=0.10))
    # tail
    c.add("tail", [plate([(x * 0.4, 0.66, -0.20), (x, 0.57, -0.34), (x * 1.4, 0.45 + abs(x) * 0.3, -0.46 + abs(x) * 0.6)], 0.040, 0.012, [(0, 0x262350), (1, 0x5A4FA0)], face=(0, 1, -0.4), cup=-0.2) for x in (-0.07, 0.07, 0.0)], mat="painted", follow=((0, 0.66, -0.2), 0.4, 0.2), phase=0.3)
    # legs: thin bronze bones with knobbly knees, one a step ahead
    for s, step in ((-1, 0.05), (1, -0.035)):
        hip, knee, heel = vec([s * 0.08, 0.50, 0.01]), vec([s * 0.085, 0.31, -0.035 + step * 0.6]), vec([s * 0.095, 0.075, 0.015 + step]); bone = [(0, BRASS), (1, BRONZE)]
        c.add(f"leg {s}", block([(*hip, 0.018), (*knee, 0.0145)], bone, up=(0, 0, 1), sides=5, cap=(0, 0)), block([(*(knee + (0, 0.040, 0)), 0.017), (*(knee - (0, 0, 0.004)), 0.030, 0.034), (*(knee - (0, 0.045, -0.004)), 0.016)], BRASS, up=(0, 0, 1), sides=5, cap=(0, 0)), block([(*knee, 0.0145), (*heel, 0.0165)], bone, up=(0, 0, 1), sides=5, cap=(0, 0)), block([(heel[0], 0.108, heel[2], 0.019), (heel[0], 0.068, heel[2] + 0.004, 0.033), (heel[0], 0.030, heel[2] + 0.012, 0.024)], BRASS, up=(0, 0, 1), sides=6, cap=(0, 0)),
            [block([(heel[0], 0.050, heel[2] + 0.01, 0.020, 0.022), (heel[0] + np.sin(a) * 0.110, 0.030, heel[2] + 0.01 + np.cos(a) * 0.110, 0.017, 0.020), (heel[0] + np.sin(a) * 0.190, 0.004, heel[2] + 0.01 + np.cos(a) * 0.190, 0.003, 0.004)], [(0, BRONZE), (0.7, BRASS), (1, 0xD08A4A)], sides=4) for a in (-0.62, 0.0, 0.62)], block([(heel[0], 0.050, heel[2], 0.02), (heel[0], 0.034, heel[2] - 0.05, 0.017), (heel[0], 0.004, heel[2] - 0.100, 0.003)], BRONZE, sides=4), mat="metal", rough=0.10, finish=dict(metal=0.35, cells=0.07, loose=0.08, cavity=0.5))
    # the telescope: a heavy brass hood, and glass with light in it
    a = unit(vec([0, 0.02, 1])); at = lambda z, y=1.232: (0, y, z)
    c.add("hood", HEAD(turned([(0.096, 0), (0.112, 0.010), (0.114, 0.052), (0.124, 0.062), (0.130, 0.124), (0.118, 0.136), (0.098, 0.126), (0.094, 0.07)], at(0.285), a, BRASS, sides=11)), mat="metal", rough=0.05, finish=dict(metal=0.5), **high)
    c.add("bore", HEAD(turned([(0.100, 0.0), (0.0985, 0.045), (0.080, 0.02)], at(0.352), a, DARK, sides=11)), mat="metal", rough=0, **high)
    c.add("lens", HEAD(ball(at(0.362), (0.172, 0.172, 0.062), [(0, 0xE8923E), (0.35, 0xF6BC6E), (0.62, 0xFFEFC8), (0.8, 0xFFF6E2), (1, 0xCFE2E8)], n=12)), mat="eye", glow=0.26, **high)
    # the eyepiece behind is its beak, seen the wrong way round
    c.add("eyepiece", HEAD(turned([(0.034, 0.0), (0.038, 0.030), (0.026, 0.040), (0.026, 0.100), (0.036, 0.108), (0.030, 0.150)], (0, 1.222, 0.115), (0, 0.10, -1), [(0, BRASS), (0.35, BRASS), (0.38, DARK), (0.62, DARK), (0.66, BRASS), (1, BRASS)], sides=6)), HEAD(block([(0, 1.236, -0.03, 0.028, 0.026), (0, 1.246, -0.085, 0.031, 0.025), (0, 1.252, -0.160, 0.004, 0.004)], [(0, BRONZE), (1, 0xD08A4A)], sides=5)), mat="metal", finish=dict(metal=0.5), **high)
    for s in (-1, 1):
        c.add(f"eye ring {s}", HEAD(turned([(0.032, -0.01), (0.033, 0.012), (0.022, 0.017), (0.018, 0.006)], (s * 0.076, 1.238, 0.205), (s, 0.06, 0.12), DARK, sides=8)), mat="metal", rough=0.05, **high)
        c.add(f"eye {s}", HEAD(ball((s * 0.0875, 1.239, 0.2065), (0.014, 0.036, 0.024), 0xFFE4B8, n=8)), mat="eye", glow=0.35, **high)
    # planes of light on neck and bib, and bands of light on brass and glass
    c.mark("skull", [(0.03, 1.285, 0.15), (0.035, 1.30, 0.24)], 0.012, 0xF0E0F0, 0.75); c.mark("skull", [(-0.06, 1.26, 0.13), (-0.075, 1.265, 0.24)], 0.010, 0xB8A8DC, 0.7)
    for s in (-1, 1):
        c.mark("hood", [(s * 0.085, 1.285, 0.33), (s * 0.095, 1.295, 0.42), (s * 0.105, 1.305, 0.46)], 0.009, 0xFFD09A, 0.9); c.mark("hood", [(s * 0.135, 1.13, 0.33), (s * 0.145, 1.13, 0.45)], 0.012, 0x5A1E30, 0.6)
    c.mark("lens", [(0.035, 1.255, 0.455), (0.060, 1.225, 0.455), (0.066, 1.19, 0.455)], 0.010, 0xFFFFFF, 0.95); c.mark("lens", [(-0.060, 1.15, 0.45), (-0.035, 1.125, 0.45), (0.0, 1.118, 0.45)], 0.012, 0xB8C8E8, 0.7)
