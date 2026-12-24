"""Telescope Heron: a tall wader whose face is a brass telescope. Long thin lines below, one heavy round thing on top."""
from kit.shape import *

PALE, MID, NIGHT, BONE = 0xB0A4C8, 0x786AA4, 0x2A2756, 0xDCD0E4
BRONZE, BRASS, DARK = 0x8A4226, 0xB8622E, 0x38203E

BUDGET = 5600

def build(c):
    # body: an egg on a slant, high at the shoulders, low at the tail
    body = loft([(0, 0.60, -0.30, 0.03, 0.03), (0, 0.63, -0.20, 0.085, 0.075), (0, 0.67, -0.06, 0.135, 0.125), (0, 0.72, 0.07, 0.125, 0.13), (0, 0.76, 0.16, 0.075, 0.085)], NIGHT, belly=0.12)
    thighs = both(loft([(0.065, 0.63, -0.02, 0.066, 0.075), (0.075, 0.54, 0.00, 0.052, 0.058), (0.08, 0.475, 0.01, 0.034, 0.036)], NIGHT, cap=(0.6, 0.2)))
    # neck: down from the shoulders into a heavy bib, then straight up
    bib = loft([(0, 0.80, 0.06, 0.06, 0.07), (0, 0.79, 0.15, 0.085, 0.085), (0, 0.72, 0.225, 0.088, 0.082), (0, 0.635, 0.235, 0.05, 0.045), (0, 0.575, 0.225, 0.012, 0.012)], [(0, MID), (0.45, PALE), (1, MID)])
    neck = loft([(0, 0.74, 0.215, 0.07, 0.07), (0, 0.86, 0.22, 0.054, 0.056), (0, 1.00, 0.195, 0.040, 0.044), (0, 1.12, 0.175, 0.038, 0.042), (0, 1.19, 0.18, 0.045, 0.05)], [(0, PALE), (0.5, BONE), (1, PALE)])
    skull = loft([(0, 1.215, 0.10, 0.045, 0.045), (0, 1.228, 0.17, 0.074, 0.07), (0, 1.232, 0.25, 0.088, 0.086), (0, 1.232, 0.30, 0.09, 0.09)], [(0, MID), (1, PALE)], cap=(0.9, 0.1))
    skull = skull.scale(1.22, about=(0, 1.20, 0.20)).move(0, -0.045, 0.0)
    c.fuse("body", body, thighs, plane=0.65, cell=0.10, melt=8, detail=0.8)
    c.fuse("neck", bib, neck, skull, plane=0.75, cell=0.10, melt=12, follow=((0, 0.75, 0.2), 0.6, 0.10), detail=1.25, dents=[((s * 0.100, 1.20, 0.206), 0.042, 0.012) for s in (-1, 1)])
    # a ragged end to the bib
    c.add("bib tips", [plate([(x, 0.70, 0.272 - abs(x) * 0.6), (x * 1.1, 0.62, 0.282 - abs(x) * 0.7), (x * 0.9, 0.535 + abs(x) * 0.9, 0.250 - abs(x) * 0.5)], 0.032, 0.012, [(0, BONE), (1, MID)], outline="leaf", ridge=0.8) for x in (-0.05, 0.05, 0.0)])
    # wings: rows of broad feathers like roof tiles, pale at the shoulder, night blue where they make the tail's point
    for s in (-1, 1):
        def wing(a, b, s=s):
            round_ = np.sin(np.pi * np.clip(0.30 + 0.58 * a, 0, 1)) ** 0.8
            return s * (0.045 + 0.165 * round_ * (0.42 + 0.58 * np.sin(np.pi * np.clip(0.06 + 0.62 * b, 0, 1)))), 0.915 - 0.05 * a - 0.28 * a * a - b * (0.31 - 0.12 * a), 0.185 - 0.58 * a
        rows = tiles(wing, [
            dict(at=-0.05, n=3, long=0.34, wide=0.078, drop=0.24, span=(0.02, 0.68), color=[(0, MID), (0.4, PALE), (1, 0xF2EAF4)]),
            dict(at=0.13, n=4, long=0.35, wide=0.066, drop=0.26, span=(0.00, 0.74), taper=0.9, color=[(0, 0x4A4080), (0.45, PALE), (1, 0xE6DCEE)]),
            dict(at=0.32, n=4, long=0.42, wide=0.062, drop=0.30, span=(0.02, 0.72), taper=0.85, color=[(0, 0x201E48), (0.5, 0x4A469A), (1, 0x8A84D0)]),
            dict(at=0.48, n=4, long=0.64, wide=0.054, drop=0.40, span=(0.02, 0.62), taper=0.68, color=[(0, 0x1C1A40), (0.5, 0x34327A), (1, 0x625EB4)]),
        ], side=s, lift=0.016, gap=0.013, outline=[(0, 0.4), (0.25, 0.8), (0.58, 1), (0.8, 0.84), (0.93, 0.45), (1, 0.02)])
        for name, row, sway in zip(("shoulder", "coverts", "second", "flight"), rows, (0.04, 0.08, 0.14, 0.24)): c.add(f"{name} {s}", row, mat="painted", finish=dict(light=0.42, cavity=0.8, cells=0.12, edge=1.0), follow=((s * 0.12, 0.80, 0.10), 0.6, sway), phase=0.2 + 0.1 * s)
    # mantle: closes the back between the wings
    c.add("mantle", [plate([(x, 0.905 - abs(x) * 0.5 - 0.10 * k, 0.13 - 0.20 * k), (x * 1.2, 0.880 - abs(x) * 0.6 - 0.17 * k, 0.0 - 0.21 * k), (x * 1.0, 0.790 - abs(x) * 0.4 - 0.22 * k, -0.16 - 0.17 * k)], 0.075 - 0.008 * k, 0.012, cols, face=(x * 2, 1, -0.5), cup=-0.3, ridge=0.45) for k, xs, cols in ((1.5, (0.0,), [(0, 0x201E48), (0.5, 0x34327A), (1, 0x625EB4)]), (0.75, (-0.05, 0.05), [(0, 0x4A4080), (0.6, 0x7A70BC), (1, 0xA89CD4)]), (0.0, (-0.055, 0.055), [(0, MID), (0.45, PALE), (1, 0xE6DCEE)])) for x in xs], mat="painted", finish=dict(light=0.42, cavity=0.8, cells=0.12, edge=1.0))
    # tail
    c.add("tail", [plate([(x * 0.4, 0.66, -0.20), (x, 0.57, -0.34), (x * 1.4, 0.45 + abs(x) * 0.3, -0.46 + abs(x) * 0.6)], 0.040, 0.012, [(0, 0x262350), (1, 0x5A4FA0)], face=(0, 1, -0.4), cup=-0.2, ridge=0.7) for x in (-0.07, 0.07, 0.0)], mat="painted", follow=((0, 0.66, -0.2), 0.4, 0.2), phase=0.3)
    # legs: thin bronze bones with knobbly knees, one a step ahead
    for s, step in ((-1, 0.05), (1, -0.035)):
        hip, knee, heel = (s * 0.08, 0.50, 0.01), (s * 0.085, 0.31, -0.035 + step * 0.6), (s * 0.095, 0.075, 0.015 + step)
        leg = [loft([(*hip, 0.016), (*knee, 0.0135)], [(0, BRASS), (1, BRONZE)], sides=6, flat=0.5, around=18), loft([(knee[0], knee[1] + 0.035, knee[2], 0.015), (knee[0], knee[1], knee[2] - 0.004, 0.026, 0.029), (knee[0], knee[1] - 0.04, knee[2] + 0.004, 0.015)], BRASS, sides=6, flat=0.5, around=18), loft([(*knee, 0.0135), ((knee[0] + heel[0]) / 2, 0.19, (knee[2] + heel[2]) / 2, 0.0115), (*heel, 0.0145)], [(0, BRASS), (1, BRONZE)], sides=6, flat=0.5, around=18), loft([(heel[0], 0.10, heel[2], 0.018), (heel[0], 0.07, heel[2] + 0.002, 0.028, 0.028), (heel[0], 0.04, heel[2] + 0.012, 0.024)], BRASS, sides=7, flat=0.5, around=20)]
        toes = [loft([(heel[0], 0.055, heel[2] + 0.01, 0.018, 0.020), (heel[0] + np.sin(a) * 0.075, 0.040, heel[2] + 0.01 + np.cos(a) * 0.075, 0.014, 0.018), (heel[0] + np.sin(a) * 0.125, 0.022, heel[2] + 0.01 + np.cos(a) * 0.125, 0.014, 0.015), (heel[0] + np.sin(a) * 0.185, 0.006, heel[2] + 0.01 + np.cos(a) * 0.185, 0.003, 0.004)], [(0, BRONZE), (0.7, BRASS), (1, 0xD08A4A)], around=18, along=26) for a in (-0.62, 0.0, 0.62)] + [loft([(heel[0], 0.052, heel[2], 0.02), (heel[0], 0.034, heel[2] - 0.05, 0.016), (heel[0], 0.006, heel[2] - 0.095, 0.003)], BRONZE, around=18, along=20)]
        c.fuse(f"leg {s}", leg, toes, mat="metal", voxel=0.0055, melt=4, plane=0.35, cell=0.04, detail=1.25, finish=dict(metal=0.35))
    HEAD = lambda m: m.scale(1.22, about=(0, 1.20, 0.20)).move(0, -0.045, 0.0)
    # the telescope: a dark barrel, a heavy brass hood, and glass with light in it
    a = unit(vec([0, 0.02, 1])); at = lambda z, y=1.232: (0, y, z)
    c.add("hood", HEAD(lathe([(0.078, 0), (0.104, 0.004), (0.106, 0.045), (0.114, 0.05), (0.118, 0.098), (0.124, 0.104), (0.126, 0.128), (0.114, 0.132), (0.100, 0.126), (0.096, 0.07), (0.0, 0.07)], at(0.285), a, BRASS, sides=12, flat=0.55, around=60)), mat="metal", follow=((0, 0.75, 0.2), 0.6, 0.10), detail=1.5, finish=dict(metal=0.6))
    c.add("bore", HEAD(lathe([(0.0, 0), (0.0985, 0.0), (0.0985, 0.045), (0.094, 0.047), (0.084, 0.02), (0, 0.018)], at(0.352), a, DARK)), mat="metal", follow=((0, 0.75, 0.2), 0.6, 0.10), detail=0.7)
    c.add("lens", HEAD(ball(at(0.362), (0.165, 0.165, 0.062), [(0, 0xE8923E), (0.35, 0xF6BC6E), (0.62, 0xFFEFC8), (0.8, 0xFFF6E2), (1, 0xCFE2E8)])), mat="eye", follow=((0, 0.75, 0.2), 0.6, 0.10), glow=0.26, detail=0.8)
    # the eyepiece behind is its beak, seen the wrong way round
    c.add("eyepiece", HEAD(lathe([(0.0, 0), (0.034, 0.002), (0.036, 0.03), (0.027, 0.036), (0.025, 0.10), (0.031, 0.105), (0.033, 0.125), (0.022, 0.132), (0.02, 0.17), (0, 0.17)], (0, 1.222, 0.115), (0, 0.10, -1), [(0, BRASS), (0.35, BRASS), (0.38, DARK), (0.62, DARK), (0.66, BRASS), (1, BRASS)], sides=8, flat=0.5)), HEAD(loft([(0, 1.236, -0.03, 0.026, 0.024), (0, 1.246, -0.085, 0.030, 0.024), (0, 1.252, -0.155, 0.004, 0.004)], [(0, BRONZE), (1, 0xD08A4A)], sides=6, flat=0.4)), mat="metal", follow=((0, 0.75, 0.2), 0.6, 0.10), detail=1.1, finish=dict(metal=0.6))
    for s in (-1, 1):
        c.add(f"eye ring {s}", HEAD(lathe([(0, 0), (0.03, 0), (0.031, 0.012), (0.022, 0.016), (0.019, 0.008), (0, 0.008)], (s * 0.076, 1.238, 0.205), (s, 0.06, 0.12), DARK)), mat="metal", follow=((0, 0.75, 0.2), 0.6, 0.10), detail=0.7)
        c.add(f"eye {s}", HEAD(ball((s * 0.0875, 1.239, 0.2065), (0.014, 0.036, 0.024), 0xFFE4B8)), mat="eye", glow=0.35, follow=((0, 0.75, 0.2), 0.6, 0.10), detail=0.4)
