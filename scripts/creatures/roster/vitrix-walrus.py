"""Walrus Warden: doorman of the frozen moon. Nobody gets past the shield, but everyone gets a nod."""
from kit.anatomy import *

SKIN, DEEP, PALE, TUSK, COAT, GOLD, ICE = 0x8C6C98, 0x4C3C70, 0xD0B0C0, 0xF4E8D8, 0x2C4CA0, 0xE8A860, 0x74D0FF

def build(c):
    c.slant = 0.7
    # a mountain that wears a coat
    c.add("body", stone([(0.330, 0.03), (0.420, 0.14), (0.430, 0.34), (0.375, 0.56), (0.280, 0.74), (0.18, 0.84)], (0, 0, -0.10), (0, 1, 0.06), [(0, 0x1E2C68), (0.4, COAT), (1, 0x4870C8)], cuts=28, wide=(1.0, 0.92), seed=14), mat="painted", rough=0)
    c.add("belly", stone([(0.14, 0.0), (0.260, 0.06), (0.305, 0.20), (0.265, 0.38), (0.15, 0.50)], (0.0, 0.09, 0.175), (0, 1, -0.10), [(0, DEEP), (0.5, SKIN), (1, PALE)], cuts=20, seed=3, wide=(0.95, 0.75)), mat="hide", rough=0)
    c.add("buttons", [ball((s * 0.325, y, 0.225 - (y - 0.2) * 0.22), (0.058, 0.058, 0.034), GOLD, turn=(0, s * 0.7, 0), n=7) for s in (-1, 1) for y in (0.26, 0.42)], mat="metal", rough=0)
    # head: a wide muzzle in two halves and very long teeth
    c.add("head", stone([(0.14, -0.17), (0.240, -0.08), (0.262, 0.03), (0.215, 0.14), (0.10, 0.205)], (0, 0.905, 0.045), color=[(0, DEEP), (0.5, SKIN), (1, 0xA884AC)], cuts=22, seed=9, flats=[((s * 0.130, 0.055, 0.195), (s * 0.42, 0.08, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("muzzle", [rock((s * 0.098, 0.825, 0.265), (0.235, 0.185, 0.190), [(0, 0x9C7C98), (1, PALE)], seed=6, n=14) for s in (-1, 1)], mat="hide", rough=0)
    c.add("nose", ball((0, 0.910, 0.315), (0.105, 0.068, 0.070), INK, n=7), mat="ceramic")
    c.add("tusks", [horn([(s * 0.088, 0.780, 0.300), (s * 0.105, 0.640, 0.345), (s * 0.090, 0.480, 0.330)], 0.044, 0xE4CCC0, tip=TUSK, sides=6) for s in (-1, 1)], mat="ceramic", rough=0.03)
    c.add("whiskers", [plate([(s * 0.06, 0.870, 0.355), (s * 0.170, 0.865, 0.350), (s * 0.275, 0.915 , 0.290)], 0.046, 0.030, [(0, 0xB4A4C4), (1, 0xF4F0FF)], face=(s * 0.3, 0.3, 1), outline=[(0, 0.6), (0.4, 1), (1, 0.05)]) for s in (-1, 1)], mat="hide", rough=0.03)
    eyes(c, (0.142, 0.962, 0.262), 0.094, out=0.42, up=0.06)
    # doorman's cap
    c.add("cap", turned([(0.150, 0), (0.158, 0.05), (0.205, 0.105), (0.190, 0.150), (0.06, 0.170)], (0, 1.080, 0.02), (0, 1, 0.06), [(0, GOLD), (0.20, GOLD), (0.24, 0x1E2C68), (0.6, COAT), (1, 0x4870C8)], sides=10), plate([(0, 1.105, 0.150), (0, 1.092, 0.215), (0, 1.066, 0.265)], 0.135, 0.022, [(0, DEEP), (1, 0x181434)], face=(0, 1, 0.2), outline=[(0, 1), (0.6, 0.85), (1, 0.45)]), mat="painted", rough=0.02); c.add("badge", ball((0, 1.165, 0.225), (0.080, 0.080, 0.040), [(0, GOLD), (1, 0xFFE4A8)], n=6), mat="metal", rough=0)
    # one flipper holds a shield of ice, the other a lantern's worth of authority: it rests on the hip
    c.add("arm 1", block([(0.300, 0.62, 0.06, 0.110), (0.440, 0.50, 0.16, 0.095), (0.420, 0.42, 0.33, 0.080)], [(0, COAT), (0.85, 0x4870C8), (1, GOLD)], up=(0, 0, 1), sides=7, cap=(0.4, 0)), mat="painted", rough=0.04, follow=((0.3, 0.62, 0.06), 0.4, 0.05)); hold = dict(follow=((0.3, 0.62, 0.06), 0.6, 0.05))
    c.add("shield", block([(0.300, 0.400, 0.345, 0.245, 0.300), (0.330, 0.400, 0.430, 0.225, 0.275)], [(0, 0x3C5CC0), (0.6, ICE), (1, 0xDCF6FF)], up=(0, 1, 0), sides=6, cap=(0.0, 0.25), turn=0), mat="crystal", rough=0.03, glow=0.05, **hold); c.add("boss", block([(0.338, 0.400, 0.440, 0.075), (0.350, 0.400, 0.505, 0.040)], [(0, GOLD), (1, 0xFFE4A8)], sides=6, cap=(0, 0)), mat="metal", rough=0, **hold)
    c.add("arm -1", block([(-0.300, 0.62, 0.05, 0.110), (-0.500, 0.47, 0.08, 0.098), (-0.400, 0.30, 0.18, 0.080)], [(0, COAT), (0.85, 0x4870C8), (1, GOLD)], up=(0, 0, 1), sides=7, cap=(0.4, 0)), mat="painted", rough=0.04); c.add("hand -1", rock((-0.365, 0.275, 0.205), (0.155, 0.130, 0.150), SKIN, seed=4, n=12), mat="hide", rough=0)
    for s in (-1, 1): c.add(f"foot {s}", [plate([(s * 0.19, 0.06, 0.20), (s * (0.24 + 0.07 * k), 0.045, 0.33), (s * (0.27 + 0.11 * k), 0.028, 0.44)], 0.062, 0.050, [(0, DEEP), (1, SKIN)], face=(0, 1, 0.2), outline=[(0, 0.8), (0.6, 1), (1, 0.45)]) for k in (-0.6, 0.3, 1.2)], mat="hide", rough=0.03)
    c.mark("shield", [(0.20, 0.55, 0.46), (0.17, 0.43, 0.46)], 0.018, 0xFFFFFF, 0.9)
