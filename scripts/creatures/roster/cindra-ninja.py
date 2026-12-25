"""Soot Ninja: a wrapped-up black cat of ash and embers. It came down the chimney; where it stands there's a scorch mark by morning."""
from kit.anatomy import *

SOOT, CLOTH, RED, EMBER, STEEL = 0x3A2C3C, 0x54343C, 0xD03A30, 0xFFA040, 0xA8A4BC

def build(c):
    c.slant = 0.45; H = dict(mat="hide", rough=0.05); P = dict(mat="painted", rough=0.05)
    # low, on three paws, one leg stretched far to the side
    c.add("body", block([(0, 0.250, -0.220, 0.115, 0.120), (0, 0.320, -0.060, 0.135, 0.135), (0, 0.390, 0.110, 0.140, 0.125), (0, 0.440, 0.210, 0.090, 0.085)], [(0, SOOT), (0.5, CLOTH), (1, 0x7A4448)], up=(0, 1, 0), sides=8), **P); c.add("sash", block([(0, 0.295, -0.125, 0.144, 0.146), (0, 0.325, -0.050, 0.150, 0.150)], [(0, dark(RED)), (1, RED)], up=(0, 1, 0), sides=8, cap=(0, 0)), **P)
    c.add("leg out", block([(0.080, 0.240, -0.180, 0.095, 0.100), (0.290, 0.190, -0.090, 0.066, 0.070), (0.480, 0.060, -0.030, 0.044, 0.046)], [(0, CLOTH), (1, SOOT)], up=(0, 0, 1), sides=6), block([(0.490, 0.036, -0.050, 0.046, 0.036), (0.515, 0.036, 0.060, 0.054, 0.034)], SOOT, sides=6), **H)
    c.add("leg under", block([(-0.080, 0.240, -0.180, 0.100, 0.105), (-0.215, 0.215, 0.010, 0.078, 0.080), (-0.205, 0.060, -0.060, 0.046, 0.048)], [(0, CLOTH), (1, SOOT)], up=(0, 0, 1), sides=6), block([(-0.205, 0.036, -0.080, 0.046, 0.036), (-0.215, 0.036, 0.040, 0.056, 0.034)], SOOT, sides=6), **H)
    c.add("arm down", block([(0.110, 0.400, 0.140, 0.070), (0.195, 0.230, 0.240, 0.056), (0.150, 0.060, 0.330, 0.042)], [(0, CLOTH), (1, SOOT)], up=(0, 0, 1), sides=6), block([(0.150, 0.036, 0.310, 0.044, 0.034), (0.150, 0.036, 0.400, 0.052, 0.032)], SOOT, sides=6), **H)
    # the blade arm, back and up
    A = dict(follow=((-0.12, 0.42, 0.12), 0.8, 0.05)); g = vec([-0.420, 0.590, 0.140])
    c.add("arm up", block([(-0.110, 0.420, 0.130, 0.070), (-0.290, 0.480, 0.060, 0.058), (-0.405, 0.575, 0.130, 0.044)], [(0, CLOTH), (1, SOOT)], up=(0, 0, 1), sides=6), rock(g, (0.098, 0.098, 0.098), 0x4A3A48, seed=4, n=12), **H, **A); steel, grip = katana(g + (0.050, 0.050, 0.035), (0.200, 0.960, 0.260), 0.030, 0xFF9A48, 0xFFF0C0, 0x2A1A28, 0xC88040, face=(0, 0, 1), bow=0.05, handle=0.22); c.add("blade", steel, mat="glow", glow=0.6, rough=0, **A); c.add("grip", grip, mat="metal", rough=0, **A)
    # head: only the eyes are out
    N = dict(follow=((0, 0.44, 0.2), 0.6, 0.05)); h = vec([0, 0.580, 0.270])
    c.add("head", stone([(0.110, -0.135), (0.195, -0.05), (0.205, 0.04), (0.130, 0.140)], tuple(h), color=[(0, CLOTH), (0.5, 0x6A3E46), (1, 0x7A4A50)], cuts=22, seed=8, wide=(1.08, 0.88), flats=[((s * 0.080, 0.02, 0.150), (s * 0.35, 0.08, 1)) for s in (-1, 1)]), mat="painted", rough=0, **N)
    c.add("slit", block([tuple(h + (-0.150, 0.022, 0.110)) + (0.028, 0.046), tuple(h + (0, 0.022, 0.168)) + (0.030, 0.056), tuple(h + (0.150, 0.022, 0.110)) + (0.028, 0.046)], 0x2A1C2C, up=(0, 1, 0), sides=6), mat="hide", rough=0, **N)
    eyes(c, (0.084, 0.602, 0.436), 0.084, out=0.30, up=0.04, tall=0.95, iris=0xFFB040, glow=0.6, **N); c.add("pupils", [ball(h + (s * 0.089, 0.022, 0.186), (0.020, 0.064, 0.016), 0x2A1020, turn=(0, s * 0.3, 0), n=6) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **N)
    c.add("ears", [ear(h + (s * 0.120, 0.095, 0.0), h + (s * 0.200, 0.300, -0.030), 0.078, 0x5A3840, inside=0xE05A40, face=(s * 0.25, 0.1, 1), outline=[(0, 0.95), (0.45, 0.7), (1, 0.03)]) for s in (-1, 1)], **H, **N)
    c.add("plate", plate([h + (-0.115, 0.098, 0.128), h + (0, 0.102, 0.172), h + (0.115, 0.098, 0.128)], 0.034, 0.024, STEEL, face=(0, 0.3, 1), outline="slab"), mat="metal", rough=0, **N)
    # the scarf smoulders at its ends
    c.add("scarf", block([(0, 0.440, 0.190, 0.140, 0.130), (0, 0.490, 0.240, 0.150, 0.130)], [(0, dark(RED)), (1, RED)], up=(0, 1, 0), sides=8, cap=(0, 0)), [ribbon([(x * 0.3, 0.480, 0.130), (x, 0.600 + y, -0.080), (x * 1.6, 0.560 + y * 2, -0.300), (x * 2.0, 0.680 + y * 2.4, -0.440)], 0.054, 0.018, [(0, RED), (0.65, 0xE85A34), (0.85, EMBER), (1, 0xFFE8A0)], face=(0.4, 1, 0.2), few=6) for x, y in ((0.090, 0.0), (-0.060, 0.055))], **P, follow=((0, 0.48, 0.13), 0.8, 0.2))
    # a tail that ends in embers
    T = dict(follow=((0, 0.27, -0.3), 0.8, 0.2)); c.add("tail", block([(0, 0.270, -0.300, 0.046), (-0.06, 0.330, -0.430, 0.042), (-0.13, 0.500, -0.480, 0.040), (-0.13, 0.640, -0.420, 0.034)], [(0, SOOT), (0.7, 0x5A3840), (1, RED)], up=(1, 0, 0), sides=6), **H, **T); flame(c, "tail fire", (-0.13, 0.640, -0.420), 0.220, 0.062, lean=(0.04, 0.02), seed=5, tongues=2, glow=0.5, **T)
    c.add("embers", [block([(*p, 0.014), (*q, 0.010)], EMBER, up=(0, 0, 1), sides=4) for p, q in (((0.215, 0.285, 0.265), (0.215, 0.180, 0.305)), ((0.250, 0.250, -0.050), (0.360, 0.190, -0.005)), ((-0.235, 0.285, 0.020), (-0.265, 0.180, 0.040)), ((-0.290, 0.535, 0.090), (-0.370, 0.600, 0.130)))], mat="glow", glow=0.7, rough=0)
