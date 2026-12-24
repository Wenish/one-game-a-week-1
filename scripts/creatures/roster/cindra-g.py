"""Rocket Kettle: a red glazed kettle that got up on four iron claws. Its porthole is its eye, and the fire is in."""
from kit.shape import *

RED, WINE, ROSE, IRON, STEEL, BRONZE, BRASS, FIRE = 0xC42A3C, 0x7E1C3C, 0xE0525A, 0x3A2A52, 0x6E5C88, 0x8C4A34, 0xC88448, 0xFFA63C
COOL = dict(metal=0.2, lit=0xCDBCF4, shade=0x20133E)  # iron catches violet light

def build(c):
    # body: glazed clay in broad planes that lean in, on an iron bowl
    c.add("body", stone([(0.306, 0.455), (0.328, 0.530), (0.318, 0.630), (0.278, 0.745), (0.214, 0.840)], color=[(0, 0x7A1434), (0.4, 0xA81E36), (0.7, 0xC42A3C), (1, 0xD03444)], cuts=26, seed=5, flats=[((-0.050, 0.600, 0.296), (-0.16, 0.10, 1))]), mat="ceramic", rough=0, finish=dict(loose=0.6))
    c.add("flange", turned([(0.316, 0.405), (0.346, 0.432), (0.336, 0.470), (0.300, 0.478)], color=0x8A1A38, sides=9), mat="ceramic", rough=0.10)
    c.add("bowl", turned([(0.100, 0.262), (0.205, 0.320), (0.300, 0.412)], color=[(0, 0x2A1C40), (0.6, 0x3A2850), (1, 0x5A3E68)], sides=8), mat="metal", finish=COOL)
    # collar, lid and the lamp on top
    c.add("collar", turned([(0.226, 0.812), (0.244, 0.838), (0.236, 0.878), (0.200, 0.884)], color=BRONZE, sides=9), mat="metal", rough=0.12)
    c.add("lid", turned([(0.190, 0.874), (0.182, 0.905), (0.108, 0.972), (0.070, 0.985)], color=[(0, 0x54407A), (0.6, STEEL), (1, 0x8A78A4)], sides=7), mat="metal", rough=0.12, finish=dict(metal=0.3, lit=0xE6D6F6, shade=0x281846))
    c.add("lamp", turned([(0.070, 0.976), (0.076, 1.006), (0.052, 1.030)], color=BRONZE, sides=6), turned([(0.060, 1.100), (0.074, 1.124), (0.050, 1.180), (0.012, 1.236)], color=[(0, WINE), (1, RED)], sides=6), [box((np.sin(a) * 0.053, 1.068, np.cos(a) * 0.053), (0.018, 0.092, 0.018), BRONZE, turn=(0, a, 0)) for a in np.arange(3) * TAU / 3 + 0.5], mat="metal")
    c.add("lamp light", ball((0, 1.068, 0), (0.080, 0.090, 0.080), [(0, 0xFFD890), (1, FIRE)], n=8), mat="glow", glow=0.55)
    # spout: a heavy elbow, then a straight pipe that opens like a horn
    c.add("spout", block([(0.230, 0.560, 0.02, 0.118, 0.110), (0.355, 0.570, 0.025, 0.100, 0.098), (0.430, 0.665, 0.03, 0.074, 0.072), (0.548, 0.850, 0.04, 0.080, 0.080)], [(0, WINE), (0.5, 0x94305A), (1, 0xB85C78)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="ceramic", rough=0.12)
    d = unit(vec([0.56, 0.80, 0.05])); c.add("mouth", turned([(0.078, -0.03), (0.112, 0.004), (0.104, 0.030), (0.076, 0.024), (0.058, -0.028)], (0.566, 0.862, 0.044), d, [(0, 0xB85A74), (0.45, 0xE09AA4), (0.62, WINE), (1, 0x2A0C28)], sides=7), mat="ceramic", rough=0.07)
    # handle: a bent iron pipe in red leather, held by two sockets
    c.add("handle", block([(-0.185, 0.87, -0.02, 0.021), (-0.225, 1.03, -0.02, 0.023), (-0.330, 1.100, -0.02, 0.025), (-0.440, 1.035, -0.02, 0.025), (-0.482, 0.88, -0.02, 0.024), (-0.425, 0.735, -0.02, 0.022), (-0.320, 0.66, -0.02, 0.022)], [(0, WINE), (0.5, 0xA83248), (1, WINE)], up=(0, 0, 1), sides=5), mat="metal", rough=0.14, finish=dict(metal=0.2, cells=0.06))
    c.add("sockets", block([(-0.176, 0.840, -0.02, 0.036), (-0.194, 0.900, -0.02, 0.040), (-0.208, 0.955, -0.02, 0.028)], BRONZE, up=(0, 0, 1), sides=5), block([(-0.275, 0.632, -0.02, 0.058), (-0.345, 0.668, -0.02, 0.048), (-0.395, 0.705, -0.02, 0.034)], STEEL, up=(0, 0, 1), sides=5), mat="metal")
    # the porthole: a window with the fire behind it
    f = unit(vec([-0.16, 0.10, 1])); o = vec([-0.050, 0.600, 0.308]); spot = lambda x, y, z=0.0: o + vec([x, y, 0]) + f * z
    c.add("porthole", turned([(0.110, -0.05), (0.142, -0.02), (0.134, 0.032), (0.100, 0.036), (0.090, -0.01)], o, f, [(0, BRONZE), (0.55, BRASS), (0.8, 0x8C4A34), (1, 0x4A2028)], sides=9), mat="metal", rough=0.10)
    c.add("fire", ball(spot(0, 0, 0.000), (0.196, 0.196, 0.050), [(0, 0xD8482A), (0.4, 0xF08A34), (0.8, 0xFFB04C), (1, 0xE0702C)], turn=(-0.10, -0.16, 0)), mat="eye", glow=0.34)
    c.add("spark", plate([spot(0.004, -0.062, 0.022), spot(-0.006, -0.012, 0.030), spot(0.004, 0.050, 0.024)], 0.026, 0.006, [(0, 0xFFF4C8), (0.6, 0xFFE09A), (1, 0xFFC868)], face=f, outline="leaf"), mat="eye", glow=0.7)
    # an arm: iron pipe, two joints and a fist of the stone it was dug out of
    c.add("arm", box(spot(-0.205, 0.0, -0.030), (0.14, 0.046, 0.042), BRONZE, turn=(0, -0.35, -0.04)), box((-0.345, 0.605, 0.200), (0.095, 0.105, 0.095), STEEL, turn=(0.1, -0.55, 0.1), taper=0.8), mat="metal", rough=0.12)
    c.add("wrist", block([(-0.350, 0.590, 0.205, 0.030), (-0.415, 0.530, 0.210, 0.022), (-0.460, 0.470, 0.205, 0.030)], IRON, sides=5), mat="metal", finish=COOL)
    c.add("fist", rock((-0.490, 0.400, 0.20), (0.200, 0.175, 0.185), 0x7A6892, seed=3, n=12), rock((-0.410, 0.355, 0.260), (0.092, 0.105, 0.092), 0x64527E, seed=8, n=9), mat="painted", rough=0, finish=dict(crack=1), follow=((-0.35, 0.6, 0.2), 0.4, 0.10), phase=0.4)
    # four claws, big in front: a strut, a joint, and two slabs of iron that end in a blade
    for k, (a, size) in enumerate(((0.82, 1.0), (-0.82, 1.0), (2.45, 0.86), (-2.45, 0.86))):
        x, z = np.sin(a), np.cos(a); at = lambda r, y: (x * r, y, z * r); q = lambda r, y: at(0.24 + (r - 0.24) * size, y * (1 if size == 1 or y > 0.3 else 0.96))
        c.add(f"strut {k}", block([(*at(0.12, 0.320), 0.038), (*at(0.215, 0.288), 0.028), (*at(0.310, 0.300), 0.032)], 0x4A2C48, sides=5), rock(q(0.325, 0.298), 0.105 * size, 0x6A4258, seed=k, n=10), mat="metal", rough=0.06)
        blade = block([(*q(0.310, 0.275), 0.050 * size, 0.036), (*q(0.385, 0.270), 0.066 * size, 0.058), (*q(0.455, 0.150), 0.050 * size, 0.042), (*q(0.480, 0.000), 0.006, 0.006)], [(0, 0x241A3A), (0.5, 0x32264E), (1, 0x5E4E7A)], sides=5, cap=(0.3, 0))
        cap = plate([q(0.300, 0.378), q(0.410, 0.362), q(0.495, 0.245), q(0.515, 0.140)], 0.094 * size, 0.034, [(0, 0x3E3060), (0.5, 0x33284F), (1, 0x4A3C68)], face=(x, 0.75, z), outline=[(0, 0.62), (0.34, 1), (0.70, 0.82), (1, 0.16)], cup=-0.55)
        c.add(f"claw {k}", blade, cap, mat="metal", rough=0.10, finish=COOL)
    c.add("stand", turned([(0.128, 0.0), (0.118, 0.034), (0.050, 0.072), (0.044, 0.180), (0.078, 0.280)], color=[(0, 0x463868), (0.5, IRON), (1, IRON)], sides=6), mat="metal", rough=0.12, finish=COOL)
    # steam: one heavy curl of it, folded like a ribbon
    c.add("steam", ribbon([(0.575, 0.86, 0.045), (0.645, 0.95, 0.05), (0.600, 1.05, 0.05), (0.530, 1.13, 0.045), (0.550, 1.23, 0.03), (0.655, 1.28, 0.02), (0.735, 1.35, 0.01), (0.690, 1.42, 0.0), (0.610, 1.43, -0.01)], 0.088, 0.026, [(0, 0xF0A8C8), (0.3, 0xC07AC0), (0.7, 0x8A52A8), (1, 0x54348A)], few=10, outline=[(0, 0.2), (0.15, 0.55), (0.45, 1), (0.7, 0.85), (0.88, 0.5), (1, 0.03)], twist=0.6), mat="energy", glow=[(0, 0.14), (1, 0.02)], follow=((0.56, 0.92, 0.04), 0.55, 0.7), phase=0.1, ground=False, finish=dict(light=0.9, shade=0x3A1E6A, clear=0.3, edge=0.9))
    # shine that runs down the glaze, a cool one on the other side, and light on metal
    face = lambda a, y: (np.sin(a) * np.interp(y, [0.47, 0.54, 0.69, 0.835], [0.318, 0.320, 0.290, 0.212]), y, np.cos(a) * np.interp(y, [0.47, 0.54, 0.69, 0.835], [0.318, 0.320, 0.290, 0.212]))
    c.mark("body", [face(0.50, 0.825), face(0.52, 0.76), face(0.55, 0.69), face(0.56, 0.62)], 0.022, 0xFF9C94, 0.85, (0.9, 0.05)); c.mark("body", [face(0.68, 0.82), face(0.70, 0.77), face(0.72, 0.72)], 0.011, 0xFFB8A8, 0.85, (0.8, 0.05)); c.mark("body", [face(0.36, 0.82), face(0.36, 0.785)], 0.012, 0xF47C7C, 0.8, (0.8, 0.1))
    c.mark("body", [face(-0.85, 0.80), face(-0.86, 0.70), face(-0.88, 0.58), face(-0.90, 0.50)], 0.014, 0xA85AC0, 0.6); c.mark("body", [face(-0.35, 0.80), face(-0.36, 0.765)], 0.017, 0xE8606C, 0.7, (0.7, 0.2)); c.mark("body", [face(1.05, 0.62), face(1.08, 0.53)], 0.016, 0x8E2A6A, 0.6)
    c.mark("body", [face(2.6, 0.82), face(2.62, 0.72), face(2.64, 0.60)], 0.018, 0xE8606C, 0.7, (0.9, 0.05)); c.mark("body", [face(-2.4, 0.80), face(-2.42, 0.66)], 0.014, 0xA85AC0, 0.55)
    c.mark("spout", [(0.36, 0.665, 0.11), (0.42, 0.745, 0.11), (0.48, 0.825, 0.11)], 0.011, 0xFFB0B8, 0.85); c.mark("spout", [(0.30, 0.47, 0.09), (0.38, 0.50, 0.09), (0.45, 0.57, 0.09)], 0.014, 0xB060C0, 0.6)
    c.mark("lid", [(0.07, 0.975, 0.09), (0.10, 0.935, 0.12), (0.13, 0.905, 0.15)], 0.011, 0xF4DCE8, 0.85); c.mark("handle", [(-0.26, 1.09, 0.0), (-0.345, 1.12, 0.0), (-0.43, 1.06, 0.0)], 0.006, 0xF09090, 0.85)
    c.mark("collar", [(0.05, 0.855, 0.24), (0.12, 0.855, 0.21), (0.17, 0.855, 0.18)], 0.008, 0xFFD0A0, 0.85); c.mark("porthole", [tuple(spot(0.055, 0.105, 0.04)), tuple(spot(0.100, 0.060, 0.04)), tuple(spot(0.118, 0.0, 0.04))], 0.010, 0xFFD8A8, 0.9); c.mark("lamp", [(0.03, 1.13, 0.06), (0.02, 1.18, 0.04)], 0.009, 0xFF9C94, 0.85)
    for off, col in ((0.03, 0xF6C0DC), (-0.035, 0x5E3A90)): c.mark("steam", [(0.640 + off, 0.95, 0.09), (0.600 + off, 1.04, 0.09), (0.535 + off, 1.13, 0.09), (0.550 + off, 1.21, 0.08), (0.650 + off * 0.5, 1.27 + off, 0.06), (0.730, 1.34 + off * 0.5, 0.04)], 0.012, col, 0.7)
