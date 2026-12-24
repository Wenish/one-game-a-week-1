"""Chronarch: a clockwork octopus who is also the clock. The hands on its face are its moustache, and it is never late."""
from kit.anatomy import *

BRASS, GOLD, BLUE, NIGHT, DIAL, TEAL, RED = 0xB8743A, 0xF0B464, 0x3454B4, 0x1E2258, 0xF4ECE0, 0x3CB0C4, 0xD0446C

def gear(at, axis, r, thick, teeth, color, hole=0.0):
    a = np.arange(teeth) * TAU / teeth; y = unit(axis); x = unit(np.cross(y, [0.1, 1, 0.2])); z = np.cross(x, y); o = vec(at)
    return [turned([(r * 0.82, -thick / 2), (r * 0.82, thick / 2)], at, axis, color, sides=teeth)] + [block([(*(o + (x * np.cos(t) + z * np.sin(t)) * r * 0.74), r * 0.17, thick * 0.55), (*(o + (x * np.cos(t) + z * np.sin(t)) * r * 1.04), r * 0.11, thick * 0.5)], color, up=tuple(y), sides=4, cap=(0, 0)) for t in a]

def build(c):
    c.slant = 0.7; O = vec([0, 0.86, 0.0]); up = dict(follow=((0, 0.45, 0), 1.2, 0.025))
    # the case: a thick round clock, blue behind, brass in front
    ax = unit(vec([0, 0.10, 1])); at = lambda z: tuple(O + ax * z)
    c.add("case", turned([(0.17, -0.235), (0.285, -0.170), (0.335, -0.05), (0.335, 0.10), (0.310, 0.13)], O, ax, [(0, NIGHT), (0.5, BLUE), (1, 0x5C80E0)], sides=12), mat="ceramic", rough=0.03, **up)
    c.add("bezel", turned([(0.325, 0.085), (0.362, 0.100), (0.362, 0.160), (0.322, 0.178), (0.292, 0.155)], O, ax, [(0, dark(BRASS)), (0.4, BRASS), (0.7, GOLD), (1, BRASS)], sides=12), mat="metal", rough=0.02, **up)
    c.add("dial", turned([(0.298, 0.140), (0.296, 0.158), (0.01, 0.164)], O, ax, [(0, 0xC8B8B8), (0.2, DIAL), (1, 0xFFFBF2)], sides=12), mat="painted", rough=0, finish=dict(loose=0.25, light=0.8), **up)
    side, high = vec([1, 0, 0]), unit(np.cross(ax, [1, 0, 0])); on = lambda x, y, z=0.166: O + side * x + high * y + ax * z
    for i in range(12): t = i * TAU / 12; k = 0.052 if i % 3 == 0 else 0.030; p0, p1 = on(np.sin(t) * 0.268, np.cos(t) * 0.268), on(np.sin(t) * (0.268 - k), np.cos(t) * (0.268 - k)); c.add(f"hour {i}", block([(*p0, 0.012, 0.007), (*p1, 0.010, 0.007)], RED if i == 0 else NIGHT, up=tuple(ax), sides=4, cap=(0, 0)), mat="painted", rough=0, **up)
    # a face on the face
    for s in (-1, 1):
        c.add(f"eye {s}", ball(on(s * 0.108, 0.060), (0.098, 0.128, 0.060), INK, turn=(-0.10, s * 0.10, 0), n=9), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25), **up); c.add(f"spark {s}", ball(on(s * 0.108 + 0.018, 0.092, 0.194), (0.032, 0.038, 0.016), 0xF4F0FF, n=6), mat="eye", glow=0.6, **up)
    for s, l, w in ((-1, 0.215, 0.026), (1, 0.165, 0.034)): c.add(f"hand {s}", plate([on(0, -0.048, 0.180), on(s * l * 0.5, -0.085, 0.186), on(s * l, -0.010 - 0.03 * (s > 0), 0.180)], w, 0.018, [(0, NIGHT), (1, BLUE)], face=tuple(ax), outline=[(0, 0.6), (0.4, 1), (0.75, 0.6), (1, 0.05)]), mat="metal", rough=0.02, **up)
    c.add("pin", ball(on(0, -0.045, 0.186), (0.062, 0.062, 0.045), [(0, BRASS), (1, GOLD)], n=8), mat="metal", rough=0, **up)
    # two bells and a hammer, the key at the side, and gears where its ears would be
    for s in (-1, 1):
        n = unit(vec([s * 0.62, 1, 0])); c.add(f"bell {s}", turned([(0.024, -0.05), (0.024, 0.010), (0.138, 0.020), (0.128, 0.070), (0.080, 0.112), (0.022, 0.128), (0.020, 0.155)], O + n * 0.375, n, [(0, BRASS), (0.2, dark(BRASS)), (0.45, GOLD), (0.8, 0xFFE0A0), (1, BRASS)], sides=10), mat="metal", rough=0.02, **up)
    c.add("hammer", block([(0, 1.18, 0, 0.018), (0, 1.32, 0, 0.018)], BRASS, up=(0, 0, 1), sides=5), ball((0, 1.335, 0), (0.090, 0.066, 0.066), RED, n=7), mat="metal", rough=0, **up)
    c.add("gears", gear(O + (0.355, -0.115, -0.03), (1, -0.3, 0.12), 0.115, 0.040, 8, [(0, BRASS), (1, GOLD)]), gear(O + (-0.355, -0.115, -0.03), (-1, -0.3, 0.12), 0.115, 0.040, 8, [(0, BRASS), (1, GOLD)]), mat="metal", rough=0, **up)
    # skirt, and eight arms in links of blue and brass
    c.add("skirt", turned([(0.120, 0.375), (0.200, 0.420), (0.215, 0.520), (0.150, 0.600)], color=[(0, NIGHT), (0.5, BLUE), (1, 0x5C80E0)], sides=10), mat="ceramic", rough=0.03)
    for i in range(8):
        a = i * TAU / 8 + TAU / 16; d = vec([np.sin(a), 0, np.cos(a)]); lift = 0.05 if i % 2 else 0.0; o = 0.05 * (1 if i % 2 else -1)
        p = [d * 0.13 + (0, 0.450, 0), d * 0.275 + (0, 0.470 + lift, 0), d * 0.395 + (0, 0.310 + lift, 0), d * 0.420 + (0, 0.130, 0), d * 0.500 + (0, 0.040, 0), d * 0.600 + vec([d[2], 0, -d[0]]) * o + (0, 0.050, 0)]; w = [0.062, 0.060, 0.052, 0.044, 0.036, 0.022]
        sway = dict(follow=(tuple(p[0]), 0.7, 0.05), phase=i / 8); c.add(f"arm {i}", block([(*q, r) for q, r in zip(p, w)], [(0, NIGHT), (0.4, BLUE), (0.8, 0x5C80E0), (1, TEAL)], up=(0, 1, 0) if abs(d[2]) < 0.3 else (0, 0.2, 1), sides=6, cap=(0.2, 0.4)), mat="ceramic", rough=0.03, **sway)
        c.add(f"joints {i}", [ball(p[k], w[k] * 2.7, [(0, dark(BRASS)), (0.5, BRASS), (1, GOLD)], n=7) for k in (1, 2, 3)], mat="metal", rough=0, **sway)
    c.mark("case", [(-0.24, 1.10, 0.05), (-0.31, 0.98, 0.05)], 0.016, 0xBCD4FF, 0.8)
