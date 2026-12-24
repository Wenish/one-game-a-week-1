"""Caldera Bull: a bull with a small volcano for a hump. When it's cross, the volcano says so."""
from kit.anatomy import *

ROCK, BASALT, LAVA, HORN = 0x7A4A5C, 0x43304E, 0xFF8A34, 0xE8D0B4

def build(c):
    c.slant = 0.5
    # very heavy in front, narrow behind
    c.add("rump", block([(0, 0.470, -0.52, 0.110, 0.120), (0, 0.480, -0.40, 0.180, 0.175), (0, 0.500, -0.18, 0.200, 0.190), (0, 0.540, 0.02, 0.260, 0.250)], [(0, dark(ROCK)), (0.6, ROCK), (1, ROCK)], sides=7, belly=0.08), mat="hide", rough=0.08)
    c.add("chest", stone([(0.16, -0.19), (0.300, -0.08), (0.335, 0.06), (0.27, 0.19), (0.14, 0.27)], (0, 0.565, 0.060), (0, 0.05, 1), [(0, ROCK), (0.6, 0x8E5A66), (1, 0x9A6468)], cuts=26, seed=8), mat="hide", rough=0)
    # the volcano: basalt slabs around a lake of lava
    c.add("cone", stone([(0.310, 0.700), (0.270, 0.840), (0.195, 0.985), (0.165, 1.055)], (0, 0, -0.005), color=[(0, ROCK), (0.4, BASALT), (1, 0x6A4A6A)], cuts=22, seed=3), mat="hide", rough=0.04)
    c.add("rim", [rock((np.sin(a) * 0.140, 1.045 + h, -0.005 + np.cos(a) * 0.140), (0.115, 0.105, 0.115), [(0, BASALT), (1, 0x80607E)], seed=i, n=11) for i, (a, h) in enumerate(zip(np.arange(7) * TAU / 7 + 0.25, (0.0, 0.03, -0.01, 0.03, 0.02, 0.035, 0.0)))], mat="hide", rough=0)
    c.add("lava", turned([(0.02, 1.02), (0.125, 1.045), (0.02, 1.075)], (0, 0, -0.005), color=[(0, 0xE8482A), (0.5, LAVA), (1, 0xFFE09A)], sides=8), [block([(*p, w) for p, w in zip(path, ws)], [(0, 0xFFD070), (0.4, LAVA), (1, 0xD8402A)], up=up, sides=5) for path, ws, up in (([(0.045, 1.070, 0.130), (0.085, 0.960, 0.195), (0.055, 0.850, 0.262), (0.100, 0.755, 0.300)], (0.036, 0.034, 0.042, 0.016), (0, 0.4, 1)), ([(-0.120, 1.060, 0.070), (-0.190, 0.930, 0.105), (-0.245, 0.810, 0.115), (-0.290, 0.700, 0.150)], (0.034, 0.030, 0.038, 0.014), (-1, 0.4, 0)), ([(0.150, 1.055, -0.02), (0.215, 0.920, -0.02), (0.270, 0.800, 0.01), (0.310, 0.660, 0.0)], (0.032, 0.030, 0.036, 0.012), (1, 0.4, 0)))], mat="glow", glow=0.5, rough=0.06)
    flame(c, "eruption", (0, 1.050, -0.01), 0.300, 0.115, seed=6, tongues=4)
    # head low, broad and flat
    H = dict(follow=((0, 0.6, 0.25), 0.6, 0.05))
    c.add("head", block([(0, 0.630, 0.260, 0.150, 0.145), (0, 0.640, 0.370, 0.175, 0.160), (0, 0.560, 0.500, 0.130, 0.125), (0, 0.470, 0.590, 0.110, 0.095)], [(0, dark(BASALT)), (0.5, BASALT), (1, 0x5E4058)], sides=8, cap=(0.3, 0)), mat="hide", rough=0.06, **H)
    c.add("muzzle", block([(0, 0.445, 0.560, 0.130, 0.090), (0, 0.415, 0.640, 0.125, 0.082), (0, 0.405, 0.670, 0.095, 0.060)], [(0, 0xB87A6C), (1, 0xE0A48C)], sides=8, cap=(0, 0.2)), mat="hide", rough=0.05, **H)
    c.add("nostrils", [ball((s * 0.055, 0.430, 0.683), (0.042, 0.034, 0.022), 0x3A1428, turn=(0, 0, s * 0.4), n=7) for s in (-1, 1)], mat="ceramic", **H)
    c.add("ring", block([(np.sin(a) * 0.056, 0.365 - np.cos(a) * 0.058, 0.688 + 0.012 * np.cos(a), 0.015) for a in np.linspace(-2.6, 2.6, 9)], [(0, 0xB87830), (0.5, 0xF0B850), (1, 0xB87830)], up=(0, 0, 1), sides=5, cap=(0, 0)), mat="metal", rough=0, **H)
    eyes(c, (0.120, 0.655, 0.478), 0.082, out=0.55, up=0.10, iris=0xFFB03C, glow=0.4, **H); c.add("pupils", [ball((s * 0.128, 0.652, 0.502), (0.042, 0.062, 0.018), 0x1A0C20, turn=(-0.1, s * 0.55, 0), n=7) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **H)
    c.add("forelock", [plate([(x, 0.800, 0.330), (x * 1.2, 0.790, 0.440), (x * 1.4, 0.715, 0.500)], 0.058, 0.032, [(0, 0x6A3040), (1, 0xC04C34)], face=(x, 0.7, 1), outline="leaf") for x in (-0.055, 0.055, 0.0)], mat="hide", **H)
    c.add("horns", [block([(s * 0.115, 0.755, 0.330, 0.062), (s * 0.260, 0.795, 0.340, 0.056), (s * 0.375, 0.850, 0.390, 0.042), (s * 0.415, 0.960, 0.430, 0.026), (s * 0.385, 1.050, 0.440, 0.005)], [(0, 0x8A6058), (0.4, HORN), (0.75, HORN), (0.85, 0xE8602C), (1, 0xFFB04C)], up=(0, 0, 1), sides=6, cap=(0.2, 0)) for s in (-1, 1)], mat="ceramic", rough=0.05, **H)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.150, 0.680, 0.325), (s * 0.290, 0.625, 0.345), 0.055, BASALT, inside=0xB87A6C, face=(0, 0.2, 1)), mat="hide", **H)
        for n, x, y, z, d, w in (("front", 0.195, 0.420, 0.130, 0.04 * s, 0.112), ("back", 0.150, 0.420, -0.370, -0.04 * s, 0.092)): c.add(f"{n} leg {s}", block([(s * x, y, z, w, w * 1.05), (s * x * 1.05, 0.220, z + 0.015, w * 0.66), (s * x * 1.05, 0.085, z + d, w * 0.60)], shades(ROCK), up=(0, 0, 1), sides=6), block([(s * x * 1.05, 0.105, z + d, w * 0.72), (s * x * 1.05, 0.0, z + d + 0.02, w * 0.86)], [(0, BASALT), (1, 0x2A1A34)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.07)
    T = dict(follow=((0, 0.52, -0.52), 0.6, 0.25)); c.add("tail", block([(0, 0.545, -0.49, 0.034), (0.04, 0.560, -0.62, 0.024), (0.10, 0.430, -0.68, 0.020), (0.12, 0.330, -0.67, 0.020)], shades(ROCK), sides=5), mat="hide", **T); c.add("tail tuft", plate([(0.115, 0.365, -0.675), (0.130, 0.270, -0.665), (0.125, 0.165, -0.650)], 0.060, 0.050, [(0, 0xC04C34), (1, 0xFF9A3C)], outline="leaf"), mat="hide", **T)
