"""Things on the match table that come in more than one color."""
from .shape import *

def mug(c, color, dark, light, side):
    """About 1 tall and wide, with its handle on `side` (1 or -1)."""
    c.add("saucer", turned([(0.34, 0.0), (0.66, 0.075), (0.70, 0.115), (0.60, 0.118), (0.36, 0.075)], color=[(0, dark), (0.4, color), (0.55, light), (0.75, color), (1, dark)], sides=11), mat="ceramic", rough=0.05, fine=0.022)
    c.add("mug", turned([(0.27, 0.085), (0.37, 0.16), (0.435, 0.46), (0.455, 0.86), (0.445, 0.925), (0.385, 0.925), (0.375, 0.84)], color=[(0, dark), (0.25, color), (0.78, color), (0.87, light), (0.95, dark), (1, 0x2A1420)], sides=9), mat="ceramic", rough=0.06, fine=0.022)
    c.add("coffee", turned([(0.02, 0.846), (0.385, 0.846), (0.02, 0.852)], color=[(0, 0x6A3420), (0.5, 0x4A2218), (1, 0x7A4024)], sides=9), mat="ceramic", rough=0, fine=0.022, finish=dict(edge=0.3))
    x = 0.42 * side; c.add("handle", block([(x, 0.74, 0, 0.060, 0.075), (x + 0.20 * side, 0.73, 0, 0.056, 0.070), (x + 0.27 * side, 0.52, 0, 0.056, 0.070), (x + 0.17 * side, 0.32, 0, 0.052, 0.066), (x - 0.03 * side, 0.30, 0, 0.052, 0.066)], [(0, color), (0.5, light), (1, dark)], up=(0, 0, 1), sides=5), mat="ceramic", rough=0.06, fine=0.022)
