"""Nova Wyvern: a dragon born when a star broke. It carries what's left of it in its chest, and its wings are cut from the sky."""
from kit.anatomy import *

NIGHT, PLUM, ROSE, HOT, BONE = 0x3E2450, 0x6A3468, 0xD83C5C, 0xFF9A44, 0xF0D0B0

def sail(points, color, thick=0.016, bulge=0.0):
    """A flat piece of wing between bones: the first point is where all its folds meet."""
    p = vec(points); n = unit(np.cross(p[1] - p[0], p[-1] - p[0])) * thick / 2; k = len(p); v = np.vstack([p + n, p - n]); f = [(0, i, i + 1) for i in range(1, k - 1)] + [(k, k + i + 1, k + i) for i in range(1, k - 1)]
    for i in range(k): j = (i + 1) % k; f += [(i, i + k, j + k), (i, j + k, j)]
    d = np.linalg.norm(p - p[0], axis=1); return Mesh(v, np.array(f), color, np.tile(d / d.max(), 2))

def build(c):
    c.slant = 0.3
    c.add("body", block([(0, 0.400, -0.300, 0.095, 0.095), (0, 0.450, -0.170, 0.150, 0.145), (0, 0.550, 0.010, 0.185, 0.180), (0, 0.660, 0.120, 0.165, 0.160), (0, 0.760, 0.180, 0.100, 0.105)], [(0, dark(NIGHT)), (0.5, NIGHT), (1, PLUM)], up=(0, 1, 0), sides=8), mat="hide", rough=0.06)
    # the star: a cut stone in a socket of plates
    c.add("star", ball((0, 0.600, 0.215), (0.150, 0.180, 0.080), [(0, 0xFF6A3C), (0.4, 0xFFB04C), (0.8, 0xFFF2C8), (1, 0xFFFFFF)], turn=(-0.35, 0, 0), n=8), mat="eye", glow=0.75)
    c.add("rays", [block([(np.sin(a) * 0.080, 0.600 + np.cos(a) * 0.095, 0.205 + np.cos(a) * 0.035, 0.016), (np.sin(a) * 0.150, 0.600 + np.cos(a) * 0.165, 0.160 + np.cos(a) * 0.040, 0.003)], [(0, 0xFFD070), (1, ROSE)], up=(0, 0, 1), sides=4) for a in (0.75, -0.75, 1.75, -1.75, 2.5, -2.5)], mat="glow", glow=0.5, rough=0)
    c.add("breast", [plate([(s * 0.050, 0.785, 0.245), (s * 0.115, 0.680, 0.235), (s * 0.140, 0.540, 0.175)], 0.060, 0.032, [(0, ROSE), (1, NIGHT)], face=(s * 0.5, 0.1, 1), outline="leaf") for s in (-1, 1)], [plate([(0, y, z), (0, y - 0.05, z - 0.030), (0, y - 0.100, z - 0.075)], w, 0.026, [(0, ROSE), (1, 0x8A2A50)], face=(0, -0.4, 1), outline=[(0, 0.8), (0.4, 1), (1, 0.3)]) for y, z, w in ((0.500, 0.195, 0.090), (0.430, 0.110, 0.080), (0.370, 0.010, 0.065))], mat="hide", rough=0.05)
    N = dict(follow=((0, 0.75, 0.15), 0.7, 0.06))
    c.add("neck", block([(0, 0.730, 0.170, 0.115, 0.110), (0, 0.870, 0.215, 0.076, 0.080), (0, 0.990, 0.200, 0.066, 0.070), (0, 1.080, 0.225, 0.070, 0.070)], [(0, PLUM), (1, 0x7C4078)], up=(0, 0, 1), sides=7), mat="hide", **N)
    c.add("head", block([(0, 1.110, 0.140, 0.064, 0.058), (0, 1.130, 0.225, 0.110, 0.094), (0, 1.105, 0.330, 0.086, 0.070), (0, 1.070, 0.460, 0.050, 0.044), (0, 1.055, 0.520, 0.030, 0.026)], [(0, PLUM), (0.6, 0x7C4078), (1, ROSE)], sides=8), mat="hide", rough=0.05, **N)
    c.add("jaw", block([(0, 1.050, 0.250, 0.066, 0.034), (0, 1.010, 0.360, 0.052, 0.024), (0, 0.995, 0.450, 0.026, 0.016)], [(0, NIGHT), (1, PLUM)], sides=6), mat="hide", rough=0.04, **N); c.add("breath", block([(0, 1.055, 0.300, 0.050, 0.022), (0, 1.030, 0.435, 0.028, 0.014)], [(0, 0xFFE09A), (1, HOT)], sides=5), mat="glow", glow=0.55, rough=0, **N)
    eyes(c, (0.090, 1.145, 0.300), 0.076, out=0.80, up=0.12, iris=0xFFD070, glow=0.7, tall=0.95, **N)
    c.add("pupils", [ball((s * 0.104, 1.146, 0.310), (0.020, 0.060, 0.018), 0x200C20, turn=(-0.12, s * 0.8, 0), n=7) for s in (-1, 1)], mat="ceramic", rough=0, finish=dict(gloss=0, light=0.2, edge=0), **N)
    c.add("horns", [horn([(s * 0.060, 1.185, 0.190), (s * 0.115, 1.265, 0.080), (s * 0.130, 1.360, 0.010)], 0.038, 0xB85060, tip=0xFFC878) for s in (-1, 1)], [horn([(s * 0.095, 1.125, 0.190), (s * 0.165, 1.150, 0.095), (s * 0.195, 1.205, 0.040)], 0.028, 0xB85060, tip=0xFFC878) for s in (-1, 1)], mat="crystal", rough=0, **N)
    c.add("spines", [plate([(0, y, z), (0, y + 0.050, z - 0.045), (0, y + 0.085, z - 0.115)], 0.030, 0.040, [(0, PLUM), (1, HOT)], face=(0, 1, 0.8), outline=[(0, 0.9), (1, 0.05)]) for y, z in ((1.020, 0.145), (0.905, 0.140), (0.800, 0.085), (0.700, -0.020), (0.600, -0.120), (0.505, -0.220))], mat="crystal", rough=0)
    # wings: a strong arm, a claw at the bend, three fingers, and sails like broken glass between them
    for s in (-1, 1):
        r = vec([s * 0.140, 0.735, 0.070]); e = vec([s * 0.330, 0.900, -0.030]); w = vec([s * 0.470, 1.170, 0.000]); W = dict(follow=(tuple(r), 0.9, 0.20), phase=0.08 * s)
        tips = [vec([s * 0.700, 1.360, -0.080]), vec([s * 0.780, 1.000, -0.100]), vec([s * 0.680, 0.660, -0.110]), vec([s * 0.440, 0.480, -0.130])]
        c.add(f"arm {s}", block([(*r, 0.070), (*e, 0.050), (*w, 0.040)], [(0, NIGHT), (1, 0x7C4078)], up=(0, 0, 1), sides=6), [horn([tuple(w), tuple(w * 0.45 + t * 0.55 + (0, 0.018, 0.012)), tuple(t)], 0.026, 0x7C4078, tip=0xFFC878) for t in tips[:3]], horn([tuple(w), tuple(w + (s * -0.030, 0.075, 0.045)), tuple(w + (s * -0.015, 0.130, 0.075))], 0.028, BONE), mat="hide", rough=0.05, **W)
        skin = [[(0, 0x5A1E50), (0.45, 0xB82C58), (0.8, 0xF0643C), (1, 0xFFC060)], [(0, 0x4A1C54), (0.45, 0x982858), (0.8, 0xE05044), (1, 0xFFB04C)]]
        dip = lambda a, b, k=0.16: (a + b) / 2 * (1 - k) + w * k
        c.add(f"sails {s}", [sail([w, a * 0.985 + w * 0.015, dip(a, b), b * 0.985 + w * 0.015], skin[i % 2]) for i, (a, b) in enumerate(zip(tips, tips[1:]))], sail([e, w, tips[3], dip(tips[3], vec([s * 0.13, 0.52, -0.10]), 0.10), vec([s * 0.13, 0.530, -0.100]), r], skin[1]), mat="crystal", rough=0, finish=dict(cells=0.12, clear=0.0), **W)
    # legs like a bird of prey
    for s, z in ((-1, 0.05), (1, -0.04)):
        f = vec([s * 0.185, 0.045, 0.030 + z]); c.add(f"leg {s}", block([(s * 0.110, 0.480, -0.080, 0.105, 0.120), (s * 0.170, 0.300, 0.020 + z * 0.5, 0.062), (s * 0.180, 0.165, -0.080 + z, 0.038), (*f, 0.036)], [(0, NIGHT), (1, PLUM)], up=(0, 0, 1), sides=6), [block([(*(f - (0, 0.006, 0)), 0.032, 0.030), (*(f + (np.sin(a) * l * 0.6, -0.010, np.cos(a) * l * 0.6)), 0.024, 0.024), (*(f + (np.sin(a) * l, -0.040, np.cos(a) * l)), 0.004, 0.006)], [(0, PLUM), (0.6, PLUM), (1, HOT)], sides=5) for a, l in ((-0.55, 0.170), (0.0, 0.190), (0.55, 0.170), (np.pi, 0.110))], mat="hide", rough=0.05)
    T = dict(follow=((0, 0.41, -0.28), 1.0, 0.22)); c.add("tail", block([tuple(p) for p in spline(vec([(0, 0.410, -0.270, 0.100), (0.02, 0.290, -0.440, 0.074), (0.14, 0.180, -0.560, 0.054), (0.33, 0.140, -0.560, 0.038), (0.49, 0.200, -0.460, 0.022)]), 8)], [(0, NIGHT), (1, 0x7C4078)], sides=6), mat="hide", rough=0.04, **T); c.add("tail blade", [crystal(tuple(a), tuple(b), w, [(0, ROSE), (1, 0xFFC878)], sides=5, seed=i) for i, (a, b, w) in enumerate((((0.470, 0.190, -0.475), (0.640, 0.390, -0.390), 0.050), ((0.460, 0.190, -0.480), (0.640, 0.240, -0.370), 0.034)))], mat="crystal", rough=0, **T)
