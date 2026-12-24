"""Kaboom Toad: a toad so round and so full of powder that somebody put a fuse in it."""
from kit.anatomy import *

IRON, SKIN, BELLY, BRASS = 0x443458, 0xD8622E, 0xF4C878, 0xC88A40

def build(c):
    c.add("bomb", stone([(0.20, 0.085), (0.375, 0.20), (0.435, 0.40), (0.395, 0.60), (0.25, 0.745)], (0, 0, 0), color=[(0, dark(IRON)), (0.5, IRON), (1, 0x7A648E)], cuts=30, wide=(1.0, 0.94), seed=4), mat="metal", rough=0, finish=dict(metal=0.25, lit=0xCDBCF4, shade=0x20133E, gloss=0.5))
    # neck of the bomb and the fuse
    c.add("cap", turned([(0.150, 0.715), (0.158, 0.765), (0.145, 0.815), (0.088, 0.815), (0.08, 0.77)], (0, 0, -0.03), color=[(0, dark(BRASS)), (0.6, BRASS), (0.8, 0x2A1428), (1, 0x2A1428)], sides=8), mat="metal", rough=0.06)
    F = dict(follow=((0, 0.8, -0.03), 0.4, 0.12)); c.add("fuse", block([(0, 0.77, -0.03, 0.030), (0.01, 0.89, -0.04, 0.029), (0.07, 0.985, -0.05, 0.028), (0.165, 1.010, -0.05, 0.027)], [(0, 0xE8D0A8), (0.8, 0xD8B080), (1, 0x5A2A30)], up=(0, 0, 1), sides=5), mat="painted", **F); flame(c, "spark", (0.180, 1.010, -0.05), 0.190, 0.075, lean=(0.05, 0), seed=4, tongues=4, **F)
    # the face: a broad lip all around the front, eyes on stalks of skin
    c.add("face", block([(-0.335, 0.450, 0.165, 0.050, 0.060), (-0.215, 0.470, 0.345, 0.085, 0.085), (0, 0.480, 0.415, 0.100, 0.092), (0.215, 0.470, 0.345, 0.085, 0.085), (0.335, 0.450, 0.165, 0.050, 0.060)], [(0, dark(SKIN)), (0.5, SKIN), (1, dark(SKIN))], sides=7), mat="hide", rough=0.06)
    c.add("chin", block([(-0.300, 0.370, 0.190, 0.040, 0.045), (-0.190, 0.350, 0.345, 0.075, 0.070), (0, 0.340, 0.410, 0.090, 0.085), (0.190, 0.350, 0.345, 0.075, 0.070), (0.300, 0.370, 0.190, 0.040, 0.045)], [(0, 0xC88848), (0.5, BELLY), (1, 0xC88848)], sides=7), mat="hide", rough=0.06)
    c.add("smile", block([(-0.330, 0.425, 0.200, 0.010), (-0.215, 0.405, 0.400, 0.016), (0, 0.398, 0.490, 0.018), (0.215, 0.405, 0.400, 0.016), (0.330, 0.425, 0.200, 0.010)], 0x3A1024, up=(0, 1, 0), sides=5), mat="ceramic", rough=0)
    c.add("nostrils", [ball((s * 0.045, 0.545, 0.485), (0.026, 0.018, 0.018), 0x3A1024, n=6) for s in (-1, 1)], mat="ceramic")
    for s in (-1, 1):
        c.add(f"lid {s}", stone([(0.095, -0.09), (0.118, 0.0), (0.095, 0.075), (0.05, 0.105)], (s * 0.200, 0.640, 0.235), (s * 0.2, 1, 0.1), [(0, dark(SKIN)), (0.5, SKIN), (1, 0xE88448)], cuts=12, seed=2 + s, flats=[((s * 0.225, 0.65, 0.330), (s * 0.35, 0.1, 1))]), mat="hide", rough=0)
        q = vec([s * 0.225, 0.655, 0.325]); c.add(f"eye {s}", ball(q, (0.145, 0.150, 0.060), [(0, 0xD88A2C), (0.4, 0xFFC24A), (1, 0xFFE8A0)], turn=(-0.1, s * 0.35, 0), n=9), mat="eye", glow=0.3); c.add(f"pupil {s}", ball(q + (s * 0.010, 0, 0.024), (0.092, 0.056, 0.026), 0x1A0C20, turn=(-0.1, s * 0.35, 0), n=8), mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0)); c.add(f"spark {s}", ball(q + (0.022, 0.030, 0.034), (0.026, 0.026, 0.012), 0xFFFFFF, n=6), mat="eye", glow=0.6)
        c.add(f"front leg {s}", block([(s * 0.330, 0.300, 0.180, 0.070), (s * 0.420, 0.180, 0.240, 0.058), (s * 0.390, 0.045, 0.300, 0.050)], shades(SKIN), up=(0, 0, 1), sides=6), [block([(s * 0.390, 0.030, 0.300, 0.036, 0.028), (s * 0.390 + np.sin(a) * 0.09, 0.024, 0.30 + np.cos(a) * 0.09, 0.024, 0.020), (s * 0.390 + np.sin(a) * 0.125, 0.024, 0.30 + np.cos(a) * 0.125, 0.030, 0.022)], [(0, SKIN), (1, BELLY)], sides=5) for a in (s * -0.45, s * 0.25, s * 0.95)], mat="hide")
        c.add(f"thigh {s}", stone([(0.07, -0.08), (0.155, -0.02), (0.150, 0.05), (0.08, 0.10)], (s * 0.400, 0.200, -0.120), (s, 0.15, 0.1), shades(SKIN), cuts=14, wide=(0.95, 1.2), seed=6 + s), block([(s * 0.43, 0.040, -0.12, 0.045, 0.036), (s * 0.50, 0.034, 0.02, 0.058, 0.032), (s * 0.54, 0.026, 0.12, 0.062, 0.022)], [(0, SKIN), (1, BELLY)], sides=6), mat="hide", rough=0.03)
    c.add("warts", [rock((s * x, y, z), r, 0xE88448, seed=k, n=9) for k, (x, y, z, r) in enumerate(((0.13, 0.535, 0.44, 0.045), (0.30, 0.50, 0.265, 0.05))) for s in (-1, 1)], mat="hide", rough=0)
    c.mark("bomb", [(-0.29, 0.62, 0.20), (-0.36, 0.52, 0.12), (-0.385, 0.42, 0.08)], 0.026, 0xE8DCFF, 0.85)
