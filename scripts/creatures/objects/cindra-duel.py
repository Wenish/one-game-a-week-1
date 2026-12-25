"""Duel at Dawn: two swords cross in front of the rising sun. By the time it's up, there'll be one."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; c.add("sun", ball((0, 0.760, -0.190), (0.900, 0.900, 0.100), [(0, 0xD8382E), (0.5, 0xFF7A38), (1, 0xFFD070)], n=20), mat="glow", glow=0.40, rough=0, finish=dict(cells=0.06))
    for s, col, edge, wrap in ((-1, 0xFFB058, 0xFFF4D0, 0x8A2430), (1, 0x8A90C0, 0xF4F4FF, 0x2A2450)):
        g, t = vec([s * 0.400, 0.330, 0.040 + 0.040 * s]), vec([-s * 0.420, 1.260, 0.060 + 0.040 * s]); steel, grip = katana(g, t, 0.052, col, edge, wrap, 0xE0A048, face=(0, 0, 1), bow=0.05 * s, handle=0.27); c.add(f"blade {s}", steel, mat="metal", rough=0, finish=dict(metal=0.4, gloss=0.8), glow=0.12); c.add(f"grip {s}", grip, mat="metal", rough=0)
        w = unit(g - t); c.add(f"knots {s}", [ring(tuple(g + w * (0.060 + 0.052 * i)), 0.036, 0.009, light(wrap, 0.35), face=tuple(w), n=6) for i in range(4)], mat="painted", rough=0)
    o = vec([0, 0.795, 0.110]); c.add("clash", [crystal(o + unit(vec([np.sin(t), np.cos(t), 0.2])) * 0.030, o + unit(vec([np.sin(t), np.cos(t), 0.25])) * l, 0.028, [(0, 0xFFFFFF), (1, 0xFFD070)], sides=4, seed=i) for i, (t, l) in enumerate(zip(np.arange(8) * TAU / 8 + 0.1, (0.24, 0.15, 0.22, 0.14, 0.25, 0.15, 0.21, 0.13)))], mat="glow", glow=1.0, rough=0)
    # the hill they stand on, with grass bent by the wind
    c.add("hill", stone([(0.30, -0.09), (0.56, -0.02), (0.52, 0.05), (0.34, 0.10)], (0, 0.100, 0.0), color=[(0, 0x2E1A34), (0.6, 0x5A2C3E), (1, 0x9A4A44)], cuts=26, seed=7, wide=(1.0, 0.55)), mat="hide", rough=0); c.add("grass", [plate([(x, 0.160 - x * x * 0.25, 0.10), (x + 0.050, 0.265 - x * x * 0.25, 0.12), (x + 0.150, 0.315 + 0.03 * (i % 3) - x * x * 0.25, 0.13)], 0.020, 0.014, [(0, 0x5A2C3E), (1, 0xF08A50)], outline="blade") for i, x in enumerate(np.linspace(-0.46, 0.38, 11))], mat="painted", rough=0.02)
