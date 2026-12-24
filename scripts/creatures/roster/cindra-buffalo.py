"""Campfire Bison: everybody gathers around it. Its mane is the fire, and it holds the marshmallows itself."""
from kit.anatomy import *

COAT, WOOL, HORN, BLANKET = 0x8A5040, 0x5A3040, 0xE8D0B0, 0x2A8088

def build(c):
    c.slant = 0.5
    c.add("body", block([(0, 0.400, -0.50, 0.120, 0.125), (0, 0.430, -0.38, 0.190, 0.190), (0, 0.480, -0.14, 0.215, 0.225), (0, 0.560, 0.08, 0.255, 0.295), (0, 0.540, 0.22, 0.220, 0.240)], [(0, dark(COAT)), (0.5, COAT), (1, 0x9A5C46)], sides=8, belly=0.08), mat="hide", rough=0.07)
    # a woven blanket, bands of color
    c.add("blanket", block([(0, 0.525, -0.350, 0.206, 0.165), (0, 0.570, -0.170, 0.228, 0.175), (0, 0.600, -0.060, 0.246, 0.200)], [(0, BLANKET), (0.18, BLANKET), (0.22, 0xF0C060), (0.32, 0xF0C060), (0.36, 0xD8483A), (0.62, 0xD8483A), (0.66, 0xF0E0C0), (0.76, 0xF0E0C0), (0.8, BLANKET), (1, BLANKET)], sides=8, cap=(0, 0)), mat="painted", rough=0.04); c.add("fringe", [block([(s * 0.216, 0.440 - 0.0 * i, z, 0.022, 0.018), (s * 0.236, 0.370, z, 0.016, 0.014)], 0xF0C060, up=(s, 0, 0), sides=4) for i, z in enumerate((-0.320, -0.255, -0.190, -0.125)) for s in (-1, 1)], mat="painted", rough=0)
    # the fire: two rings of flames around the head, dark wool outside
    H = dict(follow=((0, 0.6, 0.2), 0.6, 0.05)); cen = vec([0, 0.585, 0.250])
    ring = lambda n, a0, lo, hi, w, z, dz, col, th=0.036: [plate([cen + (np.sin(a) * lo, np.cos(a) * lo * 1.05, z), cen + (np.sin(a) * (lo + hi) * 0.5, np.cos(a) * (lo + hi) * 0.52, z - dz * 0.35), cen + (np.sin(a) * hi + 0.02 * np.sin(a * 3), np.cos(a) * hi * 1.12, z - dz)], w, th, col, face=(np.sin(a) * 0.4, np.cos(a) * 0.4, 1), outline="leaf") for a in np.arange(n) * TAU / n + a0]
    c.add("wool", ring(11, 0.0, 0.190, 0.420, 0.100, -0.060, 0.150, [(0, WOOL), (0.6, 0x8A3A3C), (1, 0xD8502C)]), mat="hide", rough=0.06, **H)
    c.add("flames", ring(10, 0.31, 0.150, 0.345, 0.082, 0.010, 0.080, [(0, 0xFFC85A), (0.45, 0xFF8E34), (1, 0xD8402A)]), mat="glow", glow=0.34, rough=0.06, follow=((0, 0.6, 0.2), 0.5, 0.12))
    c.add("inner flames", ring(9, 0.0, 0.120, 0.250, 0.066, 0.065, 0.040, [(0, 0xFFF0C0), (0.5, 0xFFD070), (1, 0xFF9A3C)], 0.030), mat="glow", glow=0.45, rough=0.05, follow=((0, 0.6, 0.2), 0.5, 0.09))
    c.add("head", block([(0, 0.600, 0.210, 0.170, 0.170), (0, 0.600, 0.370, 0.172, 0.165), (0, 0.510, 0.500, 0.125, 0.115), (0, 0.440, 0.580, 0.105, 0.085)], [(0, WOOL), (0.5, 0x6E3E48), (1, 0x8A5250)], sides=8, cap=(0, 0.1)), mat="hide", rough=0.06, **H)
    c.add("muzzle", block([(0, 0.425, 0.555, 0.112, 0.074), (0, 0.405, 0.625, 0.104, 0.064)], [(0, 0xA8706A), (1, 0xD8A090)], sides=7, cap=(0, 0.25)), mat="hide", rough=0.05, **H); c.add("nostrils", [ball((s * 0.045, 0.425, 0.652), (0.036, 0.028, 0.020), 0x2A1024, n=7) for s in (-1, 1)], mat="ceramic", **H)
    c.add("curls", [rock((x, y, z), r, 0x7A3E40, seed=i + 4, n=12) for i, (x, y, z, r) in enumerate(((0, 0.760, 0.375, 0.165), (-0.092, 0.735, 0.365, 0.135), (0.092, 0.735, 0.365, 0.135), (0.0, 0.700, 0.440, 0.120)))], mat="hide", rough=0, **H)
    eyes(c, (0.128, 0.600, 0.462), 0.084, out=0.60, up=0.08, **H)
    c.add("beard", [plate([(x, 0.385, 0.560), (x * 1.1, 0.290 + abs(x) * 0.5, 0.550), (x * 0.8, 0.180 + abs(x) * 1.6, 0.510)], 0.050, 0.044, [(0, WOOL), (0.6, 0x8A3A3C), (1, 0xF08A3C)], outline="leaf") for x in (-0.055, 0.055, 0.0)], mat="hide", rough=0.05, **H)
    # horns, and a marshmallow on each, one a bit too close to the fire
    for s in (-1, 1):
        c.add(f"horn {s}", block([(s * 0.130, 0.700, 0.350, 0.056), (s * 0.270, 0.705, 0.375, 0.050), (s * 0.365, 0.775, 0.400, 0.036), (s * 0.375, 0.900, 0.410, 0.016)], [(0, 0x8A5A50), (0.4, HORN), (1, 0xFFF0D8)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), mat="ceramic", rough=0.04, **H)
        t = 0.10 * s; col = [(0, 0xD8B0A0), (0.4, 0xFFF4E8), (1, 0xFFFFFF)] if s < 0 else [(0, 0xFFF4E8), (0.45, 0xF0C890), (0.75, 0xA8603C), (1, 0x5A2E34)]; c.add(f"marshmallow {s}", turned([(0.058, -0.052), (0.072, -0.034), (0.072, 0.040), (0.056, 0.056)], (s * 0.375, 0.885, 0.410), (t, 1, 0), col, sides=8), mat="hide", rough=0.03, **H)
    for n, x, y, z, w in (("front", 0.165, 0.400, 0.130, 0.100), ("back", 0.150, 0.390, -0.370, 0.092)):
        for s in (-1, 1): d = 0.035 * s * (1 if n == "front" else -1); c.add(f"{n} leg {s}", block([(s * x, y, z, w, w * 1.1), (s * x * 1.05, 0.215, z + 0.01, w * 0.62), (s * x * 1.05, 0.085, z + d, w * 0.54)], [(0, COAT), (0.5, COAT), (1, WOOL)], up=(0, 0, 1), sides=6), block([(s * x * 1.05, 0.100, z + d, w * 0.64), (s * x * 1.05, 0.0, z + d + 0.018, w * 0.80)], [(0, 0x3E2444), (1, 0x2A1834)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.06)
    T = dict(follow=((0, 0.46, -0.5), 0.6, 0.25)); c.add("tail", block([(0, 0.460, -0.48, 0.032), (0.03, 0.450, -0.58, 0.024), (0.06, 0.350, -0.62, 0.020)], COAT, sides=5), plate([(0.055, 0.375, -0.615), (0.070, 0.285, -0.615), (0.065, 0.190, -0.600)], 0.052, 0.044, [(0, 0x8A3A3C), (1, 0xFF9A3C)], outline="leaf"), mat="hide", **T)
