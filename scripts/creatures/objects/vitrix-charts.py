"""Star Charts: a night sky you can roll up, with the best way marked in light."""
from kit.anatomy import *

def build(c):
    c.slant = 0.2; T = lambda m: m.turn(-0.22, 0, 0.05, about=(0, 0.45, 0))
    c.add("chart", T(block([(-0.60, 0.45, 0.05, 0.36, 0.022), (-0.25, 0.45, -0.03, 0.36, 0.022), (0.15, 0.45, 0.01, 0.36, 0.022), (0.60, 0.45, 0.05, 0.36, 0.022)], [(0, 0x1E3A90), (0.5, 0x2A5AB8), (1, 0x1E3A90)], up=(0, 0, 1), sides=4, cap=(0, 0), turn=0.5)), mat="painted", rough=0.02)
    for s in (-1, 1): c.add(f"roll {s}", T(block([(s * 0.62, 0.06, 0.06, 0.085), (s * 0.62, 0.84, 0.06, 0.085)], [(0, 0xD8B890), (0.5, 0xFFF0D0), (1, 0xC8A880)], up=(0, 0, 1), sides=7, cap=(0, 0))), T(block([(s * 0.62, -0.06, 0.06, 0.036), (s * 0.62, 0.96, 0.06, 0.036)], 0xB8703A, up=(0, 0, 1), sides=6)), [T(ball((s * 0.62, y, 0.06), 0.11, 0xF0B060, n=8)) for y in (-0.07, 0.97)], mat="painted", rough=0.03)
    P = [vec(p) for p in ((-0.42, 0.26, 0.035), (-0.27, 0.56, 0.025), (-0.05, 0.42, 0.03), (0.14, 0.62, 0.04), (0.36, 0.52, 0.055), (0.28, 0.24, 0.05))]
    c.add("way", [T(block([(*a, 0.012), (*b, 0.012)], 0x9AECFF, up=(0, 0, 1), sides=4)) for a, b in zip(P, P[1:])], mat="glow", glow=0.4, rough=0)
    c.add("stars", [T(crystal(p + (np.cos(t) * -0.005, np.sin(t) * -0.005, 0.01), p + (np.cos(t) * l, np.sin(t) * l, 0.012), l * 0.34, 0xFFF4C0, sides=4, shoulder=0.25, seed=1)) for i, p in enumerate(P) for l in ((0.135 if i in (0, 5) else 0.085),) for t in np.arange(4) * TAU / 4 + 0.3], mat="glow", glow=0.7, rough=0)
    c.add("dots", [T(ball((x, y, 0.035), 0.026, 0xBFE4FF, n=6)) for x, y in ((-0.44, 0.66), (-0.10, 0.70), (0.42, 0.70), (0.06, 0.24), (-0.18, 0.20), (0.46, 0.34), (-0.46, 0.44))], mat="glow", glow=0.5, rough=0); c.add("planet", T(ball((0.10, 0.40, 0.03), (0.10, 0.10, 0.04), 0xE8A050, n=8)), mat="painted", rough=0)
