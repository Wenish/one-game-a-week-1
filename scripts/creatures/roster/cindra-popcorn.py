"""Popcorn Golem: a striped box of popcorn that got up. Its arms and legs are popcorn too, and it's always about to pop."""
from kit.anatomy import *

RED, CREAM, CORN, BUTTER = 0xD03A2E, 0xFFEBC8, 0xFFF0CC, 0xF4B042

def pop(at, size, seed, warm=0.0):
    """One popped corn: a few lumps around a buttery heart."""
    r = np.random.default_rng(seed); at = vec(at); C = [(0, 0xE8942C), (0.4, 0xFFC860 if warm else 0xFFDC94), (1, 0xFFF4CC)]
    return [rock(at + d * size * 0.30, size * k, C, seed=seed + i, n=9) for i, (d, k) in enumerate(zip(unit(r.normal(0, 1, (3, 3))), (0.78, 0.70, 0.62)))]

def build(c):
    # the box: five strips from front to back, wider at the top, with a pointed edge
    for k in range(5):
        x = k - 2; C = [(0, dark(RED if k % 2 == 0 else 0xE8C090)), (0.35, RED if k % 2 == 0 else CREAM), (1, 0xEE5C40 if k % 2 == 0 else 0xFFF8E6)]
        c.add(f"strip {k}", block([(x * 0.100, 0.200, 0, 0.0505, 0.205), (x * 0.142, 0.790, 0, 0.0715, 0.285), (x * 0.146, 0.850 - 0.02 * (k % 2), 0, 0.042, 0.290)], C, up=(0, 0, 1), sides=4, cap=(0, 0)), mat="painted", rough=0.01)
    c.add("floor", block([(0, 0.185, 0, 0.262, 0.215), (0, 0.215, 0, 0.268, 0.220)], 0x8A2430, up=(0, 0, 1), sides=4, cap=(0, 0)), mat="painted", rough=0)
    # the face, on a paper label
    eyes(c, (0.120, 0.590, 0.268), 0.118, out=0.10, up=-0.10, tall=1.2)
    c.add("mouth", ball((0, 0.485, 0.258), (0.150, 0.110, 0.050), [(0, 0xE8586A), (0.45, 0x5A1420), (1, 0x2A0A14)], n=9), mat="ceramic", finish=dict(gloss=0)); c.add("tooth", box((0.018, 0.525, 0.282), (0.042, 0.030, 0.016), 0xFFF8E8), mat="ceramic", rough=0)
    # what's in it: a heap that spills over the edge
    heap = [(0, 0.90, 0.02, 0.25), (-0.17, 0.87, 0.12, 0.20), (0.17, 0.87, 0.14, 0.21), (-0.19, 0.87, -0.12, 0.20), (0.18, 0.87, -0.13, 0.20), (0.0, 0.88, 0.21, 0.19), (0.0, 0.88, -0.2, 0.19), (-0.09, 1.02, 0.05, 0.20), (0.10, 1.03, -0.02, 0.20), (0.01, 1.14, 0.03, 0.17)]
    for i, (x, y, z, s) in enumerate(heap): c.add(f"corn {i}", pop((x, y, z), s, 10 + i * 5, i % 3 == 0), mat="hide", rough=0, follow=((0, 0.8, 0), 0.5, 0.06), phase=0.1 * i)
    c.add("kernels", [ball(p, s, [(0, 0xB86A20), (0.6, BUTTER), (1, 0xFFE088)], n=6) for p, s in (((0.10, 0.98, 0.20), 0.065), ((-0.12, 0.965, 0.21), 0.060), ((0.24, 0.93, 0.02), 0.06))], mat="ceramic", rough=0)
    for s in (-1, 1):
        # arms and legs of popcorn, a big one for each fist
        c.add(f"shoulder {s}", pop((s * 0.335, 0.600, 0.02), 0.200, 70 + s), mat="hide", rough=0, follow=((s * 0.3, 0.6, 0), 0.4, 0.10)); c.add(f"elbow {s}", pop((s * 0.405, 0.500, 0.09), 0.185, 80 + s, 1), mat="hide", rough=0, follow=((s * 0.3, 0.6, 0), 0.4, 0.12))
        c.add(f"fist {s}", pop((s * 0.425, 0.400, 0.200), 0.235, 90 + s), mat="hide", rough=0, follow=((s * 0.3, 0.6, 0), 0.4, 0.14))
        c.add(f"foot {s}", pop((s * 0.140, 0.150, 0.040), 0.250, 60 + s), rock((s * 0.150, 0.060, 0.090), (0.20, 0.115, 0.25), [(0, 0xD88A30), (0.6, 0xFFD080), (1, 0xFFEFC0)], seed=3 + s, n=12), mat="hide", rough=0)
    c.mark(["strip 1", "strip 0"], [(-0.255, 0.74, 0.29), (-0.225, 0.56, 0.265), (-0.200, 0.40, 0.24)], 0.014, 0xFFF4E0, 0.7)
