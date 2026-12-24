"""Group Hug: three plants that have decided everything will be fine. One of them has spines, and nobody minds."""
from kit.anatomy import *

def face(c, name, x, y, z, k, turn):
    for s in (-1, 1): c.add(f"{name} eye {s}", block([(x + s * 0.080 * k - 0.030 * k, y - 0.005, z, 0.011 * k), (x + s * 0.080 * k, y + 0.024 * k, z + 0.004, 0.012 * k), (x + s * 0.080 * k + 0.030 * k, y - 0.005, z, 0.011 * k)], INK, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add(f"{name} smile", block([(x - 0.035 * k, y - 0.070 * k, z, 0.010 * k), (x, y - 0.090 * k, z + 0.004, 0.012 * k), (x + 0.035 * k, y - 0.070 * k, z, 0.010 * k)], INK, up=(0, 0, 1), sides=5), [ball((x + s * 0.130 * k, y - 0.055 * k, z - 0.008), (0.055 * k, 0.036 * k, 0.02), 0xF48AA0, n=7) for s in (-1, 1)], mat="painted", rough=0)

def build(c):
    c.slant = 0.4
    def body(name, x, z, r, h, col, seed): c.add(name, stone([(r * 0.80, 0.0), (r, h * 0.2), (r * 1.02, h * 0.6), (r * 0.72, h * 0.90), (r * 0.30, h)], (x, 0.0, z), color=[(0, dark(col)), (0.5, col), (1, light(col))], cuts=26, seed=seed, flats=[((0, h * 0.62, r * 0.93), (0, 0.05, 1))]), mat="hide", rough=0)
    body("cactus", 0.0, -0.06, 0.25, 0.94, 0x4E9A50, 4); body("moss", -0.36, 0.08, 0.225, 0.64, 0x9AC84E, 7); body("sprout", 0.36, 0.08, 0.215, 0.60, 0x5ABFA0, 11)
    face(c, "cactus", 0.0, 0.640, 0.182, 1.0, 0); face(c, "moss", -0.34, 0.420, 0.285, 0.95, 0); face(c, "sprout", 0.34, 0.390, 0.275, 0.92, 0)
    c.add("spines", [crystal((np.sin(a) * 0.23, y, np.cos(a) * 0.23 - 0.06), (np.sin(a) * 0.31, y + 0.02, np.cos(a) * 0.31 - 0.06), 0.014, 0xFFF4D0, sides=4) for a, y in ((-0.75, 0.80), (0.75, 0.80), (-1.2, 0.70), (1.2, 0.70), (-0.5, 0.88), (0.5, 0.88), (0.0, 0.84))], mat="ceramic", rough=0)
    # arms around each other
    G = [(0, 0x3E7A3E), (1, 0x7ACC5A)]; c.add("long arms", [block([(s * 0.20, 0.50, 0.10, 0.075), (s * 0.42, 0.56, 0.24, 0.068), (s * 0.52, 0.42, 0.30, 0.062), (s * 0.46, 0.30, 0.33, 0.066)], G, up=(0, 0, 1), sides=6) for s in (-1, 1)], mat="hide", rough=0.02)
    c.add("short arms", block([(-0.20, 0.27, 0.24, 0.050), (-0.07, 0.36, 0.28, 0.048), (0.03, 0.38, 0.27, 0.052)], [(0, 0x6A9A3A), (1, 0xB8E068)], up=(0, 0, 1), sides=6), block([(0.21, 0.20, 0.24, 0.048), (0.10, 0.25, 0.29, 0.046), (0.0, 0.25, 0.29, 0.050)], [(0, 0x3A8A78), (1, 0x7AD8B8)], up=(0, 0, 1), sides=6), mat="hide", rough=0.02)
    # a flower, a tuft and two leaves
    c.add("flower", [plate([(0.02, 0.94, -0.03), (0.02 + np.sin(a) * 0.10, 0.99, np.cos(a) * 0.10 - 0.03), (0.02 + np.sin(a) * 0.16, 1.05, np.cos(a) * 0.16 - 0.03)], 0.062, 0.020, [(0, 0xF05A8A), (1, 0xFFC0D4)], face=(-np.sin(a), 0.8, -np.cos(a)), outline="petal") for a in np.arange(6) * TAU / 6], ball((0.02, 0.99, -0.03), 0.09, 0xFFD860, n=8), mat="painted", rough=0)
    c.add("leaves", leaf((0.37, 0.58, 0.06), (0.62, 0.80, 0.08), 0.09, 0x7AE0B0, bow=0.04), leaf((0.37, 0.58, 0.06), (0.22, 0.84, 0.04), 0.08, 0x9AF0C0, bow=0.04), [leaf((-0.36, 0.62, 0.06), (-0.36 + d, 0.82 - abs(d) * 0.5, 0.08), 0.045, 0xC8E868) for d in (-0.13, 0.0, 0.12)], mat="painted", rough=0.03)
    q = vec([-0.02, 1.27, 0.05]); c.add("heart", [ball(q + (s * 0.055, 0.035, 0), (0.13, 0.13, 0.08), 0xFF6A8A, n=8) for s in (-1, 1)], sheet([q + (-0.108, 0.010, 0), q + (0.108, 0.010, 0), q + (0, -0.125, 0)], 0xFF6A8A, 0.075), mat="glow", glow=0.3, rough=0)
