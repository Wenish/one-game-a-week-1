"""Fortune Cookie: it knows what's on top of your deck. It will tell you half of it."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; C = [(0, 0xB8682A), (0.25, 0xE89E48), (0.5, 0xFFD48C), (0.75, 0xE89E48), (1, 0xB8682A)]
    # a round wafer folded twice: two fat lobes that bend down from a pinch in the middle
    P = [(-0.50, 0.17, 0.05, 0.075, 0.070), (-0.50, 0.33, 0.04, 0.165, 0.150), (-0.38, 0.56, 0.02, 0.215, 0.205), (-0.17, 0.72, 0.0, 0.215, 0.215), (0.0, 0.70, -0.03, 0.150, 0.150), (0.17, 0.72, 0.0, 0.215, 0.215), (0.38, 0.56, 0.02, 0.215, 0.205), (0.50, 0.33, 0.04, 0.165, 0.150), (0.50, 0.17, 0.05, 0.075, 0.070)]
    c.add("cookie", block(P, C, up=(0, 0, 1), sides=8, cap=(0.4, 0.4)), mat="hide", rough=0.03)
    # the rim of the wafer runs along the front of both lobes and meets in the middle
    for s in (-1, 1): c.add(f"rim {s}", block([(s * 0.500, 0.150, 0.125, 0.020), (s * 0.455, 0.330, 0.200, 0.026), (s * 0.310, 0.480, 0.232, 0.028), (s * 0.120, 0.580, 0.215, 0.028), (s * 0.010, 0.600, 0.150, 0.024)], [(0, 0xC87830), (0.5, 0xFFE4A8), (1, 0xC87830)], up=(0, 0, 1), sides=5), mat="hide", rough=0.04)
    # the slip of paper comes out of the fold, with a star, a cup and a question mark on it
    c.add("slip", ribbon([(0.0, 0.62, 0.12), (0.02, 0.46, 0.26), (0.05, 0.28, 0.33), (0.10, 0.10, 0.42)], 0.115, 0.014, [(0, 0xE8D8C0), (0.3, 0xFFF8E8), (1, 0xFFFFFF)], face=(0, 0.45, 1), few=6, outline=((0, 1), (1, 1))), mat="painted", rough=0)
    c.add("signs", [crystal((0.022, 0.435, 0.300), (0.022 + np.sin(a) * 0.060, 0.435 + np.cos(a) * 0.060, 0.300 - np.cos(a) * 0.026), 0.017, 0xE8604A, sides=4) for a in np.arange(5) * TAU / 5], ring((0.048, 0.300, 0.350), 0.042, 0.012, 0x8A5AC8, face=(0, 0.45, 1), n=9), [block([(0.045 + x0, 0.175 + y0, 0.402 - y0 * 0.45, 0.012), (0.045 + x1, 0.175 + y1, 0.402 - y1 * 0.45, 0.012)], 0x3A8AC8, up=(0, 0, 1), sides=4) for x0, y0, x1, y1 in ((-0.005, 0.02, 0.03, 0.055), (0.03, 0.055, 0.065, 0.025), (0.065, 0.025, 0.035, -0.01))], ball((0.085, 0.130, 0.430), 0.024, 0x3A8AC8, n=6), mat="painted", rough=0)
    # one lobe is awake, the other winks
    c.add("eyes", ball((-0.300, 0.640, 0.205), (0.085, 0.105, 0.05), INK, turn=(-0.2, -0.3, 0), n=9), block([(0.235, 0.630, 0.218, 0.014), (0.290, 0.665, 0.216, 0.016), (0.345, 0.630, 0.205, 0.014)], INK, up=(0, 0, 1), sides=5), mat="ceramic", rough=0); c.add("spark", ball((-0.282, 0.668, 0.232), 0.028, 0xFFFFFF, n=6), mat="eye", glow=0.6)
    c.add("cheeks", [ball((s * 0.375, 0.545, 0.215), (0.075, 0.045, 0.03), 0xF08A6A, turn=(0, s * 0.4, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    c.add("plate", turned([(0.36, 0.0), (0.68, 0.045), (0.70, 0.07), (0.38, 0.035), (0.05, 0.03)], color=[(0, 0x5A3A7A), (0.5, 0xE8D8F0), (0.6, 0xF0A048), (0.7, 0xFFFFFF), (1, 0xF4ECFA)], sides=13, wide=(1, 0.78)), mat="ceramic", rough=0); c.add("crumbs", [rock((x, 0.075, z), s, 0xF0B868, seed=i, n=9) for i, (x, z, s) in enumerate(((-0.20, 0.34, 0.07), (-0.28, 0.24, 0.05), (0.30, 0.32, 0.055), (-0.10, 0.42, 0.045)))], mat="hide", rough=0)
    for i, (x, y, s) in enumerate(((0.0, 1.10, 0.13), (-0.26, 1.04, 0.075), (0.24, 1.12, 0.07))): c.add(f"star {i}", [crystal((x, y, 0.05), (x + np.sin(a) * s, y + np.cos(a) * s, 0.05), s * 0.22, 0xFFE68A, sides=4) for a in np.arange(4) * TAU / 4], mat="glow", glow=0.7, rough=0)
