"""Library Kraken: it reads four books at once, sits on the ones it has finished, and shushes everybody."""
from kit.anatomy import *

SKIN, DEEP, PALE, SUCK, GOLD = 0x3C5CC8, 0x2A2C80, 0x86B4F4, 0xE08CD0, 0xC88A3C
COVERS = [0xB8405C, 0x2C8C90, 0x7A4CB8, 0xC87A34, 0x2C5CA8]

def book(at, size, color, turn=(0, 0, 0)):
    """A closed book lying down: two covers, a spine, and pages between."""
    w, h, d = size; e = 0.022; parts = [box((0, h / 2 - e / 2, 0), (w, e, d), shades(color)), box((0, -h / 2 + e / 2, 0), (w, e, d), shades(color)), box((-w / 2 + e / 2, 0, 0), (e, h, d), shades(color)), box((0.008, 0, 0), (w - 0.05, h - e * 1.6, d - 0.035), [(0, 0xB4A4C0), (1, 0xF0E4E4)])]
    return [m.turn(*turn).move(*at) for m in parts]

def open_book(at, size, color, turn=(0, 0, 0)):
    w, h = size; out = []
    for s in (-1, 1): out += [box((s * w / 2, 0, -0.014), (w, h, 0.020), shades(color)).turn(0, -s * 0.32, 0), box((s * w * 0.47, 0, 0.008), (w * 0.90, h * 0.90, 0.026), [(0, 0xD0C0D0), (1, 0xF8F0EC)]).turn(0, -s * 0.32, 0)]
    return [m.turn(*turn).move(*at) for m in out]

def build(c):
    c.slant = 0.7
    # its chair: read books in a crooked pile
    for i, (w, h, d, col, t) in enumerate(((0.62, 0.105, 0.48, 0, 0.10), (0.54, 0.090, 0.44, 1, -0.16), (0.56, 0.085, 0.40, 2, 0.24))): c.add(f"book {i}", book((0.01 * (-1) ** i, (0.053, 0.150, 0.238)[i], -0.04), (w, h, d), COVERS[col], (0, t, 0)), mat="painted", rough=0.015)
    # a tall soft head, tipped back a little, with a skirt where the arms begin
    c.add("mantle", stone([(0.170, 0.0), (0.238, 0.07), (0.252, 0.20), (0.300, 0.36), (0.345, 0.53), (0.315, 0.68), (0.20, 0.82), (0.06, 0.90)], (0, 0.36, -0.035), (0, 1, -0.20), [(0, DEEP), (0.3, SKIN), (0.7, 0x4C74DC), (1, PALE)], cuts=32, wide=(1.0, 0.92), seed=12, flats=[((s * 0.120, 0.235, 0.225), (s * 0.30, 0.02, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("spots", [ball((x, y, z), (r, r * 0.8, r * 0.4), 0x9CC8FF, turn=(-0.5, x * 2.4, 0), n=6) for x, y, z, r in ((0.15, 0.985, 0.150, 0.085), (-0.02, 1.075, 0.125, 0.060), (-0.19, 1.00, 0.120, 0.065))], mat="painted", rough=0.05)
    # reading glasses, golden, low on where a nose would be
    eyes(c, (0.118, 0.625, 0.205), 0.112, out=0.28, up=0.0, tall=1.15)
    c.add("glasses", [block([(*(vec([s * 0.126, 0.605, 0.262]) + vec([np.cos(q) * np.cos(0.26), np.sin(q), -s * np.cos(q) * np.sin(0.26)]) * 0.094), 0.0125) for q in np.linspace(0, TAU, 11)], [(0, GOLD), (0.5, 0xF8CC80), (1, GOLD)], up=(s * 0.26, 0, 1), sides=4, cap=(0, 0)) for s in (-1, 1)], block([(-0.040, 0.622, 0.284, 0.012), (0, 0.636, 0.290, 0.012), (0.040, 0.622, 0.284, 0.012)], GOLD, up=(0, 0, 1), sides=5), [block([(s * 0.215, 0.62, 0.240, 0.011), (s * 0.268, 0.64, 0.05, 0.011)], GOLD, up=(0, 1, 0), sides=5) for s in (-1, 1)], mat="metal", rough=0)
    # arms. Two hold open books, one shushes, one holds a red closed one, four hang over the chair
    def tentacle(name, path, r, phase, sway=0.06):
        n = len(path); c.add(name, block([(*p, max(0.016, r * (1 - 0.74 * i / (n - 1)))) for i, p in enumerate(path)], [(0, DEEP), (0.35, SKIN), (0.8, 0x5C88E8), (1, PALE)], up=(0, 0, 1), sides=6, cap=(0.3, 0.3)), mat="hide", rough=0.05, follow=(path[0], 0.7, sway), phase=phase)
        q = [vec(p) for p in path]
        c.add(f"{name} cups", [ball((q[i] + q[i + 1]) / 2 + vec([0, -0.004, r * (0.86 - 0.62 * (i + 0.5) / (n - 1))]), (0.056 - 0.006 * i, 0.056 - 0.006 * i, 0.026), SUCK, n=6) for i in range(1, n - 1)], mat="painted", rough=0, follow=(path[0], 0.7, sway), phase=phase)
    tentacle("reader 1", [(0.16, 0.42, 0.06), (0.36, 0.33, 0.12), (0.50, 0.42, 0.18), (0.50, 0.57, 0.20), (0.42, 0.66, 0.22)], 0.085, 0.1); tentacle("reader -1", [(-0.16, 0.42, 0.06), (-0.36, 0.36, 0.10), (-0.52, 0.50, 0.14), (-0.55, 0.70, 0.16), (-0.47, 0.83, 0.19)], 0.085, 0.5)
    tentacle("down 1", [(0.10, 0.38, 0.12), (0.15, 0.31, 0.28), (0.20, 0.15, 0.31), (0.30, 0.055, 0.36), (0.40, 0.085, 0.42)], 0.080, 0.3, 0.02); tentacle("down -1", [(-0.12, 0.38, 0.12), (-0.20, 0.31, 0.28), (-0.22, 0.15, 0.32), (-0.32, 0.055, 0.36), (-0.44, 0.075, 0.33)], 0.080, 0.8, 0.02)
    tentacle("back 1", [(0.14, 0.38, -0.10), (0.36, 0.33, -0.18), (0.42, 0.16, -0.24), (0.52, 0.05, -0.22), (0.60, 0.09, -0.14)], 0.078, 0.6, 0.02); tentacle("back -1", [(-0.14, 0.38, -0.10), (-0.36, 0.33, -0.18), (-0.43, 0.16, -0.22), (-0.54, 0.05, -0.18), (-0.60, 0.10, -0.08)], 0.078, 0.9, 0.02)
    tentacle("shush", [(0.03, 0.40, 0.16), (0.05, 0.36, 0.30), (0.03, 0.44, 0.36), (0.005, 0.545, 0.315)], 0.062, 0.2, 0.02)
    c.add("open book 1", open_book((0.415, 0.735, 0.225), (0.150, 0.215), COVERS[0], (-0.35, 0.25, 0.10)), mat="painted", rough=0.01, follow=((0.16, 0.42, 0.06), 0.7, 0.06), phase=0.1); c.add("open book -1", open_book((-0.475, 0.915, 0.195), (0.140, 0.200), COVERS[1], (-0.30, -0.30, -0.12)), mat="painted", rough=0.01, follow=((-0.16, 0.42, 0.06), 0.7, 0.06), phase=0.5)
    c.mark("mantle", [(-0.235, 0.98, 0.13), (-0.262, 0.88, 0.14), (-0.250, 0.78, 0.15)], 0.020, 0xBCDCFF, 0.85)
