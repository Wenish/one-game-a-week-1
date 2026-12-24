"""Umbrella Ray: a ray that opens over its friends when it rains stones. The handle is its tail."""
from kit.anatomy import *

TOP, DEEP, BAND, PALE, PINK = 0x3C7CDC, 0x283C94, 0x7CD8F4, 0xDCEAFC, 0xE87CB4

def build(c):
    hover = dict(ground=False); lean = lambda m: m.turn(0.16, 0, -0.16, about=(0, 0.70, 0))
    # eight panels of cloth over eight ribs, drawn out to wings left and right
    n = 8; wide = lambda a: (0.60 if abs(np.sin(a)) > 0.9 else 0.52 if abs(np.sin(a)) > 0.5 else 0.44)
    ang = np.arange(n) * TAU / n + TAU / 16 * 0
    def P(a, u):  # u 0 at the top, 1 at the hem
        r = 0.62 * (1 + 0.22 * np.sin(a) ** 2) * (0.92 + 0.08 * np.cos(a)); return vec([np.sin(a) * r * np.sin(u * 1.32) / np.sin(1.32), 1.175 - 0.44 * u ** 1.9 - 0.02 * np.sin(a) ** 2 * u, np.cos(a) * r * 0.82 * np.sin(u * 1.32) / np.sin(1.32)])
    for i in range(n):
        a, b = ang[i], ang[(i + 1) % n] + (TAU if i == n - 1 else 0); m = (a + b) / 2; us = (0.10, 0.45, 0.78, 1.0); rows = []
        for u in us: hem = -0.055 if u == 1 else 0; rows.append([P(a, u), P(m, u * (1 - 0.02 * u)) * (0.985, 1, 0.985) - (0, hem, 0), P(b, u)])
        rows = np.array(rows); v = np.vstack([rows.reshape(-1, 3), rows.reshape(-1, 3) - (0, 0.030, 0)]); f = []; k = len(us) * 3
        for r in range(len(us) - 1):
            for j in range(2): p, q = r * 3 + j, r * 3 + j + 1; f += [(p, p + 3, q + 3), (p, q + 3, q), (k + p, k + q + 3, k + p + 3), (k + p, k + q, k + q + 3)]
        rim = [0, 1, 2, 5, 8, 11, 10, 9, 6, 3]
        for x, y in zip(rim, rim[1:] + rim[:1]): f += [(x, y, k + y), (x, k + y, k + x)]
        cols = [(0, 0x5C9CF0), (0.5, TOP), (0.86, DEEP), (0.93, BAND), (1, PALE)] if i % 2 else [(0, 0xB4DCFC), (0.5, 0x7CB8F0), (0.86, 0x4C84D4), (0.93, PALE), (1, PALE)]
        c.add(f"panel {i}", lean(Mesh(v, f, cols, np.tile(np.repeat(us, 3), 2))), mat="painted", rough=0.02, follow=((0, 1.0, 0), 0.8, 0.10), phase=i / 8, **hover)
    c.add("ribs", [lean(ball(P(a, 1.0) + (0, -0.018, 0), (0.042, 0.050, 0.042), 0xE8A860, n=6)) for a in ang], mat="metal", rough=0, **hover)
    c.add("tip", lean(turned([(0.085, 0), (0.092, 0.03), (0.040, 0.07), (0.026, 0.15), (0.010, 0.20)], (0, 1.150, 0), color=[(0, dark(0xB8743A)), (1, 0xF0B870)], sides=7)), mat="metal", rough=0.02, **hover)
    # its face is the cloth itself, over the rim it looks out from; underneath only what joins it to the tail
    c.add("body", lean(turned([(0.060, 0.50), (0.120, 0.60), (0.210, 0.78), (0.24, 0.90)], (0, 0, 0.02), color=[(0, PINK), (0.4, 0x9CB4E8), (1, DEEP)], sides=9)), mat="hide", rough=0.04, **hover)
    for s in (-1, 1):
        a, u = s * 0.40, 0.66; p = P(a, u); f = unit(np.cross(P(a, u + 0.02) - p, P(a + 0.02, u) - p)); yaw = np.arctan2(f[0], f[2]); pitch = np.arcsin(f[1])
        c.add(f"eye {s}", lean(ball(p + f * 0.012, (0.120, 0.150, 0.075), INK, turn=(-pitch * 0.75, yaw, 0), n=9)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25), **hover); c.add(f"spark {s}", lean(ball(p + f * 0.048 + (0.022, 0.036, 0), (0.038, 0.042, 0.022), 0xF4F0FF, n=6)), mat="eye", glow=0.6, **hover)
        q = P(s * 0.74, 0.80); g = unit(vec([s * 0.6, 0.5, 0.7])); c.add(f"cheek {s}", lean(ball(q, (0.085, 0.052, 0.040), 0xF09CC0, turn=(-0.5, s * 0.7, 0), n=7)), mat="painted", rough=0, **hover)
        # its wings are drawn out past the hem
        c.add(f"wing {s}", lean(plate([(s * 0.63, 0.815, 0.0), (s * 0.73, 0.735, -0.02), (s * 0.795, 0.60, -0.03)], 0.150, 0.030, [(0, TOP), (0.6, BAND), (1, PALE)], face=(s * 0.7, 1, 0.3), outline=[(0, 0.95), (0.5, 0.75), (1, 0.05)])), mat="painted", follow=((s * 0.5, 0.9, 0), 0.5, 0.25), phase=0.2 * s, **hover)
    c.add("smile", lean(block([(*(P(x, 0.80 + 0.03 * (1 - abs(x) / 0.14)) + (0, 0.012, 0.012)), 0.013) for x in (-0.14, -0.07, 0.07, 0.14)], 0x2A1C50, up=(0, 0, 1), sides=5)), mat="ceramic", rough=0, **hover)
    # the tail is the stick and its hook
    c.add("tail", lean(block([(0, 0.52, 0.02, 0.050), (0, 0.36, 0.02, 0.036), (0, 0.20, 0.02, 0.034), (0.03, 0.095, 0.02, 0.036), (0.115, 0.055, 0.02, 0.036), (0.195, 0.105, 0.02, 0.036), (0.205, 0.185, 0.02, 0.032)], [(0, 0x9CB4E8), (0.3, PINK), (1, 0xC84C84)], up=(0, 0, 1), sides=6, cap=(0, 0.4))), mat="ceramic", rough=0.03, follow=((0, 0.52, 0), 0.6, 0.12), **hover)
