"""Space Unicorn: a young unicorn in the collar of a space suit, with a crystal horn and two little rockets on its saddle."""
from kit.anatomy import *

COAT, SHADE, SUIT, MANE = 0xECE0F4, 0xB4A0D0, 0xF08A3C, (0xE8508C, 0xF0A03C, 0x58C468, 0x3EA8D0, 0x8A5AD0)

def build(c):
    c.slant = 0.5
    c.add("body", block([(0, 0.590, -0.38, 0.110, 0.115), (0, 0.600, -0.25, 0.175, 0.170), (0, 0.580, -0.02, 0.165, 0.160), (0, 0.615, 0.15, 0.175, 0.185), (0, 0.660, 0.23, 0.115, 0.130)], [(0, SHADE), (0.4, COAT), (1, 0xFFF8FF)], sides=8, belly=0.10), mat="hide")
    c.add("neck", block([(0, 0.670, 0.15, 0.130, 0.140), (0, 0.840, 0.250, 0.098, 0.110), (0, 0.990, 0.300, 0.086, 0.090)], [(0, COAT), (1, 0xFFF8FF)], up=(0, 0, 1), sides=7), mat="hide")
    # the suit's ring, where a helmet would lock
    c.add("collar", turned([(0.120, -0.03), (0.152, -0.018), (0.156, 0.026), (0.124, 0.045)], (0, 0.800, 0.225), (0, 0.85, 0.5), [(0, dark(SUIT)), (0.4, SUIT), (1, 0xFFC080)], sides=10), ball((0, 0.768, 0.378), (0.066, 0.066, 0.04), 0x5AE0F0, n=8), mat="metal", rough=0.02)
    c.add("head", block([(0, 1.040, 0.225, 0.092, 0.090), (0, 1.060, 0.320, 0.122, 0.118), (0, 1.005, 0.445, 0.092, 0.090), (0, 0.955, 0.540, 0.078, 0.070)], [(0, COAT), (0.6, 0xFFF8FF), (1, 0xF0B8C8)], sides=8, cap=(0.4, 0.25)), mat="hide", rough=0.05)
    c.add("nostrils", [ball((s * 0.038, 0.970, 0.560), (0.022, 0.024, 0.014), 0x8A4A78, n=6) for s in (-1, 1)], mat="ceramic")
    eyes(c, (0.106, 1.068, 0.388), 0.088, out=0.70, tall=1.25)
    # the horn: three turns of a cut crystal
    ax = unit(vec([0, 1, 0.42])); H = vec([0, 1.135, 0.345])
    c.add("horn", block([(*H, 0.046), (*(H + ax * 0.10), 0.036), (*(H + ax * 0.20), 0.024), (*(H + ax * 0.315), 0.003)], [(0, 0xF0905A), (0.4, 0xFFD070), (1, 0xFFFCE0)], up=(0, 0, 1), sides=5, cap=(0, 0)), [block([(*(H + ax * h - (r, 0, 0)), 0.011), (*(H + ax * (h + 0.025) + (0, 0, r)), 0.011), (*(H + ax * (h + 0.05) + (r, 0, 0)), 0.011)], 0xF0905A, up=tuple(ax), sides=4) for h, r in ((0.02, 0.040), (0.105, 0.032), (0.185, 0.023))], mat="crystal", glow=0.30, rough=0)
    for s in (-1, 1): c.add(f"ear {s}", ear((s * 0.080, 1.135, 0.270), (s * 0.140, 1.270, 0.235), 0.046, COAT, inside=0xF0A0B8, face=(s * 0.3, 0, 1)), mat="hide", follow=((s * 0.08, 1.13, 0.27), 0.3, 0.05))
    # mane and tail: five broad locks, one color each
    pts = [(1.150, 0.215), (1.060, 0.165), (0.960, 0.140), (0.860, 0.105), (0.770, 0.060)]
    c.add("forelock", plate([(0.0, 1.165, 0.27), (-0.055, 1.190, 0.36), (-0.095, 1.130, 0.430)], 0.044, 0.024, [(0, dark(MANE[0])), (0.4, MANE[0]), (1, light(MANE[0], 0.5))], face=(0, 1, 0.6), outline="leaf"), mat="painted", follow=((0, 1.16, 0.27), 0.3, 0.12))
    for i, (y, z) in enumerate(pts): c.add(f"mane {i}", [plate([(0.0, y, z), (s * (0.065 + 0.012 * i), y + 0.055, z - 0.09), (s * (0.150 + 0.012 * i), y - 0.045, z - 0.150), (s * (0.175 + 0.010 * i), y - 0.180, z - 0.145)], 0.066, 0.026, [(0, dark(MANE[i])), (0.4, MANE[i]), (1, light(MANE[i], 0.5))], face=(s * 0.5, 0.8, -0.3), outline=[(0, 0.4), (0.4, 1), (0.8, 0.7), (1, 0.03)]) for s in ((-1, 1) if i % 2 else (1, -1))], mat="painted", follow=((0, y, z), 0.5, 0.18), phase=0.1 * i)
    for i, x in enumerate((-0.10, -0.05, 0.0, 0.05, 0.10)): c.add(f"tail {i}", plate([(x * 0.3, 0.690, -0.40), (x * 0.9, 0.760 - abs(x) * 0.4, -0.53), (x * 1.5, 0.600, -0.66), (x * 2.0, 0.360 + abs(x), -0.640), (x * 1.8, 0.230 + abs(x) * 1.2, -0.55)], 0.056, 0.024, [(0, dark(MANE[i])), (0.4, MANE[i]), (1, light(MANE[i], 0.5))], face=(x * 3, 0.5, -1), outline=[(0, 0.4), (0.5, 1), (0.8, 0.75), (1, 0.03)]), mat="painted", follow=((0, 0.69, -0.4), 0.7, 0.20), phase=0.08 * i)
    # saddle with rockets
    c.add("saddle", [plate([(0, 0.755, -0.07), (s * 0.115, 0.735, -0.07), (s * 0.185, 0.620, -0.07), (s * 0.188, 0.520, -0.07)], 0.125, 0.022, [(0, SUIT), (0.75, 0xFFA85A), (1, dark(SUIT))], face=(s * 0.5, 1, 0), outline="slab") for s in (-1, 1)], mat="painted", rough=0.03)
    for s in (-1, 1):
        q = vec([s * 0.235, 0.640, -0.10]); ax = unit(vec([0, 0.12, 1])); P = lambda h: tuple(q + ax * h)
        c.add(f"rocket {s}", turned([(0.034, -0.175), (0.058, -0.140), (0.066, 0.0), (0.056, 0.085), (0.022, 0.150), (0.004, 0.165)], tuple(q), tuple(ax), [(0, 0x6A7088), (0.12, 0x6A7088), (0.16, 0xF4F0F8), (0.62, 0xF4F0F8), (0.68, 0xE0483C), (1, 0xFF8A60)], sides=8), turned([(0.030, -0.215), (0.052, -0.222), (0.036, -0.170)], tuple(q), tuple(ax), [(0, 0x3A3A58), (1, 0x8A90A8)], sides=8), [plate([tuple(q + ax * -0.06 + n * 0.050), tuple(q + ax * -0.12 + n * 0.095), tuple(q + ax * -0.195 + n * 0.125)], 0.036, 0.014, 0xE0483C, face=tuple(np.cross(n, ax)), outline="blade") for n in (vec([0, 1, -0.12]), vec([s * 0.85, -0.55, 0]))], mat="metal", rough=0.02)
        c.add(f"burner {s}", block([(*P(-0.205), 0.030), (*P(-0.25), 0.036), (*P(-0.345), 0.004)], [(0, 0xFFF4C0), (0.5, 0xFFB040), (1, 0xF05A30)], up=(0, 1, 0), sides=5, cap=(0, 0)), mat="glow", glow=0.45, rough=0.06, follow=(P(-0.2), 0.3, 0.12))
    for n, (x, y, z), k, i in (("front", (0.110, 0.52, 0.14), 0.02, 0), ("back", (0.115, 0.54, -0.27), -0.06, 1)):
        for s in (-1, 1):
            up = n == "front" and s < 0; d = 0.04 * s
            path = [(s * x, y, z, 0.078, 0.098), (s * x, 0.42, z + 0.16, 0.046, 0.050), (s * x, 0.250, z + 0.105, 0.036, 0.040)] if up else [(s * x, y, z, 0.078, 0.098), (s * x, 0.31, z + k + d * 0.5, 0.044, 0.048), (s * x * 0.95, 0.12, z - k * 0.3 + d, 0.036, 0.040)]
            e = vec(path[-1][:3]); f = e + ((0, -0.085, -0.055) if up else (0, -0.12, 0.012))
            c.add(f"{n} leg {s}", block(path, [(0, COAT), (0.6, 0xFFF8FF), (1, SHADE)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), mat="hide", rough=0.05); c.add(f"{n} hoof {s}", block([(*(e + (0, 0.02, 0)), 0.044, 0.048), (*f, 0.062, 0.070)], [(0, 0xF0905A), (0.3, 0xFFD070), (1, 0xC87A3C)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="metal", rough=0.04)
    c.mark("horn", [(0.02, 1.20, 0.41), (0.012, 1.33, 0.455)], 0.007, 0xFFFFFF, 0.8)
