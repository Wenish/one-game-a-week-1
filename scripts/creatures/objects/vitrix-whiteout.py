"""Whiteout: shake it once and nobody sees their own hand any more."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4
    c.add("base", turned([(0.42, 0.0), (0.44, 0.03), (0.40, 0.16), (0.36, 0.22), (0.30, 0.23)], color=[(0, 0x2A2468), (0.5, 0x4A4AB8), (1, 0x8A9AF0)], sides=11), mat="hide", rough=0.02); c.add("band", turned([(0.415, 0.085), (0.440, 0.09), (0.430, 0.13), (0.405, 0.135)], color=0xFFD890, sides=11), mat="metal", rough=0)
    # the snow globe: glass as facets, thin enough to look through is done with rims of light
    c.add("snow", turned([(0.36, 0.20), (0.41, 0.33), (0.38, 0.40), (0.20, 0.47), (0.05, 0.48)], color=[(0, 0x8AB8F0), (0.5, 0xE8F6FF), (1, 0xFFFFFF)], sides=11), mat="hide", rough=0.03)
    c.add("house", box((-0.05, 0.56, 0.0), (0.24, 0.20, 0.20), [(0, 0x6A3A5A), (1, 0xC87A6A)]), sheet([(-0.20, 0.65, 0.13), (0.10, 0.65, 0.13), (0.06, 0.82, 0.0), (-0.16, 0.82, 0.0)], 0xF4FCFF, 0.05), sheet([(-0.20, 0.65, -0.13), (0.10, 0.65, -0.13), (0.06, 0.82, 0.0), (-0.16, 0.82, 0.0)], 0xD8ECFF, 0.05), box((-0.05, 0.55, 0.102), (0.075, 0.11, 0.02), 0xFFD060), mat="hide", rough=0.01)
    c.add("tree", [turned([(0.12 - k * 0.03, 0.0), (0.02, 0.17)], (0.19, 0.46 + k * 0.10, 0.08), color=[(0, 0x1E6A78), (0.6, 0x4AC0B0), (1, 0xF4FFFF)], sides=7) for k in range(3)], mat="hide", rough=0.03)
    # wind: flakes and streaks in a spiral all around, bigger than the glass
    r = np.random.default_rng(4); c.add("glass", [ring((0, 0.60, 0), 0.435, 0.013, 0xC8F0FF, face=f, n=16) for f in ((0.0, 0.0, 1), (1, 0, 0.25))], ring((0, 0.78, 0), 0.39, 0.011, 0xC8F0FF, face=(0, 1, 0), n=14), mat="crystal", rough=0, glow=0.15)
    c.add("wind", [ribbon([(np.cos(a) * R, y + k * 0.05, np.sin(a) * R * 0.8 + 0.05) for k, a in enumerate(np.linspace(b, b + 1.9, 6))], 0.050, 0.018, [(0, 0x7AC8F8), (0.5, 0xF4FCFF), (1, 0xFFFFFF)], face=(0, 0.5, 1), few=8) for b, y, R in ((0.15, 0.36, 0.60), (1.9, 0.62, 0.58), (3.6, 0.50, 0.60), (4.9, 0.78, 0.50))], mat="glow", glow=0.35, rough=0)
    c.add("flakes", [ball(p, s, 0xFFFFFF, n=6) for p, s in [((np.cos(a) * w, y, np.sin(a) * w * 0.8), s) for a, w, y, s in zip(r.uniform(0, TAU, 22), r.uniform(0.25, 0.68, 22), r.uniform(0.45, 1.2, 22), r.uniform(0.035, 0.065, 22))]], mat="glow", glow=0.6, rough=0)
