"""Orbit Swap: a brass orrery, just while its two moons change places."""
from kit.anatomy import *

def build(c):
    c.slant = 0; BR = [(0, 0x6A3428), (0.5, 0xC87A3C), (1, 0xFFD080)]
    c.add("base", turned([(0.36, 0), (0.38, 0.05), (0.24, 0.10), (0.10, 0.14), (0.055, 0.22), (0.075, 0.25), (0.045, 0.30), (0.045, 0.62), (0.085, 0.65), (0.085, 0.72), (0.03, 0.78)], color=BR, sides=10), mat="metal", rough=0.03)
    c.add("gears", [turned([(0.17, 0.32), (0.17, 0.365)], color=0xA85A34, sides=12), turned([(0.12, 0.44), (0.12, 0.48)], color=0xF0A858, sides=9)] + [box((np.sin(a) * 0.185, 0.343, np.cos(a) * 0.185), (0.045, 0.045, 0.045), 0xC8783E, turn=(0, a, 0)) for a in np.arange(9) * TAU / 9], mat="metal", rough=0.03)
    for s, y, z, R, col, seed in ((-1, 0.68, 0.10, 0.215, [(0, 0x2A4AB0), (0.5, 0x5A9AF0), (1, 0xC8F0FF)], 3), (1, 0.56, -0.02, 0.185, [(0, 0x5A3A9A), (0.5, 0xA88AE8), (1, 0xF0E0FF)], 8)):
        x = s * 0.50; c.add(f"arm {s}", block([(0, y - 0.0, 0, 0.032), (x * 0.55, y - 0.03, z * 0.6, 0.028), (x, y + 0.02, z, 0.026), (x, y + 0.14, z, 0.026)], BR, sides=5), block([(-x * 0.30, y + 0.01, -z * 0.3, 0.05), (0, y, 0, 0.034)], 0xA85A34, sides=6), mat="metal", rough=0.03)
        c.add(f"moon {s}", stone([(0.05, -R), (R * 0.80, -R * 0.55), (R, 0), (R * 0.80, R * 0.55), (0.05, R)], (x, y + 0.13 + R, z), (0.2, 1, 0), col, cuts=28, seed=seed), mat="crystal" if s < 0 else "hide", glow=0.05, rough=0)
        c.add(f"craters {s}", [ball(vec([x, y + 0.13 + R, z]) + unit(vec(d)) * R * 0.95, (R * k, R * k, R * 0.16), dark(0x5A7AC8 if s < 0 else 0x8A6AC8), turn=(-d[1] * 0.9, np.arctan2(d[0], d[2]), 0), n=7) for d, k in (((0.35, 0.3, 1), 0.42), ((-0.4, -0.25, 1), 0.32), ((-0.15, 0.65, 0.8), 0.24))], mat="hide", rough=0.05)
    # which way they go
    for s, y in ((1, 1.10), (-1, 0.40)):
        a = np.linspace(0.35, 2.55, 7) if s > 0 else np.linspace(3.5, 5.7, 7); p = [(np.cos(t) * 0.52, y + 0.10 * np.sin(t) * s, 0.16 + np.sin(t) * 0.30 * -s) for t in a]; C = [(0, 0x2A8AE0), (0.6, 0x5AF0F0), (1, 0xE0FFFF)]
        c.add(f"arrow {s}", block([(*q, 0.012 + 0.022 * k / 6, 0.012 + 0.012 * k / 6) for k, q in enumerate(p)], C, sides=4), mat="energy", glow=0.4, rough=0.02); d = unit(vec(p[-1]) - vec(p[-2])); e = vec(p[-1]); c.add(f"head {s}", block([(*(e - d * 0.02), 0.095, 0.03), (*(e + d * 0.16), 0.004)], 0xD8FFFF, sides=4, cap=(0, 0)), mat="energy", glow=0.5, rough=0)
