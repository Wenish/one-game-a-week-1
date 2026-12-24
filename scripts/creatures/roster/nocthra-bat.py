"""Juicebox Bat: it drinks other people's strength with a straw, and is a juice box itself."""
from kit.anatomy import *

BOX, BAND, CREAM, SKIN, NIGHT = 0xA83A72, 0xE8785A, 0xF0DCD4, 0x7A5AB0, 0x3C2C6C

def build(c):
    c.add("carton", box((0, 0.475, 0), (0.46, 0.52, 0.34), [(0, dark(BOX)), (0.5, BOX), (1, 0xC4508A)]), mat="painted", rough=0.02, fine=0.02)
    c.add("gable", block([(0, 0.728, 0, 0.330, 0.245), (0, 0.880, 0, 0.330, 0.036)], [(0, 0xC4508A), (1, 0xD878A4)], up=(0, 0, 1), sides=4, cap=(0, 0)), box((0, 0.905, 0), (0.450, 0.100, 0.036), [(0, BAND), (1, 0xF4A080)]), mat="painted", rough=0.02)
    c.add("band", box((0, 0.300, 0), (0.478, 0.100, 0.358), [(0, dark(BAND)), (0.5, BAND)]), mat="painted", rough=0.02)
    # its face is the label
    c.add("label", plate([(0, 0.715, 0.172), (0, 0.54, 0.176), (0, 0.365, 0.172)], 0.200, 0.020, [(0, CREAM), (1, 0xD8B8C0)], outline=[(0, 0.6), (0.2, 1), (0.8, 1), (1, 0.6)], ridge=0.2), mat="painted", rough=0.03)
    eyes(c, (0.092, 0.590, 0.192), 0.100, out=0.05, up=0.02, tall=1.2)
    c.add("mouth", block([(-0.075, 0.485, 0.192, 0.012, 0.010), (0, 0.462, 0.196, 0.022, 0.012), (0.075, 0.485, 0.192, 0.012, 0.010)], 0x4A1238, up=(0, 0, 1), sides=6), mat="ceramic", rough=0)
    c.add("fangs", [horn([(s * 0.046, 0.476, 0.202), (s * 0.044, 0.445, 0.207), (s * 0.042, 0.415, 0.204)], 0.020, 0xF8F0F0, sides=4) for s in (-1, 1)], mat="ceramic", rough=0)
    c.add("cheeks", [ball((s * 0.150, 0.520, 0.184), (0.060, 0.036, 0.016), 0xF08C98, n=8) for s in (-1, 1)], mat="painted", rough=0)
    # straw with its bend
    st = ((0.12, 0.85, -0.02), 0.5, 0.10)
    c.add("straw", block([(0.130, 0.80, 0.060, 0.030), (0.130, 1.110, 0.070, 0.030)], CREAM, up=(0, 0, 1), sides=6, cap=(0, 0)), block([(0.130, 1.110, 0.070, 0.036), (0.150, 1.165, 0.085, 0.036)], BAND, up=(0, 0, 1), sides=6, cap=(0, 0)), block([(0.150, 1.165, 0.085, 0.030), (0.290, 1.260, 0.165, 0.030)], [(0, CREAM), (1, 0xF4A080)], up=(0, 1, 0), sides=6, cap=(0, 0)), mat="ceramic", rough=0.02, follow=st)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.165, 0.80, 0.03), (s * 0.270, 1.065, 0.0), 0.100, SKIN, inside=0xE88AA8, face=(s * 0.2, 0.05, 1), outline=[(0, 0.8), (0.35, 1), (1, 0.03)]), mat="hide", follow=((s * 0.16, 0.8, 0), 0.4, 0.05))
        # leather wings: a bent arm, long fingers and skin between them
        flap = dict(follow=((s * 0.2, 0.6, -0.05), 0.9, 0.26), phase=0.05 * s); sh, el, tip = vec([s * 0.20, 0.60, -0.06]), vec([s * 0.40, 0.90, -0.12]), vec([s * 0.80, 0.98, -0.20])
        ends = [tip, vec([s * 0.76, 0.60, -0.22]), vec([s * 0.56, 0.36, -0.20]), vec([s * 0.32, 0.30, -0.13])]
        skin = [plate([el, (el + (a + b) / 2) / 2 + (0, 0, 0.015), (a + b) / 2], np.linalg.norm(a - b) * 0.54, 0.018, [(0, 0x52408C), (0.6, SKIN), (1, 0xB080C8)], face=(0, 0.1, 1), outline=[(0, 0.10), (0.92, 1), (1, 0.82)], cup=0.1) for a, b in zip(ends[:-1], ends[1:])]
        c.add(f"wing {s}", skin, plate([sh, (sh + el) / 2 + (s * 0.05, -0.12, 0), ends[3] * 0.55 + el * 0.45], 0.12, 0.018, 0x52408C, face=(0, 0.1, 1), outline="slab"), mat="painted", **flap)
        c.add(f"arm {s}", block([(*sh, 0.044), (*el, 0.034), (*(tip + (s * 0.02, 0.0, 0)), 0.012)], [(0, NIGHT), (1, 0x7A5AB0)], up=(0, 0, 1), sides=5), [block([(*el, 0.022), (*(el * 0.4 + e * 0.6 + (0, 0.02, 0.02)), 0.017), (*(e * 1.02), 0.006)], [(0, NIGHT), (1, 0x7A5AB0)], up=(0, 0, 1), sides=4) for e in ends[1:3]], horn([el, el + (s * -0.01, 0.06, 0.03), el + (s * 0.03, 0.115, 0.03)], 0.026, CREAM), mat="hide", **flap)
        c.add(f"foot {s}", block([(s * 0.11, 0.235, 0.02, 0.042), (s * 0.115, 0.06, 0.03, 0.034)], NIGHT, up=(0, 0, 1), sides=6, cap=(0, 0)), block([(s * 0.115, 0.038, -0.01, 0.052, 0.036), (s * 0.120, 0.040, 0.130, 0.066, 0.038)], [(0, NIGHT), (1, SKIN)], sides=6), mat="hide")
    c.mark("carton", [(-0.19, 0.70, 0.172), (-0.205, 0.55, 0.172), (-0.20, 0.42, 0.172)], 0.014, 0xF8B0C8, 0.7)
