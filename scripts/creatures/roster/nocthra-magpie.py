"""Magpie Baron: owns one of everything, and most of it used to be yours."""
from kit.anatomy import *

INKY, WHITE, BLUE, TEAL, GOLD = 0x2C2658, 0xF2E8EE, 0x3E74D0, 0x2E8A94, 0xE8B050

def build(c):
    c.slant = 0.5
    c.add("body", stone([(0.075, -0.300), (0.165, -0.15), (0.215, 0.02), (0.190, 0.17), (0.12, 0.25)], (0, 0.560, -0.02), (0, 0.85, 1), [(0, INKY), (0.35, WHITE), (0.75, WHITE), (1, INKY)], cuts=24, seed=5), mat="hide", rough=0)
    nod = ((0, 0.75, 0.08), 0.6, 0.06)
    c.add("chest", block([(0, 0.640, 0.130, 0.130, 0.090), (0, 0.760, 0.140, 0.150, 0.130), (0, 0.890, 0.130, 0.115, 0.110)], [(0, INKY), (1, 0x40387C)], up=(0, 0, 1), sides=8), mat="hide", rough=0.05, follow=nod)
    c.add("head", stone([(0.090, -0.140), (0.158, -0.04), (0.158, 0.05), (0.100, 0.13)], (0, 0.990, 0.150), color=[(0, INKY), (0.6, 0x40387C), (1, 0x5A50A8)], cuts=20, wide=(0.98, 1.08), seed=2), mat="hide", rough=0, follow=nod)
    c.add("beak", block([(0, 0.985, 0.285, 0.060, 0.054), (0, 0.980, 0.390, 0.040, 0.040), (0, 0.955, 0.490, 0.008)], [(0, 0x3A3060), (1, 0x8478A8)], sides=6), mat="ceramic", rough=0.05, follow=nod)
    eyes(c, (0.118, 1.030, 0.235), 0.088, out=0.70, up=0.08, tall=1.1, iris=0xFFF0D0, glow=0.35, follow=nod); c.add("pupils", [ball((s * 0.138, 1.030, 0.258), (0.046, 0.054, 0.026), 0x140C2C, turn=(-0.08, s * 0.70, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=nod)
    # a stolen crown, two sizes too big, and a ring in its beak
    cr = lambda m: m.turn(0.10, 0, 0.16, about=(0, 1.10, 0.13)); c.add("crown", cr(turned([(0.128, -0.030), (0.142, -0.016), (0.142, 0.036), (0.128, 0.044), (0.115, 0.030)], (0, 1.120, 0.130), color=[(0, dark(GOLD)), (0.5, GOLD), (1, 0xFFE0A0)], sides=9)), [cr(block([(np.sin(a) * 0.132, 1.145, 0.130 + np.cos(a) * 0.132, 0.036, 0.016), (np.sin(a) * 0.152, 1.260, 0.130 + np.cos(a) * 0.152, 0.005)], [(0, GOLD), (1, 0xFFE8B0)], up=(np.sin(a), 0, np.cos(a)), sides=4)) for a in np.arange(6) * TAU / 6], mat="metal", rough=0.03, follow=nod); c.add("crown jewels", [cr(ball((np.sin(a) * 0.143, 1.130, 0.130 + np.cos(a) * 0.143), (0.040, 0.040, 0.026), k, turn=(0, a, 0), n=7)) for a, k in ((0.0, 0xF05A8A), (1.05, 0x5AD0C8), (-1.05, 0x8A6AF0))], mat="crystal", rough=0, glow=0.15, follow=nod)
    rg = vec([0, 0.880, 0.440]); c.add("ring", block([(*(rg + (0.062 * np.sin(t), 0.062 * np.cos(t), 0)), 0.013) for t in np.linspace(0, TAU, 9)], [(0, GOLD), (0.5, 0xFFE0A0), (1, GOLD)], up=(0, 0, 1), sides=5, cap=(0, 0)), mat="metal", rough=0, follow=nod); c.add("ruby", crystal(rg + (0, -0.045, 0), rg + (0, -0.145, 0.01), 0.042, [(0, 0xC82050), (0.6, 0xF04A78), (1, 0xFFC0D0)], sides=6), mat="crystal", rough=0, glow=0.22, follow=nod)
    # ruff and a chain of trophies
    c.add("ruff", [plate([(np.sin(a) * 0.085, 0.865, 0.130 + np.cos(a) * 0.080), (np.sin(a) * 0.155, 0.870, 0.130 + np.cos(a) * 0.150), (np.sin(a) * 0.215, 0.825, 0.130 + np.cos(a) * 0.205)], 0.068, 0.026, [(0, 0xC8B0D0), (1, WHITE)], face=(np.sin(a) * 0.5, 1, np.cos(a) * 0.5), outline="scale") for a in np.arange(10) * TAU / 10], mat="painted", rough=0.04, follow=nod)
    tr = dict(follow=((0, 0.75, 0.2), 0.4, 0.07)); P = [vec([-0.150, 0.755, 0.225]), vec([-0.095, 0.640, 0.300]), vec([0, 0.590, 0.322]), vec([0.095, 0.640, 0.300]), vec([0.150, 0.755, 0.225])]
    c.add("chain", block([(*p, 0.014) for p in P], GOLD, up=(0, 0, 1), sides=5), turned([(0.050, -0.012), (0.058, 0.0), (0.050, 0.012), (0.040, 0.008)], P[2] + (0, -0.055, 0.014), (0, 0.1, 1), [(0, GOLD), (1, 0xFFE8B0)], sides=9), block([(*(P[1] + (0, -0.02, 0.01)), 0.010), (*(P[1] + (-0.01, -0.120, 0.01)), 0.012)], 0xC0C8E0, up=(0, 0, 1), sides=4), block([(*(P[1] + (0.012, -0.108, 0.01)), 0.010), (*(P[1] + (-0.040, -0.112, 0.01)), 0.010)], 0xC0C8E0, sides=4), mat="metal", rough=0, **tr); c.add("gem", crystal(P[3] + (0, -0.01, 0.01), P[3] + (0, -0.095, 0.01), 0.026, 0x5AE0D0, sides=5), mat="crystal", rough=0, glow=0.2, **tr)
    # wings: white shoulder, blue shine; one offers, one hides
    for s in (-1, 1):
        w = dict(follow=((s * 0.15, 0.75, 0.0), 0.8, 0.08), phase=0.2 * s)
        c.add(f"shoulder {s}", plate([(s * 0.135, 0.800, 0.070), (s * 0.235, 0.690, 0.000), (s * 0.225, 0.555, -0.120)], 0.092, 0.032, [(0, INKY), (0.4, WHITE), (1, 0xD0C0E0)], face=(s, 0.3, 0.35), outline="scale"), mat="painted", rough=0.05, **w)
        c.add(f"feathers {s}", [plate([(s * 0.165, 0.735 - 0.055 * i, -0.010 - 0.045 * i), (s * (0.250 - 0.01 * i), 0.560 - 0.060 * i, -0.130 - 0.050 * i), (s * (0.200 - 0.02 * i), 0.400 - 0.035 * i, -0.310 - 0.055 * i)], 0.072, 0.024, [(0, INKY), (0.45, BLUE), (1, 0x7AB8F0)], face=(s, 0.35, 0.0), outline="scale") for i in range(4)], mat="ceramic", rough=0.04, **w)
        c.add(f"thigh {s}", block([(s * 0.095, 0.420, 0.030, 0.080, 0.085), (s * 0.105, 0.265, 0.050, 0.042)], [(0, INKY), (1, 0x40387C)], up=(0, 0, 1), sides=6), mat="hide"); z = 0.05 + 0.03 * s
        c.add(f"shank {s}", block([(s * 0.105, 0.280, 0.050, 0.019), (s * 0.110, 0.045, z, 0.019)], 0x7468A0, up=(0, 0, 1), sides=5), [block([(s * 0.110, 0.034, z, 0.022), (s * 0.110 + np.sin(a) * 0.080, 0.030, z + np.cos(a) * 0.080, 0.019), (s * 0.110 + np.sin(a) * 0.135, 0.004, z + np.cos(a) * 0.135, 0.004)], [(0, 0x7468A0), (1, 0xC8B8D8)], sides=5) for a in (-0.6, 0.0, 0.6, 3.14)], mat="ceramic", rough=0.05)
    # the long tail
    c.add("tail", [plate([(x * 0.3, 0.400, -0.200), (x * 0.8, 0.300, -0.430), (x * 1.2, 0.150 + abs(x) * 0.7, -0.740 + abs(x) * 2.4)], 0.056, 0.020, [(0, INKY), (0.5, TEAL), (0.85, 0x6AD0C0), (1, 0x8A6AF0)], face=(0, 1, -0.3), outline="scale") for x in (-0.095, 0.095, -0.05, 0.05, 0.0)], mat="ceramic", rough=0.03, follow=((0, 0.40, -0.20), 0.7, 0.10))
