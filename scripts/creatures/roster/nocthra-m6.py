"""Eclipse Tortoise: its shell is a black sun, with the corona still burning around the rim."""
from kit.anatomy import *

SKIN, PALE, COAL = 0x7C6AA8, 0xB8A4CC, 0x2C2150

def build(c):
    c.slant = 0.6
    # the light inside, and black plates over it that leave cracks
    A = vec([0, 0.42, -0.10])
    c.add("sun", stone([(0.43, 0.0), (0.455, 0.08), (0.415, 0.22), (0.28, 0.36), (0.12, 0.415)], A, color=[(0, 0xE85A30), (0.4, 0xFF9A48), (1, 0xFFD48A)], cuts=22, wide=(1.0, 1.08), seed=5), mat="glow", rough=0, glow=0.30)
    P = lambda a, b: A + vec([np.sin(a) * np.cos(b) * 0.452, 0.055 + np.sin(b) * 0.375, np.cos(a) * np.cos(b) * 0.490])
    def tile(a, b, r, sides=6, turn=0.5):
        n = unit(vec([np.sin(a) * np.cos(b) * 0.95, np.sin(b) * 1.25 + 0.05, np.cos(a) * np.cos(b) * 0.9])); return turned([(r * 0.98, -0.05), (r, 0.018), (r * 0.80, 0.050), (r * 0.30, 0.066)], P(a, b), n, [(0, 0x1A1238), (0.45, COAL), (0.75, 0x4A3880), (1, 0x5C48A0)], sides=sides, turn=turn)
    c.add("crown plate", tile(0, 1.57, 0.170), mat="ceramic", rough=0.06)
    c.add("plates", [tile(a, 0.92, 0.158) for a in np.arange(6) * TAU / 6 + 0.52], mat="ceramic", rough=0.06)
    c.add("rim plates", [tile(a, 0.30, 0.142) for a in np.arange(10) * TAU / 10], mat="ceramic", rough=0.06)
    # corona
    for k, (n, long, y, w, glow, col) in enumerate(((11, 0.225, 0.0, 0.112, 0.34, [(0, 0xFFE0A0), (0.45, 0xFF9A48), (1, 0xD83A5A)]), (11, 0.155, 0.055, 0.080, 0.42, [(0, 0xFFF2C8), (0.6, 0xFFB860), (1, 0xF06A40)]))):
        out = []
        for i in range(n):
            a = (i + 0.5 * k) * TAU / n + 0.1; l = long * (1 + 0.28 * (-1) ** i); d = vec([np.sin(a), 0, np.cos(a) * 1.08]); s = vec([np.cos(a), 0, -np.sin(a)]); r = A + d * 0.405 + (0, y + 0.01, 0); out.append(plate([r, r + d * l * 0.62 + s * 0.02 + (0, 0.018, 0), r + d * l * 1.05 - s * 0.03 + (0, 0.115, 0)], w, 0.030, col, face=(0, 1, 0), outline=[(0, 1), (0.4, 0.85), (1, 0.04)]))
        c.add(f"corona {k}", out, mat="glow", glow=glow, rough=0.05, follow=(tuple(A), 0.9, 0.04), phase=0.3 * k)
    c.add("belly", block([(0, 0.40, -0.52, 0.26, 0.085), (0, 0.37, -0.10, 0.375, 0.115), (0, 0.40, 0.31, 0.26, 0.085)], [(0, dark(SKIN)), (1, SKIN)], sides=8), mat="hide")
    # legs like posts
    for s in (-1, 1):
        for n, z, step in (("front", 0.215, 0.05 * s), ("back", -0.40, -0.04 * s)):
            c.add(f"{n} leg {s}", block([(s * 0.265, 0.40, z, 0.125), (s * 0.325, 0.22, z + step, 0.108), (s * 0.325, 0.065, z + step + 0.02, 0.128), (s * 0.325, 0.0, z + step + 0.02, 0.122)], [(0, dark(SKIN)), (0.5, SKIN), (1, PALE)], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="hide")
            c.add(f"{n} claws {s}", [block([(s * 0.325 + x, 0.045, z + step + 0.105, 0.030, 0.034), (s * 0.325 + x * 1.15, 0.018, z + step + 0.170, 0.016, 0.018)], 0xE8D8DC, sides=5) for x in (-0.066, 0, 0.066)], mat="ceramic")
    nod = ((0, 0.42, 0.33), 0.6, 0.07)
    c.add("neck", block([(0, 0.41, 0.26, 0.115, 0.110), (0, 0.47, 0.46, 0.098, 0.105), (0, 0.61, 0.60, 0.092, 0.098)], [(0, dark(SKIN)), (1, SKIN)], sides=7), mat="hide", follow=nod)
    c.add("head", block([(0, 0.700, 0.540, 0.105, 0.095), (0, 0.720, 0.640, 0.160, 0.135), (0, 0.690, 0.755, 0.130, 0.112), (0, 0.660, 0.830, 0.075, 0.072)], [(0, SKIN), (0.6, 0x9482BC), (1, PALE)], sides=8, cap=(0.4, 0.2)), mat="hide", rough=0.06, follow=nod)
    c.add("beak", block([(0, 0.690, 0.790, 0.085, 0.062), (0, 0.665, 0.880, 0.050, 0.046), (0, 0.620, 0.892, 0.010)], [(0, PALE), (1, 0xEEDDE0)], sides=6), mat="ceramic", follow=nod)
    eyes(c, (0.132, 0.735, 0.720), 0.085, out=0.75, up=0.12, iris=0xFFB860, glow=0.4, follow=nod)
    c.add("pupils", [ball((s * 0.150, 0.735, 0.742), (0.030, 0.062, 0.026), 0x160E28, turn=(-0.12, s * 0.75, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=nod)
    c.add("lids", [ball((s * 0.128, 0.778, 0.716), (0.104, 0.050, 0.075), PALE, turn=(-0.12, s * 0.75, 0), n=8) for s in (-1, 1)], mat="hide", rough=0.03, follow=nod)
    c.add("tail", horn([(0, 0.38, -0.50), (0, 0.32, -0.62), (0.03, 0.24, -0.70)], 0.060, SKIN), mat="hide")
