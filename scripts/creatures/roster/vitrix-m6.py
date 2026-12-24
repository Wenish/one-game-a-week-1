"""Tempest Leviathan: a sea dragon as old as the weather. Its sails fill before a storm, and its horns are where the lightning goes."""
from kit.anatomy import *

SCALE, DEEP, BELLY, SAIL, FOAM, BOLT, JAW = 0x2A64A8, 0x1C2C64, 0xB4DCE8, 0x3CB8C8, 0xD8F8FF, 0xFFE27A, 0x3C84C8

def build(c):
    c.slant = 0.6; up = dict(follow=((0.05, 0.4, 0), 1.0, 0.05))
    # behind it the body comes out of the ground in one arch, and ends in a tail like a wave
    arch = [(0.33, 0.115, -0.14, 0.100), (0.44, 0.24, -0.22, 0.120), (0.56, 0.32, -0.26, 0.108), (0.67, 0.18, -0.22, 0.085), (0.695, 0.060, -0.18, 0.066)]
    c.add("arch", block(arch, [(0, DEEP), (0.5, SCALE), (1, DEEP)], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="hide", rough=0.04)
    c.add("arch fin", [plate([(x, y, z), (x + 0.02, y + 0.10, z - 0.05), (x + 0.06, y + 0.17, z - 0.10)], 0.075, 0.018, [(0, DEEP), (0.6, SAIL), (1, FOAM)], face=(0.1, 0, 1), outline=[(0, 1), (0.6, 0.8), (1, 0.1)]) for x, y, z in ((0.42, 0.30, -0.24), (0.55, 0.38, -0.29))], mat="painted", rough=0.04)
    # chest and neck, a heavy S, scaled in plates down the front
    neck = [(0.05, 0.055, -0.10, 0.215, 0.195), (0.00, 0.17, -0.07, 0.225, 0.205), (-0.07, 0.36, -0.06, 0.200, 0.185), (-0.07, 0.56, -0.12, 0.160, 0.155), (0.00, 0.74, -0.15, 0.135, 0.135), (0.03, 0.90, -0.08, 0.125, 0.125), (0.03, 0.99, 0.02, 0.120, 0.115)]
    c.add("neck", block(neck, [(0, DEEP), (0.4, SCALE), (1, JAW)], up=(0, 0, 1), sides=9, cap=(0, 0.2)), mat="hide", rough=0.04, **up)
    q = spline([r[:4] for r in neck], 9); c.add("plates", [plate([(q[i, 0], q[i, 1] + 0.075, q[i, 2] + q[i, 3] * 0.93), (q[i, 0], q[i, 1], q[i, 2] + q[i, 3] * 1.05), (q[i, 0], q[i, 1] - 0.070, q[i, 2] + q[i, 3] * 1.06)], q[i, 3] * 0.72, 0.028, [(0, FOAM), (0.5, BELLY), (1, 0x7CA8CC)], outline=[(0, 0.75), (0.5, 1), (1, 0.55)], cup=-0.35) for i in range(1, 8)], mat="painted", rough=0.03, **up)
    # sails: one tall on its back, one on each side of the throat
    c.add("sail", [plate([(x, y, z), (x * 1.3 + 0.01, y + 0.09, z - 0.17), (x * 1.5 + 0.03, y + 0.16, z - 0.33)], 0.100, 0.020, [(0, DEEP), (0.45, SAIL), (0.9, FOAM), (1, 0xFFFFFF)], face=(1, 0, 0.25), outline=[(0, 0.9), (0.55, 0.85), (1, 0.08)]) for x, y, z in ((-0.06, 0.45, -0.22), (-0.03, 0.60, -0.26), (0.01, 0.75, -0.27), (0.03, 0.90, -0.19))], mat="painted", rough=0.04, **up)
    for s in (-1, 1):
        o = vec([0.03 + s * 0.105, 0.93, -0.01]); c.add(f"frill {s}", [plate([o + (0, -0.03 * k, 0), o + (s * (0.13 - 0.01 * k), 0.10 - 0.09 * k, -0.06), o + (s * (0.29 - 0.03 * k), 0.17 - 0.18 * k, -0.11)], 0.078, 0.018, [(0, DEEP), (0.5, SAIL), (1, FOAM)], face=(-s * 0.1, 0.1, 1), outline=[(0, 0.35), (0.6, 1), (1, 0.12)]) for k in range(3)], mat="painted", rough=0.04, follow=(tuple(o), 0.4, 0.16), phase=0.2 * s)
        x = 0.0; c.add(f"fin {s}", [plate([(s * 0.185 - 0.01, 0.30 - 0.03 * k, 0.02), (s * (0.34 + 0.02 * k), 0.22 - 0.06 * k, 0.10), (s * (0.46 + 0.02 * k), 0.10 - 0.05 * k, 0.17 - 0.09 * k)], 0.075, 0.022, [(0, DEEP), (0.5, SAIL), (1, FOAM)], face=(s * 0.2, 0.6, 0.8), outline=[(0, 0.4), (0.6, 1), (1, 0.12)]) for k in range(2)], mat="painted", rough=0.04, follow=((s * 0.18, 0.3, 0), 0.4, 0.14), phase=0.3 * s)
    # the head: long flat snout, jaw a little open, light in its throat
    h = lambda m: m.scale(1.18, about=(0.03, 1.03, 0.08)).turn(0.10, 0.0, 0.0, about=(0.03, 1.03, 0.08)); H = dict(follow=((0.05, 0.4, 0), 1.0, 0.05))
    c.add("skull", h(block([(0.03, 1.060, -0.09, 0.095, 0.080), (0.03, 1.085, 0.02, 0.148, 0.110), (0.03, 1.065, 0.14, 0.122, 0.086), (0.03, 1.040, 0.28, 0.092, 0.056), (0.03, 1.035, 0.38, 0.078, 0.046)], [(0, DEEP), (0.4, SCALE), (1, JAW)], sides=8, cap=(0.3, 0.3))), mat="hide", rough=0.04, **H)
    c.add("jaw", h(block([(0.03, 0.975, 0.00, 0.105, 0.050), (0.03, 0.935, 0.16, 0.090, 0.036), (0.03, 0.905, 0.31, 0.058, 0.026)], [(0, SCALE), (0.6, BELLY), (1, FOAM)], sides=7, cap=(0.2, 0.3))), mat="hide", rough=0.04, **H)
    c.add("throat", h(block([(0.03, 1.000, 0.02, 0.080, 0.045), (0.03, 0.980, 0.20, 0.060, 0.026)], [(0, 0xFFFFFF), (1, 0x7CE8FF)], sides=6)), mat="glow", glow=0.42, rough=0, **H)
    c.add("teeth", [h(horn([(0.03 + s * x, 1.005, z), (0.03 + s * x * 1.02, 0.960, z + 0.008)], 0.017, FOAM, tip=0xFFFFFF, sides=4)) for s in (-1, 1) for x, z in ((0.074, 0.36), (0.086, 0.27), (0.098, 0.18))], mat="ceramic", rough=0, **H)
    c.add("nostrils", [h(ball((0.03 + s * 0.038, 1.080, 0.375), (0.026, 0.020, 0.030), 0x120C28, n=6)) for s in (-1, 1)], mat="ceramic", rough=0, **H)
    for s in (-1, 1):
        c.add(f"eye {s}", h(ball((0.03 + s * 0.118, 1.110, 0.115), (0.078, 0.082, 0.060), [(0, 0xE8A03C), (0.4, BOLT), (1, 0xFFFBE0)], turn=(-0.1, s * 0.75, 0), n=8)), mat="eye", glow=0.36, **H); c.add(f"pupil {s}", h(ball((0.03 + s * 0.138, 1.110, 0.134), (0.026, 0.062, 0.030), 0x120C28, turn=(-0.1, s * 0.75, 0), n=6)), mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **H)
        # horns: two bolts of lightning
        p = [(0.03 + s * 0.085, 1.150, -0.02), (0.03 + s * 0.175, 1.245, -0.08), (0.03 + s * 0.130, 1.265, -0.09), (0.03 + s * 0.245, 1.385, -0.16)]
        c.add(f"horn {s}", block([(*p[0], 0.034), (*p[1], 0.030), (*p[2], 0.026), (*p[3], 0.004)], [(0, 0xE88C3C), (0.35, BOLT), (1, 0xFFFBE0)], up=(0, 0, 1), sides=5, cap=(0.3, 0)), mat="glow", glow=0.34, rough=0.03, **H)
        c.add(f"whisker {s}", h(horn([(0.03 + s * 0.075, 1.020, 0.36), (0.03 + s * 0.20, 0.960, 0.42), (0.03 + s * 0.26, 0.830, 0.38), (0.03 + s * 0.34, 0.780, 0.32)], 0.016, SAIL, tip=FOAM, sides=4)), mat="hide", rough=0, follow=((0.03 + s * 0.08, 1.02, 0.36), 0.4, 0.3), phase=0.2 * s)
    c.mark("skull", [(0.06, 1.215, 0.03), (0.06, 1.17, 0.18)], 0.014, 0x9CDCF8, 0.8)
