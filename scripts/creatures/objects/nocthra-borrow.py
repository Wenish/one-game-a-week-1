"""Borrowed Time: a pocket watch with a face. It would like those minutes back, later."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; G = [(0, 0x7A4A3A), (0.5, 0xE0A048), (1, 0xFFE8A8)]; T = lambda m: m.turn(0, 0, -0.10, about=(0, 0.5, 0)); q = (0, 0.54, 0)
    c.add("case", T(turned([(0.38, -0.09), (0.45, -0.05), (0.46, 0.04), (0.42, 0.08), (0.38, 0.05)], q, axis=(0, 0, 1), color=G, sides=14)), mat="metal", rough=0, finish=dict(gloss=0.5)); c.add("dial", T(turned([(0.385, 0.0), (0.385, 0.055)], q, axis=(0, 0, 1), color=[(0, 0xD8C4F4), (1, 0xF8F0FF)], sides=14)), mat="painted", rough=0)
    # a third of the time is gone: a dark wedge that glows at its edge
    a = np.linspace(np.pi / 2, np.pi / 2 - 2.2, 7); c.add("gone", T(sheet([(0, 0.54, 0.062), *[(np.cos(t) * 0.375, 0.54 + np.sin(t) * 0.375, 0.062) for t in a]], [(0, 0xC85AE0), (1, 0x5A2A9A)], 0.018)), mat="glow", glow=0.18, rough=0)
    c.add("hours", [T(block([(np.cos(t) * 0.30, 0.54 + np.sin(t) * 0.30, 0.080, 0.014), (np.cos(t) * 0.35, 0.54 + np.sin(t) * 0.35, 0.080, 0.014)], 0x3A1E5A, up=(0, 0, 1), sides=4)) for t in np.arange(12) * TAU / 12], mat="painted", rough=0)
    c.add("hands", T(block([(0, 0.54, 0.092, 0.020), (0.0, 0.83, 0.092, 0.010)], 0x3A1E5A, up=(0, 0, 1), sides=4)), T(block([(0, 0.54, 0.098, 0.022), (np.cos(a[-1]) * 0.23, 0.54 + np.sin(a[-1]) * 0.23, 0.098, 0.013)], 0x3A1E5A, up=(0, 0, 1), sides=4)), T(ball((0, 0.54, 0.105), (0.08, 0.08, 0.04), 0xFFD070, n=8)), mat="metal", rough=0)
    c.add("eyes", [T(ball((s * 0.135 - 0.03, 0.50, 0.095), (0.070, 0.090, 0.04), INK, n=8)) for s in (-1, 1)], T(block([(-0.09, 0.385, 0.09, 0.012), (-0.03, 0.360, 0.092, 0.013), (0.03, 0.385, 0.09, 0.012)], INK, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0); c.add("sparks", [T(ball((s * 0.135 - 0.015, 0.522, 0.118), 0.024, 0xFFFFFF, n=6)) for s in (-1, 1)], mat="eye", glow=0.6)
    c.add("crown", T(turned([(0.06, 0.98), (0.06, 1.03), (0.095, 1.04), (0.095, 1.10), (0.05, 1.12)], color=G, sides=8)), T(ring((0, 1.18, 0), 0.105, 0.022, G, n=10)), mat="metal", rough=0)
    # its chain leads away, down to a hand of shadow that holds on
    p = spline([(0.08, 1.22, 0.0), (0.34, 1.28, 0.05), (0.56, 1.06, 0.10), (0.60, 0.74, 0.14), (0.56, 0.44, 0.18)], 11); c.add("chain", [ring(x, 0.050, 0.014, G, face=(1, 0, 0.3) if i % 2 else (0, 0.2, 1), n=7) for i, x in enumerate(p)], mat="metal", rough=0)
    S = [(0, 0x24123E), (0.6, 0x5A3490), (1, 0xA878E8)]; c.add("hand", block([(0.62, 0.02, 0.10, 0.09), (0.58, 0.24, 0.15, 0.10)], S, up=(0, 0, 1), sides=7), [block([(0.50 + k * 0.055, 0.28, 0.20, 0.033), (0.50 + k * 0.05, 0.42, 0.25, 0.032), (0.52 + k * 0.035, 0.44, 0.16, 0.026)], S, up=(1, 0, 0), sides=5) for k in range(4)], mat="hide", rough=0.02)
