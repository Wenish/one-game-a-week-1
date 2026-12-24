"""Last Call: the brass bell on the bar. Once more, everybody."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; B = [(0, 0x8A4A1E), (0.45, 0xE8A030), (0.8, 0xFFD870), (1, 0xFFF4C0)]; T = lambda m: m.turn(0, 0, -0.24, about=(0, 1.1, 0))
    # an arch on a wooden foot
    c.add("foot", turned([(0.44, 0), (0.46, 0.04), (0.42, 0.10), (0.10, 0.12)], (0, 0, -0.05), color=[(0, 0x4A2028), (0.6, 0x9A4A34), (1, 0xD88050)], sides=10, wide=(1.15, 0.8)), mat="hide", rough=0.03)
    c.add("arch", block([(-0.52, 0.10, -0.05, 0.045), (-0.53, 0.80, -0.05, 0.042), (-0.36, 1.14, -0.05, 0.042), (0, 1.26, -0.05, 0.045), (0.36, 1.14, -0.05, 0.042), (0.53, 0.80, -0.05, 0.042), (0.52, 0.10, -0.05, 0.045)], [(0, 0x5A3040), (0.5, 0xB86A48), (1, 0x5A3040)], up=(0, 0, 1), sides=6), mat="hide", rough=0.02)
    c.add("bell", T(turned([(0.36, 0.34), (0.40, 0.37), (0.37, 0.43), (0.28, 0.58), (0.245, 0.80), (0.16, 0.93), (0.06, 0.97), (0.05, 1.08)], color=B, sides=11)), mat="metal", rough=0.02, finish=dict(gloss=0.6)); c.add("clapper", T(ball((0, 0.31, 0.02), 0.17, [(0, 0x5A2A20), (1, 0xC88040)], n=9)), mat="metal", rough=0)
    c.add("eyes", [T(ball((s * 0.105, 0.64, 0.268), (0.066, 0.084, 0.04), INK, n=8)) for s in (-1, 1)], T(ball((0, 0.545, 0.300), (0.13, 0.085, 0.03), 0x6A1A20, n=8)), mat="ceramic", rough=0); c.add("sparks", [T(ball((s * 0.105 + 0.015, 0.66, 0.292), (0.022, 0.026, 0.012), 0xFFFFFF, n=6)) for s in (-1, 1)], mat="eye", glow=0.6)
    # the rope with a knot, and three strokes for the sound on each side
    c.add("rope", T(block([(0, 0.25, 0.03, 0.022), (0.02, 0.12, 0.05, 0.022), (-0.01, 0.0, 0.06, 0.024)], 0xFFE4B0, up=(0, 0, 1), sides=5)), T(ball((-0.01, -0.01, 0.06), 0.09, 0xF05A3A, n=8)), mat="painted", rough=0.02)
    c.add("rings", [block([(s * r * np.cos(a) , 0.62 + r * np.sin(a) * 0.9, 0.12, 0.020) for a in np.linspace(-0.42, 0.42, 4)], 0xFFE088, up=(0, 0, 1), sides=5) for s in (-1, 1) for r in (0.66, 0.80)], mat="glow", glow=0.5, rough=0)
