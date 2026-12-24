"""Note to Self: it says one thing, and it's stuck where you can't miss it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.2; T = lambda m: m.turn(-0.12, 0, 0.07, about=(0, 0.5, 0)); Y = [(0, 0x6AD0F0), (0.6, 0xA8ECFF), (1, 0xE8FEFF)]
    # a pad of notes: the top one curls up at a corner
    for i, (t, col) in enumerate(((0.16, 0xF49AC8), (-0.09, 0xFFD87A))): c.add(f"under {i}", T(box((0, 0.52, -0.06 + i * 0.025), (0.86, 0.86, 0.022), [(0, dark(col, 0.8)), (1, col)]).turn(0, 0, t, about=(0, 0.52, 0))), mat="painted", rough=0)
    c.add("note", T(sheet([(-0.44, 0.97, 0.0), (0.44, 0.97, 0.0), (0.44, 0.30, 0.02), (0.22, 0.09, 0.02), (-0.44, 0.09, 0.0)], [(0, 0xE8FEFF), (1, 0x7AD4F4)], 0.03)), T(sheet([(0.44, 0.30, 0.02), (0.22, 0.09, 0.02), (0.25, 0.29, 0.12)], [(0, 0x4AB0E0), (1, 0xC8F4FF)], 0.02)), mat="painted", rough=0)
    # what it says: an exclamation mark, a cup, and don't forget it
    ink = 0x243A9A; L = lambda pts, w=0.021: T(block([(x, y, 0.024, w) for x, y in pts], ink, up=(0, 0, 1), sides=4))
    c.add("cup", L([(-0.27, 0.72), (-0.25, 0.44), (-0.04, 0.44), (-0.02, 0.72), (-0.27, 0.72)]), L([(-0.03, 0.66), (0.07, 0.65), (0.07, 0.54), (-0.03, 0.51)]), L([(-0.19, 0.79), (-0.16, 0.86)]), L([(-0.09, 0.79), (-0.06, 0.86)]), mat="painted", rough=0.05)
    c.add("mark", T(block([(0.24, 0.82, 0.026, 0.042), (0.235, 0.56, 0.026, 0.026)], 0xE83A6A, up=(0, 0, 1), sides=5)), T(ball((0.233, 0.47, 0.03), (0.085, 0.085, 0.04), 0xE83A6A, n=8)), mat="painted", rough=0); c.add("line", L([(-0.28, 0.32), (-0.14, 0.34), (0.0, 0.315), (0.12, 0.335)], 0.016), L([(-0.28, 0.22), (-0.12, 0.235), (0.02, 0.215)], 0.016), mat="painted", rough=0.05)
    c.add("pin", T(turned([(0.075, 0.0), (0.085, 0.03), (0.045, 0.06), (0.040, 0.13), (0.075, 0.16), (0.07, 0.19)], (0, 0.93, 0.02), axis=(0.05, 0.25, 1), color=[(0, 0x9A1A3A), (0.6, 0xF04A6A), (1, 0xFFA8B8)], sides=8)), mat="ceramic", rough=0)
    c.add("pencil", block([(0.52, 0.06, 0.30, 0.004), (0.49, 0.14, 0.28, 0.034)], [(0, 0x243A9A), (0.45, 0xF0C890), (1, 0xF0C890)], up=(0, 0, 1), sides=6, cap=(0, 0)), block([(0.49, 0.14, 0.28, 0.036), (0.33, 0.55, 0.20, 0.036)], [(0, 0x2A6AE0), (1, 0x7AC0FF)], up=(0, 0, 1), sides=6, cap=(0, 0)), block([(0.33, 0.55, 0.20, 0.036), (0.305, 0.62, 0.187, 0.034)], 0xF49AC8, up=(0, 0, 1), sides=6, cap=(0, 0.1)), mat="painted", rough=0)
