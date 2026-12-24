"""Revolving Door: the café's own. Some guests come in on one moon and leave on the other."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; W = [(0, 0x5A2430), (0.5, 0xB85A3E), (1, 0xF09A60)]; G = [(0, 0xA86A2C), (0.5, 0xF4B850), (1, 0xFFF0B0)]
    for y, k in ((0.0, 0), (1.06, 1)): c.add(f"drum {k}", turned([(0.56, y), (0.60, y + 0.02), (0.60, y + 0.10), (0.56, y + 0.12)], color=W, sides=14), turned([(0.602, y + 0.045), (0.615, y + 0.05), (0.615, y + 0.075), (0.602, y + 0.08)], color=0xFFD070, sides=14), mat="hide", rough=0.01)
    c.add("roof", turned([(0.54, 1.18), (0.40, 1.25), (0.10, 1.30), (0.05, 1.36)], color=[(0, 0x7A2E3A), (0.6, 0xE0684A), (1, 0xFFD070)], sides=14), mat="hide", rough=0.01)
    # four wings around a brass post: frames with a dark or a bright world in each
    c.add("post", block([(0, 0.10, 0, 0.045), (0, 1.08, 0, 0.045)], G, up=(0, 0, 1), sides=8), mat="metal", rough=0)
    for i in range(4):
        a = 0.42 + i * TAU / 4; d = vec([np.sin(a), 0, np.cos(a)]); P = lambda r, y: tuple(d * r + (0, y, 0)); n = np.cross(d, [0, 1, 0])
        c.add(f"frame {i}", [block([(*P(r0, y0), 0.030), (*P(r1, y1), 0.030)], G, up=tuple(n), sides=5, cap=(0.1, 0.1)) for r0, y0, r1, y1 in ((0.07, 0.17, 0.52, 0.17), (0.07, 1.02, 0.52, 1.02), (0.52, 0.17, 0.52, 1.02), (0.07, 0.17, 0.07, 1.02), (0.07, 0.42, 0.52, 0.42))], mat="metal", rough=0)
        c.add(f"panel {i}", sheet([P(0.08, 0.18), P(0.51, 0.18), P(0.51, 0.41), P(0.08, 0.41)], W, 0.03), mat="hide", rough=0); col = ((0x3A2A9A, 0x7AC8FF), (0x8A2A7A, 0xFFB0D8))[i % 2]; c.add(f"pane {i}", sheet([P(0.08, 0.43), P(0.51, 0.43), P(0.51, 1.01), P(0.08, 1.01)], [(0, col[0]), (1, col[1])], 0.014), mat="glow", glow=0.22, rough=0)
        c.add(f"bar {i}", block([(*(vec(P(0.17, 0.62)) + n * 0.05), 0.018), (*(vec(P(0.43, 0.62)) + n * 0.05), 0.018)], 0xFFE8A0, sides=5), mat="metal", rough=0)
    # one who's on the way in, seen from the front
    c.add("guest", stone([(0.11, 0.0), (0.15, 0.10), (0.145, 0.24), (0.08, 0.34)], (0.12, 0.12, 0.33), color=[(0, 0x3A8A7A), (0.5, 0x6AD0B0), (1, 0xD0FFE8)], cuts=18, seed=3), [horn([(0.12 + s * 0.05, 0.44, 0.33), (0.12 + s * 0.09, 0.54, 0.33)], 0.022, 0x6AD0B0, tip=0xFFD070) for s in (-1, 1)], mat="hide", rough=0); c.add("eyes", [ball((0.12 + s * 0.055, 0.335, 0.462), (0.045, 0.060, 0.03), INK, n=8) for s in (-1, 1)], mat="ceramic", rough=0); c.add("sparks", [ball((0.13 + s * 0.055, 0.350, 0.477), 0.017, 0xFFFFFF, n=6) for s in (-1, 1)], mat="eye", glow=0.6)
    c.add("bag", box((0.30, 0.19, 0.44), (0.14, 0.13, 0.08), [(0, 0x7A3A2A), (1, 0xE0905A)]), ring((0.30, 0.265, 0.44), 0.035, 0.010, 0xFFD070, n=7), mat="hide", rough=0)
    # which way it turns
    c.add("turn", block([(np.sin(a) * 0.76, 0.05, np.cos(a) * 0.76, 0.030, 0.022) for a in np.linspace(-1.1, 0.75, 9)], [(0, 0xF0803A), (1, 0xFFE08A)], sides=5), mat="glow", glow=0.45, rough=0); e = vec([np.sin(0.75) * 0.76, 0.05, np.cos(0.75) * 0.76]); d = unit(vec([np.cos(0.75), 0, -np.sin(0.75)])); x = unit(np.cross(d, [0, 1, 0])); c.add("head", sheet([e + d * 0.17, e + x * 0.10, e - x * 0.10], 0xFFE08A, 0.05), mat="glow", glow=0.45, rough=0)
