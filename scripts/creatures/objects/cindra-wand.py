"""Sparkler: a wire that burns down in one minute, and the best minute of the evening."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; a, b = vec([-0.38, 0.03, 0.05]), vec([0.12, 0.80, 0.0]); d = unit(b - a); r = np.random.default_rng(8)
    c.add("wire", block([(*a, 0.022), (*(a + d * 0.42), 0.020)], [(0, 0x6A5A80), (1, 0xD8CCEC)], up=(0, 0, 1), sides=5), mat="metal", rough=0); c.add("coat", block([(*(a + d * 0.38), 0.030), (*(a + d * 0.42), 0.042), (*b, 0.042)], [(0, 0x5A4A5A), (0.6, 0x9A7A78), (1, 0xFFC070)], up=(0, 0, 1), sides=6), mat="hide", rough=0.10)
    c.add("grip", block([(*(a - d * 0.02), 0.045), (*(a + d * 0.20), 0.040)], [(0, 0x8A1A28), (1, 0xF05A3A)], up=(0, 0, 1), sides=6), block([(*(a + d * 0.07), 0.052), (*(a + d * 0.10), 0.052)], 0xFFD070, up=(0, 0, 1), sides=6), mat="painted", rough=0)
    ribbon_at = a + d * 0.22; c.add("bow", [leaf(ribbon_at, ribbon_at + vec([x, y, 0.08]), 0.055, 0xFF7A4A, bow=0.03, face=(0, 0, 1)) for x, y in ((-0.17, 0.06), (0.14, -0.09), (-0.10, -0.17), (0.02, 0.17))], ball(ribbon_at + (0, 0, 0.03), 0.07, 0xFFB060, n=7), mat="painted", rough=0.02)
    # the star at its end: many thin rays, some that split
    c.add("heart", ball(b, 0.20, 0xFFFFF0, n=9), mat="glow", glow=0.9, rough=0)
    for i in range(18):
        w = unit(r.normal(0, 1, 3) * (1, 1, 0.45)); long = r.uniform(0.30, 0.50) * (1 if i % 3 else 1.12); tip = b + w * long; c.add(f"ray {i}", crystal(b + w * 0.05, tip, 0.021, [(0, 0xFFFFF0), (0.5, 0xFFE07A), (1, 0xFF9A3C)], sides=4, seed=i, shoulder=0.3), mat="glow", glow=0.6, rough=0)
        if i % 2 == 0: c.add(f"split {i}", [crystal(tip, tip + unit(w + r.normal(0, 0.6, 3) * (1, 1, 0.4)) * 0.10, 0.011, 0xFFD060, sides=4, seed=i + k) for k in range(3)], mat="glow", glow=0.6, rough=0)
