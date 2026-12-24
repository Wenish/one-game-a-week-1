"""Portal Belt: a wide belt whose buckle leads somewhere else."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; L = [(0, 0x5A3034), (0.5, 0x9A5A48), (1, 0xC8845C)]
    a = np.linspace(0.36, TAU - 0.36, 15); p = [(np.sin(t) * 0.62, 0.42 + 0.02 * np.sin(t * 3), np.cos(t) * 0.46) for t in a]
    c.add("belt", block([(*q, 0.022, 0.120) for q in p], L, up=(0, 1, 0), sides=4, cap=(0, 0)), mat="hide", rough=0.03); c.add("edges", [block([(q[0] * 1.02, q[1] + d * 0.112, q[2] * 1.02, 0.020, 0.018) for q in p], 0xE8B070, sides=4, cap=(0, 0)) for d in (-1, 1)], mat="metal", rough=0.02)
    c.add("studs", [ball((np.sin(t) * 0.655, 0.42, np.cos(t) * 0.49), 0.075, [(0, 0x2A8AC0), (1, 0xBFF8FF)], n=7) for t in (0.75, 1.15, 1.6, TAU - 0.75, TAU - 1.15, TAU - 1.6)], mat="crystal", glow=0.12, rough=0)
    m = vec([0, 0.42, 0.44]); c.add("buckle", turned([(0.24, 0), (0.30, 0.03), (0.315, 0.09), (0.28, 0.14), (0.235, 0.13), (0.225, 0.06)], m, (0, 0, 1), [(0, 0x6A3428), (0.5, 0xD8884A), (0.8, 0xFFD890), (1, 0x3A1E44)], sides=10), mat="metal", rough=0.03)
    c.add("bolts", [ball(m + (np.cos(t) * 0.285, np.sin(t) * 0.285, 0.125), 0.055, 0xFFF0C8, n=6) for t in np.arange(5) * TAU / 5 + 0.3], mat="metal", rough=0)
    # the way through: rings that go deeper
    c.add("portal", [turned([(r, z), (r - 0.055, z + 0.012), (0.02, z + 0.012)], m, (0, 0, 1), col, sides=n, turn=k * 0.4) for k, (r, z, col, n) in enumerate(((0.235, 0.05, 0x1E4AC8, 10), (0.180, 0.066, 0x2A8AF0, 9), (0.125, 0.082, 0x5AE0F8, 8), (0.070, 0.098, 0xF4FFFF, 7)))], mat="glow", glow=0.42, rough=0.05)
    c.add("spiral", [block([(*(m + (np.cos(t + k * 0.9) * (0.205 - k * 0.048), np.sin(t + k * 0.9) * (0.205 - k * 0.048), 0.095 + k * 0.012)), 0.016 - 0.004 * k) for k in range(4)], 0xE8FFFF, up=(0, 0, 1), sides=4) for t in np.arange(3) * TAU / 3], mat="glow", glow=0.7, rough=0)
