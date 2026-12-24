"""Bubble Wrap: a coffee cup packed so well that nothing can happen to it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.5; J = [(0, 0x4A8AE0), (0.5, 0x8AC8F8), (1, 0xE4FAFF)]
    c.add("cup", turned([(0.17, 0.06), (0.20, 0.10), (0.25, 0.62), (0.27, 0.66), (0.27, 0.72), (0.20, 0.76)], color=[(0, 0xD8C0B0), (0.75, 0xF4E8DC), (0.85, 0x3A2A5A), (1, 0x5A4A8A)], sides=9), mat="ceramic", rough=0.04)
    c.add("sheet", block([(0, 0.08, 0, 0.235, 0.235), (0, 0.30, 0, 0.262, 0.262), (0, 0.54, 0, 0.285, 0.285)], [(0, 0x5A9AE8), (1, 0xA8DCFF)], up=(0, 0, 1), sides=9, cap=(0, 0)), mat="jelly", glow=0.06, rough=0.05)
    r = np.random.default_rng(4); c.add("bubbles", [ball((np.sin(a) * k, y, np.cos(a) * k), (s, s, s), J, turn=(0, a, 0), n=8) for row, (y, k) in enumerate(((0.14, 0.28), (0.29, 0.305), (0.44, 0.32))) for a in np.arange(8) * TAU / 8 + row * 0.39 for s in (r.uniform(0.135, 0.175),)], mat="jelly", glow=0.08, rough=0)
    c.add("tape", block([(-0.05, 0.20, 0.37, 0.045, 0.012), (0.10, 0.34, 0.385, 0.045, 0.012), (0.20, 0.48, 0.34, 0.045, 0.012)], 0xF0A858, up=(0, 0, 1), sides=4, cap=(0, 0)), block([(0.20, 0.20, 0.34, 0.045, 0.012), (0.08, 0.34, 0.39, 0.045, 0.012), (-0.04, 0.48, 0.39, 0.045, 0.012)], 0xF4BC74, up=(0, 0, 1), sides=4, cap=(0, 0)), mat="painted", rough=0.02)
    eyes(c, (0.085, 0.605, 0.238), 0.075, out=0.3, up=0.0)
    c.add("big bubbles", [ball(p, s, J, n=9) for p, s in (((-0.36, 0.10, 0.22), 0.22), ((0.40, 0.08, 0.14), 0.17), ((0.10, 0.85, 0.0), 0.20), ((-0.11, 0.81, 0.05), 0.13))], mat="jelly", glow=0.10, rough=0)
