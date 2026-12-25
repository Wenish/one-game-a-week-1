"""Taiko Oni: a big red drummer with small horns and an enormous grin. When it finds the beat, nobody can sit still."""
from kit.anatomy import *

RED, HAIR, GOLD, TIGER, WOOD, SKIN = 0xD04438, 0xF0E0D0, 0xE0A848, 0xE8A040, 0x9A4A38, 0xF6E8D0

def build(c):
    c.slant = 0.5; H = dict(mat="hide", rough=0.05); M = dict(mat="metal", rough=0.03)
    for s in (-1, 1):
        c.add(f"leg {s}", block([(s * 0.130, 0.330, -0.120, 0.125, 0.130), (s * 0.240, 0.210, -0.060, 0.100, 0.105), (s * 0.250, 0.070, -0.110, 0.070, 0.075)], shades(RED), up=(0, 0, 1), sides=7, cap=(0, 0)), block([(s * 0.250, 0.052, -0.140, 0.080, 0.054), (s * 0.270, 0.052, 0.020, 0.100, 0.054), (s * 0.275, 0.040, 0.075, 0.074, 0.036)], [(0, dark(RED)), (1, 0xE0685A)], sides=7), **H); c.add(f"claws {s}", [block([(s * 0.273 + x, 0.045, 0.075, 0.022), (s * 0.275 + x * 1.1, 0.030, 0.130, 0.006)], SKIN, sides=5) for x in (-0.050, 0, 0.050)], mat="ceramic", rough=0)
    # chest and belly, a wrap with tiger stripes
    c.add("body", stone([(0.200, 0.24), (0.300, 0.36), (0.330, 0.54), (0.270, 0.72), (0.150, 0.80)], (0, 0, -0.130), color=[(0, dark(RED)), (0.45, RED), (1, 0xE46A58)], cuts=26, seed=14, wide=(1.05, 0.82)), mat="hide", rough=0)
    c.add("wrap", block([(0, 0.250, -0.130, 0.275, 0.225), (0, 0.390, -0.130, 0.325, 0.262)], [(0, 0xB86A28), (0.5, TIGER), (1, 0xFFC868)], up=(0, 0, 1), sides=11, cap=(0, 0)), mat="painted", rough=0.06)
    for s, z in ((-1, 0.0), (1, 0.0)): c.mark("wrap", [(s * 0.300, 0.370, -0.02), (s * 0.255, 0.310, 0.035), (s * 0.285, 0.265, 0.0)], 0.024, 0x3A1E28, 1.0); c.mark("wrap", [(s * 0.325, 0.350, -0.160), (s * 0.290, 0.290, -0.140)], 0.024, 0x3A1E28, 1.0)
    # the drum stands in front of it
    q, a = vec([0, 0.300, 0.265]), unit(vec([0, 0.62, 0.78])); D = dict(follow=((0, 0.1, 0.25), 0.8, 0.02))
    c.add("drum", turned([(0.205, -0.170), (0.262, -0.075), (0.268, 0.0), (0.262, 0.075), (0.212, 0.165)], tuple(q), tuple(a), [(0, dark(WOOD)), (0.5, 0xC0583C), (1, dark(WOOD))], sides=12), mat="painted", rough=0.04, **D); c.add("skin", turned([(0.218, 0.150), (0.222, 0.178), (0.02, 0.186)], tuple(q), tuple(a), [(0, 0xC8A080), (0.3, SKIN), (1, 0xFFF6E4)], sides=12), mat="painted", rough=0, **D)
    c.add("studs", [turned([(0.017, 0.0), (0.012, 0.016)], tuple(q + a * 0.128 + (x * np.cos(t) + y * np.sin(t)) * 0.246), tuple(x * np.cos(t) + y * np.sin(t)), GOLD, sides=5) for x, y in [(vec([1.0, 0, 0]), np.cross(a, [1.0, 0, 0]))] for t in np.arange(12) * TAU / 12], **M, **D)
    x, y = vec([1.0, 0, 0]), -np.cross(a, [1.0, 0, 0]); o = q + a * 0.186; c.add("swirl", [block([(*(o + (x * np.cos(t + k) + y * np.sin(t + k)) * r), w) for t, r, w in ((0.0, 0.030, 0.040), (0.8, 0.075, 0.034), (1.7, 0.110, 0.022), (2.5, 0.130, 0.008))], 0xC83A38, up=tuple(a), sides=5) for k in (0, TAU / 3, 2 * TAU / 3)], mat="painted", rough=0, **D)
    c.add("feet", [block([(*(q + a * 0.02 + (s * 0.200, -0.10, 0)), 0.040), (s * 0.270, 0.030, 0.330 + z, 0.032)], [(0, WOOD), (1, dark(WOOD))], sides=5) for s in (-1, 1) for z in (-0.08, 0.10)], mat="painted", rough=0.02)
    # one stick high in the air, one about to land
    for s, e, h, tip in ((-1, (-0.450, 0.780, -0.060), (-0.420, 1.010, 0.080), (-0.190, 1.240, 0.140)), (1, (0.460, 0.560, 0.010), (0.330, 0.610, 0.220), (0.060, 0.505, 0.400))):
        f = dict(follow=((s * 0.28, 0.68, -0.12), 0.8, 0.08), phase=0.25 * (s > 0)); e, h, tip = vec(e), vec(h), vec(tip)
        c.add(f"arm {s}", block([(s * 0.270, 0.690, -0.120, 0.118), (*(vec([s * 0.27, 0.69, -0.12]) * 0.45 + e * 0.55), 0.112), (*e, 0.086)], shades(RED), sides=7), block([(*e, 0.088), (*(e * 0.5 + h * 0.5), 0.094), (*h, 0.062)], [(0, RED), (1, 0xE46A58)], sides=7), rock(h, (0.150, 0.145, 0.150), 0xE0685A, seed=5, n=13), **H, **f); d = unit(h - e); c.add(f"cuff {s}", block([(*(h - d * 0.085), 0.092), (*(h - d * 0.040), 0.084)], GOLD, sides=8, cap=(0, 0)), **M, **f)
        w = unit(tip - h); c.add(f"stick {s}", block([(*(h - w * 0.100), 0.026), (*tip, 0.032)], [(0, 0xB87A48), (1, 0xF4D8A0)], sides=6), mat="painted", rough=0.02, **f)
    # the head sits low between the shoulders
    N = dict(follow=((0, 0.76, -0.08), 0.6, 0.05)); h = vec([0, 0.920, 0.010])
    c.add("head", stone([(0.150, -0.155), (0.215, -0.06), (0.210, 0.05), (0.130, 0.140)], tuple(h), color=[(0, dark(RED)), (0.4, RED), (1, 0xE86E5C)], cuts=24, seed=6, wide=(1.06, 0.92), flats=[((0, 0.02, 0.180), (0, 0.05, 1))]), mat="hide", rough=0, **N)
    c.add("hair", [plate([h + (np.sin(t) * 0.120, 0.105, np.cos(t) * 0.085 - 0.03), h + (np.sin(t) * 0.225, 0.130, np.cos(t) * 0.180 - 0.045), h + (np.sin(t) * 0.265, 0.0 - 0.05 * (np.cos(t) < 0), np.cos(t) * 0.225 - 0.06)], 0.070, 0.044, [(0, HAIR), (1, 0xC8A8A0)], face=(np.sin(t), 0.6, np.cos(t)), outline="leaf") for t in (1.35, -1.35, 2.05, -2.05, 2.8, -2.8)], [plate([h + (x, 0.130, 0.040), h + (x * 1.8, 0.185, 0.090), h + (x * 2.3, 0.110, 0.180)], 0.050, 0.034, [(0, 0xC8A8A0), (0.4, HAIR), (1, 0xFFF4E8)], face=(x, 0.6, 1), outline="leaf") for x in (-0.062, -0.022, 0.022, 0.062)], rock(h + (0, 0.115, -0.030), (0.300, 0.120, 0.260), HAIR, seed=3, n=14), **H, **N)
    c.add("horns", [horn([h + (s * 0.105, 0.140, 0.040), h + (s * 0.165, 0.235, 0.050), h + (s * 0.155, 0.330, 0.030)], 0.046, 0xD8A060, tip=0xFFF0D0) for s in (-1, 1)], mat="ceramic", rough=0.03, **N)
    eyes(c, (0.086, 0.950, 0.205), 0.062, out=0.18, up=0.04, tall=1.15, **N); c.add("nose", rock(h + (0, -0.018, 0.215), (0.095, 0.070, 0.070), 0xE87A66, seed=4, n=12), mat="hide", rough=0, **N)
    # a grin from ear to ear, two teeth up
    c.add("mouth", plate([h + (-0.120, -0.058, 0.160), h + (0, -0.092, 0.212), h + (0.120, -0.058, 0.160)], 0.040, 0.020, 0x4A1424, face=(0, 0, 1), outline=[(0, 0.3), (0.2, 0.9), (0.5, 1.1), (0.8, 0.9), (1, 0.3)]), mat="hide", rough=0, **N); c.add("teeth", [box(h + (x, -0.074 - 0.006 * (abs(x) < 0.03), 0.222 - x * x * 3.4), (0.034, 0.028, 0.018), 0xFFF8E8, turn=(0, x * 4, 0)) for x in (-0.056, -0.019, 0.019, 0.056)], [horn([h + (s * 0.086, -0.110, 0.196), h + (s * 0.090, -0.075, 0.212), h + (s * 0.094, -0.030, 0.208)], 0.022, 0xFFF0DC) for s in (-1, 1)], mat="ceramic", rough=0, **N)
