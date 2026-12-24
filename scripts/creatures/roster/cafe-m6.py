"""Torte Colossus: a birthday cake that stood up. Layers of sponge and cream, wafer arms and a crown of candles."""
from kit.anatomy import *

SPONGE, CREAM, JAM, CHOC, PINK = 0xC88450, 0xF6E6D6, 0xC4305A, 0x5A2E30, 0xE88AA4

def build(c):
    layer = lambda name, y, h, r, col, mat="painted", seed=0, **k: c.add(name, turned([(r * 0.97, 0), (r, h * 0.2), (r, h * 0.8), (r * 0.97, h)], (0, y, 0), color=[(0, dark(col)), (0.4, col), (1, light(col, 0.2))], sides=10, wide=(1.08, 0.86), turn=seed), mat=mat, rough=0.05, **k)
    layer("sponge 1", 0.24, 0.17, 0.385, SPONGE, seed=0.2); layer("jam", 0.40, 0.050, 0.392, JAM, "ceramic", seed=0.5); layer("sponge 2", 0.445, 0.15, 0.375, SPONGE, seed=0.4); layer("cream", 0.59, 0.060, 0.385, CREAM, "ceramic", seed=0.1); layer("sponge 3", 0.645, 0.15, 0.360, SPONGE, seed=0.7)
    # icing runs down from the top
    c.add("icing", turned([(0.365, 0.765), (0.392, 0.790), (0.375, 0.850), (0.280, 0.880), (0.10, 0.885)], color=[(0, dark(PINK)), (0.3, PINK), (1, 0xF8C4C8)], sides=11, wide=(1.08, 0.88)), [block([(np.sin(a) * 0.40, 0.82, np.cos(a) * 0.335, 0.050, 0.036), (np.sin(a) * 0.415, 0.82 - h * 0.6, np.cos(a) * 0.350, 0.046, 0.034), (np.sin(a) * 0.410, 0.82 - h, np.cos(a) * 0.345, 0.030, 0.026)], [(0, PINK), (1, 0xF4AAB6)], up=(np.sin(a), 0, np.cos(a)), sides=6) for a, h in ((-1.12, 0.17), (0.0, 0.055), (0.98, 0.13), (1.36, 0.22), (1.9, 0.13), (2.6, 0.2), (3.4, 0.14), (4.2, 0.2))], mat="ceramic", rough=0.06)
    # a face in the cake: two chocolate drops and an open mouth of jam
    eyes(c, (0.120, 0.725, 0.312), 0.090, out=0.22, tall=1.2); c.add("mouth", block([(-0.075, 0.648, 0.318, 0.011), (-0.040, 0.618, 0.334, 0.017), (0.0, 0.608, 0.338, 0.019), (0.040, 0.618, 0.334, 0.017), (0.075, 0.648, 0.318, 0.011)], 0x3A0A24, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.225, 0.655, 0.275), (0.070, 0.045, 0.025), 0xF08C94, turn=(0, s * 0.6, 0), n=8) for s in (-1, 1)], mat="painted", rough=0)
    # legs of chocolate, arms of rolled wafer with fists of cream
    for s in (-1, 1):
        c.add(f"leg {s}", block([(s * 0.18, 0.29, 0.0, 0.110), (s * 0.19, 0.11, 0.01, 0.118)], [(0, dark(CHOC)), (1, CHOC)], up=(0, 0, 1), sides=7, cap=(0, 0)), block([(s * 0.19, 0.055, -0.06, 0.125, 0.056), (s * 0.19, 0.060, 0.13, 0.130, 0.060)], [(0, dark(CHOC)), (1, 0x7A4440)], sides=8), mat="ceramic", rough=0.06)
        c.add(f"arm {s}", block([(s * 0.35, 0.66, 0.02, 0.066), (s * 0.52, 0.56, 0.06, 0.070), (s * 0.565, 0.40, 0.14, 0.074)], [(0, 0x9A5C30), (0.5, 0xD89A54), (1, 0xE8B874)], up=(0, 0, 1), sides=7, cap=(0, 0)), mat="painted", rough=0.05, follow=((s * 0.35, 0.66, 0), 0.5, 0.06), phase=0.2 * s)
        c.add(f"fist {s}", tuft((s * 0.575, 0.325, 0.165), (0.24, 0.22, 0.24), CREAM, n=5, seed=3 + s), mat="hide", rough=0, follow=((s * 0.35, 0.66, 0), 0.5, 0.06), phase=0.2 * s)
    # a rosette of cream with a cherry, and candles around it
    c.add("rosette", turned([(0.215, 0.870), (0.235, 0.910), (0.165, 0.965), (0.085, 1.005)], color=[(0, 0xCDB0B0), (0.4, CREAM), (1, 0xFFF6EA)], sides=9), mat="hide", rough=0.10)
    c.add("cherry", ball((0, 1.055, 0), 0.150, [(0, 0x7A1030), (0.5, 0xD02444), (1, 0xF0586A)], n=9), block([(0, 1.115, 0, 0.010), (0.03, 1.20, 0.0, 0.009), (0.09, 1.25, 0.0, 0.006)], 0x5A7A3A, up=(0, 0, 1), sides=4), mat="ceramic")
    for i, a in enumerate((-1.25, -0.42, 0.42, 1.25, 2.4, 3.9)):
        x, z = np.sin(a) * 0.300, np.cos(a) * 0.240; c.add(f"candle {i}", block([(x, 0.865, z, 0.024), (x, 1.02, z, 0.024)], [(0, 0x5AB8C8), (0.5, 0xE8F4F0), (1, 0x5AB8C8)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="ceramic", rough=0); flame(c, f"flame {i}", (x, 1.025, z), 0.115, 0.045, seed=i, tongues=2)
    c.mark("cherry", [(0.03, 1.10, 0.055), (0.045, 1.07, 0.065)], 0.012, 0xFFE0E0, 0.95)
