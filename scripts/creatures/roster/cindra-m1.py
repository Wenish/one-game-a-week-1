"""Cinder Chick: just hatched from a coal, still wearing half of the shell as trousers and a bit of it as a hat."""
from kit.anatomy import *

COAL, FLUFF, BEAK = 0x4A3450, 0xF0A03C, 0xD8502C

def build(c):
    # the coal egg, with a broken rim
    c.add("shell", turned([(0.13, 0.105), (0.265, 0.165), (0.345, 0.300), (0.340, 0.425), (0.295, 0.425), (0.27, 0.34)], color=[(0, dark(COAL)), (0.4, COAL), (0.7, 0x6A4C68), (0.85, 0xC85A30), (1, 0xF08A3C)], sides=9), mat="hide", rough=0.12)
    c.add("teeth", [plate([(np.sin(a) * 0.322, 0.395, np.cos(a) * 0.322), (np.sin(a) * 0.336, 0.395 + h, np.cos(a) * 0.336)], 0.105, 0.040, [(0, COAL), (1, 0x6A4C68)], face=(np.sin(a), 0, np.cos(a)), outline=[(0, 1), (0.5, 0.62), (1, 0.05)]) for a, h in zip(np.arange(9) * TAU / 9 + 0.2, (0.16, 0.10, 0.19, 0.12, 0.17, 0.09, 0.18, 0.12, 0.15))], mat="hide", rough=0.06)
    for i, p in enumerate(([(0.03, 0.40, 0.335), (-0.03, 0.31, 0.345), (0.05, 0.245, 0.318), (0.02, 0.17, 0.262)], [(-0.03, 0.31, 0.345), (-0.13, 0.27, 0.300)], [(0.27, 0.36, 0.200), (0.235, 0.28, 0.225), (0.265, 0.21, 0.150)], [(-0.30, 0.38, 0.150), (-0.29, 0.27, 0.165), (-0.22, 0.20, 0.18)])):
        c.add(f"crack {i}", block([(*q, w) for q, w in zip(p, (0.013, 0.019, 0.015, 0.006))], 0xFFA04A, up=(0, 0, 1), sides=4), mat="glow", glow=0.55, rough=0)
    # the chick: one fluffy egg shape
    c.add("chick", stone([(0.235, 0.36), (0.292, 0.50), (0.290, 0.66), (0.245, 0.82), (0.13, 0.94)], (0, 0, 0), color=[(0, 0xB8501E), (0.35, 0xE08430), (0.7, FLUFF), (1, 0xF8C860)], cuts=24, seed=2, flats=[((s * 0.125, 0.770, 0.225), (s * 0.40, 0.12, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.132, 0.775, 0.232), 0.112, out=0.42)
    c.add("beak", block([(0, 0.705, 0.235, 0.070, 0.052), (0, 0.695, 0.330, 0.046, 0.034), (0, 0.670, 0.405, 0.010, 0.010)], [(0, dark(BEAK)), (0.4, BEAK), (1, 0xF08850)], sides=6), block([(0, 0.655, 0.240, 0.046, 0.026), (0, 0.640, 0.335, 0.024, 0.014)], dark(BEAK, 0.8), sides=5), mat="ceramic", rough=0.05)
    c.add("cheeks", [ball((s * 0.205, 0.690, 0.222), (0.075, 0.050, 0.025), 0xF0743C, turn=(0, s * 0.75, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1):
        c.add(f"wing {s}", [plate([(s * 0.275, 0.665 - 0.03 * k, 0.03 - 0.05 * k), (s * 0.375, 0.625 + 0.03 * k, 0.03 - 0.07 * k), (s * (0.475 - 0.03 * k), 0.655 + 0.075 * (1 - k), 0.02 - 0.09 * k)], 0.095, 0.036, [(0, 0xE08430), (0.6, FLUFF), (1, 0xF8D070)], face=(s * 0.4, 0.3, 1)) for k in (1, 0)], mat="painted", follow=((s * 0.26, 0.65, 0), 0.3, 0.22), phase=0.15 * s)
        c.add(f"foot {s}", block([(s * 0.12, 0.15, 0.03, 0.030), (s * 0.13, 0.045, 0.04, 0.030)], BEAK, up=(0, 0, 1), sides=5), [block([(s * 0.13, 0.030, 0.03, 0.034, 0.028), (s * 0.13 + np.sin(a) * 0.085, 0.024, 0.03 + np.cos(a) * 0.10, 0.030, 0.022), (s * 0.13 + np.sin(a) * 0.125, 0.012, 0.03 + np.cos(a) * 0.155, 0.010, 0.010)], [(0, BEAK), (1, 0xF08850)], sides=5) for a in (-0.7, 0.0, 0.7)], mat="ceramic")
    # the lid of the egg as a hat, a little askew
    h = lambda m: m.turn(0.06, 0.3, -0.16, about=(0, 0.92, 0))
    c.add("hat", h(turned([(0.225, 0.875), (0.232, 0.900), (0.195, 0.990), (0.105, 1.060), (0.03, 1.075)], color=[(0, dark(COAL)), (0.3, COAL), (1, 0x80607C)], sides=8)), [h(plate([(np.sin(a) * 0.214, 0.905, np.cos(a) * 0.214), (np.sin(a) * 0.224, 0.815, np.cos(a) * 0.224)], 0.078, 0.032, COAL, face=(np.sin(a), 0, np.cos(a)), outline=[(0, 1), (0.5, 0.6), (1, 0.05)])) for a in np.arange(8) * TAU / 8 + 0.4], mat="hide", rough=0.08, follow=((0, 0.9, 0), 0.5, 0.05))
    c.add("hat crack", h(block([(0.06, 0.915, 0.222, 0.008), (0.03, 0.960, 0.208, 0.015), (0.075, 1.015, 0.150, 0.012), (0.05, 1.045, 0.10, 0.004)], 0xFFA04A, up=(0, 0, 1), sides=4)), mat="glow", glow=0.5, rough=0, follow=((0, 0.9, 0), 0.5, 0.05))
