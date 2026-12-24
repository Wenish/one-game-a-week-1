"""Pepper Rooster: struts about with a whole market stall of chilies for a tail."""
from kit.anatomy import *

WINE, CREAM, YOLK, RED, LEGS = 0x8A2438, 0xF6E2BC, 0xF0A83C, 0xD8303A, 0xE8963C

def pepper(path, wide, color, up=(1, 0, 0)):
    n = len(path); w = [0.62, 1.0, 0.95, 0.72, 0.40, 0.06]; q = spline(np.array(path, float), 6)
    return block([(*q[i], wide * w[i]) for i in range(6)], [(0, dark(color)), (0.4, color), (1, light(color, 0.35))], up=up, sides=6, cap=(0.2, 0))

def build(c):
    c.slant = 0.4
    c.add("body", stone([(0.09, -0.27), (0.195, -0.16), (0.245, 0.0), (0.225, 0.13), (0.12, 0.23)], (0, 0.520, 0.00), (0, 0.42, 1), [(0, dark(WINE)), (0.5, WINE), (1, 0xB83C40)], cuts=24, seed=5), mat="hide", rough=0)
    N = dict(follow=((0, 0.6, 0.1), 0.6, 0.05))
    c.add("neck", block([(0, 0.610, 0.105, 0.170, 0.160), (0, 0.790, 0.175, 0.112, 0.112), (0, 0.930, 0.190, 0.090, 0.092)], [(0, YOLK), (1, CREAM)], up=(0, 0, 1), sides=7), mat="hide", **N)
    c.add("hackle", [plate([(np.sin(a) * 0.095, 0.885 - 0.10 * k, 0.180 + np.cos(a) * 0.095 - 0.01 * k), (np.sin(a) * (0.150 + 0.03 * k), 0.755 - 0.11 * k, 0.165 + np.cos(a) * (0.150 + 0.03 * k)), (np.sin(a) * (0.175 + 0.045 * k), 0.620 - 0.11 * k, 0.125 + np.cos(a) * (0.180 + 0.04 * k))], 0.072, 0.024, [(0, YOLK), (0.6, 0xF6C860), (1, 0xE87830)] if k else [(0, CREAM), (0.7, CREAM), (1, YOLK)], face=(np.sin(a), 0.2, np.cos(a)), outline="leaf") for k in (1, 0) for a in np.arange(8) * TAU / 8 + 0.39 * k], mat="painted", rough=0.05, **N)
    H = dict(follow=((0, 0.6, 0.1), 0.7, 0.07))
    c.add("head", stone([(0.090, -0.09), (0.120, -0.02), (0.112, 0.06), (0.060, 0.115)], (0, 1.000, 0.205), (0, 1, 0.1), [(0, CREAM), (1, 0xFFF0D8)], cuts=14, wide=(0.95, 1.1), seed=7), mat="hide", rough=0, **H)
    c.add("beak", block([(0, 0.995, 0.295, 0.052, 0.045), (0, 0.985, 0.365, 0.036, 0.034), (0, 0.950, 0.430, 0.008, 0.010)], [(0, dark(LEGS)), (0.4, LEGS), (1, 0xF8C060)], sides=6), block([(0, 0.955, 0.295, 0.036, 0.020), (0, 0.935, 0.365, 0.014, 0.010)], dark(LEGS), sides=5), mat="ceramic", rough=0.04, **H)
    eyes(c, (0.098, 1.030, 0.265), 0.076, out=0.85, up=0.08, **H)
    c.add("wattle", [pepper([(s * 0.026, 0.945, 0.305), (s * 0.036, 0.890, 0.325), (s * 0.030, 0.820, 0.315)], 0.032, RED, up=(0, 0, 1)) for s in (-1, 1)], mat="ceramic", rough=0.04, follow=((0, 0.95, 0.3), 0.2, 0.15))
    c.add("comb", [pepper(p, w, RED) for p, w in (([(0, 1.085, 0.275), (0, 1.155, 0.300), (0, 1.225, 0.285)], 0.044), ([(0, 1.095, 0.195), (0, 1.200, 0.195), (0, 1.300, 0.160)], 0.054), ([(0, 1.070, 0.120), (0, 1.155, 0.085), (0, 1.225, 0.030)], 0.046))], mat="ceramic", rough=0.04, **H)
    # wings folded, three broad feathers each
    for s in (-1, 1): c.add(f"wing {s}", [plate([(s * 0.190, 0.640 - 0.05 * k, 0.130 - 0.03 * k), (s * 0.262, 0.560 - 0.05 * k, -0.01 - 0.03 * k), (s * 0.235, 0.470 - 0.03 * k, -0.200 - 0.03 * k)], 0.100, 0.030, col, face=(s, 0.25, 0.15), outline="feather", cup=-0.2) for k, col in ((2, [(0, 0x5A1838), (1, 0x2E7A80)]), (1, [(0, WINE), (1, 0xD85A34)]), (0, [(0, 0xB83C40), (1, YOLK)]))], mat="painted", follow=((s * 0.2, 0.64, 0.12), 0.5, 0.10), phase=0.2 * s)
    # the tail: chilies, green stems first
    for i, (a, l, col, x) in enumerate(((0.10, 0.66, RED, 0.0), (0.42, 0.62, 0xF08A2C, -0.08), (0.42, 0.62, 0xF0B83C, 0.08), (0.80, 0.52, 0x5AA048, -0.12), (0.80, 0.52, RED, 0.12), (1.20, 0.38, 0xF0B83C, -0.07), (1.20, 0.38, 0x5AA048, 0.07))):
        r = vec([x * 0.5, 0.640 - 0.07 * a, -0.215]); d = vec([x * 1.9, np.cos(a), -np.sin(a) - 0.35]); d = d / np.linalg.norm(d); bow = vec([x * 0.5, 0.05, -0.16]); T = dict(follow=((0, 0.62, -0.2), 0.8, 0.16), phase=0.08 * i)
        c.add(f"stem {i}", block([(*(r - d * 0.03), 0.026), (*(r + d * 0.07), 0.030), (*(r + d * 0.11), 0.056), (*(r + d * 0.135), 0.050)], [(0, 0x3A6A34), (1, 0x7AB048)], sides=6, up=(1, 0, 0), cap=(0.2, 0)), mat="hide", **T); c.add(f"chili {i}", pepper([r + d * 0.105, r + d * l * 0.55 + bow * 0.4, r + d * l + bow + (0, -0.10 * l, 0)], 0.068, col), mat="ceramic", rough=0.05, finish=dict(gloss=0.55), **T)
    for s, z in ((-1, 0.09), (1, -0.02)):
        c.add(f"leg {s}", block([(s * 0.105, 0.420, 0.02, 0.080), (s * 0.110, 0.270, 0.02 + z * 0.4, 0.040)], [(0, WINE), (1, 0xB83C40)], up=(0, 0, 1), sides=6), block([(s * 0.110, 0.290, 0.02 + z * 0.4, 0.024), (s * 0.115, 0.045, 0.01 + z, 0.024)], LEGS, up=(0, 0, 1), sides=5), [block([(s * 0.115, 0.034, 0.01 + z, 0.026, 0.026), (s * 0.115 + np.sin(a) * l * 0.7, 0.024, 0.01 + z + np.cos(a) * l * 0.7, 0.022, 0.020), (s * 0.115 + np.sin(a) * l, 0.008, 0.01 + z + np.cos(a) * l, 0.005, 0.006)], [(0, dark(LEGS)), (0.5, LEGS), (1, 0xF8C060)], sides=5) for a, l in ((-0.6, 0.165), (0, 0.185), (0.6, 0.165), (np.pi, 0.10))], mat="ceramic", rough=0.05)
