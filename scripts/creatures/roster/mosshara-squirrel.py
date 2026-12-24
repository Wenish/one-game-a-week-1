"""Acorn Squirrel: an acorn cap for a helmet, an armful of seed, and a tail that is one enormous oak leaf."""
from kit.anatomy import *

RUST, CREAM, NUT, CAP = 0xC0622E, 0xF6D8B0, 0xD09A48, 0x6A4430

def build(c):
    c.add("body", stone([(0.13, 0.10), (0.215, 0.20), (0.205, 0.36), (0.135, 0.52), (0.09, 0.58)], (0, 0, -0.02), (0, 1, 0.05), shades(RUST), cuts=18, seed=5), mat="hide", rough=0)
    c.add("belly", plate([(0, 0.52, 0.135), (0, 0.34, 0.215), (0, 0.15, 0.185)], 0.120, 0.04, [(0, CREAM), (1, 0xD8A888)], outline="petal"), mat="hide")
    c.add("head", stone([(0.10, -0.17), (0.205, -0.08), (0.225, 0.03), (0.175, 0.14), (0.09, 0.19)], (0, 0.715, 0.045), (0, 1, 0.08), [(0, dark(RUST)), (0.4, RUST), (1, 0xD87A3C)], cuts=22, wide=(1.10, 0.92), seed=3, flats=[((s * 0.12, 0.0, 0.175), (s * 0.55, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("cheeks", [rock((s * 0.080, 0.635, 0.200), (0.150, 0.120, 0.130), CREAM, seed=6, n=12) for s in (-1, 1)], mat="hide", rough=0)
    c.add("nose", block([(0, 0.690, 0.245, 0.030, 0.020), (0, 0.688, 0.278, 0.018, 0.012)], 0x7A2430, sides=5), box((0, 0.578, 0.250), (0.050, 0.055, 0.020), 0xFFFFFF), mat="ceramic", rough=0)
    eyes(c, (0.130, 0.745, 0.198), 0.098, out=0.55)
    # the cap: scales like a real one, and its stalk
    c.add("cap", turned([(0.255, 0.800), (0.285, 0.825), (0.270, 0.900), (0.185, 0.985), (0.060, 1.025)], (0, 0, 0.03), color=[(0, dark(CAP)), (0.4, CAP), (1, 0x9A6A44)], sides=9, wide=(1.0, 0.94)), mat="hide", rough=0.06)
    c.add("studs", [plate([(np.sin(a) * r * 0.96, y + 0.045, 0.03 + np.cos(a) * r * 0.90), (np.sin(a) * r * 1.07, y - 0.005, 0.03 + np.cos(a) * r * 1.0), (np.sin(a) * r * 1.08, y - 0.055, 0.03 + np.cos(a) * r * 1.01)], 0.062, 0.022, [(0, 0x9A6A44), (1, CAP)], face=(np.sin(a), 0.6, np.cos(a)), outline="scale") for n, r, y, o in ((9, 0.275, 0.885, 0), (7, 0.215, 0.960, 0.3)) for a in np.arange(n) * TAU / n + o], mat="painted")
    c.add("stalk", block([(0, 1.01, 0.03, 0.034), (0.02, 1.075, 0.03, 0.028), (0.055, 1.12, 0.03, 0.034)], [(0, CAP), (1, NUT)], up=(0, 0, 1), sides=5), mat="hide")
    for s in (-1, 1):
        c.add(f"foot {s}", block([(s * 0.13, 0.20, 0.03, 0.095, 0.12), (s * 0.155, 0.075, 0.05, 0.080, 0.085)], shades(RUST), up=(0, 0, 1), sides=6), block([(s * 0.155, 0.040, 0.04, 0.056, 0.040), (s * 0.170, 0.042, 0.215, 0.062, 0.042)], shades(0x8A4224), sides=6), mat="hide")
        c.add(f"arm {s}", block([(s * 0.165, 0.475, 0.07, 0.055), (s * 0.215, 0.36, 0.165, 0.046), (s * 0.125, 0.345, 0.285, 0.042)], shades(RUST), up=(0, 1, 0), sides=5), mat="hide")
    # it hugs the biggest acorn it could find
    c.add("acorn", turned([(0.020, -0.155), (0.085, -0.110), (0.108, -0.02), (0.105, 0.03)], (0, 0.385, 0.295), (0.12, 1, 0.12), [(0, 0x8A5A2C), (0.5, NUT), (1, 0xE8BC6C)], sides=8), mat="ceramic", rough=0.04)
    c.add("acorn cap", turned([(0.112, 0.015), (0.126, 0.035), (0.100, 0.080), (0.020, 0.100)], (0, 0.385, 0.295), (0.12, 1, 0.12), [(0, dark(CAP)), (1, 0x8A5E40)], sides=8), mat="hide", rough=0.05)
    # the leaf: seven lobes along a spine that rises behind it
    way = dict(follow=((0, 0.16, -0.20), 1.0, 0.16)); spine = [(0, 0.15, -0.17), (0, 0.32, -0.36), (0, 0.62, -0.44), (0, 0.92, -0.42), (0, 1.14, -0.33)]
    c.add("spine", block([(*p, w) for p, w in zip(spine, (0.055, 0.048, 0.040, 0.030, 0.012))], [(0, RUST), (1, 0xF0B45C)], up=(0, 0, 1), sides=5), mat="hide", **way)
    lobes = [plate([p, vec(p) + (s * r * 0.55, r * 0.22, 0.02), vec(p) + (s * r, r * 0.55, 0.05)], w, 0.032, [(0, 0xA83E22), (0.5, 0xE07A30), (1, 0xF8BC58)], face=(-s * 0.15, 0.1, 1), outline=[(0, 0.6), (0.5, 0.95), (0.8, 0.9), (1, 0.35)]) for p, r, w in ((( 0, 0.33, -0.36), 0.30, 0.110), ((0, 0.56, -0.43), 0.38, 0.135), ((0, 0.83, -0.43), 0.33, 0.125)) for s in (-1, 1)]
    c.add("blade", plate([(0, 0.20, -0.25), (0, 0.55, -0.455), (0, 0.90, -0.445), (0, 1.12, -0.36)], 0.190, 0.040, [(0, 0x8A3220), (0.5, 0xC85A28), (1, 0xE88C38)], face=(0, 0, 1), outline=[(0, 0.35), (0.3, 0.9), (0.6, 1), (1, 0.6)]), mat="painted", **way)
    c.add("leaf", lobes, plate([(0, 0.93, -0.42), (0, 1.10, -0.35), (0.0, 1.29, -0.24)], 0.125, 0.032, [(0, 0xA83E22), (0.5, 0xE07A30), (1, 0xF8BC58)], face=(0, -0.3, 1), outline=[(0, 0.6), (0.5, 0.95), (0.8, 0.8), (1, 0.3)]), mat="painted", **way)
