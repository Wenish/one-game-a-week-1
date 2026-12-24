"""Inkwell Slime: ink that didn't want to become a letter. The quill is still stuck in its head."""
from kit.anatomy import *

GLASS, INK, SHEEN, GOLD = 0x5A8AB8, 0x2C2070, 0x6A4CD0, 0xD8A058

def build(c):
    # a squat bottle, cut like a gem
    c.add("bottle", turned([(0.300, 0.0), (0.355, 0.050), (0.365, 0.230), (0.250, 0.350), (0.185, 0.365)], (0, 0.0, 0), color=[(0, 0x2C4A84), (0.4, GLASS), (0.8, 0x8EC0D8), (1, 0xC8ECF4)], sides=8, wide=(1.05, 0.95), turn=0), mat="crystal", rough=0.03)
    c.add("label", plate([(0, 0.255, 0.336), (0, 0.155, 0.342), (0, 0.055, 0.338)], 0.130, 0.018, [(0, 0xF0E0D0), (1, 0xD0B8B0)], outline=[(0, 0.8), (0.15, 1), (0.85, 1), (1, 0.8)], ridge=0.2), mat="painted", rough=0.05)
    c.mark("label", [(-0.060, 0.185, 0.355), (-0.025, 0.150, 0.358), (0.010, 0.185, 0.358), (0.055, 0.145, 0.355)], 0.011, 0x4A2C78, 0.95, taper=(0.6, 0.3))
    c.add("collar", turned([(0.190, 0.340), (0.218, 0.350), (0.218, 0.405), (0.192, 0.418)], color=[(0, dark(GOLD)), (0.5, GOLD), (1, 0xF4CC90)], sides=9), mat="metal", rough=0.03)
    # ink climbs out
    top = ((0, 0.42, 0), 0.8, 0.13)
    c.add("ink", block([(0, 0.390, 0, 0.182, 0.178), (0, 0.500, 0.010, 0.250, 0.225), (0, 0.660, 0.020, 0.290, 0.255), (0, 0.820, 0.010, 0.245, 0.220), (-0.015, 0.940, -0.015, 0.150, 0.140), (-0.045, 1.010, -0.040, 0.060)], [(0, INK), (0.5, 0x40309A), (1, SHEEN)], up=(0, 0, 1), sides=9), mat="ceramic", rough=0.07, follow=top)
    # it runs over the edge and down the glass
    run = [(0.62, 0.05, 0.245), (-0.95, 0.12, 0.245), (2.4, 0.02, 0.250), (-2.3, 0.10, 0.250)]
    for a, y, r in run:
        d = lambda k: (np.sin(a) * k * 1.05, np.cos(a) * k * 0.95); g = [(0.150, 0.480), (0.228, 0.440), (0.262, 0.360), (0.372, 0.235), (0.382, y + 0.045)]
        c.add(f"drip {a}", block([(d(k)[0], h, d(k)[1], w, w * 0.62) for (k, h), w in zip(g, (0.080, 0.070, 0.056, 0.050, 0.062))], [(0, 0x40309A), (0.7, INK), (1, SHEEN)], up=(np.sin(a), 0, np.cos(a)), sides=6, cap=(0.2, 0.5)), mat="ceramic", rough=0.06)
    for s in (-1, 1): c.add(f"arm {s}", block([(s * 0.235, 0.610, 0.05, 0.072), (s * 0.355, 0.560, 0.110, 0.062), (s * 0.400, 0.650, 0.160, 0.058), (s * 0.420, 0.730, 0.170, 0.034)], [(0, 0x40309A), (1, SHEEN)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.07, follow=((s * 0.23, 0.61, 0), 0.4, 0.16), phase=0.3 * s)
    eyes(c, (0.108, 0.720, 0.256), 0.132, out=0.28, up=0.05, tall=1.2, iris=0xF6F0FF, glow=0.35, follow=top); c.add("pupils", [ball((s * 0.104, 0.712, 0.290), (0.066, 0.086, 0.026), 0x120A28, turn=(-0.05, s * 0.28, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=top)
    c.add("smile", ball((0, 0.578, 0.244), (0.095, 0.058, 0.030), [(0, 0xE870B0), (0.6, 0x7A1858), (1, 0x3A0A34)], n=8), mat="ceramic", rough=0, follow=top)
    q = dict(follow=((-0.03, 0.95, -0.03), 0.6, 0.18)); a, b = vec([-0.02, 0.92, -0.03]), vec([0.285, 1.400, -0.130])
    c.add("quill", block([(*a, 0.016), (*(a * 0.4 + b * 0.6), 0.013), (*b, 0.004)], [(0, GOLD), (0.3, 0xF4E8E8)], up=(0, 0, 1), sides=5), [plate([a * 0.62 + b * 0.38, a * 0.28 + b * 0.72 + (0.035, 0, 0), b + (0.015, 0.02, 0)], 0.082, 0.016, [(0, 0xD8C0E0), (0.6, 0xF6EAF0), (1, 0xE88AC0)], face=(0.1, 0.1, 1), outline="feather", lean=0.2)], mat="painted", rough=0.05, **q)
    c.mark("bottle", [(-0.25, 0.23, 0.28), (-0.26, 0.10, 0.27)], 0.018, 0xF0FCFF, 0.9); c.mark("ink", [(-0.17, 0.86, 0.15), (-0.21, 0.74, 0.18)], 0.020, 0xC8B0FF, 0.85)
