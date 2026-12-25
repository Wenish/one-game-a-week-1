"""Thunder Bolt: the drums of the thunder god, on their hoop under a storm cloud, and what comes out when somebody hits them all at once."""
from kit.anatomy import *

BOLT = vec([(-0.02, 1.33), (0.33, 1.33), (0.12, 0.98), (0.36, 0.98), (0.09, 0.61), (0.27, 0.61), (-0.07, 0.13), (-0.01, 0.48), (-0.22, 0.48), (-0.01, 0.84), (-0.25, 0.84)])
STROKES = [(10, 0, 1, 2, 9), (9, 2, 3, 4, 7, 8), (7, 4, 5, 6)]  # its three strokes, by corner

def zigzag(z, thick, color, grow=0.0):
    """The bolt, cut from one plate, every stroke with a peak in its middle. `grow` makes it that much wider all around."""
    a, b = BOLT - np.roll(BOLT, 1, 0), np.roll(BOLT, -1, 0) - BOLT; n = [unit(np.stack([-e[:, 1], e[:, 0]], -1)) for e in (a, b)]
    p = BOLT + grow * (n[0] + n[1]) / np.maximum(0.45, 1 + (n[0] * n[1]).sum(1))[:, None]; k = len(p); mid = vec([p[list(q)].mean(0) for q in STROKES]); at = lambda q, z: np.column_stack([q, np.full(len(q), z)])
    v = np.concatenate([at(p, z + thick / 2), at(p, z - thick / 2), at(mid, z + thick), at(mid, z - thick / 2)]); f = []
    for i in range(k): j = (i + 1) % k; f += [(j, i, k + i), (j, k + i, k + j)]
    for m, q in enumerate(STROKES):
        for i, j in zip(q, q[1:] + q[:1]): f += [(j, i, 2 * k + m), (k + i, k + j, 2 * k + 3 + m)]
    return Mesh(v, f, color, (v[:, 1] - 0.13) / 1.2)

def build(c):
    c.slant = 0.4; RED, IRON, GOLD = 0xC02C34, 0x4A3448, 0xE0A048; M = dict(mat="metal", rough=0.03, finish=dict(metal=0.3, gloss=0.5))
    # the stone it strikes, split open and hot inside
    for s in (-1, 1): c.add(f"stone {s}", stone([(0.250, -0.110), (0.290, 0.0), (0.200, 0.110)], (s * 0.235, 0.130, 0.030), color=[(0, 0x2A1A34), (0.6, 0x4A3048), (1, 0x7A4A52)], cuts=20, seed=4 + s, wide=(0.92, 0.80), uneven=0.16), mat="hide", rough=0.03)
    c.add("heat", block([(0, 0.030, 0.030, 0.090, 0.150), (0, 0.150, 0.030, 0.060, 0.170), (0, 0.215, 0.030, 0.030, 0.120)], [(0, 0xFF6A28), (1, 0xFFE890)], up=(0, 0, 1), sides=6), mat="glow", glow=0.35, rough=0)
    # a hoop of six drums
    C = vec([0, 0.790, -0.130]); R = 0.560
    c.add("hoop", ring(tuple(C), R, 0.030, GOLD, n=24), **M)
    for i, a in enumerate((0.72, 1.42, 2.12, -0.72, -1.42, -2.12)):
        p = C + (np.sin(a) * R, np.cos(a) * R, 0.030); axis = (np.sin(a) * 0.35, np.cos(a) * 0.12, 1)
        c.add(f"drum {i}", turned([(0.112, -0.090), (0.142, -0.030), (0.142, 0.030), (0.112, 0.090)], tuple(p), axis, [(0, dark(RED)), (0.5, RED), (1, 0xE05048)], sides=9), mat="hide", rough=0.02)
        front = p + unit(axis) * 0.088; c.add(f"skin {i}", turned([(0.112, -0.012), (0.112, 0.014)], tuple(front), axis, [(0, 0xE8C8A0), (1, 0xFFF0D8)], sides=9), mat="hide", rough=0)
        c.add(f"rim {i}", ring(tuple(front), 0.116, 0.018, GOLD, face=axis, n=9), ball(tuple(front + unit(axis) * 0.014), (0.080, 0.080, 0.022), GOLD, n=8), **M)
    # the cloud, in a few heavy lumps
    for i, (x, y, z, r) in enumerate(((0, 1.440, 0.0, 0.230), (-0.270, 1.395, -0.02, 0.180), (0.275, 1.400, -0.02, 0.185), (-0.120, 1.330, 0.120, 0.150), (0.150, 1.335, 0.115, 0.150))):
        c.add(f"cloud {i}", stone([(r * 0.62, -r * 0.55), (r, -r * 0.10), (r * 0.86, r * 0.38), (r * 0.40, r * 0.72)], (x, y, z), color=[(0, 0xD8703C), (0.25, 0x6A3A5A), (1, 0x43305E)], cuts=18, seed=11 + i, wide=(1.15, 0.9), uneven=0.08), mat="hide", rough=0.02)
    # the bolt, on a darker one that keeps its edge
    c.add("edge", zigzag(0.150, 0.060, 0xC8401C, 0.050), mat="glow", glow=0.10, rough=0)
    c.add("bolt", zigzag(0.205, 0.070, [(0, 0xFF9A1C), (0.5, 0xFFC63A), (1, 0xFFEE9A)]), mat="glow", glow=0.24, rough=0)
    # what it throws up where it lands
    c.add("splinters", [plate([(np.sin(a) * 0.10, 0.200 + np.cos(a) * 0.05, 0.200), (np.sin(a) * (0.36 + 0.08 * (i % 2)), 0.200 + np.cos(a) * (0.27 + 0.07 * (i % 2)), 0.260)], 0.052, 0.030, [(0, 0xFFF4C0), (1, 0xFF8030)], outline="blade") for i, a in enumerate((-1.35, -0.85, 0.80, 1.30))], mat="glow", glow=0.32, rough=0)
