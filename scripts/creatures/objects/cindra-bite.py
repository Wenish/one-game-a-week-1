"""Last Bite: a chocolate cookie somebody has nearly finished."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; m = vec([0, 0.60, 0]); R = 0.56; C = [(0, 0x8A4A2A), (0.4, 0xD08A48), (0.8, 0xE8B068), (1, 0xB87038)]
    a0, a1 = 1.25, 1.25 + TAU * 0.80; n = 11
    for i in range(n):
        a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; k = R * (1 + 0.035 * np.sin(i * 2.3)); w = 0.115
        p = [m + (0, 0, 0)] + [m + (np.cos(t) * k, np.sin(t) * k, 0) for t in (a, b)]; q = [vec(x) + (0, 0, s * w * (1 if j == 0 else 0.62)) for s in (1, -1) for j, x in enumerate(p)]; mid = [m + (np.cos(t) * k * 0.70, np.sin(t) * k * 0.70, s * w * 1.05) for s in (1, -1) for t in (a, b)]
        g = Mesh(np.array(q + mid), np.zeros((0, 3)), C); g.hull = True; g.u = np.random.default_rng(i).uniform(0.45, 0.8, len(g.v)); c.add(f"slice {i}", g, mat="hide", rough=0, finish=dict(line=0.0))
    bite = m + (np.cos(1.25 - TAU * 0.10) * 0.50, np.sin(1.25 - TAU * 0.10) * 0.50, 0)
    c.add("crumbled edge", [rock(m + (np.cos(t) * r, np.sin(t) * r, z), 0.115, 0xF4CC90, seed=i, n=11) for i, (t, r, z) in enumerate(((1.23, 0.48, 0.02), (1.20, 0.34, 0.03), (1.05, 0.21, 0.04), (0.62, 0.11, 0.05), (0.10, 0.20, 0.04), (-0.02, 0.33, 0.03), (0.0, 0.48, 0.02)))], mat="hide", rough=0)
    c.add("chips", [rock(m + (np.cos(t) * r, np.sin(t) * r, 0.125), (s, s * 0.9, 0.09), [(0, 0x2A1220), (1, 0x7A4440)], seed=i + 30, n=10) for i, (t, r, s) in enumerate(((2.0, 0.36, 0.13), (2.9, 0.42, 0.11), (3.5, 0.20, 0.14), (4.0, 0.42, 0.12), (4.7, 0.27, 0.12), (5.3, 0.42, 0.13), (2.5, 0.14, 0.09)))], mat="ceramic", rough=0)
    c.add("crumbs", [rock((x, s * 0.4, z), s, 0xD89850, seed=i + 50, n=10) for i, (x, z, s) in enumerate(((0.42, 0.24, 0.13), (0.58, 0.10, 0.09), (0.30, 0.36, 0.08), (-0.34, 0.26, 0.09)))], mat="hide", rough=0)
    # still warm where it was bitten
    c.add("ember", [block([(*(m + (np.cos(t) * r, np.sin(t) * r, 0.055)), 0.020), (*(m + (np.cos(u) * q, np.sin(u) * q, 0.06)), 0.020)], 0xFFA040, up=(0, 0, 1), sides=4) for (t, r), (u, q) in zip(((1.25, 0.55), (1.22, 0.36), (1.0, 0.18), (0.3, 0.15)), ((1.22, 0.36), (1.0, 0.18), (0.3, 0.15), (-0.02, 0.40)))], mat="glow", glow=0.5)
