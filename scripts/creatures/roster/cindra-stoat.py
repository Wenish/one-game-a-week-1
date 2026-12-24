"""Ember Archer: a two-legged machine built around a bow. One lens, one arrow, and the arrow is hot."""
from kit.anatomy import *

SHELL, PLUM, GUN, BRASS, FIRE = 0xD8482E, 0x5A3050, 0x5A4E74, 0xD89A44, 0xFF9A3C

def build(c):
    c.slant = 0.5
    M = dict(mat="metal", rough=0.04, finish=dict(metal=0.3, gloss=0.4))
    # hips and legs like a wading bird's
    c.add("hips", block([(-0.150, 0.560, -0.060, 0.062), (0.150, 0.560, -0.060, 0.062)], [(0, GUN), (0.5, 0x7A6C98), (1, GUN)], up=(0, 1, 0), sides=7, cap=(0.2, 0.2)), turned([(0.085, 0.540), (0.105, 0.600), (0.080, 0.680)], (0, 0, -0.050), color=GUN, sides=7), **M)
    for s, z in ((-1, 0.10), (1, -0.06)):
        k = vec([s * 0.215, 0.370, 0.120 + z * 0.4]); a = vec([s * 0.225, 0.215, -0.080 + z * 0.8]); f = vec([s * 0.235, 0.050, 0.030 + z])
        c.add(f"thigh {s}", block([(s * 0.190, 0.570, -0.060, 0.070, 0.090), (*(k + (0, 0.02, 0)), 0.052, 0.060)], [(0, SHELL), (1, 0xE86A40)], up=(0, 0, 1), sides=6, cap=(0.2, 0.1)), **M); c.add(f"shin {s}", block([(*k, 0.036), (*a, 0.030)], GUN, up=(0, 1, 0.2), sides=6), block([(*a, 0.030), (*f, 0.034)], [(0, GUN), (1, 0x7A6C98)], up=(0, 0, 1), sides=6), turned([(0.044, -0.045), (0.050, 0.0), (0.044, 0.045)], tuple(k), (1, 0, 0), BRASS, sides=7), turned([(0.034, -0.038), (0.040, 0.0), (0.034, 0.038)], tuple(a), (1, 0, 0), BRASS, sides=7), **M)
        c.add(f"toes {s}", [block([(*(f - (0, 0.004, 0)), 0.038, 0.032), (*(f + (np.sin(t) * l * 0.65, -0.014, np.cos(t) * l * 0.65)), 0.034, 0.030), (*(f + (np.sin(t) * l, -0.036, np.cos(t) * l)), 0.012, 0.012)], [(0, GUN), (0.5, SHELL), (1, 0xE86A40)], sides=5) for t, l in ((-0.42, 0.185), (0.42, 0.185), (np.pi, 0.120))], **M)
    # the hull: a wedge with one lens
    T = dict(follow=((0, 0.62, -0.05), 0.8, 0.03))
    c.add("hull", block([(0, 0.740, -0.300, 0.100, 0.085), (0, 0.760, -0.180, 0.165, 0.130), (0, 0.765, 0.040, 0.175, 0.140), (0, 0.745, 0.190, 0.130, 0.110)], [(0, dark(SHELL)), (0.4, SHELL), (1, 0xE86A40)], sides=8, cap=(0.2, 0)), **M, **T)
    c.add("cheeks", [plate([(s * 0.150, 0.790, -0.200), (s * 0.196, 0.770, -0.010), (s * 0.150, 0.730, 0.200)], 0.085, 0.034, [(0, PLUM), (0.6, 0x7A4468), (1, BRASS)], face=(s, 0.2, 0.15), outline=[(0, 0.5), (0.4, 1), (1, 0.6)]) for s in (-1, 1)], **M, **T)
    e = vec([0, 0.745, 0.190]); c.add("eye socket", turned([(0.112, -0.02), (0.128, 0.020), (0.118, 0.060), (0.090, 0.062), (0.084, 0.02)], tuple(e), (0, -0.03, 1), [(0, GUN), (0.7, 0x8E80A8), (0.85, 0x22142E), (1, 0x22142E)], sides=9), **M, **T); c.add("lens", ball(tuple(e + (0, -0.001, 0.044)), (0.176, 0.176, 0.056), [(0, 0xE8502C), (0.4, FIRE), (0.8, 0xFFE09A), (1, 0xFFF4D8)], n=11), mat="eye", glow=0.45, **T); c.add("pupil", ball(tuple(e + (0, -0.002, 0.070)), (0.066, 0.080, 0.022), 0x2A1024, n=8), mat="ceramic", rough=0, finish=dict(gloss=0, light=0.2, edge=0), **T); c.add("spark", ball(tuple(e + (0.024, 0.030, 0.080)), (0.028, 0.030, 0.014), 0xFFFFFF, n=6), mat="eye", glow=0.7, **T)
    # quiver of spare arrows and a cooling fin behind
    c.add("fins", [plate([(x, 0.840, -0.130), (x * 1.5, 0.930, -0.260), (x * 1.8, 0.990 - abs(x) * 0.8, -0.390)], 0.042, 0.022, [(0, PLUM), (1, FIRE)], face=(1, 0, 0), outline=[(0, 1), (0.6, 0.8), (1, 0.1)]) for x in (-0.075, 0.075, 0.001)], **M, follow=((0, 0.84, -0.13), 0.4, 0.08))
    # the bow lies across, on a rail over the hull
    y = 0.935; B = dict(follow=((0, 0.9, 0.0), 0.8, 0.05))
    c.add("rail", block([(0, y - 0.030, -0.300, 0.036, 0.032), (0, y - 0.030, 0.330, 0.036, 0.032)], [(0, GUN), (1, 0x8E80A8)], sides=6, cap=(0, 0)), box((0, 0.875, 0.060), (0.100, 0.075, 0.120), GUN), box((0, 0.880, -0.170), (0.070, 0.070, 0.080), GUN), box((0, y - 0.005, 0.290), (0.150, 0.095, 0.080), BRASS), **M, **B)
    for s in (-1, 1): c.add(f"bow {s}", block([(s * 0.050, y, 0.295, 0.040, 0.050), (s * 0.200, y - 0.020, 0.340, 0.034, 0.044), (s * 0.360, y + 0.040, 0.290, 0.030, 0.038), (s * 0.465, y + 0.165, 0.170, 0.024, 0.030), (s * 0.480, y + 0.290, 0.060, 0.018, 0.022), (s * 0.535, y + 0.360, 0.030, 0.006, 0.008)], [(0, BRASS), (0.25, SHELL), (0.7, 0xE86A40), (0.85, BRASS), (1, 0xF4C868)], up=(0, 1, 0), sides=6), **M, **B); c.add(f"string {s}", block([(s * 0.485, y + 0.285, 0.062, 0.009), (0, y + 0.018, -0.235, 0.009)], [(0, 0xFFB04C), (1, 0xFFE8B0)], up=(0, 1, 0), sides=4, cap=(0, 0)), mat="glow", glow=0.6, rough=0, **B)
    # the arrow
    c.add("arrow", block([(0, y + 0.018, -0.260, 0.014), (0, y + 0.018, 0.450, 0.014)], 0xE8C08C, sides=5, cap=(0, 0)), [plate([(0, y + 0.018, -0.120), (np.sin(a) * 0.040, y + 0.018 + np.cos(a) * 0.040, -0.190), (np.sin(a) * 0.050, y + 0.018 + np.cos(a) * 0.050, -0.270)], 0.032, 0.010, [(0, SHELL), (1, FIRE)], face=(np.cos(a), -np.sin(a), 0), outline=[(0, 0.2), (0.5, 1), (1, 0.7)]) for a in (0, 2.1, -2.1)], mat="painted", rough=0, **B)
    c.add("arrow head", block([(0, y + 0.018, 0.430, 0.030), (0, y + 0.018, 0.490, 0.078, 0.050), (0, y + 0.018, 0.630, 0.004)], [(0, 0xE8502C), (0.4, FIRE), (1, 0xFFF4D0)], sides=6), mat="glow", glow=0.6, rough=0.03, **B); flame(c, "ember", (0, y + 0.040, 0.485), 0.150, 0.052, lean=(0, -0.06), seed=5, tongues=2, **B)
