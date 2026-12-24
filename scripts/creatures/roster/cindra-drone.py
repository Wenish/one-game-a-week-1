"""Crystal Drone: a probe grown out of crystal, that walks on its own shards and bursts when it breaks."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; V = [(0, 0x3A1E7A), (0.4, 0x8A3AB8), (0.75, 0xE85A9A), (1, 0xFFD0B8)]; W = [(0, 0x5A1E50), (0.5, 0xD0486A), (1, 0xFFB080)]; K = [(0, 0x1E1230), (1, 0x5A3A5E)]
    c.add("body", crystal((0, 0.46, 0), (0, 1.32, 0), 0.215, V, sides=7, shoulder=0.42, seed=3), mat="crystal", glow=0.10); c.add("beside", crystal((-0.10, 0.56, 0.02), (-0.27, 1.06, 0.03), 0.105, V, sides=6, seed=5), crystal((0.10, 0.56, -0.02), (0.29, 0.98, -0.02), 0.110, W, sides=6, seed=7), crystal((0.03, 0.56, -0.10), (0.08, 1.10, -0.20), 0.10, W, sides=6, seed=9), mat="crystal", glow=0.10)
    # a socket of dark metal holds it, with one hot eye
    c.add("socket", turned([(0.09, 0.36), (0.20, 0.42), (0.26, 0.55), (0.23, 0.64), (0.17, 0.63)], color=K, sides=8), mat="metal", rough=0.04); c.add("eye rim", turned([(0.105, 0), (0.115, 0.04), (0.085, 0.055), (0.075, 0.02)], (0, 0.545, 0.215), (0, 0.10, 1), 0xE08A4A, sides=9), mat="metal", rough=0.03); c.add("eye", ball((0, 0.548, 0.245), (0.165, 0.165, 0.055), [(0, 0xE8603A), (0.5, 0xFFB050), (1, 0xFFF4D0)], n=10), mat="eye", glow=0.5)
    for i, a in enumerate((0.75, -0.75, 2.4, -2.4)):
        d = vec([np.sin(a), 0, np.cos(a)]); hip = vec([0, 0.52, 0]) + d * 0.20; knee = d * 0.44 + (0, 0.60 + 0.05 * (i % 2), 0); foot = d * (0.52 + 0.05 * (i % 2)); c.add(f"joint {i}", block([(*hip, 0.050), (*knee, 0.044)], K, up=(0, 1, 0), sides=6), ball(knee, 0.12, 0xE08A4A, n=7), mat="metal", rough=0.03)
        c.add(f"shard {i}", crystal(knee + d * 0.02 + (0, 0.13, 0), foot + (0, 0.0, 0), 0.088, [(0, 0xFFC0A0), (0.4, 0xE8568A), (1, 0x5A2A9A)] if i % 2 else [(0, 0xFFB0D0), (0.4, 0x9A48C8), (1, 0x3A2A9A)], sides=6, shoulder=0.35, seed=i + 11), mat="crystal", glow=0.10)
    c.mark("body", [(-0.07, 1.10, 0.10), (-0.10, 0.88, 0.17), (-0.09, 0.74, 0.18)], 0.016, 0xFFF0FF, 0.95)
