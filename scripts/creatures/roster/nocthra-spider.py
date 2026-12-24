"""Puppet Spider: whoever hangs on its strings does what it wants. The small one still thinks it's dancing."""
from kit.anatomy import *

COAT, PLUM, HAT, WOOD = 0x4A3488, 0x7050B0, 0x8E2C5C, 0xD8A878

def build(c):
    c.slant = 0.5
    c.add("abdomen", stone([(0.10, -0.33), (0.255, -0.20), (0.300, 0.0), (0.245, 0.17), (0.12, 0.26)], (0, 0.560, -0.335), (0, -0.22, 1), [(0, dark(COAT)), (0.5, COAT), (1, PLUM)], cuts=24, seed=6), mat="hide", rough=0)
    c.add("pattern", [plate([(0, 0.875, -0.33), (0, 0.865, -0.46), (0, 0.760, -0.59)], 0.085, 0.020, [(0, 0xD0689C), (1, 0xF0A0C0)], face=(0, 1, -0.5), outline="leaf"), plate([(0, 0.845, -0.20), (0, 0.875, -0.27), (0, 0.880, -0.34)], 0.062, 0.020, [(0, 0xD0689C), (1, 0xF0A0C0)], face=(0, 1, 0), outline="leaf")], mat="painted", rough=0.05)
    c.add("head", stone([(0.135, -0.18), (0.225, -0.06), (0.232, 0.06), (0.150, 0.18)], (0, 0.565, 0.080), (0, 0.05, 1), [(0, COAT), (0.6, PLUM), (1, 0x8464C0)], cuts=20, wide=(1.08, 0.95), seed=4, flats=[((s * 0.10, 0.045, 0.135), (s * 0.35, 0.15, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    eyes(c, (0.100, 0.595, 0.238), 0.120, out=0.34, up=0.12, tall=1.1); eyes(c, (0.190, 0.680, 0.150), 0.060, out=0.70, up=0.35, tall=1.0, name="small eye")
    c.add("smile", block([(-0.055, 0.478, 0.254, 0.009), (0, 0.458, 0.264, 0.014), (0.055, 0.478, 0.254, 0.009)], 0x24103C, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("fangs", [horn([(s * 0.030, 0.472, 0.266), (s * 0.028, 0.440, 0.274), (s * 0.024, 0.415, 0.268)], 0.016, 0xF4E8EC, sides=4) for s in (-1, 1)], mat="ceramic", rough=0)
    # top hat, a little to the side
    h = lambda m: m.turn(0, 0, -0.16, about=(0, 0.78, 0.05))
    c.add("hat", h(turned([(0.215, 0.0), (0.222, 0.018), (0.140, 0.032), (0.128, 0.20), (0.150, 0.235), (0.10, 0.240)], (0.0, 0.775, 0.045), color=[(0, dark(HAT)), (0.3, HAT), (1, 0xB04A78)], sides=9)), mat="painted", rough=0.05); c.add("band", h(turned([(0.140, 0.036), (0.146, 0.040), (0.142, 0.088), (0.134, 0.090)], (0.0, 0.775, 0.045), color=0xF0C070, sides=9)), mat="painted", rough=0.03)
    for s in (-1, 1):
        for i, (rz, out, z, up) in enumerate(((0.05, 0.44, 0.20, 0.72), (-0.05, 0.50, -0.10, 0.80), (-0.13, 0.44, -0.42, 0.76))):
            c.add(f"leg {s} {i}", block([(s * 0.17, 0.54, rz, 0.052), (s * (out * 0.62), up, (rz + z) / 2, 0.050), (s * out, 0.36, z, 0.036), (s * (out + 0.07), 0.004, z * 1.12, 0.008)], [(0, COAT), (0.4, PLUM), (0.7, COAT), (1, 0xD88AB8)], up=(0, 0, 1), sides=5), mat="hide")
    # the front pair holds a wooden cross
    H = dict(follow=((0, 0.55, 0.2), 0.7, 0.07)); K = vec([0.0, 0.590, 0.560])
    for s in (-1, 1): c.add(f"hand {s}", block([(s * 0.165, 0.480, 0.150, 0.048), (s * 0.345, 0.480, 0.330, 0.046), (s * 0.260, 0.570, 0.500, 0.034), (s * 0.170, 0.600, 0.560, 0.018)], [(0, COAT), (0.6, PLUM), (1, 0xD88AB8)], up=(0, 0, 1), sides=5), mat="hide", **H)
    c.add("cross", box(K, (0.440, 0.034, 0.046), [(0, dark(WOOD)), (1, WOOD)]), box(K + (0, 0.012, 0), (0.046, 0.034, 0.270), [(0, dark(WOOD)), (1, WOOD)]), mat="painted", rough=0.04, **H)
    P = K + (0, -0.415, 0.02); line = lambda a, b: block([(*a, 0.0055), (*b, 0.0055)], 0xF0E0E8, up=(0, 0, 1), sides=3, cap=(0, 0))
    c.add("strings", [line(K + (s * 0.200, 0, 0), P + (s * 0.150, 0.215 + 0.050 * s, 0.03)) for s in (-1, 1)], line(K + (0, 0, 0.11), P + (0, 0.305, 0.02)), line(K + (0.0, 0, -0.11), P + (0, 0.29, -0.03)), mat="painted", rough=0, **H)
    # the puppet: a wooden robot with a wind-up key for a hat
    D = dict(follow=(tuple(K), 0.7, 0.20), phase=0.2)
    c.add("puppet", turned([(0.050, 0.0), (0.076, 0.015), (0.062, 0.115), (0.030, 0.125)], P, color=[(0, 0x3E8A98), (1, 0x6AC0C0)], sides=7), rock(P + (0, 0.215, 0), (0.185, 0.165, 0.165), [(0, 0xC89068), (0.6, WOOD), (1, 0xF0CCA0)], seed=3, n=16), mat="painted", rough=0.04, **D)
    c.add("puppet eyes", [ball(P + (s * 0.038, 0.222, 0.083), (0.034, 0.044, 0.018), 0x1A1030, n=7) for s in (-1, 1)], block([(*(P + (-0.024, 0.180, 0.084)), 0.005), (*(P + (0, 0.172, 0.086)), 0.007), (*(P + (0.024, 0.180, 0.084)), 0.005)], 0xA03048, up=(0, 0, 1), sides=4), mat="ceramic", rough=0, **D)
    for s in (-1, 1): c.add(f"puppet arm {s}", block([(*(P + (s * 0.055, 0.105, 0)), 0.018), (*(P + (s * 0.115, 0.130, 0.02)), 0.017), (*(P + (s * 0.150, 0.215 + 0.05 * s, 0.03)), 0.020)], WOOD, up=(0, 0, 1), sides=5), block([(*(P + (s * 0.032, 0.015, 0)), 0.020), (*(P + (s * 0.060, -0.080, 0.03 + 0.02 * s)), 0.017), (*(P + (s * 0.055, -0.170, 0.02 - 0.03 * s)), 0.024)], WOOD, up=(0, 0, 1), sides=5), mat="painted", rough=0.04, **D)
