"""Storm Jelly: a clear bell trailing long ribbons, and a ring of storm around it."""
from kit.shape import *

DEEP, BLUE, SKY, ICE, PINK, MAGENTA = 0x4640B0, 0x5E78E8, 0x74BCFF, 0xA4F0FF, 0xE79BFF, 0xE23CC8

def build(c):
    # the bell: a round crown on a wide brim that ripples, all of it leaning a little
    lean = lambda m: m.turn(0.05, 0, -0.10, about=(0, 0.95, 0))
    crown = stone([(0.398, 0.925), (0.392, 0.990), (0.366, 1.090), (0.292, 1.205), (0.170, 1.283), (0.050, 1.306)], color=[(0, 0x58B8FF), (0.10, 0x4A84F0), (0.28, 0x3A50CC), (0.75, 0x3438A8), (1, 0x4644BC)], cuts=30, wide=(1.0, 0.92), seed=2, flats=[((s * 0.150, 1.058, 0.306), (s * 0.44, 0.18, 1)) for s in (-1, 1)])
    dome = turned([(0.300, 0.905), (0.410, 0.866), (0.460, 0.886), (0.398, 0.950), (0.340, 0.965)], color=[(0, 0x2438A0), (0.34, 0x4A9CF0), (0.44, 0xD8FAFF), (0.52, 0xA8ECFF), (0.62, 0x4AA4F4), (1, 0x3C6CE0)], sides=13, wide=(1.0, 0.92))
    dome.bend(lambda p: p + np.stack([0 * p[:, 0], 0.016 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 5 + 0.6) * np.clip((0.99 - p[:, 1]) / 0.1, 0, 1) * np.clip(np.hypot(p[:, 0], p[:, 2]) / 0.35, 0, 1), 0 * p[:, 0]], -1))
    c.add("bell", lean(crown), mat="jelly", rough=0, ground=False, finish=dict(light=0.85, loose=0.7, cells=0.17, cavity=0.05, edge=0.45, line=0.2))
    c.add("brim", lean(dome), mat="jelly", rough=0.13, glow=[(0, 0.0), (0.36, 0.06), (0.46, 0.30), (0.58, 0.05), (1, 0.0)], ground=False, finish=dict(light=0.7, cavity=0.05, edge=0.8, line=0.2))
    # eyes: plain and dark, sunk in, with one spark
    for s in (-1, 1):
        c.add(f"eye {s}", lean(ball((s * 0.150, 1.058, 0.312), (0.062, 0.088, 0.044), [(0, 0x2A2A80), (0.4, 0x15123C), (1, 0x0C0A22)], turn=(-0.16, s * 0.46, s * 0.10))), mat="ceramic", ground=False, finish=dict(gloss=0, edge=0, light=0.2, rim=0.1))
        c.add(f"spark {s}", lean(ball((s * 0.150 + 0.014, 1.076, 0.334), (0.016, 0.021, 0.009), 0xE8F6FF, turn=(0, s * 0.46, 0), n=6)), mat="eye", glow=0.6, ground=False)
        # fins at its sides, open like handles
        c.add(f"fin {s}", lean(ribbon([(s * 0.330, 1.140, -0.08), (s * 0.420, 1.165, -0.13), (s * 0.480, 1.080, -0.15), (s * 0.470, 0.985, -0.12), (s * 0.410, 0.930, -0.06)], 0.036, 0.018, [(0, 0x3338A8), (0.5, BLUE), (1, SKY)], face=(s * 0.4, 0.1, 1), outline=[(0, 0.8), (0.35, 1), (0.7, 0.6), (1, 0.5)], cup=0.25, few=6)), mat="jelly", ground=False, follow=((s * 0.35, 1.05, 0), 0.35, 0.10), phase=0.5 + 0.2 * s)
    # arms: a few broad ribbons from the middle, one much longer than the others, and thinner ones around them
    arms = [(0.02, 0.09, 0.96, 0.088, 0.2), (-0.10, 0.12, 0.62, 0.070, 0.9), (0.12, 0.10, 0.60, 0.066, 2.3), (-0.06, -0.10, 0.70, 0.066, 5.0), (0.10, -0.12, 0.74, 0.064, 1.4), (-0.24, 0.05, 0.36, 0.044, 3.0), (0.26, 0.04, 0.38, 0.044, 4.2), (-0.19, -0.12, 0.46, 0.044, 3.8), (0.21, -0.12, 0.42, 0.042, 5.6)]
    for i, (x, z, long, wide, ph) in enumerate(arms):
        p = [(x * (1 + 0.35 * t) + (0.022 + 0.075 * t) * np.sin(ph + t * 5.6) * t ** 0.6 * (0.6 + 0.7 * long), 0.93 - long * t, z * (1 + 0.4 * t) + 0.05 * np.cos(ph + t * 5.0) * t) for t in np.linspace(0, 1, 11)]
        c.add(f"arm {i}", ribbon(p, wide, 0.024, [(0, 0x7FE4FF), (0.10, SKY), (0.32, BLUE), (0.75, DEEP), (1, 0x8A5CF0)], face=(0.4 * np.sin(ph), 0, 1), outline=[(0, 0.65), (0.12, 0.85), (0.3, 0.62), (0.5, 1), (0.72, 0.52), (0.88, 0.32), (1, 0.03)], twist=1.3 * np.cos(ph), cup=0.35, few=10 if long > 0.6 else 7), mat="jelly", finish=dict(light=0.8, edge=1.5, loose=0.5), ground=False, follow=((x, 0.93, z), 0.85, 0.75), phase=ph / 6.3, glow=[(0, 0.20), (0.15, 0.0), (1, 0.06)])
    # frilled mouth under the bell
    c.add("frill", [ribbon([(0.12 * np.sin(a), 0.94, 0.11 * np.cos(a)), (0.135 * np.sin(a + 0.15), 0.86, 0.125 * np.cos(a + 0.15)), (0.10 * np.sin(a + 0.4), 0.755, 0.095 * np.cos(a + 0.4))], 0.055, 0.016, [(0, ICE), (1, BLUE)], face=(np.sin(a), 0, np.cos(a)), outline=((0, 0.35), (0.55, 1), (1, 0.03)), cup=-0.3, few=3) for a in np.arange(5) * TAU / 5 + 0.3], mat="jelly", glow=[(0, 0.4), (1, 0.05)], ground=False, follow=((0, 0.93, 0), 0.4, 0.2))
    # the storm around it: one ribbon of light that winds down in a wide turn and thins out at both ends, with a gem it caught
    turnp = lambda t: (np.sin(0.4 + t * 8.2) * (0.50 + 0.10 * np.sin(t * 3.1)), 0.82 - 0.30 * t + 0.11 * np.sin(0.4 + t * 8.2), np.cos(0.4 + t * 8.2) * (0.46 + 0.08 * np.sin(t * 3.1)))
    c.add("storm", ribbon([turnp(t) for t in np.linspace(0, 1, 26)], 0.026, 0.006, [(0, 0x7A3CE0), (0.3, MAGENTA), (0.55, 0xFF7AE0), (0.8, MAGENTA), (1, 0x7A3CE0)], face=(0.25, 1, 0.5), outline=[(0, 0.03), (0.2, 0.7), (0.5, 1), (0.8, 0.7), (1, 0.03)], few=30), mat="energy", rough=0, glow=0.30, finish=dict(edge=0.0, light=0.15), mode="orbit", follow=lambda p: 0.35 + 0 * p[:, 0], ground=False)
    c.add("gem", rock((-0.60, 0.56, 0.12), (0.085, 0.10, 0.08), 0xFF4FAD, seed=4, n=11), mat="crystal", glow=0.30, mode="orbit", follow=lambda p: 0.35 + 0 * p[:, 0], ground=False)
    c.add("shards", [crystal((x, y - h, z), (x, y + h, z), 0.020, col, sides=5, seed=i, shoulder=0.5) for i, (x, y, z, h, col) in enumerate(((-0.27, 0.27, 0.10, 0.036, SKY), (0.30, 0.25, 0.05, 0.040, 0xB48CFF), (0.40, 0.50, -0.1, 0.026, PINK)))], mat="crystal", glow=0.15, mode="hover", follow=lambda p: 0.6 + 0 * p[:, 0], phase=0.3, ground=False)
    # light on glass, as on the concept sheet: a window high on the crown, a long curve inside the far side, the lip, and pink from the storm
    on = lambda a, y, r=0.40: tuple(lean(ball((np.sin(a) * r, y, np.cos(a) * r * 0.92), 0.001)).v.mean(0)); rad = lambda y: float(np.interp(y, [0.88, 0.93, 0.955, 1.02, 1.105, 1.20, 1.272], [0.45, 0.44, 0.39, 0.372, 0.35, 0.295, 0.20])); at = lambda a, y: on(a, y, rad(y))
    c.mark("bell", [at(0.62, 1.245), at(0.72, 1.205), at(0.80, 1.165)], 0.030, 0xE4F6FF, 0.9, (0.7, 0.5)); c.mark("bell", [at(0.95, 1.13), at(1.00, 1.10)], 0.013, 0xD0ECFF, 0.8, (0.6, 0.4))
    c.mark("bell", [at(1.18, 1.21), at(1.28, 1.13), at(1.34, 1.05), at(1.30, 0.975)], 0.010, 0xA8E4FF, 0.85); c.mark("bell", [at(-1.32, 1.16), at(-1.40, 1.08), at(-1.36, 0.985)], 0.012, 0xB48CFF, 0.7)
    c.mark("bell", [at(-0.95, 1.13), at(-0.82, 1.10), at(-0.78, 1.07)], 0.014, 0xE070E8, 0.75, (0.3, 0.2)); c.mark("bell", [at(-0.98, 1.05), at(-0.88, 1.025)], 0.010, 0xC860F0, 0.65)
    for i, (x, z, long, wide, ph) in enumerate(arms[:5]):
        p = [(x * (1 + 0.35 * t) + (0.022 + 0.075 * t) * np.sin(ph + t * 5.6) * t ** 0.6 * (0.6 + 0.7 * long) + wide * 0.35, 0.93 - long * t, z * (1 + 0.4 * t) + 0.05 * np.cos(ph + t * 5.0) * t + 0.03) for t in np.linspace(0.12, 0.85, 7)]
        c.mark(f"arm {i}", p, 0.009, 0x9AD4FF, 0.7)
