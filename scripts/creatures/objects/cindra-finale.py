"""Grand Finale: every rocket that was left, all at once."""
from kit.anatomy import *

def rocket(c, name, foot, way, size, col, seed):
    f, d = vec(foot), unit(way); s = size
    c.add(f"{name} tube", turned([(0.085 * s, 0.0), (0.090 * s, 0.02), (0.090 * s, 0.36 * s), (0.085 * s, 0.38 * s)], f, axis=d, color=[(0, dark(col)), (0.5, col), (1, light(col))], sides=8), mat="painted", rough=0.02); c.add(f"{name} bands", [turned([(0.088 * s, h * s), (0.100 * s, h * s + 0.01), (0.100 * s, h * s + 0.045 * s), (0.088 * s, h * s + 0.055 * s)], f, axis=d, color=0xFFE09A, sides=8) for h in (0.06, 0.26)], mat="painted", rough=0)
    c.add(f"{name} nose", turned([(0.125 * s, 0.37 * s), (0.120 * s, 0.40 * s), (0.02 * s, 0.62 * s)], f, axis=d, color=[(0, 0xA8502A), (0.4, 0xFFB840), (1, 0xFFF4C0)], sides=8), mat="painted", rough=0)
    x = unit(np.cross(d, [0, 0, 1])); c.add(f"{name} fins", [plate([f + d * 0.12 * s + v * 0.07 * s, f - d * 0.02 * s + v * 0.17 * s, f - d * 0.10 * s + v * 0.19 * s], 0.055 * s, 0.018, light(col, 0.4), face=np.cross(d, v), outline="slab") for v in (x, -x, vec([0, 0, 1]))], mat="painted", rough=0)
    c.add(f"{name} fire", crystal(f, f - d * 0.34 * s, 0.075 * s, [(0, 0xFFFFE0), (0.5, 0xFFC040), (1, 0xF0502A)], sides=6, seed=seed, shoulder=0.35), mat="glow", glow=0.5, rough=0)

def build(c):
    c.slant = 0.4
    for i, (foot, way, s, col) in enumerate((((0.0, 0.52, 0.10), (0.02, 1, 0.05), 1.28, 0xE0342C), ((-0.27, 0.42, 0.04), (-0.42, 1, 0.05), 1.0, 0x8A3AC0), ((0.27, 0.42, 0.04), (0.42, 1, 0.05), 1.0, 0x2E8AC8), ((-0.42, 0.24, 0.12), (-0.95, 0.9, 0.05), 0.78, 0xF08A2C), ((0.42, 0.24, 0.12), (0.95, 0.9, 0.05), 0.78, 0xE84A8A))): rocket(c, f"rocket {i}", foot, way, s, col, i)
    # the box they came out of
    c.add("box", box((0, 0.10, 0), (0.62, 0.20, 0.42), [(0, 0x5A1A28), (1, 0xC83A2E)]), [box((x, 0.10, 0), (0.07, 0.205, 0.426), 0xFFD070) for x in (-0.2, 0.0, 0.2)], mat="painted", rough=0); c.add("smoke", [tuft((x, y, z), s, [(0, 0x6A3A58), (0.6, 0xD88A78), (1, 0xFFDCA8)], n=4, seed=k) for k, (x, y, z, s) in enumerate(((-0.24, 0.24, 0.06, 0.24), (0.0, 0.25, 0.14, 0.27), (0.24, 0.24, 0.06, 0.24)))], mat="hide", rough=0, glow=0.1)
    # stars where they burst
    r = np.random.default_rng(2)
    for i, (x, y, col) in enumerate(((-0.60, 1.06, 0xFFD060), (0.62, 1.04, 0xFF8AC8), (-0.20, 1.30, 0x9AE8FF), (0.27, 1.28, 0xFFB060))):
        q = vec([x, y, -0.05]); c.add(f"star {i}", [crystal(q, q + unit([np.sin(a), np.cos(a), 0.1]) * (0.17 if k % 2 else 0.12), 0.020, [(0, 0xFFFFF0), (1, col)], sides=4, seed=k) for k, a in enumerate(np.arange(8) * TAU / 8)], mat="glow", glow=0.6, rough=0)
