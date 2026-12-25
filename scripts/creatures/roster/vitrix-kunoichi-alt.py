"""Tsurumi on guard: kneeling, wings folded up behind her, both blades crossed in front. Nothing gets past that."""
from kit.anatomy import *

WHITE, GREY, BLUE, NAVY, CYAN, RED = 0xD4D8EC, 0x8A90B4, 0x2E58C8, 0x222A66, 0x5CE4F4, 0xD8303C

def build(c):
    c.slant = 0.25; M = dict(mat="ceramic", rough=0.03, finish=dict(gloss=0.5))
    # on both knees
    for s in (-1, 1):
        hip, k, a = vec([s * 0.120, 0.190, -0.080]), vec([s * 0.235, 0.110, 0.180]), vec([s * 0.215, 0.070, -0.180])
        c.add(f"thigh {s}", block([(*hip, 0.100), (*(hip * 0.45 + k * 0.55), 0.098), (*k, 0.072)], [(0, GREY), (0.5, WHITE), (1, 0xF0F2FF)], sides=6), block([(*k, 0.060), (*a, 0.056), (*(a + (0, -0.02, -0.120)), 0.034)], [(0, NAVY), (1, GREY)], sides=6), **M)
        c.add(f"knee {s}", plate([k + (0, 0.090, 0.0), k + (s * 0.01, 0.050, 0.080), k + (s * 0.01, -0.070, 0.085)], 0.080, 0.044, [(0, BLUE), (1, 0x7AA0F0)], outline=[(0, 0.5), (0.5, 1), (1, 0.4)], face=(s * 0.2, 0.3, 1)), **M)
    c.add("waist", block([(0, 0.150, -0.05, 0.150, 0.120), (0, 0.290, -0.02, 0.120, 0.100), (0, 0.380, 0.0, 0.150, 0.120)], NAVY, up=(0, 0, 1), sides=7, cap=(0, 0)), [plate([(0, 0.370 - 0.075 * i, 0.128 - 0.008 * i), (0, 0.280 - 0.075 * i, 0.128 - 0.008 * i)], 0.100 - 0.012 * i, 0.030, [(0, GREY), (1, WHITE)], outline=[(0, 1), (0.6, 0.9), (1, 0.3)]) for i in range(3)], **M)
    c.add("chest", block([(0, 0.370, 0.0, 0.150, 0.120), (0, 0.480, 0.015, 0.225, 0.165), (0, 0.580, 0.0, 0.170, 0.125)], [(0, NAVY), (0.5, BLUE), (1, 0x4A78E0)], up=(0, 0, 1), sides=8, cap=(0, 0)), plate([(0, 0.570, 0.140), (0, 0.480, 0.196), (0, 0.375, 0.145)], 0.095, 0.030, [(0, WHITE), (1, 0xF0F2FF)], outline=[(0, 1), (0.45, 0.75), (1, 0.05)]), **M); c.add("core", crystal((0, 0.400, 0.180), (0, 0.490, 0.215), 0.034, [(0, CYAN), (1, 0xE8FFFF)], sides=5, shoulder=0.5), mat="crystal", glow=0.7)
    # arms bent, the fists low in front, the blades crossed above them
    for s in (-1, 1):
        c.add(f"shoulder {s}", plate([(s * 0.170, 0.560, 0.010), (s * 0.310, 0.620, 0.020), (s * 0.440, 0.740, -0.010)], 0.118, 0.060, [(0, BLUE), (0.5, 0x5A86E8), (1, WHITE)], outline=[(0, 0.8), (0.4, 1), (1, 0.05)], face=(s * 0.2, 0.45, 1)), plate([(s * 0.220, 0.540, 0.065), (s * 0.310, 0.470, 0.085), (s * 0.360, 0.375, 0.060)], 0.080, 0.040, [(0, WHITE), (1, GREY)], outline=[(0, 0.8), (0.5, 1), (1, 0.4)], face=(s * 0.6, 0.3, 1)), **M)
        e, h = vec([s * 0.400, 0.330, 0.140]), vec([s * 0.205, 0.300, 0.345]); f = dict(follow=((s * 0.25, 0.52, 0), 0.8, 0.03))
        c.add(f"arm {s}", block([(s * 0.270, 0.510, 0.010, 0.066), (*e, 0.058)], [(0, NAVY), (1, GREY)], sides=6), block([(*e, 0.064), (*(e * 0.5 + h * 0.5), 0.076), (*h, 0.054)], [(0, WHITE), (0.6, 0xF0F2FF), (1, BLUE)], sides=6), rock(h, (0.120, 0.115, 0.120), GREY, seed=3, n=12), **M, **f)
        g, t = h + (-s * 0.028, 0.080, 0.012), vec([-s * 0.600, 0.900, 0.330 - 0.035 * s]); steel, grip = katana(g, t, 0.048, CYAN, 0xF0FFFF, NAVY, GREY, face=(0, 0, 1), bow=0.05 * s, handle=0.24); c.add(f"blade {s}", steel, mat="glow", glow=0.7, rough=0, **f); c.add(f"grip {s}", grip, mat="metal", rough=0, **f)
        # wings folded upwards
        r, j = vec([s * 0.120, 0.540, -0.140]), vec([s * 0.370, 0.860, -0.210]); w = dict(follow=(tuple(r), 0.9, 0.10), phase=0.1 * s)
        c.add(f"wing arm {s}", block([(*r, 0.056, 0.064), (*(r * 0.5 + j * 0.5 + (s * 0.03, 0, 0)), 0.064, 0.076), (*j, 0.052, 0.062), (*(j + (s * 0.040, 0.210, 0.0)), 0.044, 0.050), (*(j + (s * 0.010, 0.420, 0.0)), 0.008, 0.010)], [(0, GREY), (0.5, WHITE), (1, 0xFFFFFF)], up=(0, 0, 1), sides=6), **M, **w); c.add(f"joint {s}", ball(j + (0, 0, 0.055), (0.075, 0.075, 0.035), CYAN, n=9), mat="eye", glow=0.55, **w)
        c.add(f"feathers {s}", [plate([j + (s * 0.01, 0.15 - 0.090 * i, -0.012 * i), j + (s * (0.130 + 0.02 * i), 0.20 - 0.180 * i, -0.02 - 0.012 * i), j + (s * (0.215 + 0.030 * i), 0.330 - 0.250 * i, -0.03 - 0.012 * i)], 0.062, 0.020, [(0, 0x2E78D8), (0.4, CYAN), (1, 0xD8FFFF)], face=(s * 0.1, 0.1, 1), outline=[(0, 0.4), (0.5, 1), (0.85, 0.75), (1, 0.03)]) for i in range(4)], mat="glow", glow=0.42, rough=0, **w)
    c.add("scarf", block([(0, 0.555, 0.012, 0.180, 0.160), (0, 0.620, 0.020, 0.200, 0.180), (0, 0.675, 0.010, 0.140, 0.125)], [(0, 0x1E3A9A), (0.6, 0x3A62D0), (1, 0x1E3A9A)], up=(0, 0, 1), sides=9, cap=(0, 0)), mat="painted", rough=0.10); c.add("scarf ends", [ribbon([(0.040, 0.600, -0.130), (x, y, -0.340), (x * 1.8, y - 0.16, -0.450)], 0.070, 0.020, [(0, 0x1E3A9A), (0.6, 0x3A62D0), (1, 0x8A90F0)], face=(0.2, 1, -0.3), few=5) for x, y in ((0.100, 0.560), (-0.140, 0.480))], mat="painted", rough=0.05, follow=((0, 0.6, -0.1), 0.6, 0.18))
    # the same mask, much closer
    N = dict(follow=((0, 0.64, 0), 0.6, 0.03)); K = lambda m: m.move(0, -0.300, 0.0).scale(1.95, about=(0, 0.640, 0.0))
    c.add("head", K(stone([(0.070, -0.120), (0.112, -0.04), (0.116, 0.04), (0.070, 0.125)], (0, 1.035, 0.010), color=[(0, NAVY), (0.35, GREY), (1, WHITE)], cuts=26, seed=5, wide=(0.94, 1.0), flats=[((s * 0.055, 0.0, 0.088), (s * 0.45, 0.1, 1)) for s in (-1, 1)])), **M, **N)
    c.add("cheeks", [K(plate([(s * 0.098, 1.090, 0.050), (s * 0.090, 1.010, 0.095), (s * 0.040, 0.940, 0.110)], 0.036, 0.024, [(0, WHITE), (1, GREY)], outline=[(0, 0.4), (0.5, 1), (1, 0.4)], face=(s, 0, 0.7))) for s in (-1, 1)], **M, **N)
    c.add("beak", K(block([(0, 1.028, 0.085, 0.046, 0.050), (0, 0.990, 0.140, 0.030, 0.034), (0, 0.925, 0.175, 0.004, 0.004)], [(0, 0x5A6088), (0.5, 0x9AA0C0), (1, 0xE0E4F4)], sides=6)), **M, **N)
    c.add("mark", K(plate([(0, 1.158, 0.055), (0, 1.110, 0.114), (0, 1.055, 0.134)], 0.046, 0.024, [(0, RED), (1, 0xF05048)], outline=[(0, 0.7), (0.4, 1), (1, 0.08)], face=(0, 0.35, 1))), mat="ceramic", rough=0, **N)
    c.add("crest", [K(plate([(x * 0.3, 1.140, 0.020), (x, 1.200, 0.0), (x * 1.6, 1.250 + y, -0.060)], 0.024, 0.018, col, face=(0.6, 0.1, 1), outline="feather")) for x, y, col in ((-0.024, -0.02, [(0, WHITE), (1, 0xFFFFFF)]), (0.026, 0.010, [(0, WHITE), (0.5, 0xF08080), (1, RED)]))], mat="painted", rough=0, **N)
    c.add("fins", [K(plate([(s * 0.108, 1.030, 0.0), (s * 0.124, 1.100, -0.010), (s * 0.130, 1.190, -0.030)], 0.030, 0.022, [(0, GREY), (0.5, WHITE), (1, 0xFFFFFF)], outline=[(0, 0.8), (0.4, 1), (1, 0.03)], face=(s, 0, 0.3))) for s in (-1, 1)], **M, **N); c.add("ears", [K(ball((s * 0.116, 1.030, 0.005), (0.026, 0.058, 0.058), CYAN, n=8)) for s in (-1, 1)], mat="eye", glow=0.5, **N)
    c.add("eyes", [K(plate([(s * 0.028, 1.030, 0.113), (s * 0.058, 1.042, 0.106), (s * 0.090, 1.060, 0.085)], 0.017, 0.018, 0xA8FBFF, face=(s * 0.45, 0, 1), outline=[(0, 0.5), (0.5, 1), (1, 0.2)])) for s in (-1, 1)], mat="eye", glow=0.95, **N)
