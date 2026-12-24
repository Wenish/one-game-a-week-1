"""Midnight Empress: a moth in a gown of wings. Whoever falls for her comes back as a shadow."""
from kit.anatomy import *

NIGHT, SILK, ROSE, GOLD, BONE = 0x2E2468, 0x6E4CB0, 0xC85A9C, 0xE8B060, 0xF0DCE4

def build(c):
    c.slant = 0.6
    # the gown: a bell with three rows of wings laid over it
    c.add("under", turned([(0.330, 0.0), (0.300, 0.10), (0.200, 0.36), (0.110, 0.60)], color=[(0, dark(NIGHT)), (1, NIGHT)], sides=9, wide=(1, 0.9)), mat="hide", rough=0.04)
    rows = ((0.215, 0.330, 0.005, 0.355, 0.150, 9, [(0, NIGHT), (0.55, 0x4A3A9C), (0.8, SILK), (1, 0xE890B8)], 0.0), (0.150, 0.275, 0.200, 0.505, 0.125, 8, [(0, 0x4A3A9C), (0.6, SILK), (1, 0xF0A0C0)], 0.4), (0.085, 0.205, 0.395, 0.635, 0.098, 7, [(0, SILK), (0.6, ROSE), (1, 0xFFC8CC)], 0.0))
    for k, (r0, r1, low, high, w, n, col, off) in enumerate(rows):
        for i in range(n):
            a = (i + off) * TAU / n; o = vec([np.sin(a), 0, np.cos(a) * 0.92]); p = [o * r0 + (0, high, 0), o * (r0 * 0.35 + r1 * 0.65 + 0.03) + (0, low * 0.55 + high * 0.45, 0), o * (r1 + 0.055) + (0, low, 0)]
            c.add(f"gown {k} {i}", plate(p, w, 0.026, col, face=(np.sin(a), 0.25, np.cos(a)), outline=[(0, 0.4), (0.62, 1), (0.86, 0.80), (1, 0.18)], cup=-0.15), mat="painted", rough=0.05, follow=((0, high, 0), 0.6, 0.07), phase=(i * 0.23) % 1)
            if k < 2 and np.cos(a) > -0.3: m = p[1] * 0.42 + p[2] * 0.58 + o * 0.020; t = (0.30, a, 0); c.add(f"spot {k} {i}", ball(m, (0.092, 0.104, 0.030), [(0, GOLD), (1, 0xFFE0A0)], turn=t, n=8), ball(m + o * 0.012, (0.050, 0.060, 0.030), 0x2A1450, turn=t, n=7), mat="painted", rough=0, follow=((0, high, 0), 0.6, 0.07), phase=(i * 0.23) % 1)
    up = dict(follow=((0, 0.6, 0), 0.8, 0.04))
    c.add("torso", block([(0, 0.585, 0, 0.080, 0.075), (0, 0.690, 0.005, 0.084, 0.078), (0, 0.815, 0.0, 0.112, 0.085), (0, 0.880, -0.005, 0.060, 0.055)], [(0, NIGHT), (0.6, SILK), (1, 0x8A68C8)], up=(0, 0, 1), sides=7), mat="hide", rough=0.05, **up)
    c.add("belt", turned([(0.086, -0.022), (0.106, -0.008), (0.106, 0.012), (0.084, 0.026)], (0, 0.625, 0.002), color=[(0, dark(GOLD)), (1, 0xF8D090)], sides=8, wide=(1, 0.95)), crystal((0, 0.625, 0.095), (0, 0.560, 0.125), 0.028, 0xF07AC0), mat="metal", rough=0.03, **up)
    c.add("ruff", [plate([(np.sin(a) * 0.045, 0.870, np.cos(a) * 0.040), (np.sin(a) * 0.115, 0.900, np.cos(a) * 0.105), (np.sin(a) * 0.170, 0.875, np.cos(a) * 0.155)], 0.052, 0.024, [(0, 0xC8A8D0), (1, BONE)], face=(np.sin(a) * 0.3, 1, np.cos(a) * 0.3), outline="scale") for a in np.arange(9) * TAU / 9], mat="hide", rough=0.05, **up)
    # head: a pale mask with large night eyes, under a crown
    c.add("head", stone([(0.050, -0.135), (0.120, -0.055), (0.142, 0.04), (0.105, 0.125), (0.05, 0.155)], (0, 1.040, 0.010), color=[(0, 0xD0B0CC), (0.4, BONE), (1, 0xFFF2EE)], cuts=26, wide=(1.05, 0.92), seed=7, uneven=0.04), mat="hide", rough=0, **up)
    eyes(c, (0.068, 1.055, 0.128), 0.082, out=0.42, up=0.03, tall=1.25, **up); c.add("lips", ball((0, 0.972, 0.124), (0.040, 0.024, 0.022), 0xC83A78, n=6), mat="ceramic", rough=0, **up)
    c.add("crown", turned([(0.108, -0.012), (0.122, 0.0), (0.116, 0.040), (0.095, 0.045)], (0, 1.150, 0.0), color=[(0, dark(GOLD)), (1, 0xF8D090)], sides=8), [block([(np.sin(a) * 0.108, 1.180, np.cos(a) * 0.108, 0.026, 0.014), (np.sin(a) * 0.125, 1.180 + h, np.cos(a) * 0.125, 0.004)], [(0, GOLD), (1, 0xFFE8B8)], up=(np.sin(a), 0, np.cos(a)), sides=4) for a, h in ((0, 0.115), (0.8, 0.075), (-0.8, 0.075), (1.7, 0.06), (-1.7, 0.06), (3.14, 0.06))], mat="metal", rough=0.03, **up); c.add("jewel", crystal((0, 1.150, 0.112), (0, 1.215, 0.140), 0.024, 0xF07AC0), mat="crystal", glow=0.2, **up)
    for s in (-1, 1):
        c.add(f"feeler {s}", plate([(s * 0.055, 1.165, 0.055), (s * 0.170, 1.300, 0.060), (s * 0.300, 1.350, 0.020)], 0.052, 0.014, [(0, SILK), (0.6, ROSE), (1, 0xFFC8CC)], face=(0, -0.3, 1), outline="leaf"), mat="painted", follow=((s * 0.05, 1.16, 0.05), 0.4, 0.22), phase=0.1 * s)
        # wings behind her like the back of a throne
        w = dict(follow=((s * 0.05, 0.80, -0.08), 0.8, 0.13), phase=0.1 + 0.05 * s)
        c.add(f"wing {s}", plate([(s * 0.05, 0.790, -0.080), (s * 0.290, 0.985, -0.150), (s * 0.520, 1.235, -0.215)], 0.215, 0.028, [(0, NIGHT), (0.45, SILK), (0.8, ROSE), (1, 0xFFC0C8)], face=(0, 0, 1), outline=[(0, 0.25), (0.5, 0.90), (0.80, 1), (1, 0.30)], cup=0.15), plate([(s * 0.05, 0.740, -0.100), (s * 0.290, 0.700, -0.160), (s * 0.500, 0.585, -0.210)], 0.165, 0.024, [(0, NIGHT), (0.5, 0x5A409C), (1, 0xD878B0)], face=(0, 0, 1), outline=[(0, 0.25), (0.55, 1), (0.82, 0.85), (1, 0.12)], cup=0.15), mat="painted", rough=0.04, **w)
        c.add(f"wing eye {s}", ball((s * 0.365, 1.060, -0.130), (0.190, 0.215, 0.040), [(0, GOLD), (1, 0xFFE0A0)], turn=(0, -s * 0.28, -s * 0.6), n=9), ball((s * 0.363, 1.060, -0.112), (0.115, 0.135, 0.040), [(0, 0x4A2A8C), (1, 0x2A1450)], turn=(0, -s * 0.28, -s * 0.6), n=8), mat="painted", rough=0, **w); c.add(f"wing spark {s}", ball((s * 0.345, 1.095, -0.094), (0.038, 0.044, 0.018), 0xFFF0F8, n=6), mat="eye", glow=0.5, **w)
    # one hand open, one with a fan
    c.add("arm -1", block([(-0.100, 0.830, 0.0, 0.034), (-0.200, 0.700, 0.060, 0.028), (-0.215, 0.720, 0.185, 0.020)], [(0, SILK), (0.5, 0x8A68C8), (1, BONE)], sides=5), block([(-0.215, 0.720, 0.180, 0.024), (-0.235, 0.745, 0.245, 0.010)], BONE, sides=5), mat="hide", follow=((-0.1, 0.83, 0), 0.4, 0.07))
    f = dict(follow=((0.1, 0.83, 0), 0.4, 0.10), phase=0.4); h = vec([0.225, 0.775, 0.160]); c.add("arm 1", block([(0.100, 0.830, 0.0, 0.034), (0.205, 0.690, 0.050, 0.028), (*h, 0.020)], [(0, SILK), (0.5, 0x8A68C8), (1, BONE)], sides=5), rock(h, 0.052, BONE, seed=2, n=10), mat="hide", **f)
    c.add("fan", [plate([h + (0, 0.0, 0.012), h + vec([np.sin(a), np.cos(a), 0.1]) * 0.12, h + vec([np.sin(a), np.cos(a), 0.12]) * 0.215], 0.038, 0.014, [(0, GOLD), (0.4, 0xF0A0C0), (1, ROSE)], face=(0, 0, 1), outline=[(0, 0.15), (0.85, 1), (1, 0.6)]) for a in (-0.95, -0.50, -0.05, 0.40, 0.85)], mat="painted", rough=0.03, **f)
