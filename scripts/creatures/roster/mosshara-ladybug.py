"""Solar Ladybug: a robot beetle that opens its red shell to the sun. Under it are two solar panels, always charging."""
from kit.anatomy import *

RED, INKY, GOLD, CELL = 0xD83A3C, 0x2A2A48, 0xE8A848, 0x2A6AC0

def build(c):
    c.slant = 0.7
    c.add("body", block([(0, 0.32, -0.40, 0.120, 0.090), (0, 0.33, -0.22, 0.245, 0.150), (0, 0.33, 0.04, 0.260, 0.160), (0, 0.34, 0.20, 0.180, 0.140)], [(0, dark(INKY)), (0.5, 0x3C3C62), (1, INKY)], sides=8), mat="metal", rough=0.05)
    c.add("lamp", ball((0, 0.485, -0.17), (0.17, 0.09, 0.22), [(0, 0xE87A2C), (0.6, 0xFFC24A), (1, 0xFFF0B0)], n=8), mat="eye", glow=0.5)
    # head: a dark dome with two big round eyes
    c.add("head", stone([(0.10, -0.13), (0.185, -0.06), (0.190, 0.04), (0.12, 0.14)], (0, 0.395, 0.315), (0, 1, 0.25), [(0, dark(INKY)), (0.5, INKY), (1, 0x4C4C78)], cuts=18, wide=(1.1, 0.95), seed=7), mat="metal", rough=0)
    c.add("sockets", [turned([(0.082, -0.02), (0.090, 0.012), (0.072, 0.026), (0.06, 0.01)], (s * 0.118, 0.420, 0.452), (s * 0.45, 0.1, 1), [(0, GOLD), (1, 0xFFD890)], sides=9) for s in (-1, 1)], mat="metal", rough=0.03)
    eyes(c, (0.120, 0.421, 0.462), 0.125, out=0.42, tall=1.0, iris=0xFFF0C8, glow=0.35)
    c.add("pupils", [ball((s * 0.135, 0.421, 0.492), (0.058, 0.070, 0.022), 0x140E26, turn=(-0.1, s * 0.42, 0), n=8) for s in (-1, 1)], mat="ceramic", rough=0)
    c.add("jaw", block([(-0.045, 0.312, 0.462, 0.010), (0, 0.292, 0.474, 0.014), (0.045, 0.312, 0.462, 0.010)], 0xFFD890, up=(0, 0, 1), sides=5), mat="metal", rough=0)
    for s in (-1, 1): c.add(f"antenna {s}", block([(s * 0.07, 0.52, 0.33, 0.016), (s * 0.12, 0.64, 0.40, 0.013), (s * 0.19, 0.69, 0.47, 0.013)], INKY, up=(0, 0, 1), sides=4), ball((s * 0.195, 0.695, 0.475), 0.062, [(0, dark(GOLD)), (1, 0xFFE0A0)], n=7), mat="metal", follow=((s * 0.07, 0.52, 0.33), 0.3, 0.16), phase=0.2 * s)
    c.add("collar", block([(0, 0.40, 0.12, 0.225, 0.150), (0, 0.41, 0.215, 0.215, 0.150)], [(0, dark(RED)), (1, RED)], sides=9, cap=(0, 0.3)), mat="ceramic", rough=0.05)
    for s in (-1, 1):
        # shell halves stand up like car doors, with their spots outside
        hinge = vec([s * 0.06, 0.50, 0.08]); f = unit(vec([s * 0.30, 0.55, 0.85])); way = dict(follow=(tuple(hinge), 0.8, 0.07), phase=0.1 * s); mid = [hinge, hinge + (s * 0.17, 0.27, -0.12), hinge + (s * 0.33, 0.50, -0.26), hinge + (s * 0.41, 0.62, -0.38)]
        c.add(f"shell {s}", plate(mid, 0.215, 0.080, [(0, dark(RED)), (0.4, RED), (1, 0xF07050)], face=tuple(f), outline=[(0, 0.40), (0.22, 0.88), (0.55, 1), (0.85, 0.74), (1, 0.30)], cup=-0.40, ridge=0.1), mat="ceramic", rough=0.03, **way)
        P0 = spline(mid, 41); across = unit(np.cross(P0[-1] - P0[0], f))
        c.add(f"spots {s}", [turned([(r, -0.05), (r * 0.9, 0.016)], tuple(P0[k] + across * v + f * (0.052 - 0.40 * abs(v))), tuple(unit(f + across * v * 2.2)), INKY, sides=7) for k, v, r in ((9, 0.055, 0.050), (17, -0.085, 0.056), (24, 0.095, 0.056), (33, -0.045, 0.048))], mat="ceramic", rough=0, **way)
        # the panels: a frame with six cells, tilted back
        base, along, side = vec([s * 0.115, 0.50, -0.16]), unit(vec([s * 0.60, 0.42, -0.72])), None; n = unit(vec([-s * 0.10, 0.9, 0.42])); side = unit(np.cross(n, along))
        P = lambda u, v, h=0: tuple(base + along * u + side * v + n * h)
        c.add(f"panel {s}", plate([P(0.0, 0), P(0.26, 0), P(0.52, 0)], 0.135, 0.022, GOLD, face=tuple(n), outline="slab"), mat="metal", rough=0.02, **way)
        c.add(f"cells {s}", [plate([P(0.045 + 0.158 * i, v, 0.022), P(0.115 + 0.158 * i, v, 0.022), P(0.185 + 0.158 * i, v, 0.022)], 0.052, 0.012, [(0, CELL), (1, 0x6AB8F0)], face=tuple(n), outline="strap") for i in range(3) for v in (-0.060, 0.060)], mat="crystal", glow=0.10, **way)
    for i, (z, dz) in enumerate(((0.16, 0.13), (-0.04, 0.0), (-0.24, -0.13))):
        for s in (-1, 1): c.add(f"leg {s} {i}", block([(s * 0.20, 0.30, z, 0.038), (s * 0.40, 0.33, z + dz * 0.6, 0.032), (s * 0.47, 0.10, z + dz, 0.024), (s * 0.50, 0.0, z + dz * 1.2, 0.030)], [(0, INKY), (0.5, 0x4C4C78), (0.8, GOLD), (1, INKY)], up=(0, 0, 1), sides=5, cap=(0.2, 0)), ball((s * 0.40, 0.335, z + dz * 0.6), 0.082, [(0, dark(GOLD)), (1, 0xFFD890)], n=7), mat="metal", rough=0.04)
