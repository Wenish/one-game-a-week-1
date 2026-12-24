"""Night Owl: up way too late, in its nightcap, on its fourth coffee."""
from kit.anatomy import *

FUR, WING, BONE, CAP = 0x5A4694, 0x3C3078, 0xE0CEDC, 0xB84A86

def build(c):
    c.add("body", stone([(0.150, 0.0), (0.265, 0.10), (0.310, 0.28), (0.290, 0.46), (0.220, 0.62)], (0, 0.085, -0.02), color=[(0, dark(FUR)), (0.5, FUR), (1, FUR)], cuts=24, wide=(1.0, 0.88), seed=2), mat="hide", rough=0)
    # chest in rows of broad pale feathers
    for k, (y, r, xs) in enumerate(((0.30, 0.245, (-0.13, 0.0, 0.13)), (0.41, 0.250, (-0.075, 0.075)), (0.53, 0.232, (-0.13, 0.0, 0.13)))):
        c.add(f"chest {k}", [plate([(x, y + 0.13, r - abs(x) * 0.35 + 0.012 * k), (x, y + 0.05, r + 0.028 - abs(x) * 0.35 + 0.012 * k), (x, y - 0.07, r + 0.018 - abs(x) * 0.35 + 0.012 * k)], 0.088, 0.026, [(0, 0xA088B8), (0.5, BONE), (1, 0xB49CC4)], face=(x * 1.5, 0, 1), outline="scale") for x in xs], mat="painted", rough=0.08)
    head = ((0, 0.72, 0), 0.5, 0.05)
    c.add("head", stone([(0.200, -0.17), (0.290, -0.06), (0.310, 0.05), (0.255, 0.17), (0.14, 0.23)], (0, 0.845, 0.01), color=[(0, dark(FUR)), (0.4, FUR), (1, 0x7460B0)], cuts=22, wide=(1.06, 0.86), seed=8, flats=[((s * 0.13, 0.02, 0.232), (s * 0.25, 0.02, 1)) for s in (-1, 1)]), mat="hide", rough=0, follow=head)
    # huge tired eyes in pale discs; the lids hang straight, it's only sleepy
    for s in (-1, 1):
        a = unit(vec([s * 0.25, 0.02, 1])); p = vec([s * 0.128, 0.868, 0.228])
        c.add(f"disc {s}", turned([(0.150, -0.03), (0.152, 0.018), (0.118, 0.034), (0.095, 0.022)], p, a, [(0, 0xA088B8), (0.4, BONE), (1, 0x8A70AC)], sides=9), mat="painted", rough=0.08, follow=head)
        c.add(f"eye {s}", ball(p + a * 0.020, (0.190, 0.190, 0.095), [(0, 0xE89A30), (0.5, 0xFFC850), (1, 0xFFE8A0)], turn=(0, s * 0.245, 0), n=10), mat="eye", glow=0.30, follow=head)
        c.add(f"pupil {s}", ball(p + a * 0.064 + (-s * 0.012, -0.012, 0), (0.072, 0.080, 0.030), 0x160E28, turn=(0, s * 0.245, 0), n=8), mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=head)
        c.add(f"lid {s}", ball(p + a * 0.026 + (0, 0.056, 0), (0.206, 0.104, 0.112), [(0, 0x6A54A4), (1, 0x8A74C0)], turn=(0, s * 0.245, 0), n=8), mat="hide", rough=0.03, follow=head)
        c.add(f"ear {s}", plate([(s * 0.195, 0.975, 0.08), (s * 0.275, 1.045, 0.07), (s * 0.330, 1.150, 0.03)], 0.068, 0.034, [(0, FUR), (1, 0x8A74C0)], face=(s * 0.2, 0, 1), outline="blade"), mat="hide", follow=head)
        # wings folded, the left one holds the coffee
        w = s * 0.288
        c.add(f"wing {s}", [plate([(w * 0.94, 0.640, 0.02 - 0.06 * k), (w * 1.22, 0.45 - 0.03 * k, 0.03 - 0.09 * k), (w * 1.08, 0.20 - 0.02 * k, -0.02 - 0.14 * k)], 0.120, 0.030, [(0, 0x5A4694), (0.6, WING), (1, 0x7A60B8)], face=(s, 0.1, 0.35 - 0.5 * k), outline="leaf") for k in (0, 1, 2)], mat="painted", rough=0.06, follow=((w, 0.64, 0), 0.6, 0.08), phase=0.2 * s)
        c.add(f"foot {s}", [block([(s * 0.12, 0.055, 0.12, 0.030), (s * 0.12 + x, 0.050, 0.235, 0.034), (s * 0.12 + x * 1.5, 0.010, 0.315, 0.008)], [(0, 0xA05A38), (1, 0xE8B070)], sides=5) for x in (-0.055, 0.0, 0.055)], mat="ceramic")
    c.add("beak", block([(0, 0.830, 0.255, 0.046, 0.040), (0, 0.790, 0.315, 0.036, 0.038), (0, 0.725, 0.318, 0.006)], [(0, 0xC87A40), (1, 0xF0C080)], up=(0, 0, 1), sides=6), mat="ceramic", follow=head)
    c.add("hand", block([(0.300, 0.50, 0.08, 0.070, 0.060), (0.335, 0.41, 0.20, 0.062, 0.050), (0.265, 0.395, 0.325, 0.030)], [(0, WING), (1, 0x7A60B8)], up=(0, 1, 0), sides=6), mat="painted", follow=((0.3, 0.55, 0), 0.5, 0.05))
    cup(c, (0.205, 0.325, 0.370), 0.088, 0.150, 0xE07A4A, sides=8, handle=1, drink=0x5A2C1C, foot=0.8, follow=((0.3, 0.55, 0), 0.5, 0.05))
    # nightcap: it flops over
    cap = ((0, 1.03, 0), 0.4, 0.22)
    c.add("cap", block([(0, 1.020, -0.02, 0.196, 0.178), (-0.015, 1.120, -0.030, 0.150, 0.135), (-0.075, 1.225, -0.045, 0.098, 0.090), (-0.190, 1.255, -0.040, 0.066, 0.062), (-0.300, 1.170, -0.020, 0.040), (-0.340, 1.060, 0.0, 0.028)], [(0, dark(CAP)), (0.3, CAP), (0.7, 0xD0689C), (1, CAP)], up=(0, 0, 1), sides=8, cap=(0, 0)), mat="hide", follow=cap)
    c.add("cuff", turned([(0.190, -0.035), (0.225, -0.020), (0.225, 0.030), (0.180, 0.045)], (0, 1.020, -0.02), (0, 1, 0), [(0, 0xB8A0C0), (1, 0xF4E8EC)], sides=10, wide=(1, 0.9)), rock((-0.345, 1.015, 0.004), 0.125, 0xF4E8EC, seed=4, n=14), mat="hide", rough=0.06, follow=cap)
