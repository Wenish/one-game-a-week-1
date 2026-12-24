"""Return Ticket: there and back. The conductor doesn't ask how the first half went."""
from kit.anatomy import *

def build(c):
    c.slant = 0.2; T = lambda m: m.turn(-0.14, 0, 0.16, about=(0, 0.56, 0)); K = [(0, 0x9A6AD8), (0.5, 0xD8B8F8), (1, 0xF8EEFF)]
    # the ticket: corners cut out, a tear line, a moon on one half
    c.add("ticket", T(box((-0.12, 0.56, 0), (0.80, 0.60, 0.035), K)), T(box((0.46, 0.56, 0), (0.30, 0.60, 0.035), [(0, 0xD84A9A), (0.5, 0xFF8AC4), (1, 0xFFD0E8)])), mat="painted", rough=0)
    c.add("holes", [T(ball((0.295, y, 0.0), (0.045, 0.045, 0.05), 0x3A1E5A, n=7)) for y in np.linspace(0.30, 0.82, 8)], [T(ball((x, y, 0.0), (0.13, 0.13, 0.05), 0x2A1448, n=9)) for x in (-0.52, 0.61) for y in (0.26, 0.86)], mat="hide", rough=0)
    c.add("border", [T(block([(x0, y0, 0.022, 0.009), (x1, y1, 0.022, 0.009)], 0x7A3AB8, up=(0, 0, 1), sides=4)) for x0, y0, x1, y1 in ((-0.40, 0.81, 0.22, 0.81), (-0.40, 0.31, 0.22, 0.31), (-0.46, 0.75, -0.46, 0.37))], mat="painted", rough=0)
    a = np.linspace(0.75, TAU - 0.75, 9); q = vec([-0.24, 0.57, 0.024]); c.add("moon", T(sheet([q + (0.02, 0, 0), *[q + (np.cos(t) * 0.17, np.sin(t) * 0.17, 0) for t in a]], 0x7A3AB8, 0.02)), T(ball(q + (0.075, 0.0, 0.004), (0.24, 0.24, 0.03), 0xE4CCFA, n=12)), mat="painted", rough=0)
    c.add("star", [T(crystal((-0.02, 0.57, 0.03), (-0.02 + np.sin(t) * 0.10, 0.57 + np.cos(t) * 0.10, 0.03), 0.024, 0x7A3AB8, sides=4)) for t in np.arange(4) * TAU / 4], [T(block([(x, 0.42, 0.024, 0.012), (x + 0.0, 0.70, 0.024, 0.012)], 0x7A3AB8, up=(0, 0, 1), sides=4)) for x in (0.14, 0.175, 0.20)], mat="painted", rough=0)
    # two arrows that chase each other on the stub
    for k in (0, 1):
        b = np.linspace(0.45, 2.75, 5) + k * np.pi; P = [(0.46 + np.cos(t) * 0.095, 0.56 + np.sin(t) * 0.125, 0.026) for t in b]; e, d = vec(P[-1]), unit(vec(P[-1]) - vec(P[-2])); x = vec([-d[1], d[0], 0]); c.add(f"around {k}", T(block([(*p, 0.017) for p in P], 0x6A1450, up=(0, 0, 1), sides=4)), T(sheet([e + d * 0.075, e + x * 0.045, e - x * 0.045], 0x6A1450, 0.025)), mat="painted", rough=0)
    # wings of a moth, so it finds the way
    for s in (-1, 1): c.add(f"wing {s}", T(plate([(s * 0.10, 0.84, -0.05), (s * 0.30, 1.06, -0.10), (s * 0.44, 1.26, -0.14)], 0.17, 0.02, [(0, 0x4A2A8A), (0.55, 0x9A6AE0), (0.8, 0xFFC8F0), (1, 0x5A2A8A)], face=(-s * 0.2, 0, 1), outline="petal")), T(ball((s * 0.31, 1.07, -0.075), (0.10, 0.12, 0.03), 0xFFD87A, n=9)), mat="painted", rough=0)
    c.add("rail", [box((x, 0.03, 0.22), (0.07, 0.05, 0.30), [(0, 0x3A2048), (1, 0x8A5A88)]) for x in np.linspace(-0.58, 0.58, 6)], [box((0, 0.075, z), (1.30, 0.035, 0.035), [(0, 0x8A7AB0), (1, 0xE8DCFF)]) for z in (0.14, 0.30)], mat="metal", rough=0)
