"""Fan the Flames: a folding fan, and a small fire that enjoys the attention."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; p = vec([0.16, 0.24, 0.10]); n = 9; A = np.linspace(-0.62, 1.42, n + 1)
    dirn = lambda a: vec([np.sin(a), np.cos(a), 0])
    for k in range(n):
        a, b = A[k], A[k + 1]; col = [(0, 0x8A1A28), (0.55, 0xE8482E), (1, 0xFFC060)] if k % 2 else [(0, 0xA83020), (0.55, 0xFF8038), (1, 0xFFE4A0)]; z = 0.05 if k % 2 else -0.0
        c.add(f"fold {k}", sheet([p + dirn(a) * 0.30 + (0, 0, 0.0), p + dirn(a) * 0.86 + (0, 0, z), p + dirn((a + b) / 2) * 0.93 + (0, 0, 0.02), p + dirn(b) * 0.86 + (0, 0, 0.05 - z), p + dirn(b) * 0.30], col, 0.024), mat="painted", rough=0)
    c.add("ribs", [block([(*(p - dirn(a) * 0.10 + (0, 0, 0.03)), 0.017), (*(p + dirn(a) * 0.52 + (0, 0, 0.045)), 0.012)], [(0, 0x5A2A20), (1, 0xE8A860)], up=(0, 0, 1), sides=4) for a in A], mat="hide", rough=0); c.add("pin", ball(p + (0, 0, 0.06), (0.09, 0.09, 0.06), 0xFFD070, n=8), mat="metal", rough=0)
    c.add("tassel", block([(*(p + (0.02, -0.03, 0.05)), 0.012), (0.24, 0.08, 0.16, 0.014)], 0xFFD070, up=(0, 0, 1), sides=5), block([(0.24, 0.10, 0.16, 0.022), (0.27, 0.00, 0.17, 0.045)], [(0, 0xFFE09A), (1, 0xE8902C)], up=(0, 0, 1), sides=6), mat="painted", rough=0.02)
    # the fire: a big one with a face
    flame(c, "fire", (-0.36, 0.02, 0.22), 0.80, 0.24, lean=(-0.20, 0), seed=6, tongues=5); c.add("coal", [rock((x, 0.05, z), s, [(0, 0x2A1428), (1, 0x8A4A48)], seed=i, n=11) for i, (x, z, s) in enumerate(((-0.52, 0.24, 0.17), (-0.34, 0.36, 0.18), (-0.18, 0.26, 0.15), (-0.40, 0.10, 0.16)))], mat="hide", rough=0)
    [c.add(f"eye {s}", ball((-0.37 + s * 0.075, 0.300, 0.440), (0.062, 0.082, 0.04), INK, n=8), mat="ceramic", rough=0) for s in (-1, 1)]
    c.add("mouth", ball((-0.37, 0.215, 0.450), (0.085, 0.060, 0.03), 0x6A1420, n=8), mat="ceramic", rough=0)
