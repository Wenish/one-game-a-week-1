"""Shell Game: under which cup is the star? You were watching the wrong hand."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; C = lambda a: [(0, dark(a)), (0.5, a), (1, light(a, 0.45))]
    c.add("table", turned([(0.70, 0.0), (0.74, 0.04), (0.74, 0.12), (0.70, 0.15)], color=[(0, 0x3A1E4A), (0.6, 0x8A4A78), (1, 0x6A2E8A)], sides=14, wide=(1, 0.66)), mat="hide", rough=0.01); c.add("felt", turned([(0.68, 0.148), (0.66, 0.165)], color=[(0, 0x5A2E9A), (1, 0x7A48C8)], sides=14, wide=(1, 0.66)), mat="painted", rough=0)
    # three cups upside down: one is lifted
    def goblet(name, x, y, z, col, lean): T = lambda m: m.turn(0, 0, lean, about=(x, y, z)); c.add(name, T(turned([(0.205, 0.0), (0.215, 0.02), (0.205, 0.06), (0.165, 0.30), (0.135, 0.37), (0.06, 0.39)], (x, y, z), color=C(col), sides=10)), mat="metal", rough=0.01, finish=dict(gloss=0.5)); c.add(f"{name} band", T(turned([(0.212, 0.055), (0.222, 0.07), (0.214, 0.105), (0.200, 0.11)], (x, y, z), color=0xFFD070, sides=10)), T(turned([(0.175, 0.255), (0.186, 0.265), (0.180, 0.29), (0.168, 0.295)], (x, y, z), color=0xFFD070, sides=10)), mat="metal", rough=0)
    goblet("left", -0.44, 0.165, 0.06, 0xB83AA8, 0.0); goblet("right", 0.45, 0.165, 0.06, 0x4A6AD8, 0.0); goblet("middle", 0.02, 0.60, 0.02, 0x8A3AE0, -0.28)
    # what was under it, and two eyes that shouldn't be under the others
    q = vec([0.0, 0.33, 0.10]); c.add("star", ball(q, 0.13, 0xFFFFE0, n=9), [crystal(q, q + vec([np.sin(a), np.cos(a), 0.0]) * (0.20 if i % 2 == 0 else 0.13), 0.042, [(0, 0xFFFFE0), (1, 0xFFC040)], sides=4, seed=i) for i, a in enumerate(np.arange(10) * TAU / 10)], mat="glow", glow=0.7, rough=0)
    c.add("peek", [ball((0.45 + s * 0.055, 0.345, 0.225), (0.058, 0.075, 0.03), 0xFFF080, n=8) for s in (-1, 1)], mat="eye", glow=0.5); c.add("peeks", [ball((0.45 + s * 0.055, 0.342, 0.240), (0.022, 0.050, 0.02), INK, n=7) for s in (-1, 1)], mat="ceramic", rough=0)
    # the hands: gloves without anybody in them
    W = [(0, 0xB8A8E0), (0.5, 0xF0ECFF), (1, 0xFFFFFF)]
    c.add("glove a", block([(0.20, 1.12, 0.0, 0.085), (0.10, 1.03, 0.02, 0.095)], W, up=(0, 0, 1), sides=7), [block([(0.03 + k * 0.055, 1.02, 0.08 - abs(k - 1.5) * 0.02, 0.030), (0.0 + k * 0.060, 0.94, 0.13 - abs(k - 1.5) * 0.02, 0.028), (0.0 + k * 0.055, 0.86, 0.13 - abs(k - 1.5) * 0.02, 0.025)], W, up=(0, 0, 1), sides=5) for k in range(4)], turned([(0.095, 0), (0.115, 0.03), (0.10, 0.07)], (0.22, 1.14, 0.0), axis=(0.72, 0.68, 0), color=0xFF7AC0, sides=8), mat="hide", rough=0.01)
    c.add("glove b", block([(-0.60, 0.70, 0.05, 0.080), (-0.52, 0.62, 0.07, 0.090)], W, up=(0, 0, 1), sides=7), [block([(-0.53 + k * 0.050, 0.60, 0.12 - abs(k - 1.5) * 0.02, 0.028), (-0.51 + k * 0.052, 0.52, 0.18 - abs(k - 1.5) * 0.02, 0.026), (-0.50 + k * 0.048, 0.44, 0.19 - abs(k - 1.5) * 0.02, 0.022)], W, up=(0, 0, 1), sides=5) for k in range(4)], turned([(0.090, 0), (0.108, 0.03), (0.095, 0.07)], (-0.62, 0.72, 0.05), axis=(-0.68, 0.72, 0), color=0xFF7AC0, sides=8), mat="hide", rough=0.01)
    c.add("cards", [box((x, 0.18, 0.36), (0.15, 0.010, 0.21), col, turn=(0, t, 0)) for x, t, col in ((-0.12, 0.3, 0xF4ECFF), (0.02, -0.15, 0xFFC8E8))], mat="painted", rough=0)
