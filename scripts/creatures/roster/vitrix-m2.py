"""Glider Ray: a ray folded from airmail paper, banking through a curve. Its tail is a kite string with bows."""
from kit.anatomy import *

PAPER, SHADE, INKY, RED, SKY = 0xDCE6FA, 0x8FA4DC, 0x3A4CA8, 0xE0507C, 0x5CB4F0

def sheet(points, thick, color):
    """A flat piece of folded paper: any convex outline with a little thickness."""
    p = vec(points); n = unit(np.cross(p[1] - p[0], p[2] - p[0])); m = Mesh(np.vstack([p + n * thick, p - n * thick]), np.zeros((0, 3), int), color, np.tile(np.clip(np.linalg.norm(p - p[0], axis=1) / np.linalg.norm(p - p[0], axis=1).max(), 0, 1), 2)); m.hull = True; return m

def build(c):
    c.slant = 0.4
    tilt = lambda m: m.scale(1.20, about=(0, 0.6, 0)).turn(0.78, 0, 0, about=(0, 0.62, 0)).turn(0, 0.12, -0.24, about=(0, 0.62, 0)).move(-0.06, 0.02, 0); put = lambda n, parts, mat="painted", **k: c.add(n, [tilt(m) for m in flat_(parts)], mat=mat, ground=False, **k)
    nose, tail = (0, 0.62, 0.50), (0, 0.64, -0.36)
    for s in (-1, 1):
        # the wing is three folds: broad and pale, a turned-up tip, a dark one below
        put(f"wing {s}", sheet([(0, 0.665, 0.50), (s * 0.03, 0.700, -0.38), (s * 0.40, 0.735, -0.30), (s * 0.505, 0.730, -0.14), (s * 0.20, 0.690, 0.26)], 0.012, [(0, 0xF6F8FF), (0.5, PAPER), (1, 0xA8BCEC)]), rough=0, follow=((0, 0.7, 0), 0.6, 0.16))
        put(f"tip {s}", sheet([(s * 0.385, 0.728, -0.31), (s * 0.500, 0.722, -0.13), (s * 0.640, 0.860, -0.30), (s * 0.560, 0.855, -0.44)], 0.012, [(0, SKY), (1, 0x9CDCFF)]), rough=0, follow=((0, 0.7, 0), 0.6, 0.22))
        put(f"fold {s}", sheet([(s * 0.004, 0.690, 0.47), (s * 0.012, 0.735, -0.34), (s * 0.185, 0.738, -0.30), (s * 0.135, 0.714, 0.20)], 0.016, [(0, PAPER), (1, SHADE)]), rough=0)
        put(f"keel {s}", sheet([(s * 0.006, 0.655, 0.47), (s * 0.085, 0.66, -0.30), (0, 0.52, -0.32), (0, 0.565, 0.18)], 0.010, [(0, SHADE), (1, INKY)]), rough=0)
        # fin horns at the mouth, as a ray has them
        put(f"horn {s}", sheet([(s * 0.045, 0.655, 0.42), (s * 0.135, 0.665, 0.33), (s * 0.150, 0.625, 0.52), (s * 0.105, 0.615, 0.55)], 0.012, [(0, SKY), (1, 0x9CDCFF)]), rough=0)
    # stripes along the wings' front edge, like an airmail letter
    for s in (-1, 1):
        for i in range(5):
            a, b = vec([s * 0.065, 0.688, 0.420]), vec([s * 0.475, 0.748, -0.120]); u, v = i / 5 + 0.03, i / 5 + 0.13; w = vec([0, 0, -0.050]); put(f"stripe {s} {i}", sheet([a + (b - a) * u, a + (b - a) * v, a + (b - a) * v + w, a + (b - a) * u + w], 0.010, RED if i % 2 == 0 else INKY), rough=0, follow=((0, 0.7, 0), 0.6, 0.16))
    for s in (-1, 1):
        e = tilt(ball((s * 0.100, 0.742, 0.265), (0.096, 0.076, 0.096), INK, n=8)); c.add(f"eye {s}", e, mat="ceramic", ground=False, finish=dict(gloss=0, edge=0, light=0.25)); c.add(f"spark {s}", tilt(ball((s * 0.100 + 0.016, 0.772, 0.285), (0.028, 0.022, 0.028), 0xF4F0FF, n=6)), mat="eye", glow=0.6, ground=False)
    # the string and its bows
    q = [tuple(tilt(ball((0, 0.655, -0.35), 0.001)).v.mean(0)), (0.20, 1.06, -0.38), (0.42, 1.04, -0.42), (0.58, 0.86, -0.38), (0.60, 0.62, -0.32), (0.50, 0.42, -0.26)]; sway = dict(follow=((0, 0.66, -0.33), 0.7, 0.45))
    c.add("string", block([(*p, 0.014) for p in q], INKY, up=(0, 0, 1), sides=4), mat="hide", ground=False, **sway)
    for i in (2, 3, 4, 5):
        x, y, z = q[i]; col = (RED, SKY)[i % 2]; k = 0.080
        c.add(f"bow {i}", [plate([(x, y, z), (x + s * k * 0.7, y + 0.012, z), (x + s * k * 1.25, y + 0.02 * s, z)], 0.052, 0.018, [(0, dark(col)), (1, light(col))], face=(0, 0.3, 1), outline=[(0, 0.25), (0.8, 1), (1, 0.85)]) for s in (-1, 1)], mat="painted", rough=0.03, ground=False, **sway)

def flat_(p): return [m for g in p for m in flat_(g)] if isinstance(p, (list, tuple)) else [p]
