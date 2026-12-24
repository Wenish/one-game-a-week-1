"""Star Gondolier: a penguin in a striped shirt who rows a very small gondola between the moons."""
from kit.anatomy import *

COAT, NIGHT, PALE, STRIPE, STRAW, RED, BOAT, GOLD = 0x34489C, 0x222654, 0xEDEFFC, 0x2C6CC0, 0xE0B060, 0xD0446C, 0x3A2C6C, 0xE8A860

def build(c):
    c.slant = 0.6
    # the gondola: five ribs of a hull, high at both ends, with a comb at the bow
    ribs = [(-0.62, 0.40, 0.020, 0.050), (-0.52, 0.235, 0.090, 0.085), (-0.28, 0.125, 0.185, 0.110), (0.0, 0.105, 0.215, 0.105), (0.30, 0.125, 0.185, 0.110), (0.53, 0.250, 0.085, 0.085), (0.63, 0.460, 0.020, 0.050)]
    turn = lambda m: m.turn(0, -1.12, 0); c.add("hull", turn(block([(0, y, z, w, h) for z, y, w, h in ribs], [(0, 0x5A48A8), (0.5, BOAT), (1, 0x5A48A8)], sides=6, cap=(0, 0), turn=0.5)), mat="painted", rough=0.03, finish=dict(edge=1.1))
    c.add("rail", [turn(block([(s * (w * 0.92 + 0.004), y + h * 0.58, z, 0.020) for z, y, w, h in ribs], [(0, GOLD), (0.5, 0xB8743A), (1, GOLD)], up=(0, 1, 0), sides=5, cap=(0, 0))) for s in (-1, 1)], mat="metal", rough=0.02)
    c.add("comb", turn(block([(0, 0.48, 0.62, 0.030, 0.026), (0, 0.62, 0.66, 0.034, 0.030), (0, 0.72, 0.60, 0.012, 0.030)], [(0, 0xB8743A), (1, 0xFFD898)], up=(1, 0, 0), sides=5, cap=(0, 0))), [turn(box((0, y, 0.70), (0.024, 0.024, 0.090), GOLD)) for y in (0.50, 0.555, 0.61)], mat="metal", rough=0.02)
    # penguin: an egg in a striped shirt
    q = [(0.170, 0.13), (0.220, 0.215), (0.246, 0.300), (0.250, 0.385), (0.236, 0.470), (0.208, 0.555), (0.168, 0.640)]
    c.add("shirt", [turned([q[i], q[i + 1]], (0, 0, -0.02), color=[(0, dark(PALE if i % 2 else STRIPE, 0.9)), (1, PALE if i % 2 else STRIPE)], sides=9, wide=(1.0, 0.95), turn=0) for i in range(6)], mat="painted", rough=0.03, finish=dict(loose=0.3, line=0.3))
    c.add("scarf", block([(0, 0.640, -0.02, 0.178, 0.170), (0, 0.690, -0.015, 0.172, 0.165)], [(0, dark(RED)), (1, 0xF06C8C)], up=(0, 0, 1), sides=8, cap=(0, 0)), plate([(0.06, 0.660, 0.150), (0.10, 0.57, 0.215), (0.09, 0.46, 0.240)], 0.050, 0.022, [(0, RED), (1, 0xF06C8C)], outline="blade"), mat="painted", rough=0.05)
    c.add("head", stone([(0.110, -0.15), (0.190, -0.08), (0.208, 0.03), (0.165, 0.13), (0.07, 0.18)], (0, 0.825, 0.0), color=[(0, NIGHT), (0.5, COAT), (1, 0x4C64BC)], cuts=22, seed=3, flats=[((s * 0.085, 0.0, 0.170), (s * 0.35, 0.0, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("face", [ball((s * 0.082, 0.815, 0.142), (0.170, 0.200, 0.080), [(0, 0xC8CCF0), (1, PALE)], turn=(0, s * 0.35, 0), n=9) for s in (-1, 1)], mat="hide", rough=0.03)
    eyes(c, (0.092, 0.835, 0.190), 0.076, out=0.35)
    c.add("beak", block([(0, 0.775, 0.165, 0.052, 0.036), (0, 0.768, 0.225, 0.040, 0.028), (0, 0.755, 0.290, 0.006, 0.006)], [(0, 0xC86A2C), (1, 0xFFB45C)], sides=5, cap=(0, 0)), mat="ceramic", rough=0.03)
    # straw hat with a ribbon, on a slant
    hat = lambda m: m.turn(-0.06, 0, -0.16, about=(0, 0.95, 0)); c.add("hat", hat(turned([(0.160, 0), (0.290, 0.004), (0.292, 0.026), (0.170, 0.036), (0.162, 0.105), (0.150, 0.118)], (0, 0.945, -0.005), color=[(0, dark(STRAW)), (0.4, STRAW), (1, 0xF8DCA0)], sides=12)), mat="painted", rough=0.02); c.add("ribbon", hat(turned([(0.172, 0.030), (0.170, 0.072)], (0, 0.945, -0.005), color=RED, sides=12)), mat="painted", rough=0)
    # one wing on the hip, the other on the oar
    c.add("wing -1", plate([(-0.185, 0.590, 0.0), (-0.335, 0.480, 0.03), (-0.240, 0.350, 0.10)], 0.080, 0.036, [(0, COAT), (1, NIGHT)], face=(-0.6, 0.5, 0.7), outline=[(0, 0.7), (0.5, 1), (1, 0.4)]), mat="hide", follow=((-0.18, 0.59, 0), 0.4, 0.08))
    c.add("wing 1", plate([(0.185, 0.590, 0.01), (0.320, 0.600, 0.09), (0.410, 0.690, 0.150)], 0.080, 0.036, [(0, COAT), (1, NIGHT)], face=(0.2, 0.7, 0.7), outline=[(0, 0.7), (0.5, 1), (1, 0.5)]), mat="hide", follow=((0.18, 0.59, 0), 0.6, 0.05))
    oar = dict(follow=((0.18, 0.59, 0), 0.9, 0.05)); c.add("oar", block([(0.430, 1.16, 0.10, 0.021), (0.395, 0.10, 0.24, 0.021)], [(0, 0xE0A060), (1, 0x9C5C34)], up=(0, 0, 1), sides=6, cap=(0.3, 0)), plate([(0.400, 0.22, 0.225), (0.393, 0.10, 0.240), (0.388, 0.005, 0.250)], 0.066, 0.022, [(0, 0x9C5C34), (0.5, STRIPE), (1, 0x5CB4F0)], outline=[(0, 0.35), (0.35, 1), (1, 0.85)]), mat="painted", rough=0.02, **oar)
