"""Count Vole: eleven centimeters of nobility, nine of them collar."""
from kit.anatomy import *

FUR, CREAM, VELVET, LINING, GOLD = 0xA88098, 0xF0DCD8, 0x3C2A72, 0xC82E5C, 0xE8B058

def build(c):
    c.add("body", stone([(0.150, 0.0), (0.235, 0.09), (0.240, 0.22), (0.170, 0.38)], (0, 0.090, 0.0), color=[(0, dark(FUR)), (0.5, FUR), (1, FUR)], cuts=20, wide=(1, 0.92), seed=3), mat="hide", rough=0)
    c.add("vest", plate([(0, 0.460, 0.130), (0, 0.310, 0.222), (0, 0.140, 0.210)], 0.140, 0.040, [(0, LINING), (1, 0x8A1E48)], outline=[(0, 0.5), (0.5, 1), (0.85, 0.8), (1, 0.4)]), mat="painted", rough=0.03); c.add("buttons", [ball((0, y, z), 0.036, GOLD, n=6) for y, z in ((0.390, 0.232), (0.305, 0.258), (0.220, 0.258))], mat="metal", rough=0)
    c.add("jabot", [plate([(0, 0.495, 0.140), (x * 0.6, 0.455, 0.215), (x, 0.395 - abs(x) * 0.0, 0.240)], 0.052, 0.024, [(0, 0xD8C0D0), (1, 0xFFF4F4)], face=(x * 3, 0.3, 1), outline="scale") for x in (-0.055, 0.055, 0.0)], mat="painted", rough=0.04)
    nod = ((0, 0.50, 0), 0.6, 0.06)
    c.add("head", stone([(0.130, -0.170), (0.232, -0.07), (0.240, 0.04), (0.175, 0.14), (0.09, 0.185)], (0, 0.680, 0.050), color=[(0, FUR), (0.5, 0x9C7C98), (1, 0xB494AC)], cuts=22, wide=(1.10, 0.95), seed=9), mat="hide", rough=0, follow=nod)
    c.add("muzzle", block([(0, 0.640, 0.210, 0.110, 0.080), (0, 0.635, 0.320, 0.058, 0.048)], [(0, 0xD8B8C0), (1, CREAM)], sides=8), mat="hide", rough=0.05, follow=nod); c.add("nose", ball((0, 0.660, 0.352), (0.064, 0.052, 0.048), 0xE8708A, n=7), mat="ceramic", follow=nod)
    c.add("fangs", [horn([(s * 0.032, 0.605, 0.310), (s * 0.031, 0.565, 0.318), (s * 0.028, 0.528, 0.310)], 0.018, 0xFFFFFF, sides=4) for s in (-1, 1)], mat="ceramic", rough=0, follow=nod)
    eyes(c, (0.110, 0.740, 0.248), 0.100, out=0.45, up=0.10, tall=1.2, follow=nod)
    # widow's peak
    c.add("hair", plate([(0, 0.800, 0.245), (0, 0.868, 0.165), (0, 0.880, 0.02)], 0.155, 0.036, [(0, 0x241844), (1, 0x4A3888)], face=(0, 1, 0.7), outline=[(0, 0.03), (0.45, 1), (1, 0.8)], cup=-0.3), mat="hide", rough=0.04, follow=nod)
    # monocle with its chain
    m = vec([0.122, 0.742, 0.288]); a = unit(vec([0.43, 0.10, 0.9])); X = unit(np.cross([0, 1, 0], a)); Y = np.cross(a, X); c.add("monocle", block([(*(m + X * 0.076 * np.sin(q) + Y * 0.076 * np.cos(q)), 0.012) for q in np.linspace(0, TAU, 11)], [(0, GOLD), (0.4, 0xFFE8B0), (1, GOLD)], up=tuple(a), sides=4, cap=(0, 0)), block([(0.178, 0.695, 0.262, 0.007), (0.205, 0.590, 0.235, 0.007), (0.120, 0.455, 0.225, 0.007)], GOLD, up=(0, 0, 1), sides=4), mat="metal", rough=0, follow=nod)
    for s in (-1, 1):
        c.add(f"ear {s}", turned([(0.082, -0.012), (0.090, 0.006), (0.068, 0.016), (0.054, 0.004)], (s * 0.195, 0.840, 0.010), (s * 0.45, 0.15, 1), [(0, FUR), (0.6, 0x9C7C98), (1, 0xF0A0A8)], sides=8), mat="hide", rough=0.05, follow=nod)
        c.add(f"foot {s}", block([(s * 0.110, 0.045, 0.040, 0.066, 0.045), (s * 0.120, 0.040, 0.185, 0.072, 0.040), (s * 0.120, 0.020, 0.250, 0.046, 0.020)], [(0, FUR), (1, 0xF0B0B0)], sides=6), mat="hide")
        # collar as big as a sail
        cl = dict(follow=((0, 0.50, -0.05), 0.7, 0.06)); c.add(f"collar {s}", plate([(s * 0.065, 0.440, -0.060), (s * 0.235, 0.660, -0.110), (s * 0.360, 0.985, -0.130)], 0.185, 0.040, [(0, 0x8A1E48), (0.6, LINING), (1, 0xF06A8A)], face=(-s * 0.25, 0, 1), outline=[(0, 0.55), (0.55, 1), (0.85, 0.55), (1, 0.03)], cup=0.15), plate([(s * 0.065, 0.440, -0.095), (s * 0.243, 0.665, -0.150), (s * 0.372, 1.015, -0.170)], 0.205, 0.030, [(0, VELVET), (1, 0x5A48A4)], face=(-s * 0.25, 0, 1), outline=[(0, 0.55), (0.55, 1), (0.85, 0.55), (1, 0.03)], cup=0.15), mat="painted", rough=0.04, **cl)
        # the cape, held open
        cp = dict(follow=((s * 0.15, 0.48, -0.05), 0.7, 0.12), phase=0.15 * s); hand = vec([s * 0.425, 0.500, 0.105])
        for k, (face, zz, col, w) in enumerate(((1, 0.0, [(0, 0x8A1E48), (0.7, LINING), (1, 0xF06A8A)], 0.96), (1, -0.030, [(0, VELVET), (1, 0x5A48A4)], 1.05))): c.add(f"cape {s} {k}", plate([(s * 0.13, 0.500, -0.090 + zz), (s * 0.290, 0.290, -0.045 + zz), (s * 0.360, 0.025, -0.010 + zz)], 0.155 * w, 0.028, col, face=(-s * 0.35, 0, face), outline=[(0, 0.45), (0.5, 0.95), (0.88, 1.15), (1, 0.75)], cup=0.1), plate([(s * 0.15, 0.500, -0.070 + zz), (*(hand * 0.72 + (0, 0.09, -0.01 + zz)),), (*(hand + (0, -0.02, -0.02 + zz)),)], 0.110 * w, 0.026, col, face=(-s * 0.35, 0, face), outline=[(0, 1), (0.6, 0.8), (1, 0.25)]), mat="painted", rough=0.04, **cp)
        c.add(f"arm {s}", block([(s * 0.165, 0.430, 0.040, 0.050), (s * 0.300, 0.430, 0.105, 0.044), (*hand, 0.038)], [(0, 0x5A48A4), (0.8, VELVET), (1, VELVET)], sides=6), rock(hand + (s * 0.02, 0.01, 0.01), 0.080, 0xF0B0B0, seed=3 + s, n=12), mat="hide", **cp)
    c.add("back cape", block([(0, 0.460, -0.100, 0.150, 0.060), (0, 0.260, -0.200, 0.240, 0.060), (0, 0.020, -0.235, 0.300, 0.060)], [(0, 0x5A48A4), (1, VELVET)], up=(0, 0, 1), sides=7, cap=(0.1, 0)), mat="painted", rough=0.05); c.add("clasp", ball((0, 0.500, 0.165), (0.070, 0.070, 0.040), [(0, 0x9A5A28), (1, 0xFFE0A0)], n=8), mat="metal", rough=0)
    c.add("tail", horn([(0.05, 0.080, -0.20), (0.16, 0.040, -0.36), (0.30, 0.050, -0.42), (0.40, 0.130, -0.40)], 0.026, 0xE8A0A8), mat="hide")
