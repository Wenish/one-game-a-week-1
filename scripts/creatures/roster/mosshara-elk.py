"""Lantern Elk: a broad old bull, walking with his head low, a lantern on every arm of his antlers."""
from kit.anatomy import *

COAT, MANE, HORN, LAMP = 0x4A5A78, 0x2E3048, 0xD8C0A0, 0xFFC860

def lantern(c, name, at, k, way):
    """A little lamp on a hook: cap, glass, foot."""
    x, y, z = at; c.add(f"{name} frame", block([(x, y, z, 0.007), (x, y - 0.05 * k, z, 0.007)], HORN, up=(0, 0, 1), sides=4, cap=(0, 0)), turned([(0.050 * k, 0), (0.054 * k, 0.012 * k), (0.022 * k, 0.045 * k)], (x, y - 0.085 * k, z), color=[(0, 0x5A3428), (1, 0xC07A48)], sides=6), turned([(0.030 * k, 0), (0.046 * k, 0.012 * k), (0.046 * k, 0.026 * k)], (x, y - 0.195 * k, z), color=[(0, 0x5A3428), (1, 0xC07A48)], sides=6), mat="metal", rough=0, **way)
    c.add(f"{name} light", turned([(0.034 * k, 0), (0.044 * k, 0.045 * k), (0.036 * k, 0.09 * k)], (x, y - 0.172 * k, z), color=[(0, 0xF08A2C), (0.5, LAMP), (1, 0xFFF4C0)], sides=6), mat="glow", glow=0.5, rough=0, **way)

def build(c):
    c.slant = 0.6
    c.add("body", block([(0, 0.62, -0.47, 0.100, 0.115), (0, 0.63, -0.33, 0.185, 0.190), (0, 0.61, -0.06, 0.190, 0.190), (0, 0.69, 0.14, 0.205, 0.240), (0, 0.72, 0.27, 0.130, 0.160)], [(0, dark(COAT)), (0.5, COAT), (1, 0x6A7A98)], sides=8, belly=0.15), mat="hide")
    c.add("rump", plate([(0, 0.725, -0.505), (0, 0.62, -0.535), (0, 0.50, -0.48)], 0.095, 0.03, 0xE8D8C8, face=(0, 0.1, -1), outline="petal"), mat="hide")
    # a heavy mane hangs from neck and shoulders
    c.add("neck", block([(0, 0.76, 0.18, 0.165, 0.190), (0, 0.84, 0.34, 0.130, 0.160), (0, 0.90, 0.46, 0.105, 0.110)], [(0, COAT), (1, MANE)], sides=7), mat="hide")
    c.add("mane", [plate([(x, 0.90 - abs(x) * 0.4, 0.37 - k * 0.12), (x * 1.5, 0.72 - k * 0.02, 0.41 - k * 0.12), (x * 1.3, 0.49 + abs(x) * 0.8, 0.36 - k * 0.10)], 0.098, 0.045, [(0, MANE), (0.5, 0x4A4468), (1, 0x8A7898)], face=(x * 7, 0, 1), outline="leaf", cup=-0.3) for k, xs in ((1, (-0.17, 0.17)), (0, (-0.10, 0.10, 0.0))) for x in xs], mat="hide", follow=((0, 0.9, 0.3), 0.6, 0.06))
    c.add("head", block([(0, 0.955, 0.415, 0.090, 0.095), (0, 0.940, 0.505, 0.112, 0.112), (0, 0.860, 0.620, 0.085, 0.085), (0, 0.785, 0.715, 0.080, 0.072), (0, 0.760, 0.750, 0.055, 0.050)], [(0, MANE), (0.4, COAT), (1, 0x9AA0B8)], sides=7, cap=(0.3, 0.2)), mat="hide")
    c.add("nose", block([(0, 0.800, 0.742, 0.050, 0.028), (0, 0.782, 0.782, 0.036, 0.022)], 0x241828, sides=6), mat="ceramic")
    eyes(c, (0.096, 0.945, 0.560), 0.076, out=0.9)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.090, 0.985, 0.440), (s * 0.255, 0.955, 0.395), 0.050, COAT, inside=0xC8A0A0, face=(0, 0.2, 1)), mat="hide", follow=((s * 0.09, 0.98, 0.44), 0.3, 0.08))
        way = dict(follow=((0, 1.0, 0.45), 0.8, 0.05), phase=0.12 * s)
        beam = [(0.055, 1.030, 0.440), (0.150, 1.120, 0.400), (0.300, 1.180, 0.340), (0.440, 1.270, 0.280), (0.500, 1.420, 0.240)]; w = (0.044, 0.042, 0.038, 0.032, 0.006)
        c.add(f"antler {s}", block([(s * x, y, z, k) for (x, y, z), k in zip(beam, w)], [(0, 0x8A6A58), (0.4, HORN), (1, 0xFFF0D8)], up=(0, 0, 1), sides=5), horn([(s * 0.13, 1.105, 0.41), (s * 0.150, 1.20, 0.53), (s * 0.145, 1.30, 0.60)], 0.030, HORN), horn([(s * 0.27, 1.170, 0.35), (s * 0.270, 1.28, 0.36), (s * 0.235, 1.41, 0.33)], 0.032, HORN), horn([(s * 0.41, 1.25, 0.29), (s * 0.530, 1.27, 0.33), (s * 0.625, 1.33, 0.36)], 0.028, HORN), mat="hide", rough=0.07, **way)
        for n, at, k in (("a", (s * 0.225, 1.155, 0.385), 1.15), ("b", (s * 0.385, 1.215, 0.325), 1.35), ("c", (s * 0.585, 1.300, 0.350), 1.15)): lantern(c, f"lamp {s} {n}", at, k, dict(follow=((at[0], at[1] + 0.02, at[2]), 0.3, 0.16), phase=0.17 * s + {"a": 0, "b": 0.2, "c": 0.4}[n]))
    c.add("back moss", [rock((x, y, z), s, [(0, 0x2E6A5A), (0.6, 0x4A9A78), (1, 0x8AD0A0)], seed=i + 3, n=12) for i, (x, y, z, s) in enumerate(((0.05, 0.885, 0.05, (0.30, 0.13, 0.28)), (-0.06, 0.815, -0.16, (0.28, 0.11, 0.26)), (0.02, 0.825, -0.35, (0.24, 0.10, 0.22))))], mat="hide", rough=0)
    for n, (x, y, z), k in (("front", (0.130, 0.56, 0.16), 0.03), ("back", (0.130, 0.58, -0.34), -0.07)):
        for s in (-1, 1):
            d = 0.07 * s * (1 if n == "front" else -1)
            c.add(f"{n} leg {s}", block([(s * x, y, z, 0.085, 0.110), (s * x, 0.34, z + k + d * 0.5, 0.048, 0.054), (s * x * 0.96, 0.10, z - k * 0.3 + d, 0.036, 0.042)], [(0, COAT), (0.6, MANE), (1, MANE)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), block([(s * x * 0.96, 0.115, z - k * 0.3 + d, 0.042, 0.048), (s * x * 0.96, 0.0, z - k * 0.3 + d + 0.02, 0.060, 0.072)], [(0, 0x8A6A58), (1, 0x3A2838)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.06)
