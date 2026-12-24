"""Lighter Gecko: moved into an old storm lighter years ago. Flick the lid and it wakes up."""
from kit.anatomy import *

SKIN, LIME, STEEL, RED, SPOT = 0xE8702E, 0xF8C060, 0xA898BC, 0xB82A3C, 0x8A2440

def build(c):
    c.slant = 0.4
    lean = lambda m: m.turn(-0.10, 0, 0.0, about=(0, 0.15, 0))
    # the case: enamel below, steel above, the lid open on its hinge
    c.add("case", lean(box((0, 0.405, -0.06), (0.440, 0.420, 0.260), [(0, dark(RED)), (0.5, RED), (1, 0xD8464C)])), mat="ceramic", rough=0.04, finish=dict(gloss=0.6)); c.add("bands", [lean(box((0, y, -0.06), (0.458, h, 0.276), STEEL)) for y, h in ((0.200, 0.045), (0.625, 0.040))], mat="metal", rough=0.02)
    c.add("star", lean(plate([(0, 0.300, -0.200), (0, 0.410, -0.202), (0, 0.520, -0.200)], 0.080, 0.018, LIME, face=(0, 0, -1), outline="leaf")), mat="painted", rough=0)
    L = dict(follow=((0.23, 0.64, -0.06), 0.5, 0.05)); lid = lambda m: lean(m.turn(0, 0, -1.02, about=(0.225, 0.640, -0.06)))
    c.add("lid", lid(box((0, 0.735, -0.06), (0.440, 0.185, 0.260), [(0, RED), (1, 0xD8464C)])), mat="ceramic", rough=0.04, finish=dict(gloss=0.6), **L); c.add("lid rim", lid(box((0, 0.655, -0.06), (0.456, 0.034, 0.274), STEEL)), lid(box((0, 0.640, -0.06), (0.390, 0.020, 0.210), 0x2A1836)), lean(turned([(0.026, -0.10), (0.026, 0.10)], (0.232, 0.640, -0.06), (0, 0, 1), STEEL, sides=6)), mat="metal", rough=0.02, **L)
    c.add("chimney", lean(box((-0.030, 0.715, -0.075), (0.230, 0.160, 0.160), [(0, dark(STEEL)), (1, 0xC8B8D8)])), [lean(ball((-0.030 + x, 0.725 + y, 0.006), (0.030, 0.030, 0.012), 0x2A1836, n=6)) for x in (-0.065, 0.0, 0.065) for y in (-0.030, 0.035)], lean(turned([(0.046, -0.036), (0.052, 0.0), (0.046, 0.036)], (0.120, 0.720, -0.075), (0, 0, 1), 0x6E6088, sides=8)), mat="metal", rough=0.03)
    q = lean(box((-0.030, 0.775, -0.075), 0.001)).v.mean(0); flame(c, "flame", tuple(q), 0.400, 0.135, seed=11, tongues=3)
    # the tenant: a wide flat head in front, hands and feet with round toes, a fat tail
    H = dict(follow=((0, 0.45, 0.05), 0.5, 0.05)); h = lambda m: m.turn(0.0, 0.0, 0.10, about=(0, 0.50, 0.15))
    c.add("neck", block([(0, 0.430, 0.040, 0.130, 0.120), (0, 0.490, 0.180, 0.110, 0.105)], shades(SKIN), sides=7), mat="hide", **H)
    c.add("head", h(block([(0, 0.545, 0.110, 0.130, 0.100), (0, 0.555, 0.215, 0.215, 0.140), (0, 0.525, 0.335, 0.185, 0.115), (0, 0.500, 0.430, 0.105, 0.070)], [(0, SKIN), (1, 0xF08C44)], sides=8, cap=(0.3, 0.2))), h(block([(0, 0.450, 0.190, 0.165, 0.062), (0, 0.438, 0.330, 0.160, 0.052), (0, 0.445, 0.415, 0.090, 0.038)], [(0, LIME), (1, 0xFCE0A0)], sides=8)), mat="hide", rough=0.05, **H)
    c.add("smile", h(block([(-0.200, 0.515, 0.250, 0.007), (-0.172, 0.480, 0.355, 0.012), (-0.078, 0.468, 0.452, 0.012), (0.078, 0.468, 0.452, 0.012), (0.172, 0.480, 0.355, 0.012), (0.200, 0.515, 0.250, 0.007)], 0x3A1024, up=(0, 1, 0), sides=5)), mat="ceramic", rough=0, **H)
    for s in (-1, 1): c.add(f"eye bulge {s}", h(ball((s * 0.155, 0.640, 0.250), (0.165, 0.160, 0.150), [(0, SKIN), (1, 0xF08C44)], n=9)), mat="hide", rough=0, **H)
    c.add("eyes", [h(ball((s * 0.180, 0.652, 0.303), (0.128, 0.134, 0.060), [(0, 0x5AB04A), (0.5, 0xA8E060), (1, 0xE8F8A0)], turn=(-0.15, s * 0.45, 0), n=9)) for s in (-1, 1)], mat="eye", glow=0.3, **H); c.add("pupils", [h(ball((s * 0.192, 0.652, 0.329), (0.040, 0.104, 0.022), 0x1A0C20, turn=(-0.15, s * 0.45, 0), n=8)) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), **H)
    c.add("spots", [h(rock(p, r, SPOT, seed=i, n=10)) for i, (p, r) in enumerate((((0.0, 0.690, 0.200), (0.070, 0.028, 0.080)), ((0.050, 0.655, 0.310), (0.050, 0.025, 0.055)), ((-0.045, 0.640, 0.345), (0.042, 0.022, 0.045))))], mat="hide", rough=0, **H)
    pads = lambda f, a0, l=0.090, s=1: [m for a in (-0.75, 0.0, 0.75) for m in (block([(*f, 0.022), (*(vec(f) + (np.sin(a0 + a) * l * 0.8, np.cos(a0 + a) * l * 0.8, 0.012)), 0.018)], SKIN, up=(0, 0, 1), sides=5), ball(tuple(vec(f) + (np.sin(a0 + a) * l, np.cos(a0 + a) * l, 0.014)), (0.058, 0.058, 0.036), LIME, n=7))]
    for s in (-1, 1):
        A = dict(follow=((s * 0.2, 0.5, 0.05), 0.4, 0.06)); up = 0.17 if s < 0 else -0.06; hand = (s * 0.385, 0.445 + up, 0.175)
        c.add(f"arm {s}", block([(s * 0.190, 0.470, 0.030, 0.062), (s * 0.315, 0.420, 0.110, 0.046), (*hand, 0.036)], shades(SKIN), up=(0, 0, 1), sides=6), pads(hand, s * (0.35 if s < 0 else 1.5)), mat="hide", rough=0.04, **A)
        f = vec([s * 0.260, 0.030, 0.130 + 0.03 * s]); c.add(f"leg {s}", block([(s * 0.165, 0.250, 0.030, 0.082), (s * 0.290, 0.190, 0.130, 0.058), (s * 0.255, 0.050, 0.090 + 0.03 * s, 0.044)], shades(SKIN), up=(0, 0, 1), sides=6), [m for a in (-0.7, 0.0, 0.7) for m in (block([(*(f - (0, 0, 0.04)), 0.030, 0.024), (*(f + (np.sin(a) * 0.085, -0.004, np.cos(a) * 0.080)), 0.020, 0.018)], SKIN, sides=5), ball(tuple(f + (np.sin(a) * 0.100, -0.004, np.cos(a) * 0.095)), (0.066, 0.050, 0.066), LIME, n=7))], mat="hide", rough=0.04)
    c.add("tail", block([tuple(p) for p in spline(vec([(0, 0.210, -0.13, 0.085), (-0.06, 0.110, -0.27, 0.090), (-0.22, 0.085, -0.34, 0.080), (-0.38, 0.110, -0.27, 0.056), (-0.44, 0.200, -0.20, 0.030), (-0.40, 0.280, -0.19, 0.006)]), 9)], [(0, SKIN), (0.4, 0xF08C44), (0.65, LIME), (0.8, SKIN), (1, SPOT)], sides=6), mat="hide", rough=0.04, follow=((0, 0.2, -0.13), 0.7, 0.18))
    c.mark("case", [(-0.17, 0.56, 0.075), (-0.175, 0.42, 0.088), (-0.17, 0.30, 0.10)], 0.018, 0xFFD0C8, 0.85)
