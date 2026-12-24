"""Deathskull: a black head with everything on it drawn in strokes of bone, after the painting by wenish. Only the way it's cut and painted is ours."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; BONE = [(0, 0x9A8AA4), (0.5, 0xD8CCD8), (1, 0xF8F0F0)]; BLACK = [(0, 0x0E0818), (0.6, 0x1E1430), (1, 0x3A2A52)]
    X = lambda x: (x - 745) / 345; Y = lambda y: 1.10 - (y - 35) / 345
    # how far the face curves back from its middle
    Z = lambda x, y: 0.335 * np.sqrt(np.clip(1 - (X(x) / 0.52) ** 2, 0.10, 1)) * np.sqrt(np.clip(1 - ((Y(y) - 0.60) / 0.74) ** 2, 0.2, 1))
    at = lambda x, y, d=0.0: (X(x), Y(y), Z(x, y) + d)
    c.add("head", stone([(0.20, -0.47), (0.31, -0.40), (0.375, -0.20), (0.40, 0.10), (0.36, 0.34), (0.20, 0.49)], (0, 0.60, -0.02), (0, 1, 0), BLACK, cuts=34, wide=(1.0, 0.84), seed=13, uneven=0.05, flats=[((0, 0, 0.315), (0, 0.05, 1))]), mat="hide", rough=0)
    # the thick rim of bone all around, with the bite out of its left cheek
    rim = [(735, 44, 15), (800, 56, 15), (848, 92, 14), (878, 150, 13), (872, 215, 13), (880, 262, 15), (860, 298, 17), (836, 312, 13), (842, 336, 16), (812, 362, 15), (755, 374, 15), (690, 366, 16), (640, 345, 20), (622, 312, 18), (608, 270, 11), (612, 215, 12), (606, 165, 12), (616, 112, 13), (662, 62, 14), (735, 44, 15)]
    c.add("rim", block([(X(x), Y(y), 0.10 + 0.10 * (1 - (X(x) / 0.45) ** 2), w * 1.25 / 345, 0.150) for x, y, w in rim], BONE, up=(0, 0, 1), sides=6, cap=(0, 0)), mat="hide", rough=0.10)
    stroke = lambda pts, w=0.0165, d=0.012: block([(*at(x, y, d), w, 0.022) for x, y in pts], BONE, up=(0, 0, 1), sides=5, cap=(0.4, 0.4))
    c.add("cracks", [stroke(p) for p in (((727, 52), (732, 85), (700, 103), (665, 96), (650, 82)), ((732, 85), (768, 101)), ((665, 96), (658, 124)), ((612, 134), (636, 143), (660, 134)), ((636, 143), (640, 157)), ((820, 66), (798, 98), (804, 108), (798, 122)), ((612, 280), (658, 297)))], mat="hide", rough=0.05)
    c.add("brow strokes", [stroke(p, 0.020) for p in (((690, 131), (702, 152), (708, 179)), ((768, 139), (754, 160), (749, 182)))], mat="hide", rough=0.05)
    c.add("ribs of the nose", [stroke(((x0, y), (735, y - 9), (x1, y)), 0.013) for x0, x1, y in ((720, 748, 206), (720, 750, 221), (717, 752, 238), (717, 752, 256), (718, 752, 275), (716, 756, 288))], mat="hide", rough=0.04)
    for s, x, y in ((-1, 680, 222), (1, 783, 214)):
        n = 12; c.add(f"socket {s}", ball(at(x, y, -0.015), (0.115, 0.27, 0.05), 0x07040E, n=9), mat="hide", rough=0, finish=dict(edge=0)); c.add(f"eye frame {s}", block([(*at(x + np.sin(a) * 23, y - np.cos(a) * 50, 0.010), 0.013, 0.022) for a in np.linspace(0, TAU, n + 1)], BONE, up=(0, 0, 1), sides=5, cap=(0, 0)), mat="hide", rough=0.04)
        c.add(f"lid {s}", block([(*at(x - 19, y - 24, 0.012), 0.022, 0.03), (*at(x, y - 33, 0.020), 0.040, 0.04), (*at(x + 19, y - 24, 0.012), 0.022, 0.03)], BONE, up=(0, 0, 1), sides=6), mat="hide", rough=0.04)
        c.add(f"eye {s}", ball(at(x + 2, y + 5, 0.020), (0.105, 0.105, 0.09), 0xF4ECF4, n=9), mat="ceramic", rough=0); c.add(f"pupil {s}", ball(at(x + 2, y + 5, 0.052), (0.060, 0.060, 0.045), 0x140A1C, n=8), mat="ceramic", rough=0); c.add(f"spark {s}", ball(at(x + 2, y + 5, 0.070), (0.034, 0.034, 0.024), 0xFF9A30, n=7), mat="eye", glow=0.9)
    c.add("lip", stroke(((687, 296), (690, 307), (745, 308), (800, 307), (803, 291)), 0.0165), mat="hide", rough=0.05)
    c.add("gums", box((X(742), Y(334), 0.262), (0.36, 0.145, 0.06), 0x07040E), mat="hide", rough=0); c.add("teeth", [box((X(691 + 16.8 * i), Y(y), 0.300 - 0.010 * abs(i - 3.2)), (0.040, 0.054, 0.045), [(0, 0x8A7C92), (1, 0xCFC2D0)], turn=(0, (i - 3.2) * 0.05, 0), taper=0.92) for i in range(7) for y in (321, 345)], mat="hide", rough=0.05)
    # the neck, with its one stroke
    c.add("neck", block([(0.05, 0.16, 0.0, 0.13, 0.11), (0.06, 0.06, 0.0, 0.10, 0.09), (0.07, 0.0, 0.0, 0.075, 0.07)], BLACK, up=(0, 0, 1), sides=7), mat="hide", rough=0.06); c.add("neck stroke", block([(-0.03, 0.115, 0.115, 0.017), (-0.035, 0.045, 0.10, 0.015)], BONE, up=(0, 0, 1), sides=5), mat="hide")
