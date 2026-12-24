"""Hot Oil: a frying pan that spits at everyone who stands too close."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; I = [(0, 0x2A1E3A), (0.5, 0x4A3E60), (0.85, 0x8A7AA4), (1, 0x3A2E50)]; T = lambda m: m.turn(0.42, 0, 0.0, about=(0, 0.25, 0))
    c.add("pan", T(turned([(0.36, 0.13), (0.46, 0.17), (0.53, 0.33), (0.49, 0.34), (0.42, 0.21)], color=I, sides=12)), mat="metal", rough=0.02); c.add("oil", T(ball((0, 0.265, 0), (0.92, 0.06, 0.92), [(0, 0xC86A18), (0.6, 0xFFB030), (1, 0xFFE07A)], n=14)), mat="jelly", rough=0, glow=0.2)
    c.add("handle", T(block([(0.48, 0.30, -0.10, 0.045, 0.030), (0.78, 0.40, -0.17, 0.052, 0.034), (0.98, 0.44, -0.22, 0.060, 0.036)], [(0, 0x4A3E60), (0.3, 0x8A2A28), (1, 0xE0503A)], sides=6)), mat="metal", rough=0.02)
    # drops that leap up, in an arc to all sides, each with a tail
    r = np.random.default_rng(3); O = [(0, 0xE87A20), (0.6, 0xFFC848), (1, 0xFFF4B8)]
    for i, (x, h, lean, s) in enumerate(((-0.30, 0.40, -0.55, 1.0), (-0.12, 0.62, -0.22, 1.15), (0.08, 0.74, 0.12, 1.3), (0.28, 0.48, 0.50, 1.0))):
        y = 0.36; tip = vec([x + lean * h * 0.8, y + h, 0.12]); d = unit(vec([lean, 1, 0])); c.add(f"splash {i}", turned([(0.012, -0.30 * s), (0.040 * s, -0.12), (0.075 * s, 0.03), (0.060 * s, 0.09), (0.025, 0.125 * s)], tip, axis=d, color=O, sides=7), mat="glow", glow=0.3, rough=0)
        c.add(f"crown {i}", turned([(0.085, -0.03), (0.050, 0.05), (0.02, 0.13)], (x, y - 0.03, 0.10), axis=d, color=O, sides=7), mat="glow", glow=0.25, rough=0)
    c.add("bubbles", [T(ball((x, 0.295, z), s, O, n=8)) for x, z, s in ((-0.20, 0.26, 0.12), (0.05, 0.33, 0.09), (0.24, 0.22, 0.13), (-0.33, 0.06, 0.09), (0.36, 0.0, 0.08))], mat="jelly", rough=0, glow=0.25)
    for i, x in enumerate((-0.28, 0.0, 0.28)): flame(c, f"fire {i}", (x, -0.10, 0.18), 0.24, 0.10, seed=i + 4, tongues=3)
