"""Meteor Macaque: a snow monkey soaking in the crater of its own hot meteor. Take its bath away and it throws the stones."""
from kit.anatomy import *

FUR, FACE, ROCK, LAVA = 0xB88A78, 0xE0605A, 0x5A3A4C, 0xFF8A3A

def build(c):
    c.slant = 0.5; H = dict(mat="hide", rough=0.05)
    R = [(0, 0x2E1E34), (0.5, ROCK), (1, 0x8A5A5E)]
    # the meteor with its glowing cracks, cut open like a bowl
    c.add("rock", stone([(0.24, 0.0), (0.42, 0.09), (0.475, 0.22), (0.44, 0.335), (0.40, 0.350)], color=R, cuts=34, seed=21, uneven=0.16), mat="hide", rough=0)
    c.add("rim", [rock((np.sin(a) * 0.425, 0.345, np.cos(a) * 0.425), (0.300, 0.130, 0.150), R, seed=i + 2, n=12) for i, a in enumerate(np.arange(9) * TAU / 9 + 0.2)], mat="hide", rough=0)
    c.add("water", turned([(0.02, 0.0), (0.375, 0.0), (0.375, 0.012), (0.02, 0.016)], (0, 0.368, 0), color=[(0, 0xFF9A48), (0.5, 0xFFC070), (1, 0xFFE8B8)], sides=11), mat="glow", glow=0.35, rough=0)
    c.add("cracks", [block([(*p, 0.020), (*q, 0.012)], [(0, 0xFFD070), (1, LAVA)], up=(0, 0, 1), sides=4) for p, q in (((-0.22, 0.300, 0.400), (-0.12, 0.215, 0.455)), ((-0.12, 0.215, 0.455), (-0.20, 0.110, 0.405)), ((-0.12, 0.215, 0.455), (0.02, 0.170, 0.465)), ((0.02, 0.170, 0.465), (0.10, 0.250, 0.450)), ((0.02, 0.170, 0.465), (0.05, 0.075, 0.405)), ((0.30, 0.260, 0.350), (0.36, 0.160, 0.290)), ((-0.40, 0.260, 0.180), (-0.41, 0.150, 0.150)))], mat="glow", glow=0.7, rough=0)
    # the bather: only shoulders and head above the water
    N = dict(follow=((0, 0.40, 0), 0.7, 0.04))
    c.add("body", stone([(0.175, -0.06), (0.205, 0.05), (0.180, 0.18), (0.110, 0.27)], (0, 0.400, -0.04), color=[(0, dark(FUR)), (0.5, FUR), (1, 0xD0A894)], cuts=20, seed=6, wide=(1.05, 0.9)), mat="hide", rough=0)
    for s in (-1, 1):
        c.add(f"arm {s}", block([(s * 0.195, 0.545, -0.02, 0.080), (s * 0.350, 0.480, 0.100, 0.076), (s * 0.335, 0.435, 0.275, 0.056)], [(0, FUR), (1, 0xD0A894)], sides=7, cap=(0.2, 0)), **H); c.add(f"hand {s}", rock((s * 0.330, 0.430, 0.315), (0.105, 0.066, 0.100), FACE, seed=5, n=12), [block([(s * 0.330 + x, 0.435, 0.350, 0.018), (s * 0.330 + x * 1.2, 0.415, 0.415, 0.014)], FACE, sides=5) for x in (-0.034, 0, 0.034)], mat="hide", rough=0)
    h = vec([0, 0.790, 0.010]); c.add("head", stone([(0.150, -0.150), (0.225, -0.05), (0.225, 0.06), (0.130, 0.175)], tuple(h), color=[(0, FUR), (0.5, 0xC89C88), (1, 0xE4C4B0)], cuts=24, seed=12, wide=(1.05, 0.88), flats=[((0, 0, 0.165), (0, 0.05, 1))]), mat="hide", rough=0, **N)
    c.add("fluff", [plate([h + (s * 0.165, 0.070 - 0.085 * i, 0.040), h + (s * 0.235, 0.050 - 0.095 * i, 0.030), h + (s * (0.310 - 0.02 * i), 0.050 - 0.125 * i, 0.0)], 0.056, 0.034, [(0, FUR), (1, 0xEED4C4)], face=(s * 0.4, 0, 1), outline="leaf") for s in (-1, 1) for i in range(3)], **H, **N)
    # a red heart of a face, half asleep with contentment
    c.add("face", [rock(h + (s * 0.062, 0.035, 0.160), (0.155, 0.150, 0.085), FACE, seed=3, n=14) for s in (-1, 1)], rock(h + (0, -0.075, 0.165), (0.175, 0.125, 0.130), 0xE87468, seed=8, n=14), mat="hide", rough=0, **N)
    shut(c, tuple(h + (0.070, 0.045, 0.208)), 0.042, out=0.15, bend=0.45, wide=0.012, **N)
    c.add("nose", [ball(h + (s * 0.016, -0.040, 0.232), (0.018, 0.014, 0.012), 0x5A1E2C, n=6) for s in (-1, 1)], mat="ceramic", rough=0, **N); c.add("smile", block([tuple(h + (-0.050, -0.090, 0.226)) + (0.007,), tuple(h + (0, -0.108, 0.236)) + (0.009,), tuple(h + (0.050, -0.090, 0.226)) + (0.007,)], 0x5A1E2C, up=(0, 0, 1), sides=5), mat="ceramic", rough=0, **N)
    c.add("ears", [ball(h + (s * 0.222, 0.0, 0.010), (0.050, 0.090, 0.070), FACE, n=8) for s in (-1, 1)], mat="hide", rough=0, **N)
    # the folded towel, with a stone on it to keep it warm
    c.add("towel", [box(h + (0, 0.190 + 0.030 * i, 0.010), (0.250 - 0.02 * i, 0.034, 0.200 - 0.015 * i), [(0, 0xF8E8E0), (1, 0xD8C0C8)], turn=(0.05, 0.12 - 0.1 * i, 0.04)) for i in range(2)], mat="painted", rough=0.05, **N); c.add("pebble", rock(h + (0.01, 0.268, 0.010), (0.130, 0.090, 0.120), R, seed=31, n=13), mat="hide", rough=0, **N); c.add("pebble glow", block([tuple(h + (-0.030, 0.290, 0.055)) + (0.012,), tuple(h + (0.020, 0.268, 0.070)) + (0.010,), tuple(h + (0.060, 0.290, 0.045)) + (0.008,)], 0xFFC060, up=(0, 0, 1), sides=4), mat="glow", glow=0.8, rough=0, **N)
