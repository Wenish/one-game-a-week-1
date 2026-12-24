"""Magma Hydra: three heads, three opinions, one lake of magma. One is awake, one is delighted and one would rather sleep."""
from kit.anatomy import *

ROCK, ASH, LAVA, EMBER, TEAL = 0x5A3A58, 0x8E6478, 0xFF8A34, 0xD8402E, 0x3AA89C

def head(c, name, base, path, k, yaw, tilt, mood):
    """One neck and what it thinks. `path` goes from the body up, `k` is the size of the head."""
    F = dict(follow=(base, 1.1, 0.14), phase={"awake": 0.0, "happy": 0.35, "sleepy": 0.7}[mood]); p = spline(vec([(*base, 0.110)] + path), 6)
    c.add(f"{name} neck", block([tuple(q) for q in p], [(0, 0xFFB04C), (0.12, LAVA), (0.45, EMBER), (1, 0xA82E3C)], up=(0, 0, 1), sides=7), mat="glow", glow=0.22, rough=0.05, **F)
    # collars of cooled rock, the glow shows between them
    for i in range(5): a, b = p[i][:3], p[i + 1][:3]; m, d, w = (a + b) / 2, unit(b - a), (p[i][3] + p[i + 1][3]) / 2; c.add(f"{name} collar {i}", turned([(w * 0.98, -0.044), (w * 1.24, -0.020), (w * 1.20, 0.022), (w * 0.94, 0.040)], tuple(m), tuple(d), [(0, dark(ROCK)), (0.6, ROCK), (1, ASH)], sides=7, turn=0.3 * i), mat="hide", rough=0.08, **F)
    top = p[-1][:3]; h = lambda m: m.scale(k, about=(0, 0, 0)).turn(tilt, 0, 0, about=(0, 0, 0)).turn(0, yaw, 0, about=(0, 0, 0)).move(*(top + (0, 0.030, 0)))
    c.add(f"{name} skull", h(block([(0, 0.030, -0.130, 0.080, 0.070), (0, 0.050, -0.020, 0.150, 0.120), (0, 0.035, 0.110, 0.125, 0.090), (0, 0.010, 0.235, 0.095, 0.064), (0, 0.000, 0.290, 0.072, 0.044)], [(0, ROCK), (0.6, 0x7A4C68), (1, ASH)], sides=8)), mat="hide", rough=0.06, **F)
    gape = dict(awake=0.055, happy=0.110, sleepy=0.030)[mood]; c.add(f"{name} jaw", h(block([(0, -0.060, 0.000, 0.105, 0.046), (0, -0.060 - gape * 0.6, 0.140, 0.092, 0.034), (0, -0.050 - gape, 0.255, 0.062, 0.024)], [(0, ROCK), (1, ASH)], sides=6)), mat="hide", rough=0.05, **F)
    c.add(f"{name} mouth", h(block([(0, -0.045, 0.040, 0.092, 0.030 + gape * 0.2), (0, -0.040 - gape * 0.35, 0.225, 0.064, 0.018 + gape * 0.25)], [(0, 0xFFE09A), (1, LAVA)], sides=6)), mat="glow", glow=0.55, rough=0, **F)
    c.add(f"{name} nostrils", [h(rock((s * 0.044, 0.048, 0.262), (0.050, 0.034, 0.050), ASH, seed=2, n=9)) for s in (-1, 1)], mat="hide", rough=0, **F)
    c.add(f"{name} horns", [h(horn([(s * 0.070, 0.135, -0.040), (s * 0.115, 0.215, -0.120), (s * 0.125, 0.295, -0.150)], 0.034, TEAL, tip=0xB8F0D8)) for s in (-1, 1)], [h(horn([(s * 0.130, 0.040, -0.040), (s * 0.205, 0.060, -0.110), (s * 0.235, 0.110, -0.150)], 0.026, TEAL, tip=0xB8F0D8)) for s in (-1, 1)], mat="ceramic", rough=0.03, **F)
    if mood == "awake":
        c.add(f"{name} eyes", [h(ball((s * 0.115, 0.092, 0.072), (0.088, 0.098, 0.050), [(0, 0xE88A2C), (0.4, 0xFFC84C), (1, 0xFFF0B8)], turn=(-0.1, s * 0.75, 0), n=8)) for s in (-1, 1)], mat="eye", glow=0.5, **F); c.add(f"{name} pupils", [h(ball((s * 0.133, 0.092, 0.088), (0.026, 0.076, 0.022), 0x1A0C20, turn=(-0.1, s * 0.75, 0), n=7)) for s in (-1, 1)], mat="ceramic", rough=0, finish=dict(gloss=0, light=0.2, edge=0), **F)
    else:
        y = 1 if mood == "happy" else -1; c.add(f"{name} eyes", [h(block([(s * 0.140, 0.085 - 0.018 * y, 0.030, 0.012), (s * 0.146, 0.085 + 0.026 * y, 0.062, 0.019), (s * 0.134, 0.085 + 0.026 * y, 0.104, 0.019), (s * 0.118, 0.085 - 0.018 * y, 0.134, 0.012)], 0xFFC860, up=(s, 0.2, 0.5), sides=5)) for s in (-1, 1)], mat="glow", glow=0.45, rough=0, **F)
    if mood == "happy": c.add(f"{name} tongue", h(block([(0, -0.075, 0.150, 0.040, 0.014), (0.01, -0.105, 0.270, 0.040, 0.013), (0.02, -0.165, 0.300, 0.026, 0.010)], [(0, 0xC03050), (1, 0xF87C8A)], sides=5)), mat="ceramic", rough=0.02, **F)

def build(c):
    c.slant = 0.4
    # the body: rock plates that swim on magma
    c.add("core", stone([(0.20, 0.120), (0.330, 0.210), (0.355, 0.330), (0.280, 0.460), (0.16, 0.540)], (0, 0, -0.080), color=[(0, EMBER), (0.5, LAVA), (1, 0xFFC860)], cuts=22, wide=(1.0, 1.02), seed=4), mat="glow", glow=0.38, rough=0)
    r = np.random.default_rng(5); rows = ((0.200, 0.335, 9, 0.0, 0.21), (0.340, 0.345, 9, 0.35, 0.205), (0.465, 0.265, 7, 0.1, 0.19))
    c.add("plates", [rock((np.sin(a) * w, y + r.uniform(-0.012, 0.012), -0.080 + np.cos(a) * w), (s * (0.62 + 0.55 * abs(np.cos(a))), s * 0.70, s * (0.62 + 0.55 * abs(np.sin(a)))), [(0, dark(ROCK)), (0.5, ROCK), (1, ASH)], seed=int(100 * y) + j, n=13) for y, w, n, a0, s in rows for j, a in enumerate(np.arange(n) * TAU / n + a0)], mat="hide", rough=0)
    head(c, "middle", (0.0, 0.500, -0.020), [(0.02, 0.720, -0.110, 0.094), (0.0, 0.950, -0.050, 0.080), (0.0, 1.085, 0.040, 0.078)], 1.0, 0.0, 0.10, "awake")
    head(c, "left", (0.170, 0.460, 0.030), [(0.330, 0.620, 0.000, 0.086), (0.440, 0.790, 0.040, 0.072), (0.440, 0.880, 0.120, 0.070)], 0.88, 0.45, -0.22, "happy")
    head(c, "right", (-0.170, 0.440, 0.050), [(-0.340, 0.560, 0.060, 0.086), (-0.450, 0.630, 0.160, 0.074), (-0.440, 0.600, 0.260, 0.070)], 0.88, -0.30, 0.32, "sleepy")
    for n, x, z, d in (("front", 0.230, 0.130, 0.06), ("back", 0.240, -0.280, -0.05)):
        for s in (-1, 1): f = vec([s * (x + 0.045), 0.0, z + d]); c.add(f"{n} leg {s}", block([(s * x, 0.260, z, 0.125), (f[0], 0.110, f[2], 0.092), (f[0], 0.0, f[2] + 0.01, 0.110)], [(0, ROCK), (1, dark(ROCK))], up=(0, 0, 1), sides=7, cap=(0.2, 0)), [rock(tuple(f + (dx, 0.030, 0.098 - abs(dx) * 0.4)), (0.062, 0.060, 0.060), TEAL, seed=3, n=9) for dx in (-0.060, 0.0, 0.060)], mat="hide", rough=0.06)
    T = dict(follow=((0, 0.24, -0.38), 0.8, 0.18)); c.add("tail", block([(0, 0.270, -0.350, 0.130), (0.05, 0.170, -0.510, 0.092), (0.19, 0.105, -0.590, 0.064), (0.35, 0.110, -0.550, 0.042), (0.45, 0.190, -0.470, 0.008)], [(0, ROCK), (0.7, ASH), (0.85, LAVA), (1, 0xFFD070)], sides=7), mat="hide", rough=0.06, **T)
