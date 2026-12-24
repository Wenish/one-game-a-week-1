"""Bookworm: it has eaten its way through two spellbooks, and it remembers every word. Glasses, because it reads at night."""
from kit.anatomy import *

PINK, PLUM, COVER, PAGES, GOLD = 0xD87AD0, 0x7A3A9A, 0x5A2E9A, 0xF4E4CC, 0xE8B050

def tome(c, name, y, high, wide, deep, turn, color):
    T = lambda m: m.turn(0, turn, 0); h = high
    c.add(f"{name} pages", T(box((0.012, y + h / 2, 0), (wide - 0.05, h - 0.06, deep - 0.05), [(0, 0xC8A888), (0.5, PAGES), (1, 0xFFF6E4)])), mat="painted", rough=0)
    c.add(f"{name} lines", [T(box((0.012, y + 0.03 + (h - 0.06) * k, 0), (wide - 0.044, 0.007, deep - 0.044), 0xC09A84)) for k in (0.25, 0.5, 0.75)], mat="painted", rough=0)
    c.add(f"{name} cover", T(box((0, y + 0.018, 0), (wide, 0.036, deep), [(0, dark(color)), (1, color)])), T(box((0, y + h - 0.018, 0), (wide, 0.036, deep), [(0, color), (1, light(color, 0.35))])), T(block([(-wide / 2, y + h / 2, -deep / 2, 0.030, h / 2), (-wide / 2, y + h / 2, deep / 2, 0.030, h / 2)], [(0, dark(color)), (0.5, color), (1, dark(color))], sides=6, cap=(0, 0))), mat="hide", rough=0.01)
    c.add(f"{name} corners", [T(box((x * (wide / 2 - 0.045), y + h - 0.016, z * (deep / 2 - 0.045)), (0.10, 0.044, 0.10), GOLD)) for x in (1,) for z in (-1, 1)], mat="metal", rough=0)

def build(c):
    tome(c, "low", 0.0, 0.200, 0.900, 0.660, 0.12, 0x2E3E8E); tome(c, "high", 0.200, 0.190, 0.780, 0.580, -0.14, COVER)
    # the hole it came out of, with crumbs of page around it
    c.add("hole", turned([(0.200, 0.388), (0.185, 0.408), (0.150, 0.398)], (-0.10, 0, -0.04), color=[(0, PAGES), (0.6, 0xFFF6E4), (1, 0x2A1238)], sides=9), mat="painted", rough=0.12)
    c.add("crumbs", [box((x, 0.402, z), (s, 0.014, s * 0.7), 0xFFF6E4, turn=(0, x * 9, 0)) for x, z, s in ((0.175, 0.13, 0.06), (0.245, 0.02, 0.045), (0.10, 0.205, 0.045), (0.21, -0.14, 0.05))], mat="painted", rough=0.05)
    # the worm: fat rings, darker where they meet
    path = spline([(-0.10, 0.36, -0.04), (-0.175, 0.530, -0.030), (-0.120, 0.700, 0.0), (0.0, 0.840, 0.040), (0.045, 0.960, 0.095)], 7); f = lambda i: dict(follow=((-0.1, 0.4, 0), 0.8, 0.12), phase=0.05 * i)
    for i, p in enumerate(path[:-1]):
        a = unit(path[i + 1] - p); r = 0.150 + 0.012 * (i % 2); C = [(0, PLUM), (0.4, PINK if i % 2 else 0xC468C8), (1, 0xF0A8E4)]
        c.add(f"ring {i}", turned([(r * 0.72, -0.080), (r, -0.034), (r, 0.034), (r * 0.72, 0.080)], p, axis=a, color=C, sides=9), mat="hide", rough=0.03, **f(i))
    c.add("tail", turned([(0.105, 0.0), (0.085, 0.05), (0.035, 0.12)], (0.415, 0.100, 0.06), axis=(1, 0.25, 0.1), color=[(0, PLUM), (1, PINK)], sides=8), mat="hide", rough=0.03)
    # head, glasses and a little hat of graduation
    g = f(6); h = vec([0.060, 1.000, 0.130])
    c.add("head", stone([(0.12, -0.19), (0.215, -0.08), (0.225, 0.04), (0.150, 0.16), (0.07, 0.19)], h, (0, 1, 0.08), [(0, PLUM), (0.35, PINK), (1, 0xF4B8E8)], cuts=24, seed=9, wide=(1.05, 0.95), flats=[((s * 0.10, 0.0, 0.18), (s * 0.25, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0, **g)
    for s in (-1, 1):
        e = h + (s * 0.108, 0.012, 0.212); d = (s * 0.22, 0.05, 1)
        c.add(f"white {s}", ball(e - (0, 0, 0.012), (0.158, 0.165, 0.040), [(0, 0xD8E8FF), (1, 0xFFFFFF)], turn=(-0.05, s * 0.22, 0), n=10), mat="ceramic", rough=0, **g); c.add(f"pupil {s}", ball(e + (-s * 0.016, -0.006, 0.010), (0.082, 0.100, 0.036), INK, turn=(-0.05, s * 0.22, 0), n=8), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0), **g); c.add(f"spark {s}", ball(e + (-s * 0.016 + 0.018, 0.020, 0.028), (0.028, 0.032, 0.014), 0xFFFFFF, n=6), mat="eye", glow=0.6, **g)
        c.add(f"frame {s}", ring(e + (0, 0, 0.010), 0.100, 0.017, [(0, GOLD), (0.5, 0xFFE09A), (1, GOLD)], face=d, n=10), block([(*(e + (s * 0.100, 0.010, 0)), 0.013), (*(h + (s * 0.225, 0.030, 0.02)), 0.012)], GOLD, sides=5), mat="metal", rough=0, **g)
    c.add("bridge", block([(*(h + (-0.026, 0.028, 0.238)), 0.013), (*(h + (0.026, 0.028, 0.238)), 0.013)], GOLD, sides=5), mat="metal", rough=0, **g)
    c.add("smile", block([(*(h + (-0.055, -0.100, 0.200)), 0.010), (*(h + (0, -0.118, 0.212)), 0.012), (*(h + (0.055, -0.100, 0.200)), 0.010)], 0x4A1450, up=(0, 0, 1), sides=5), mat="ceramic", rough=0, **g)
    c.add("cap", turned([(0.135, 0.125), (0.150, 0.200), (0.120, 0.225)], h, color=[(0, 0x241848), (1, 0x4A3A8E)], sides=8), box(h + (0, 0.238, -0.01), (0.400, 0.030, 0.400), [(0, 0x241848), (1, 0x5A48A8)], turn=(0.08, 0.6, 0.05)), mat="hide", rough=0.01, **g)
    c.add("tassel", block([(*(h + (0.0, 0.258, 0)), 0.012), (*(h + (0.190, 0.250, 0.085)), 0.011), (*(h + (0.215, 0.120, 0.095)), 0.013)], GOLD, up=(0, 0, 1), sides=5), block([(*(h + (0.215, 0.130, 0.095)), 0.018), (*(h + (0.220, 0.045, 0.098)), 0.032)], [(0, 0xFFE09A), (1, GOLD)], up=(0, 0, 1), sides=6), ball(h + (0, 0.262, 0), 0.045, GOLD, n=6), mat="painted", rough=0, follow=(tuple(h + (0.19, 0.25, 0.08)), 0.2, 0.2))
    c.mark("high cover", [(0.05, 0.392, 0.23), (0.18, 0.392, 0.22), (0.30, 0.392, 0.18)], 0.012, 0xD8C0FF, 0.7)
