"""Drill Mole: a mole who had its nose replaced with something quicker. The lamp is so that others see it coming."""
from kit.anatomy import *

FUR, STEEL, RED, PINK, BRASS = 0x54406E, 0xA89AB8, 0xD84A34, 0xF0A090, 0xD8963C

def build(c):
    c.slant = 0.5
    c.add("body", stone([(0.13, -0.38), (0.290, -0.26), (0.360, -0.05), (0.330, 0.14), (0.20, 0.30)], (0, 0.385, -0.06), (0, 0.16, 1), [(0, dark(FUR)), (0.5, FUR), (1, 0x76608E)], cuts=30, wide=(1.0, 0.95), seed=9), mat="hide", rough=0)
    c.add("belly", stone([(0.10, -0.20), (0.24, -0.08), (0.24, 0.10), (0.12, 0.22)], (0, 0.250, 0.05), (0, 0.10, 1), [(0, 0x8A6088), (1, 0xB88AA0)], cuts=16, seed=2, wide=(1.05, 0.75)), mat="hide", rough=0)
    # the drill: a steel collar, then cutting edges that wind to the point
    A = unit(vec([0, -0.04, 1])); o = vec([0, 0.440, 0.225]); T = dict(follow=((0, 0.44, 0.2), 0.6, 0.02))
    c.add("snout", turned([(0.225, -0.05), (0.215, 0.040), (0.180, 0.060)], tuple(o), tuple(A), [(0, 0x76608E), (1, PINK)], sides=9), mat="hide", rough=0.05)
    c.add("collar", turned([(0.170, 0.030), (0.212, 0.050), (0.212, 0.110), (0.165, 0.122)], tuple(o), tuple(A), [(0, dark(BRASS)), (0.6, BRASS), (1, 0xF0C068)], sides=9), mat="metal", rough=0.04, **T); c.add("bolts", [rock(tuple(o + vec([np.sin(a) * 0.205, np.cos(a) * 0.205, 0.080])), 0.042, 0xF0C068, seed=1, n=9) for a in np.arange(6) * TAU / 6 + 0.3], mat="metal", rough=0, **T)
    r, z = 0.182, 0.105
    for i in range(6):
        r2, l = r * 0.755, 0.098 - 0.006 * i; c.add(f"bit {i}", turned([(r * 0.80, 0.0), (r, 0.016), (r2 * 0.80, l)], tuple(o + A * z), tuple(A), [(0, 0x4A3E60), (0.25, 0xF4ECF8), (1, 0x6E6088)] if i % 2 else [(0, 0x4A3E60), (0.25, 0xF0C8A0), (1, 0x7A5A70)], sides=7, turn=0.4 + 0.45 * i), mat="metal", rough=0.03, finish=dict(metal=0.5, gloss=0.5), **T); r, z = r2, z + l * 0.90
    c.add("tip", turned([(r * 0.9, 0.0), (0.004, 0.085)], tuple(o + A * z), tuple(A), 0xFFB04C, sides=6), mat="metal", rough=0, **T)
    # tiny eyes behind big goggles, and a miner's helmet
    c.add("goggle strap", block([(np.sin(a) * 0.318, 0.605 - 0.02 * np.cos(a), -0.02 + np.cos(a) * 0.185, 0.034, 0.018) for a in np.linspace(-1.6, 1.6, 7)], 0x3A2038, up=(0, 1, 0), sides=5), mat="hide", rough=0.03)
    for s in (-1, 1):
        f = unit(vec([s * 0.34, 0.24, 1])); q = vec([s * 0.120, 0.640, 0.165]); c.add(f"goggle {s}", turned([(0.092, -0.06), (0.110, 0.0), (0.104, 0.040), (0.076, 0.042)], tuple(q), tuple(f), [(0, 0x7A2A34), (1, RED)], sides=9), mat="metal", rough=0.03); c.add(f"glass {s}", ball(tuple(q + f * 0.034), (0.158, 0.158, 0.040), [(0, 0xE89A4A), (0.5, 0xFFDDA0), (1, 0xFFF4D8)], turn=(-0.24, s * 0.33, 0), n=9), mat="eye", glow=0.22); c.add(f"pupil {s}", ball(tuple(q + f * 0.054 + (0.008, -0.004, 0)), (0.066, 0.078, 0.022), INK, turn=(-0.24, s * 0.33, 0), n=8), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.2)); c.add(f"spark {s}", ball(tuple(q + f * 0.064 + (0.022, 0.018, 0)), (0.022, 0.024, 0.012), 0xFFFFFF, n=6), mat="eye", glow=0.6)
    h = lambda m: m.turn(-0.16, 0, 0.05, about=(0, 0.72, -0.05))
    c.add("helmet", h(turned([(0.300, 0.680), (0.315, 0.705), (0.262, 0.735), (0.255, 0.830), (0.185, 0.920), (0.08, 0.950)], (0, 0, -0.045), color=[(0, dark(BRASS)), (0.2, BRASS), (0.5, 0xE8A848), (1, 0xF8CC70)], sides=9)), h(block([(0, 0.775, 0.215, 0.050, 0.040), (0, 0.905, 0.125, 0.044, 0.030), (0, 0.960, -0.045, 0.040, 0.028), (0, 0.900, -0.225, 0.040, 0.030)], 0xC07A30, up=(1, 0, 0), sides=5)), mat="metal", rough=0.05, finish=dict(metal=0.3))
    c.add("lamp", h(turned([(0.056, -0.03), (0.082, 0.010), (0.088, 0.050), (0.066, 0.052)], (0, 0.835, 0.215), (0, 0.12, 1), [(0, 0x6E6088), (1, STEEL)], sides=8)), mat="metal", rough=0.04); c.add("lamp light", h(ball((0, 0.841, 0.262), (0.132, 0.132, 0.040), [(0, 0xFFD070), (1, 0xFFFBE8)], n=8)), mat="eye", glow=0.7)
    # shovels for hands
    for s in (-1, 1):
        K = dict(follow=((s * 0.30, 0.36, 0.08), 0.5, 0.06), phase=0.25 * s)
        c.add(f"arm {s}", block([(s * 0.270, 0.370, 0.080, 0.095), (s * 0.395, 0.260, 0.175, 0.085)], shades(FUR), up=(0, 0, 1), sides=6), mat="hide", **K); c.add(f"palm {s}", rock((s * 0.410, 0.205, 0.235), (0.205, 0.205, 0.130), PINK, seed=5, n=14), mat="hide", rough=0, **K)
        c.add(f"claws {s}", [horn([(s * 0.410 + dx, 0.205 + dy, 0.270), (s * 0.410 + dx * 1.6, 0.120 + dy * 1.0, 0.345), (s * 0.410 + dx * 1.9, 0.030 + dy * 0.9, 0.370)], 0.034, 0xE8D4C0, tip=0xFFF8EC) for dx, dy in ((-0.075, 0.0), (-0.026, 0.012), (0.026, 0.012), (0.075, 0.0))], mat="ceramic", rough=0.03, **K)
        c.add(f"foot {s}", block([(s * 0.200, 0.060, -0.20, 0.085, 0.060), (s * 0.225, 0.055, -0.04, 0.095, 0.055), (s * 0.240, 0.035, 0.06, 0.070, 0.034)], shades(PINK), sides=6), mat="hide")
    c.add("tail", horn([(0, 0.330, -0.40), (0.04, 0.350, -0.52), (0.10, 0.440, -0.58)], 0.050, PINK), mat="hide", follow=((0, 0.33, -0.4), 0.3, 0.2))
