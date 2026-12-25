"""Shuriken Storm: seven stars from one hand. Counting them takes longer than being hit by them."""
from kit.anatomy import *

def star(c, i, at, r, face, turn, points=4, hot=False):
    o, f = vec(at), unit(face); x = unit(np.cross([0, 1, 0], f)); y = np.cross(f, x); D = lambda t: x * np.sin(t) + y * np.cos(t)
    c.add(f"star {i}", [plate([o, o + D(t) * r * 0.48, o + D(t + 0.30) * r], r * 0.34, r * 0.18, [(0, 0x4A3448), (0.5, 0x9A7A8C), (0.85, 0xE8D8E0), (1, 0xFFC070)], face=tuple(f), outline="blade", lean=0.3) for t in np.arange(points) * TAU / points + turn], mat="metal", rough=0, finish=dict(metal=0.4, gloss=0.7)); c.add(f"hub {i}", ring(tuple(o + f * r * 0.10), r * 0.17, r * 0.060, 0xE09A48, face=tuple(f), n=8), mat="metal", rough=0)
    if hot: c.add(f"trail {i}", [ribbon([o + D(t + 0.30) * r * 0.96, o + D(t + 0.05) * r * 1.10 - f * 0.03, o + D(t - 0.30) * r * 1.12 - f * 0.06, o + D(t - 0.65) * r * 1.00 - f * 0.08], r * 0.11, 0.014, [(0, 0xFFF4C0), (0.4, 0xFF9A3C), (1, 0xD8402A)], face=tuple(f), few=5) for t in np.arange(points) * TAU / points + turn], mat="glow", glow=0.7, rough=0)

def build(c):
    c.slant = 0.2
    star(c, 0, (0.020, 0.640, 0.140), 0.470, (0.20, 0.12, 1), 0.25, hot=True)
    for i, (at, r, face, t) in enumerate((((-0.470, 1.120, -0.120), 0.215, (-0.4, 0.3, 1), 0.7), ((0.470, 1.150, -0.160), 0.180, (0.5, 0.2, 1), 0.2), ((0.560, 0.330, -0.060), 0.190, (0.5, -0.3, 1), 1.0), ((-0.540, 0.300, -0.020), 0.170, (-0.5, -0.1, 1), 0.4), ((-0.020, 1.310, -0.260), 0.140, (0, 0.4, 1), 0.9))): star(c, i + 1, at, r, face, t, hot=i < 3)
