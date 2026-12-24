"""Bellows Wombat: breathes in, breathes out, and somewhere a fire gets bigger. Its middle is all folded leather."""
from kit.anatomy import *

FUR, LEATHER, WOOD, BRASS, NOSE = 0x9A6248, 0xB83C38, 0xC88A50, 0xE0A040, 0x4A2A3C

def build(c):
    c.slant = 0.5
    # head and shoulders in front, a bottom behind, and the bellows between them
    c.add("shoulders", block([(0, 0.385, 0.085, 0.255, 0.225), (0, 0.390, 0.180, 0.260, 0.230), (0, 0.390, 0.280, 0.200, 0.185)], [(0, FUR), (1, 0xAE7454)], sides=9, cap=(0, 0.2)), mat="hide", rough=0.06)
    c.add("bottom", block([(0, 0.385, -0.360, 0.260, 0.230), (0, 0.380, -0.450, 0.250, 0.220), (0, 0.360, -0.560, 0.150, 0.140)], [(0, 0xAE7454), (1, dark(FUR))], sides=9, cap=(0, 0.3)), mat="hide", rough=0.06)
    c.add("boards", [block([(0, 0.390, z - 0.024, 0.292, 0.262), (0, 0.390, z + 0.024, 0.292, 0.262)], [(0, dark(WOOD)), (1, WOOD)], sides=9, cap=(0, 0)) for z in (0.075, -0.345)], mat="painted", rough=0.03)
    folds = np.linspace(-0.315, 0.045, 11); B = dict(follow=((0, 0.39, 0.06), 0.5, 0.03)); c.add("folds", block([(0, 0.390, z, *( (0.283, 0.254) if i % 2 else (0.212, 0.186))) for i, z in enumerate(folds)], [(0, dark(LEATHER)), (0.5, LEATHER), (1, dark(LEATHER))], sides=9, cap=(0, 0)), mat="hide", rough=0.02, finish=dict(cavity=1.2, edge=1.0), **B)
    c.add("studs", [ball((np.sin(a) * 0.262, 0.390 + np.cos(a) * 0.232, z), (0.046, 0.046, 0.030), BRASS, n=6) for z in (0.103, ) for a in np.arange(9) * TAU / 9 + 0.35 if abs(((a + np.pi) % TAU) - np.pi) > 0.3], mat="metal", rough=0)
    # two handles, like on a fireplace bellows
    c.add("handles", [block([(0, 0.600, z, 0.050, 0.024), (0, 0.720, z + d * 0.2, 0.034, 0.022), (0, 0.840, z + d, 0.044, 0.024)], [(0, dark(WOOD)), (1, 0xE0A868)], up=(0, 0, 1), sides=5) for z, d in ((-0.345, -0.060), (0.075, 0.030))], mat="painted", rough=0.05)
    H = dict(follow=((0, 0.42, 0.2), 0.6, 0.04))
    # big square face, tiny ears, a brass pipe for a mouth
    c.add("head", stone([(0.12, -0.165), (0.205, -0.08), (0.222, 0.03), (0.175, 0.13), (0.10, 0.175)], (0, 0.490, 0.395), (0, 1, 0.05), [(0, dark(FUR)), (0.5, FUR), (1, 0xBE8664)], cuts=24, wide=(1.06, 0.95), seed=14, flats=[((s * 0.115, 0.540, 0.565), (s * 0.35, 0.10, 1)) for s in (-1, 1)]), mat="hide", rough=0, **H)
    c.add("cheeks", [rock((s * 0.105, 0.425, 0.530), (0.150, 0.130, 0.120), 0xC89474, seed=4, n=12) for s in (-1, 1)], mat="hide", rough=0, **H)
    c.add("nose", block([(0, 0.520, 0.545, 0.085, 0.052), (0, 0.510, 0.622, 0.066, 0.040)], [(0, dark(NOSE)), (1, 0x6A4458)], sides=6, cap=(0, 0.2)), mat="ceramic", rough=0.05, **H)
    c.add("nozzle", turned([(0.068, -0.03), (0.076, 0.020), (0.050, 0.040), (0.038, 0.130), (0.052, 0.140), (0.052, 0.165), (0.032, 0.166), (0.026, 0.14)], (0, 0.418, 0.572), (0, -0.05, 1), [(0, dark(BRASS)), (0.4, BRASS), (0.8, 0xF4C868), (0.9, 0x3A1428), (1, 0x3A1428)], sides=8), mat="metal", rough=0.03, **H)
    eyes(c, (0.128, 0.568, 0.560), 0.086, out=0.42, up=0.10, **H)
    c.add("ears", [ear((s * 0.145, 0.635, 0.375), (s * 0.215, 0.745, 0.360), 0.062, FUR, inside=0xE0A088, face=(s * 0.3, 0.1, 1), outline=[(0, 0.8), (0.5, 1), (1, 0.15)]) for s in (-1, 1)], mat="hide", **H)
    # short thick legs
    for s in (-1, 1):
        for n, z, d in (("front", 0.215, 0.035 * s), ("back", -0.445, -0.030 * s)): c.add(f"{n} leg {s}", block([(s * 0.165, 0.280, z, 0.105), (s * 0.185, 0.060, z + d, 0.078)], shades(FUR), up=(0, 0, 1), sides=7), block([(s * 0.185, 0.050, z + d - 0.030, 0.078, 0.048), (s * 0.190, 0.052, z + d + 0.060, 0.092, 0.050), (s * 0.190, 0.032, z + d + 0.120, 0.068, 0.030)], shades(NOSE), sides=7), mat="hide")
