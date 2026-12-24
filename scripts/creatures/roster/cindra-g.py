"""Rocket Kettle: a red glazed kettle that got up on four iron claws. Its porthole is its eye, and the fire is in."""
from kit.shape import *

RED, WINE, ROSE, IRON, STEEL, BRONZE, BRASS, FIRE = 0xC42A3C, 0x7E1C3C, 0xE0525A, 0x3A2A52, 0x6E5C88, 0x8C4A34, 0xC88448, 0xFFA63C

BUDGET = 6000

def build(c):
    # body: glazed clay cut into eight broad planes that lean in, on an iron bowl
    eight = dict(sides=8, flat=0.95)
    c.add("body", lathe([(0.0, 0.40), (0.265, 0.402), (0.335, 0.470), (0.345, 0.560), (0.292, 0.715), (0.215, 0.835), (0.0, 0.835)], color=[(0, WINE), (0.35, 0x8E2038), (0.5, RED), (0.7, 0xC02C3C), (0.85, 0xD8444E)], around=96, bevel=0.016, corners=4, lod=0.9, **eight), mat="ceramic", finish=dict(cells=0.15))
    c.add("bowl", lathe([(0.0, 0.265), (0.095, 0.265), (0.115, 0.300), (0.200, 0.335), (0.290, 0.395), (0.318, 0.412), (0.318, 0.438), (0.280, 0.452), (0.0, 0.452)], color=[(0, IRON), (0.6, 0x3E2C5A), (0.75, STEEL), (1, STEEL)], around=80, **eight), mat="metal", finish=dict(metal=0.3))
    c.add("band", lathe([(0.29, 0.438), (0.333, 0.442), (0.340, 0.464), (0.330, 0.478), (0.29, 0.478)], color=BRONZE, around=80, **eight), mat="metal")
    # collar, lid and the lamp on top
    c.add("collar", lathe([(0.0, 0.815), (0.228, 0.818), (0.240, 0.832), (0.238, 0.866), (0.214, 0.880), (0.0, 0.880)], color=BRONZE, around=72, **eight), mat="metal")
    c.add("lid", lathe([(0.0, 0.875), (0.186, 0.877), (0.192, 0.896), (0.160, 0.912), (0.112, 0.965), (0.088, 0.984), (0.0, 0.984)], color=[(0, 0x54407A), (0.6, STEEL), (1, 0x9A88B0)], around=64, **eight), mat="metal", finish=dict(metal=0.3))
    six = dict(sides=6, flat=0.9)
    c.add("lamp", lathe([(0.0, 0.98), (0.066, 0.982), (0.072, 1.004), (0.050, 1.020), (0.052, 1.032), (0.0, 1.032)], color=BRONZE, **six), lathe([(0.0, 1.105), (0.066, 1.107), (0.070, 1.126), (0.052, 1.172), (0.020, 1.222), (0.0, 1.232)], color=[(0, 0x7E1C3C), (1, RED)], **six), [box((np.sin(a) * 0.053, 1.068, np.cos(a) * 0.053), (0.016, 0.088, 0.016), BRONZE, turn=(0, a, 0)) for a in np.arange(3) * TAU / 3 + 0.5], mat="metal")
    c.add("lamp light", ball((0, 1.068, 0), (0.080, 0.090, 0.080), [(0, 0xFFD890), (1, FIRE)]), mat="glow", glow=0.55)
    # spout: a heavy elbow, then a straight pipe that opens like a horn
    c.fuse("spout", loft([(0.235, 0.565, 0.02, 0.112, 0.112), (0.335, 0.560, 0.025, 0.106, 0.104), (0.415, 0.625, 0.03, 0.080, 0.078), (0.470, 0.715, 0.035, 0.066, 0.064), (0.525, 0.800, 0.04, 0.070, 0.070), (0.560, 0.850, 0.043, 0.088, 0.088)], [(0, 0x94203C), (0.5, 0x9C2E50), (1, 0xB85A74)], up=(0, 0, 1), sides=6, flat=0.95, around=42, cap=(0.4, 0.05)), mat="ceramic", plane=0.2, cell=0.10, melt=1, detail=1.1)
    d = unit(vec([0.56, 0.80, 0.05])); c.add("mouth", lathe([(0.070, -0.022), (0.100, -0.004), (0.110, 0.018), (0.098, 0.030), (0.080, 0.014), (0.062, -0.03), (0.0, -0.04)], (0.566, 0.860, 0.044), d, [(0, 0xB85A74), (0.45, 0xE09AA4), (0.62, WINE), (1, 0x2A0C28)], sides=6, flat=0.85), mat="ceramic")
    # handle: a bent iron pipe in red leather, held by two sockets
    c.add("handle", loft([(-0.185, 0.86, -0.02, 0.020), (-0.215, 1.02, -0.02, 0.021), (-0.330, 1.100, -0.02, 0.022), (-0.445, 1.030, -0.02, 0.022), (-0.478, 0.88, -0.02, 0.021), (-0.430, 0.74, -0.02, 0.020), (-0.320, 0.66, -0.02, 0.020)], [(0, BRONZE), (0.14, BRONZE), (0.16, WINE), (0.55, 0xA03044), (0.84, WINE), (0.86, BRONZE), (1, BRONZE)], up=(0, 0, 1), sides=6, flat=0.5, around=24, along=70, few=dict(around=6, along=17)), mat="metal", finish=dict(metal=0.2, cells=0.06))
    c.add("sockets", loft([(-0.180, 0.850, -0.02, 0.032), (-0.192, 0.905, -0.02, 0.035), (-0.206, 0.945, -0.02, 0.028)], BRONZE, up=(0, 0, 1), sides=6, flat=0.6), loft([(-0.285, 0.640, -0.02, 0.052), (-0.345, 0.668, -0.02, 0.046), (-0.390, 0.700, -0.02, 0.034)], STEEL, up=(0, 0, 1), sides=6, flat=0.6), mat="metal")
    # the porthole: an eye with a fire in it, half shut under a heavy hood
    f = unit(vec([-0.16, 0.10, 1])); o = vec([-0.050, 0.592, 0.332]); spot = lambda x, y, z=0.0: o + vec([x, y, 0]) + f * z
    c.add("porthole", lathe([(0.098, -0.05), (0.136, -0.03), (0.140, 0.022), (0.122, 0.040), (0.104, 0.034), (0.092, 0.008), (0.090, -0.02)], o, f, [(0, BRONZE), (0.5, BRASS), (1, 0x4A2028)], around=60, sides=10, flat=0.6), mat="metal")
    c.add("fire", ball(spot(0, 0, 0.004), (0.190, 0.190, 0.060), [(0, 0xD8482A), (0.4, 0xF08A34), (0.8, 0xFFB04C), (1, 0xE0702C)], turn=(-0.10, -0.16, 0)), mat="eye", glow=0.34)
    c.add("spark", plate([spot(0.004, -0.062, 0.024), spot(-0.006, -0.012, 0.032), spot(0.004, 0.050, 0.026)], 0.030, 0.010, [(0, 0xFFF4C8), (0.6, 0xFFE09A), (1, 0xFFC868)], face=f, outline="leaf", cup=-0.2), mat="eye", glow=0.7)
    c.add("hood", plate([spot(-0.146, 0.060, 0.010), spot(-0.085, 0.092, 0.052), spot(0.020, 0.074, 0.066), spot(0.120, 0.010, 0.040)], 0.040, 0.022, [(0, IRON), (0.5, 0x5C4884), (1, IRON)], face=(f + vec([0.1, 0.75, 0])), outline="slab", cup=-0.3, ridge=0.7, lod=1.6), mat="metal", finish=dict(metal=0.25))
    c.add("rivets", [ball((np.sin(a) * 0.304, 0.425, np.cos(a) * 0.304), 0.028, BRASS, n=14, lod=0.5) for a in np.arange(8) * TAU / 8 + TAU / 16], mat="metal")
    # an arm: iron pipe, two joints and a fist of the stone it was dug out of
    c.add("arm", box(spot(-0.205, 0.0, -0.030), (0.13, 0.042, 0.038), BRONZE, turn=(0, -0.35, -0.04)), box((-0.345, 0.600, 0.215), (0.085, 0.095, 0.085), STEEL, turn=(0.1, -0.55, 0.1)), mat="metal", hard=True, bevel=0.008)
    c.add("wrist", loft([(-0.355, 0.585, 0.215, 0.026), (-0.415, 0.535, 0.215, 0.022), (-0.455, 0.480, 0.205, 0.026)], IRON, sides=6, flat=0.8), mat="metal")
    c.add("fist", rock((-0.485, 0.405, 0.20), (0.185, 0.165, 0.175), 0x7A6892, seed=3, n=13), rock((-0.415, 0.360, 0.255), (0.085, 0.095, 0.085), 0x64527E, seed=8, n=10), mat="painted", hard=True, bevel=0.009, follow=((-0.35, 0.6, 0.2), 0.4, 0.10), phase=0.4)
    # four claws, big in front: a strut, a joint, a kneecap and a blade that bites the ground, all cut from flat iron
    for k, (a, size) in enumerate(((0.82, 1.0), (-0.82, 1.0), (2.45, 0.86), (-2.45, 0.86))):
        x, z = np.sin(a), np.cos(a); at = lambda r, y: (x * r, y, z * r); q = lambda r, y: at(0.24 + (r - 0.24) * size, y * (1 if size == 1 or y > 0.3 else 0.96)); cut = dict(up=(0, 1, 0), sides=5, flat=1.0, along=7, around=5, cap=(0, 0), lod=1.0)
        c.add(f"strut {k}", loft([(*at(0.13, 0.325), 0.034), (*at(0.215, 0.292), 0.026), (*at(0.300, 0.300), 0.030)], BRONZE, sides=6, flat=0.8, around=18), ball(q(0.325, 0.300), 0.092 * size, BRASS, n=20, lod=0.8), mat="metal")
        blade = loft([(*q(0.300, 0.275), 0.050 * size, 0.040), (*q(0.365, 0.290), 0.070 * size, 0.060), (*q(0.435, 0.205), 0.064 * size, 0.050), (*q(0.470, 0.100), 0.042 * size, 0.034), (*q(0.480, 0.000), 0.006, 0.006)], [(0, 0x241A3A), (0.5, 0x32264E), (1, 0x5E4E7A)], **cut)
        cap = plate([q(0.305, 0.372), q(0.400, 0.368), q(0.490, 0.262), q(0.520, 0.150)], 0.086 * size, 0.030, [(0, 0x54447A), (0.5, 0x3E3060), (1, 0x5E4E7E)], face=(x, 0.75, z), outline=[(0, 0.62), (0.3, 1), (0.62, 0.85), (1, 0.12)], cup=-0.55, ridge=1.0, along=7, across=5)
        c.add(f"claw {k}", blade, cap, mat="metal", hard=True, bevel=0.007, finish=dict(metal=0.2, crisp=0.6))
    c.add("stand", lathe([(0.0, 0.0), (0.120, 0.0), (0.126, 0.026), (0.090, 0.042), (0.052, 0.070), (0.044, 0.180), (0.070, 0.270), (0.0, 0.270)], color=[(0, 0x54447A), (0.5, IRON), (1, IRON)], sides=6, flat=0.95), mat="metal", finish=dict(metal=0.2))
    # steam: one heavy curl of it, thick in the middle
    c.add("steam", loft([(0.575, 0.86, 0.045, 0.016, 0.012), (0.640, 0.95, 0.05, 0.050, 0.022), (0.600, 1.04, 0.05, 0.076, 0.028), (0.530, 1.12, 0.045, 0.086, 0.032), (0.540, 1.22, 0.03, 0.090, 0.032), (0.650, 1.27, 0.02, 0.078, 0.028), (0.740, 1.33, 0.01, 0.056, 0.022), (0.710, 1.41, 0.0, 0.030, 0.014), (0.620, 1.43, -0.01, 0.005, 0.005)], [(0, 0xF0A8C8), (0.3, 0xC07AC0), (0.7, 0x8A52A8), (1, 0x54348A)], up=(0, 0, 1), twist=0.5, square=1.6, around=36, along=70, cap=(0.5, 1), few=dict(around=8, along=20)), mat="energy", plane=0.6, cell=0.09, glow=[(0, 0.14), (1, 0.02)], follow=((0.56, 0.92, 0.04), 0.55, 0.7), phase=0.1, ground=False, finish=dict(light=0.9, crisp=0.8, shade=0x3A1E6A, clear=0.3, edge=0.9))
