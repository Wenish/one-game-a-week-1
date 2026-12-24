"""Paper Plane: one fold more than yesterday's. It always arrives, just not always where you aimed."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; T = lambda m: m.turn(0.42, 0, 0, about=(0, 0.55, 0)).turn(0, 0.95, 0, about=(0, 0.55, 0)).turn(0, 0, 0.42, about=(0, 0.55, 0)).move(0.02, 0.14, 0)
    nose = (0, 0.60, 0.66); W = [(0, 0xFFFFFF), (0.6, 0xC8E8FF), (1, 0x7AB8F4)]; B = [(0, 0xE8F6FF), (0.6, 0x8AC4F8), (1, 0x3E7AE0)]
    for s in (-1, 1):
        c.add(f"wing {s}", T(sheet([nose, (s * 0.52, 0.66, -0.52), (s * 0.05, 0.60, -0.46)], W, 0.022)), mat="painted", rough=0); c.add(f"stripe {s}", T(sheet([(s * 0.27, 0.642, -0.06), (s * 0.36, 0.655, -0.24), (s * 0.055, 0.622, -0.24), (s * 0.055, 0.622, -0.06)], [(0, 0x4AD8E8), (1, 0x2A8AE8)], 0.030)), mat="painted", rough=0)
        c.add(f"keel {s}", T(sheet([nose, (s * 0.05, 0.60, -0.46), (0, 0.36, -0.40)], B, 0.022)), mat="painted", rough=0)
    # its way here: a dotted loop
    c.add("way", [ball((x, y, z), s, [(0, 0x7AD8FF), (1, 0xF4FCFF)], n=6) for x, y, z, s in ((-0.36, 0.45, -0.30, 0.055), (-0.52, 0.36, -0.28, 0.052), (-0.66, 0.42, -0.24, 0.048), (-0.66, 0.58, -0.22, 0.044), (-0.52, 0.62, -0.20, 0.041), (-0.44, 0.48, -0.14, 0.038), (-0.50, 0.30, -0.08, 0.035), (-0.63, 0.17, 0.0, 0.032))], mat="glow", glow=0.5, rough=0)
    # two small moons to fly between
    for x, y, z, s, col in ((-0.52, 0.10, 0.18, 0.30, 0xB8C4E8), (0.56, 0.12, 0.10, 0.22, 0xE8C8A8)): c.add(f"moon {x}", rock((x, y, z), s, [(0, dark(col)), (0.6, col), (1, light(col))], seed=7, n=18), [ball((x + a * s, y + b * s, z + s * 0.44), (s * 0.24, s * 0.20, 0.03), dark(col, 0.75), n=7) for a, b in ((-0.12, 0.12), (0.14, -0.10))], mat="hide", rough=0)
