"""Pillow Sheep: all of its wool is pillows. One look at it and you're counting."""
from kit.anatomy import *

LILAC, PINK, CREAM, NAVY, FACE = 0xA890D4, 0xE8A0B8, 0xF4E6E0, 0x5A58B8, 0x4A3A74

def pillow(at, size, color, turn=(0, 0, 0)):
    """Fat in the middle, with four pinched corners."""
    w, h, d = vec(size) / 2; a = np.arange(8) * TAU / 8 + TAU / 16 * 0; r = np.where(np.arange(8) % 2, 1.32, 0.90); x, z = np.cos(a), np.sin(a); ring = lambda k, y, q: np.stack([x * w * k * q, np.full(8, y * h), z * d * k * q], -1); even = np.where(np.arange(8) % 2, 1.06, 1.0)
    v, f = grid(np.array([ring(0.52, -1, even), ring(0.86, -0.62, even), ring(1, 0, r), ring(0.86, 0.62, even), ring(0.52, 1, even)])); return Mesh(v, f, [(0, dark(color, 0.75)), (0.5, color), (1, light(color, 0.35))], np.clip(v[:, 1] / (2 * h) + 0.5, 0, 1)).turn(*turn).move(*at)

def build(c):
    c.slant = 0.5
    c.add("core", stone([(0.12, -0.32), (0.235, -0.18), (0.250, 0.05), (0.17, 0.26)], (0, 0.520, -0.10), (0, 0, 1), 0x7A64A8, cuts=18, seed=2), mat="hide", rough=0)
    # a wobbly tower of them on its back, and one at each end
    heap = [((0.0, 0.700, -0.110), (0.58, 0.215, 0.62), CREAM, (0.0, 0.08, 0.03)), ((0.02, 0.860, -0.125), (0.50, 0.195, 0.52), PINK, (0.05, -0.22, -0.06)), ((-0.015, 1.005, -0.120), (0.43, 0.175, 0.44), NAVY, (-0.05, 0.30, 0.07)), ((0.02, 1.135, -0.130), (0.33, 0.150, 0.34), CREAM, (0.04, -0.15, -0.09)),
            ((0.235, 0.520, -0.10), (0.32, 0.170, 0.44), LILAC, (0.0, 0.0, -1.35)), ((-0.235, 0.520, -0.10), (0.32, 0.170, 0.44), LILAC, (0.0, 0.0, 1.35)), ((0.0, 0.520, -0.420), (0.40, 0.170, 0.32), PINK, (-1.35, 0.0, 0.0)), ((0.0, 0.520, 0.190), (0.38, 0.170, 0.32), PINK, (1.35, 0.0, 0.0))]
    for i, (p, s, col, t) in enumerate(heap):
        c.add(f"pillow {i}", pillow(p, s, col, t), mat="hide", rough=0.03, finish=dict(cavity=0.7)); n = euler(*t) @ vec([0, 1, 0]); n = n if (n @ (vec(p) - (0, 0.55, -0.1))) > 0 else -n; hidden = i < 3
        if not hidden: c.add(f"button {i}", turned([(0.026, -0.02), (0.030, 0.006), (0.018, 0.012)], vec(p) + n * s[1] * 0.50, n, 0xE8B060, sides=6), mat="metal", rough=0.03)
    nod = ((0, 0.72, 0.18), 0.6, 0.09)
    c.add("neck", block([(0, 0.600, 0.16, 0.11, 0.11), (0, 0.690, 0.340, 0.10, 0.10)], FACE, sides=7), mat="hide", follow=nod)
    was = len(c.pieces)
    c.add("head", block([(0, 0.850, 0.200, 0.110, 0.105), (0, 0.850, 0.310, 0.150, 0.150), (0, 0.780, 0.430, 0.118, 0.118), (0, 0.710, 0.520, 0.082, 0.076)], [(0, dark(FACE)), (0.4, FACE), (1, 0x7C6298)], sides=8, cap=(0.3, 0.3)), mat="hide", rough=0.05, follow=nod)
    c.add("nose", block([(-0.030, 0.722, 0.578, 0.008), (0, 0.706, 0.588, 0.014), (0.030, 0.722, 0.578, 0.008)], 0xF0A8B8, up=(0, 0, 1), sides=5), block([(-0.030, 0.668, 0.555, 0.005), (0, 0.660, 0.565, 0.007), (0.030, 0.668, 0.555, 0.005)], 0x241638, up=(0, 0, 1), sides=4), mat="ceramic", rough=0, follow=nod)
    # fast asleep: two closed lids with lashes
    for s in (-1, 1):
        q = vec([s * 0.098, 0.850, 0.415]); e = lambda x, y, z: tuple(q + (s * x, y, z)); c.add(f"lid {s}", ball(q + (0, 0.0, -0.012), (0.116, 0.084, 0.062), [(0, 0x8E74AC), (1, 0xC8A8D8)], turn=(-0.30, s * 0.45, 0), n=8), mat="hide", rough=0.02, follow=nod)
        c.add(f"lash {s}", block([(*e(-0.056, -0.004, 0.034), 0.011), (*e(-0.014, -0.036, 0.034), 0.016), (*e(0.032, -0.032, 0.014), 0.016), (*e(0.064, -0.002, -0.020), 0.011)], 0x140C2C, up=(0, 0, 1), sides=5), mat="ceramic", rough=0, follow=nod)
        c.add(f"ear {s}", plate([(s * 0.120, 0.900, 0.250), (s * 0.235, 0.880, 0.270), (s * 0.320, 0.780, 0.290)], 0.058, 0.032, [(0, FACE), (1, 0x7C6298)], face=(0, 0.3, 1), outline="leaf"), mat="hide", follow=nod)
        # little curled horns
        c.add(f"horn {s}", block([(s * 0.105, 0.965, 0.270, 0.044), (s * 0.200, 1.030, 0.230, 0.044), (s * 0.285, 0.990, 0.210, 0.036), (s * 0.290, 0.905, 0.240, 0.026), (s * 0.230, 0.880, 0.265, 0.008)], [(0, 0xC08A48), (0.5, 0xE8B870), (1, 0xFFE8B8)], up=(0, 0, 1), sides=6), mat="ceramic", rough=0.06, follow=nod)
    c.add("fringe", pillow((0, 1.000, 0.245), (0.215, 0.110, 0.185), CREAM, (0.25, 0.4, 0)), mat="hide", rough=0.03, follow=nod)
    for p in c.pieces[was:]:
        for m in p["meshes"] + p["light"]: m.move(0, -0.080, 0.075)
    four_legs(c, (0.130, 0.400, 0.09), (0.130, 0.400, -0.28), 0.058, FACE, paw=0.056, paw_color=0x2E2250, step=0.02)
