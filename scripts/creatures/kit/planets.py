"""
The sixteen energy cards: every planet in four stages. 1 a pebble of a planet, 2 grown, 3 with its ring and full of life,
4 broken open so that its heart shows. Bodies are the same block of stone; what stands on it tells the planets apart.
"""
from .anatomy import *

SEA = dict(cindra=[(0, 0x4A1A24), (0.5, 0x9A3428), (1, 0xE07040)], vitrix=[(0, 0x1A2E8A), (0.5, 0x2E6AD0), (1, 0x8AD4F8)], mosshara=[(0, 0x1E4A48), (0.5, 0x3A8A50), (1, 0x9AD86A)], nocthra=[(0, 0x221448), (0.5, 0x5A38A0), (1, 0xB08AE8)])
GLOW = dict(cindra=[(0, 0xFFF0B0), (0.5, 0xFFA040), (1, 0xE8482A)], vitrix=[(0, 0xFFFFFF), (0.5, 0x7AE8FF), (1, 0x3A8AF0)], mosshara=[(0, 0xFFFFD0), (0.5, 0xB8F060), (1, 0x4AB04A)], nocthra=[(0, 0xFFF0FF), (0.5, 0xD08AFF), (1, 0x7A3AE0)])
RING = dict(cindra=0xF0A050, vitrix=0xB8F0FF, mosshara=0xF0C0D0, nocthra=0xE0C0FF)

def around(n, seed):
    """Even places on a ball, starting at the side you see."""
    r = np.random.default_rng(seed); i = np.arange(n) + 0.5; a = np.arccos(1 - 2 * i / n); b = np.pi * (1 + 5 ** 0.5) * i; d = np.stack([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)], 1); return unit(d + r.normal(0, 0.12, d.shape))

def life(c, planet, m, R, n, seed, big, skip=lambda d: False):
    G = GLOW[planet]; put = lambda d, k=1.0: m + d * R * k
    for i, d in enumerate(around(n, seed)):
        if d[2] < -0.45 or skip(d): continue
        s = big * (0.75 + 0.5 * ((i * 7) % 5) / 4); x = unit(np.cross(d, [0.1, 1, 0.2])); y = np.cross(x, d); kind = i % 3
        if planet == "cindra":
            if kind == 0: c.add(f"volcano {i}", block([(*put(d, 0.90), 0.17 * s), (*put(d, 1.0 + 0.24 * s), 0.075 * s)], [(0, 0x5A2028), (1, 0xC86040)], up=x, sides=6, cap=(0, 0)), mat="hide", rough=0.06); c.add(f"lava {i}", block([(*put(d, 1.0 + 0.20 * s), 0.06 * s), (*put(d, 1.0 + 0.46 * s), 0.075 * s), (*put(d, 1.0 + 0.70 * s), 0.004)], G, up=x, sides=5), mat="glow", glow=0.45, rough=0.08)
            elif kind == 1: c.add(f"crack {i}", [block([(*(put(d, 0.99) + (x * np.cos(t) + y * np.sin(t)) * 0.02), 0.026 * s), (*(put(unit(d + (x * np.cos(t) + y * np.sin(t)) * 0.38 * s), 0.99)), 0.010)], 0xFFA840, up=d, sides=4) for t in np.arange(3) * TAU / 3 + i], mat="glow", glow=0.5, rough=0)
            else: c.add(f"rock {i}", rock(put(d, 0.98), 0.20 * s, [(0, 0x3A1620), (1, 0xA84A34)], seed=i, n=12), mat="hide", rough=0)
        elif planet == "vitrix":
            if kind == 0: c.add(f"ice {i}", [crystal(put(d, 0.9) + (x * a + y * b) * 0.07 * s, put(d, 1.0 + h * s) + (x * a + y * b) * 0.15 * s, 0.055 * s, [(0, 0x2E6AD0), (1, 0xE8FCFF)], sides=5, seed=i + k) for k, (a, b, h) in enumerate(((0, 0, 0.55), (1, 0.3, 0.32), (-0.7, 0.8, 0.36)))], mat="crystal", glow=0.16)
            elif kind == 1: c.add(f"cloud {i}", [rock(put(d, 1.06) + x * k * 0.10 * s, (0.17 * s * (1 - abs(k) * 0.3),) * 3, [(0, 0x9AC0F0), (1, 0xFFFFFF)], seed=i + k, n=12) for k in (-1, 0, 1)], mat="hide", rough=0)
            else: c.add(f"wave {i}", plate([put(unit(d - x * 0.30 * s), 1.0), put(d, 1.03), put(unit(d + x * 0.30 * s), 1.0)], 0.055 * s, 0.03, 0x9AF0FF, face=d, outline="leaf"), mat="glow", glow=0.2)
        elif planet == "mosshara":
            if kind == 0: c.add(f"trunk {i}", block([(*put(d, 0.92), 0.040 * s), (*put(d, 1.0 + 0.26 * s), 0.028 * s)], 0x8A5A40, up=x, sides=5), mat="painted"); c.add(f"tree {i}", rock(put(d, 1.0 + 0.36 * s), 0.27 * s, [(0, 0x2E7A44), (1, 0xA8E868)], seed=i, n=13), rock(put(d, 1.0 + 0.50 * s) + x * 0.05 * s, 0.18 * s, [(0, 0x4A9A48), (1, 0xC8F48A)], seed=i + 5, n=12), mat="hide", rough=0)
            elif kind == 1: c.add(f"flower {i}", [plate([put(d, 1.03), put(d, 1.08) + (x * np.cos(t) + y * np.sin(t)) * 0.08 * s, put(d, 1.07) + (x * np.cos(t) + y * np.sin(t)) * 0.15 * s], 0.055 * s, 0.018, [(0, 0xC8487A), (1, 0xFFC0D0)], face=d, outline=[(0, 0.4), (0.6, 1), (1, 0.3)]) for t in np.arange(5) * TAU / 5], mat="painted", rough=0.03); c.add(f"heart {i}", ball(put(d, 1.09), 0.085 * s, 0xFFF0A0, n=7), mat="glow", glow=0.5, rough=0)
            else: c.add(f"hill {i}", rock(put(d, 0.95), 0.30 * s, [(0, 0x2E6A48), (1, 0x7AC85A)], seed=i, n=13), mat="hide", rough=0)
        else:
            if kind == 0: c.add(f"spire {i}", [crystal(put(d, 0.9) + (x * a + y * b) * 0.06 * s, put(d, 1.0 + h * s) + (x * a + y * b) * 0.10 * s, 0.06 * s, [(0, 0x3A1E80), (0.7, 0x9A5AF0), (1, 0xFFD0FF)], sides=4, seed=i + k) for k, (a, b, h) in enumerate(((0, 0, 0.60), (1, -0.4, 0.34)))], mat="crystal", glow=0.20)
            elif kind == 1: c.add(f"crater {i}", turned([(0.16 * s, -0.03), (0.17 * s, 0.025), (0.12 * s, 0.045), (0.10 * s, 0.0), (0.02, -0.005)], put(d, 0.985), d, [(0, 0x5A38A0), (0.6, 0xC0A0F0), (0.8, 0x2A1858), (1, 0x1A0E3A)], sides=8), mat="hide", rough=0.06)
            else: c.add(f"window {i}", [ball(put(unit(d + x * a + y * b), 1.0), 0.055 * s, 0xFFE0A0, n=6) for a, b in ((0, 0), (0.16, 0.05), (0.05, 0.17))], mat="glow", glow=0.7, rough=0)

def planet(c, name, stage):
    c.slant = 0.3; m = vec([0, 0.62, 0]); R = (0.36, 0.42, 0.42, 0.50)[stage - 1]; seed = dict(cindra=3, vitrix=11, mosshara=5, nocthra=8)[name]
    ball_ = lambda r, k=0: stone([(r * 0.12, -r), (r * 0.74, -r * 0.66), (r, 0), (r * 0.74, r * 0.66), (r * 0.12, r)], m, (0.2, 1, 0), SEA[name], cuts=30, seed=seed + k)
    if stage < 4:
        c.add("body", ball_(R), mat="hide" if name != "vitrix" else "ceramic", rough=0); life(c, name, m, R, (9, 15, 22)[stage - 1], seed, (1.0, 1.0, 0.85)[stage - 1])
        if stage == 3:
            t = unit(vec([0.30, 1, 0.38])); x = unit(np.cross(t, [0, 0, 1])); y = np.cross(t, x); col = RING[name]
            c.add("ring", [block([(*(m + (x * np.cos(a) + y * np.sin(a)) * r), w, 0.014), (*(m + (x * np.cos(a + 0.27) + y * np.sin(a + 0.27)) * r), w, 0.014)], cl, up=t, sides=4, cap=(0, 0)) for r, w, cl in ((0.70, 0.055, [(0, dark(col)), (1, col)]), (0.83, 0.030, light(col, 0.4))) for a in np.arange(24) * TAU / 24], mat="crystal", glow=0.10, rough=0.03)
        return
    # broken open: the front half of the shell is gone in shards, and the heart hangs in the opening
    o = unit(vec([-0.10, 0.10, 1])); keep = []
    for i, d in enumerate(around(46, seed)):
        f = d @ o
        if f > 0.52: continue
        x = unit(np.cross(d, [0.1, 1, 0.2])); y = np.cross(x, d); w = 0.175; out = R * (1.0 + 0.05 * ((i * 3) % 4) + (0.10 if f > 0.25 else 0)); v = np.array([d * out * k + (x * np.cos(t) + y * np.sin(t)) * w * (1.1 if k == 1 else 0.85) for k in (1, 0.76) for t in np.arange(6) * TAU / 6 + i]) + m
        g = Mesh(v, np.zeros((0, 3)), SEA[name]); g.hull = True; g.u = np.repeat([0.85, 0.2], 6); keep.append(g)
    c.add("shell", keep, mat="hide" if name != "vitrix" else "ceramic", rough=0.03); c.add("hollow", stone([(0.05, -R * 0.8), (R * 0.6, -R * 0.5), (R * 0.76, 0), (R * 0.6, R * 0.5), (0.05, R * 0.8)], m - o * 0.16, (0, 1, 0), dark(SEA[name][0][1], 0.8), cuts=24, seed=seed), mat="hide", rough=0)
    G = GLOW[name]; h = m + o * 0.25
    # a heart, cut like a gem
    c.add("heart", [crystal(h + (s * 0.02, -0.29, 0), h + (s * 0.115, 0.19, 0), 0.155, [(0, G[2][1]), (0.6, G[1][1]), (1, G[0][1])], sides=7, seed=4 + s, shoulder=0.72, narrow=0.10) for s in (-1, 1)], mat="crystal", glow=0.42); c.add("spark", ball(h + (0, 0.02, 0.09), (0.16, 0.16, 0.10), 0xFFFFFF, n=8), mat="glow", glow=0.9, rough=0)
    life(c, name, m, R, 26, seed, 0.85, skip=lambda d: d @ o > 0.35)
