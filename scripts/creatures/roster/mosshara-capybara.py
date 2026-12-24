"""Hot Spring Capybara: it has not moved for a week. It sits in its wooden tub, towel and orange on its head, and heals everyone who joins."""
from kit.anatomy import *

FUR, WOOD, HOOP, WATER = 0xB07A50, 0xC08850, 0x4A5068, 0x4ABCB0

def build(c):
    # a tub of staves
    for i, a in enumerate(np.arange(12) * TAU / 12):
        n = vec([np.sin(a), 0, np.cos(a)]); c.add(f"stave {i}", block([(*(n * 0.385 + (0, 0.03, 0)), 0.112, 0.034), (*(n * 0.430 + (0, 0.44 + 0.02 * (i % 3), 0)), 0.128, 0.034)], [(0, dark(WOOD)), (0.4, WOOD if i % 2 else 0xA87444), (1, 0xD8A468)], up=tuple(n), sides=4, turn=0.5, cap=(0, 0)), mat="hide", rough=0.02, finish=dict(cells=0.12))
    c.add("hoops", [turned([(r + 0.012, 0), (r + 0.026, 0.008), (r + 0.030, 0.040), (r + 0.012, 0.048)], (0, y, 0), color=[(0, dark(HOOP)), (1, 0x8A92B0)], sides=12, turn=0.0) for r, y in ((0.398, 0.10), (0.424, 0.32))], mat="metal", rough=0)
    c.add("floor", turned([(0.01, 0.02), (0.375, 0.02), (0.405, 0.34), (0.01, 0.35)], color=dark(WOOD, 0.45), sides=12, turn=0.0), mat="hide", rough=0)
    c.add("water", turned([(0.01, 0.0), (0.405, 0.0), (0.405, 0.012), (0.25, 0.024), (0.01, 0.018)], (0, 0.385, 0), color=[(0, 0x2A8A8C), (0.5, WATER), (1, 0xB8F4E4)], sides=12, turn=0.0), mat="crystal", glow=0.10, rough=0)
    # shoulders out of the water, and a head like a loaf of bread
    c.add("body", stone([(0.20, 0.30), (0.245, 0.42), (0.215, 0.56), (0.13, 0.66)], (0, 0, -0.07), (0, 1, 0.05), shades(FUR), cuts=16, seed=4), mat="hide", rough=0)
    c.add("head", block([(0, 0.745, -0.150, 0.125, 0.120), (0, 0.760, -0.03, 0.168, 0.165), (0, 0.735, 0.150, 0.160, 0.160), (0, 0.700, 0.290, 0.142, 0.145)], [(0, dark(FUR)), (0.5, FUR), (1, 0xC89468)], sides=8, cap=(0.4, 0.15)), mat="hide", rough=0.05)
    c.add("muzzle", block([(0, 0.668, 0.275, 0.128, 0.096), (0, 0.662, 0.345, 0.108, 0.076)], [(0, 0xB08060), (1, 0xD0A080)], sides=8), [ball((s * 0.042, 0.705, 0.368), (0.032, 0.022, 0.018), 0x241420, n=6) for s in (-1, 1)], mat="hide", rough=0.04)
    c.add("mouth", block([(-0.056, 0.622, 0.360, 0.008), (0, 0.638, 0.368, 0.008), (0.056, 0.622, 0.360, 0.008)], 0x2A1424, up=(0, 0, 1), sides=4), mat="ceramic", rough=0)
    # eyes closed in bliss: two dark arcs
    eyes(c, (0.100, 0.806, 0.298), 0.082, out=0.35, up=0.10, tall=1.0); c.add("lids", [ball((s * 0.102, 0.852, 0.296), (0.110, 0.052, 0.072), [(0, 0x9A6844), (1, FUR)], turn=(-0.10, s * 0.35, 0), n=8) for s in (-1, 1)], mat="hide", rough=0)
    c.add("cheeks", [ball((s * 0.158, 0.715, 0.205), (0.030, 0.050, 0.075), 0xE88870, n=7) for s in (-1, 1)], mat="painted", rough=0)
    c.add("ears", [rock((s * 0.125, 0.920, -0.065), (0.085, 0.095, 0.060), [(0, FUR), (1, dark(FUR))], seed=3, n=11) for s in (-1, 1)], mat="hide", rough=0)
    # towel, folded twice, and the orange
    c.add("towel", box((0, 0.935, 0.045), (0.270, 0.040, 0.190), 0xF4ECF0, turn=(0.06, 0, 0)), box((0, 0.970, 0.040), (0.250, 0.034, 0.180), 0xE0D4E4, turn=(0.06, 0, 0)), box((0.085, 0.954, 0.042), (0.030, 0.080, 0.200), 0x58B0A8, turn=(0.06, 0, 0)), mat="painted", rough=0.05)
    c.add("orange", ball((-0.015, 1.055, 0.040), (0.170, 0.150, 0.170), [(0, 0xC85A1C), (0.5, 0xF08A28), (1, 0xFFB850)], n=9), leaf((-0.01, 1.125, 0.04), (0.105, 1.165, 0.07), 0.034, 0x3E9A4A, face=(0, 1, 0.5)), mat="ceramic", rough=0.05)
    # paws rest on the rim, and someone lent it a duck
    c.add("paws", [block([(s * 0.180, 0.500, 0.210, 0.062, 0.050), (s * 0.190, 0.490, 0.375, 0.066, 0.045), (s * 0.190, 0.445, 0.440, 0.054, 0.030)], [(0, FUR), (1, dark(FUR))], sides=6) for s in (-1, 1)], mat="hide")
    D = vec([0.275, 0.425, -0.075]); c.add("duck", rock(tuple(D), (0.150, 0.100, 0.175), [(0, 0xD89A2C), (1, 0xFFD850)], seed=2, n=13), rock(tuple(D + (0, 0.085, 0.045)), 0.098, 0xFFD850, seed=5, n=12), block([(*(D + (0, 0.078, 0.085)), 0.024, 0.012), (*(D + (0, 0.074, 0.130)), 0.018, 0.008)], 0xF07A28, sides=5), horn([tuple(D + (0, 0.02, -0.07)), tuple(D + (0, 0.06, -0.12))], 0.035, 0xFFD850), [ball(tuple(D + (s * 0.034, 0.100, 0.082)), 0.018, 0x1A1028, n=5) for s in (-1, 1)], mat="ceramic", rough=0, follow=(tuple(D), 0.3, 0.05))
