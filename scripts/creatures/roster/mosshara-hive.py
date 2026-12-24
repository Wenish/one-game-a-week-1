"""Walking Hive: a straw beehive on three stilts of an old lander, with one round lens and a door for the crew."""
from kit.anatomy import *

STRAW, DARK, STEEL, HONEY = 0xD8A444, 0x7A4A2C, 0x5E6A84, 0xF0901E

def build(c):
    # coils of straw, each a ring on top of the last
    R = [(0.255, 0.480), (0.315, 0.570), (0.330, 0.660), (0.315, 0.750), (0.280, 0.840), (0.225, 0.925), (0.150, 1.000)]
    c.add("hive", [turned([(r * 0.93, -0.052), (r * 1.02, -0.024), (r * 1.02, 0.024), (r * 0.93, 0.052)], (0, y, 0), color=[(0, 0xA87034), (0.5, STRAW), (1, 0xF4CC74)], sides=10, turn=0.5 + 0.21 * i) for i, (r, y) in enumerate(R)], mat="hide", rough=0.03)
    c.add("cap", turned([(0.105, 1.035), (0.120, 1.050), (0.062, 1.100), (0.026, 1.120)], color=[(0, DARK), (1, 0xB88048)], sides=8), block([(0, 1.10, 0, 0.022), (0, 1.21, 0, 0.018)], STEEL, up=(0, 0, 1), sides=5), turned([(0.012, 0.0), (0.075, 0.045), (0.085, 0.040), (0.03, -0.01)], (0, 1.225, 0.02), (0.25, 0.55, 1), [(0, STEEL), (0.6, 0xB0BCD4), (1, 0xE0503C)], sides=8), mat="metal", rough=0.02, follow=((0, 1.1, 0), 0.4, 0.05))
    # eye: one big lens in a brass ring
    e = unit(vec([0, -0.05, 1])); at = (0, 0.775, 0.262)
    c.add("ring", turned([(0.150, -0.03), (0.172, 0.035), (0.146, 0.062), (0.128, 0.03)], at, tuple(e), [(0, dark(0xB8703A)), (0.5, 0xB8703A), (1, 0xF0B060)], sides=10), [ball((np.sin(a) * 0.160, 0.775 + np.cos(a) * 0.160, 0.305), 0.030, 0xFFD890, n=5) for a in np.arange(5) * TAU / 5], mat="metal", rough=0.02)
    c.add("lens", ball((0, 0.774, 0.292), (0.258, 0.258, 0.085), [(0, 0xE8781C), (0.5, 0xFFC040), (1, 0xFFF4B8)], n=12), mat="eye", glow=0.4)
    c.add("pupil", ball((0.012, 0.774, 0.328), (0.092, 0.115, 0.024), 0x2A1424, n=8), mat="ceramic", rough=0)
    # the landing deck with its door
    c.add("door", block([(0, 0.555, 0.292, 0.070, 0.052), (0, 0.555, 0.322, 0.066, 0.048)], 0x2A1420, sides=8, cap=(0, 0)), mat="hide", rough=0)
    c.add("deck", plate([(0, 0.485, 0.24), (0, 0.480, 0.36), (0, 0.480, 0.455)], 0.115, 0.022, [(0, DARK), (1, 0xB88048)], face=(0, 1, 0), outline="slab"), mat="hide", rough=0.02)
    # two of the crew, on duty
    for i, (x, y, z, a) in enumerate(((0.055, 0.525, 0.405, 0.5), (-0.215, 0.905, 0.120, -1.0))): q = vec([x, y, z]); T = euler(0, a, 0); c.add(f"bee {i}", block([tuple(q + T @ vec([0, 0, -0.050])) + (0.022,), tuple(q + T @ vec([0, 0.004, 0])) + (0.036,), tuple(q + T @ vec([0, 0, 0.048])) + (0.026,)], [(0, 0x3A2434), (0.3, 0xF0B030), (0.5, 0x3A2434), (0.7, 0xF0B030), (1, 0x3A2434)], sides=6), [plate([tuple(q + (0, 0.028, 0)), tuple(q + T @ vec([s * 0.040, 0.065, -0.025])), tuple(q + T @ vec([s * 0.070, 0.080, -0.055]))], 0.026, 0.006, 0xE0F4F4, face=(0, 1, 0.3), outline="petal") for s in (-1, 1)], mat="hide", rough=0)
    # belly: a tank of honey
    c.add("belt", turned([(0.235, 0.415), (0.262, 0.425), (0.262, 0.465), (0.235, 0.475)], color=[(0, dark(STEEL)), (1, 0x98A4C0)], sides=10), mat="metal", rough=0.02)
    c.add("tank", stone([(0.06, 0.255), (0.17, 0.300), (0.215, 0.375), (0.215, 0.430)], color=[(0, 0xB85A10), (0.6, HONEY), (1, 0xFFC850)], cuts=16, seed=8), mat="jelly", glow=0.18, rough=0)
    c.add("drip", block([(0, 0.275, 0, 0.040), (0, 0.205, 0, 0.018), (0, 0.160, 0, 0.026), (0, 0.130, 0, 0.006)], HONEY, up=(0, 0, 1), sides=6), mat="ceramic", rough=0)
    for i, a in enumerate((-0.78, 0.78, np.pi)):
        q = vec([np.sin(a), 0, np.cos(a)]); k = q * 0.50 + (0, 0.60, 0); f = q * 0.56
        c.add(f"stilt {i}", block([(*(q * 0.225 + (0, 0.445, 0)), 0.042), (*k, 0.036)], [(0, STEEL), (1, 0x98A4C0)], up=(0, 1, 0), sides=6), block([(*(k + (0, 0.02, 0)), 0.044), (*(q * 0.55 + (0, 0.28, 0)), 0.032), (*(f + (0, 0.05, 0)), 0.028)], [(0, 0x98A4C0), (0.5, STEEL), (1, dark(STEEL))], up=tuple(q), sides=6), ball(tuple(k), 0.112, [(0, dark(0xB8703A)), (1, 0xF0B060)], n=8), turned([(0.095, 0.0), (0.100, 0.018), (0.055, 0.050), (0.032, 0.080)], tuple(f), color=[(0, DARK), (1, 0xC88A50)], sides=8), mat="metal", rough=0.03)
