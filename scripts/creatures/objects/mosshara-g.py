"""Vine Mantle: a cloak of big leaves on a branch, closed with a flower."""
from kit.anatomy import *

def build(c):
    G = [0x2E6A44, 0x3E8A48, 0x5AAA48, 0x86C858]; c.slant = 0.4
    # open in front, so that it's a cloak and not a cone
    way = lambda b: np.pi + (b - 0.5) * 5.1
    surf = lambda a, b: vec([(0.17 + 0.42 * a ** 0.75) * np.sin(way(b)), 1.02 - 0.92 * a, (0.11 + 0.27 * a) * np.cos(way(b))])
    c.add("lining", [plate([surf(0, b) * (0.9, 1, 0.9), surf(0.5, b) * (0.93, 1, 0.93), surf(1.0, b) * (0.95, 1, 0.95)], 0.13, 0.03, [(0, 0x4A2A54), (1, 0x7A3A5A)], face=vec([surf(0.5, b)[0], 0, surf(0.5, b)[2]]), outline=[(0, 0.6), (1, 1)]) for b in np.linspace(0.02, 0.98, 9)], mat="hide", rough=0.03)
    for k, (t, n, w) in enumerate(((0.66, 6, 0.20), (0.36, 6, 0.175), (0.08, 5, 0.155))):
        ls = []
        for i in range(n):
            b = np.clip((i + 0.5) / n + (0.5 / n if k % 2 else 0) - (0.25 / n if k % 2 else 0), 0.05, 0.95); p, q, r = surf(t, b), surf(t + 0.20, b), surf(min(t + 0.43, 1.12), b); o = unit(vec([p[0], 0.12, p[2]])); ls.append(plate([p + o * 0.04, q + o * 0.075, r + o * 0.08], w, 0.026, [(0, dark(G[k])), (0.5, G[k]), (1, light(G[k], 0.35))], face=o, outline=[(0, 0.35), (0.4, 1), (0.75, 0.75), (1, 0.04)], cup=-0.3))
        c.add(f"leaves {k}", ls, mat="painted", rough=0.04)
    c.add("collar", [plate([surf(0.0, b) + (0, -0.01, 0), surf(0.0, b) * (1.5, 1, 1.5) + (0, 0.10, 0), surf(0, b) * (1.95, 1, 1.95) + (0, 0.17, 0)], 0.115, 0.022, [(0, 0x4A8A3C), (1, 0xB8E878)], face=(0, 1, 0), outline="leaf") for b in np.linspace(0.04, 0.96, 6)], mat="painted", rough=0.04)
    c.add("branch", block([(-0.42, 1.14, -0.02, 0.034), (-0.12, 1.10, 0, 0.042), (0.20, 1.12, 0, 0.040), (0.46, 1.20, -0.02, 0.026)], [(0, 0x5A3A34), (0.5, 0x9A6A48), (1, 0x5A3A34)], up=(0, 0, 1), sides=6), block([(0, 1.10, 0, 0.024), (0.02, 1.24, 0, 0.024), (0.10, 1.32, 0, 0.022), (0.16, 1.26, 0, 0.018)], 0x8A5A40, up=(0, 0, 1), sides=5), mat="painted")
    c.add("clasp", [plate([(np.sin(a) * 0.02, 0.965 + np.cos(a) * 0.02, 0.155), (np.sin(a) * 0.075, 0.965 + np.cos(a) * 0.075, 0.190), (np.sin(a) * 0.125, 0.965 + np.cos(a) * 0.125, 0.180)], 0.050, 0.02, [(0, 0xB0407A), (1, 0xFFA0C0)], outline="leaf") for a in np.arange(5) * TAU / 5], mat="painted", rough=0.03); c.add("clasp heart", ball((0, 0.965, 0.190), 0.085, 0xFFE08A, n=8), mat="eye", glow=0.4)
