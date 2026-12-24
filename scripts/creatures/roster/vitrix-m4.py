"""Storm Jelly: a clear bell with a temper, trailing long ribbons, and a ring of storm around it."""
from kit.shape import *

DEEP, BLUE, SKY, ICE, PINK, MAGENTA = 0x4640B0, 0x5E78E8, 0x74BCFF, 0xA4F0FF, 0xE79BFF, 0xE23CC8

BUDGET = 5000

def build(c):
    # the bell: a round crown on a wide brim that ripples, all of it leaning a little
    lean = lambda m: m.turn(0.05, 0, -0.10, about=(0, 0.95, 0))
    dome = lathe([(0.0, 0.925), (0.18, 0.925), (0.30, 0.900), (0.40, 0.868), (0.452, 0.880), (0.445, 0.915), (0.392, 0.952), (0.372, 1.02), (0.350, 1.105), (0.295, 1.20), (0.20, 1.272), (0.10, 1.303), (0.0, 1.308)], color=[(0, 0x1E1A66), (0.28, 0x3350C8), (0.42, 0x7FE4FF), (0.50, 0x5AB0FF), (0.60, 0x5C80E8), (0.80, 0x5660D4), (1, 0x7068E0)], around=72, smooth=64, wide=(1.0, 0.92))
    dome.bend(lambda p: p + np.stack([0 * p[:, 0], 0.020 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 6 + 0.6) * np.clip((0.99 - p[:, 1]) / 0.1, 0, 1) * np.clip(np.hypot(p[:, 0], p[:, 2]) / 0.35, 0, 1), 0 * p[:, 0]], -1))
    c.fuse("bell", lean(dome), mat="jelly", voxel=0.010, melt=3, plane=0.55, cell=0.15, detail=1.5, dents=[((s * 0.15, 1.055, 0.32), (0.10, 0.085, 0.10), 0.022) for s in (-1, 1)], glow=[(0, 0.08), (0.34, 0.16), (0.43, 0.24), (0.50, 0.05), (0.56, 0.0), (1, 0.0)], ground=False)
    # eyes: dark, sunk in, each under a fold of the bell that slants to the middle
    for s in (-1, 1):
        c.add(f"eye {s}", lean(ball((s * 0.150, 1.058, 0.304), (0.078, 0.100, 0.050), [(0, 0x2A2480), (0.45, 0x141038), (1, 0x0C0A22)], turn=(-0.16, s * 0.46, s * 0.20))), mat="ceramic", ground=False, finish=dict(gloss=0, edge=0, light=0.2, rim=0.1))
        c.add(f"spark {s}", lean(ball((s * 0.150 + 0.014, 1.080, 0.326), (0.020, 0.026, 0.010), 0xE8F6FF, turn=(0, s * 0.46, 0), n=16, lod=0.6)), mat="eye", glow=0.6, ground=False)
        c.add(f"lid {s}", lean(plate([(s * 0.070, 1.074, 0.334), (s * 0.140, 1.112, 0.318), (s * 0.215, 1.130, 0.268)], 0.026, 0.014, [(0, 0x5C80E8), (1, 0x5660D4)], face=(s * 0.45, 0.55, 1), outline=[(0, 0.35), (0.25, 1), (0.6, 0.9), (1, 0.15)], cup=-0.5, ridge=0.3, lod=1.3)), mat="jelly", ground=False)
        # fins at its sides, open like handles
        c.add(f"fin {s}", lean(ribbon([(s * 0.330, 1.140, -0.08), (s * 0.420, 1.165, -0.13), (s * 0.480, 1.080, -0.15), (s * 0.470, 0.985, -0.12), (s * 0.410, 0.930, -0.06)], 0.036, 0.012, [(0, 0x3338A8), (0.5, BLUE), (1, SKY)], face=(s * 0.4, 0.1, 1), outline=[(0, 0.8), (0.35, 1), (0.7, 0.6), (1, 0.5)], cup=0.25)), mat="jelly", ground=False, follow=((s * 0.35, 1.05, 0), 0.35, 0.10), phase=0.5 + 0.2 * s)
    # arms: a few broad ribbons from the middle, one much longer than the others, and thinner ones around them
    arms = [(0.02, 0.09, 0.96, 0.088, 0.2), (-0.10, 0.12, 0.62, 0.070, 0.9), (0.12, 0.10, 0.60, 0.066, 2.3), (-0.06, -0.10, 0.70, 0.066, 5.0), (0.10, -0.12, 0.74, 0.064, 1.4), (-0.24, 0.05, 0.36, 0.044, 3.0), (0.26, 0.04, 0.38, 0.044, 4.2), (-0.19, -0.12, 0.46, 0.044, 3.8), (0.21, -0.12, 0.42, 0.042, 5.6)]
    for i, (x, z, long, wide, ph) in enumerate(arms):
        p = [(x * (1 + 0.35 * t) + (0.022 + 0.075 * t) * np.sin(ph + t * 5.6) * t ** 0.6 * (0.6 + 0.7 * long), 0.93 - long * t, z * (1 + 0.4 * t) + 0.05 * np.cos(ph + t * 5.0) * t) for t in np.linspace(0, 1, 11)]
        c.add(f"arm {i}", ribbon(p, wide, 0.014, [(0, 0x7FE4FF), (0.10, SKY), (0.32, BLUE), (0.75, DEEP), (1, 0x8A5CF0)], face=(0.4 * np.sin(ph), 0, 1), outline=[(0, 0.65), (0.12, 0.85), (0.3, 0.62), (0.5, 1), (0.72, 0.52), (0.88, 0.32), (1, 0.03)], twist=1.3 * np.cos(ph), cup=0.35, ridge=0.7, few=18 if long > 0.6 else 13), mat="jelly", ground=False, follow=((x, 0.93, z), 0.85, 0.75), phase=ph / 6.3, glow=[(0, 0.20), (0.15, 0.0), (1, 0.06)])
    # frilled mouth under the bell
    c.add("frill", [ribbon([(0.12 * np.sin(a), 0.94, 0.11 * np.cos(a)), (0.135 * np.sin(a + 0.15), 0.86, 0.125 * np.cos(a + 0.15)), (0.10 * np.sin(a + 0.4), 0.755, 0.095 * np.cos(a + 0.4))], 0.055, 0.016, [(0, ICE), (1, BLUE)], face=(np.sin(a), 0, np.cos(a)), outline="petal", cup=-0.3) for a in np.arange(5) * TAU / 5 + 0.3], mat="jelly", glow=[(0, 0.4), (1, 0.05)], ground=False, follow=((0, 0.93, 0), 0.4, 0.2))
    # the storm around it: one ribbon of light that winds down in a wide turn and thins out at both ends, with a gem it caught
    turnp = lambda t: (np.sin(0.4 + t * 8.2) * (0.50 + 0.10 * np.sin(t * 3.1)), 0.82 - 0.30 * t + 0.11 * np.sin(0.4 + t * 8.2), np.cos(0.4 + t * 8.2) * (0.46 + 0.08 * np.sin(t * 3.1)))
    c.add("storm", ribbon([turnp(t) for t in np.linspace(0, 1, 26)], 0.036, 0.006, [(0, 0x7A3CE0), (0.3, MAGENTA), (0.55, 0xFF7AE0), (0.8, MAGENTA), (1, 0x7A3CE0)], face=(0.25, 1, 0.5), outline=[(0, 0.03), (0.2, 0.7), (0.5, 1), (0.8, 0.7), (1, 0.03)], few=44), mat="energy", glow=0.30, finish=dict(edge=0.0, light=0.15), mode="orbit", follow=lambda p: 0.35 + 0 * p[:, 0], ground=False)
    c.add("gem", rock((-0.60, 0.56, 0.12), (0.085, 0.10, 0.08), 0xFF4FAD, seed=4, n=11), mat="crystal", hard=True, bevel=0.004, glow=0.30, mode="orbit", follow=lambda p: 0.35 + 0 * p[:, 0], ground=False)
    c.add("shards", [crystal((x, y - h, z), (x, y + h, z), 0.020, col, sides=5, seed=i, shoulder=0.5) for i, (x, y, z, h, col) in enumerate(((-0.27, 0.27, 0.10, 0.036, SKY), (0.30, 0.25, 0.05, 0.040, 0xB48CFF), (0.40, 0.50, -0.1, 0.026, PINK)))], mat="crystal", hard=True, bevel=0.002, glow=0.15, mode="hover", follow=lambda p: 0.6 + 0 * p[:, 0], phase=0.3, ground=False)
