"""
The worlds behind the cards, one for each planet in three steps: 1 for commons, 2 for uncommons, 3 for rares. Built from the same blocks as the
creatures and painted by the same painter, at half size (paint.py doubles them). The camera looks from +z. The middle stays free for the
figure. Step 1 is only a floor and two low stones, so the figure is all there is to read. Each step adds things, always to the sides.
"""
from kit.shape import *

# floor, its light, stone, dark stone, glow
TONES = {
    "cindra": (0x4A2030, 0x6E3440, 0x5A2A3A, 0x341A2E, 0xFF7A3C), "vitrix": (0x22386E, 0x345A9A, 0x2C4688, 0x1C2A5A, 0x40D0E8), "mosshara": (0x24483E, 0x3A6A4C, 0x3A4A48, 0x20322E, 0xA8F060),
    "nocthra": (0x3A2866, 0x523A88, 0x3E2C6E, 0x261A4A, 0xFF4FAD), "cafe": (0x5A3238, 0x7E4A44, 0x6A3C40, 0x3E2430, 0xFFB45E),
}

def land(tone, rng, flat=0.0):
    """A floor of large uneven faces that rises a little at the back."""
    n, m = 12, 14; x, z = np.meshgrid(np.linspace(-3.4, 3.4, n), np.linspace(3.6, -4.6, m)); x = x + rng.normal(0, 0.10, x.shape); z = z + rng.normal(0, 0.10, z.shape); far = np.clip((np.hypot(x, z) - 0.45) / 1.1, 0, 1)
    y = (rng.normal(0, 0.15, x.shape) * np.clip(1.6 - z * 0.5, 0.3, 1) - 0.05 * (z > -1)) * far * (1 - flat) + np.clip(-z - 1.4, 0, 9) * 0.07 * (1 - flat) - 0.004
    v = np.stack([x, y, z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(n - 1), indexing="ij"); a = (i * n + j).ravel(); f = np.stack([a, a + 1, a + n + 1, a, a + n + 1, a + n], -1).reshape(-1, 3); low = np.array([[0, -2.0, -0.5]]); rim = np.concatenate([np.arange(n), np.arange(1, m) * n + n - 1, (m - 1) * n + np.arange(n)[-2::-1], np.arange(m - 2, 0, -1) * n]); k = len(v)
    return Mesh(np.vstack([v, low]), np.vstack([f, np.stack([np.roll(rim, -1), rim, np.full(len(rim), k)], -1)]), tone, np.append(np.clip((z.ravel() + 4.6) / 6.1, 0, 1), 0))

def boulder(rng, x, z, s, color, tall=0.7): return rock((x, s * tall * 0.36, z), (s, s * tall, s * 0.9), color, seed=int(rng.integers(999)), n=13)

def spire(c, rng, x, z, s, t, name):
    c.add(name, block([(x, -0.1, z, 0.26 * s, 0.22 * s), (x + 0.03 * s, 0.5 * s, z, 0.19 * s, 0.17 * s), (x + rng.normal() * 0.10 * s, 1.0 * s, z, 0.13 * s, 0.11 * s), (x + rng.normal() * 0.16 * s, 1.45 * s, z, 0.02 * s)], [(0, t[3]), (0.6, t[2]), (1, t[1])], up=(0, 0, 1), sides=6), block([(x + 0.24 * s, -0.1, z + 0.1 * s, 0.14 * s), (x + 0.25 * s, 0.35 * s, z + 0.1 * s, 0.09 * s), (x + 0.30 * s, 0.62 * s, z + 0.1 * s, 0.01)], [(0, t[3]), (1, t[2])], up=(0, 0, 1), sides=5), mat="painted", rough=0.16, fine=0.021, finish=dict(crack=0.7, edge=0.5))
def gems(c, rng, x, z, s, t, name):
    cols = ([(0, 0x1C2C78), (0.6, 0x3A6AD8), (1, 0x8AE4FF)], [(0, 0x2A2478), (0.6, 0x5A4AC8), (1, 0xB8A0FF)]) if t[4] == 0x40D0E8 else ([(0, 0x3A1A5A), (0.6, 0x9A2E90), (1, 0xFF8AD0)], [(0, 0x2A1A5A), (0.6, 0x6A3AB8), (1, 0xC8A0FF)])
    c.add(name, [crystal((x + dx * s, -0.06, z + dz * s), (x + (dx * 2.1 + rng.normal() * 0.05) * s, h * s, z + dz * s), w * s, cols[i % 2], seed=int(rng.integers(999))) for i, (dx, dz, h, w) in enumerate(((0, 0, 1.15, 0.15), (0.16, 0.06, 0.72, 0.11), (-0.17, 0.05, 0.82, 0.11), (0.05, 0.15, 0.42, 0.09)))], mat="crystal", fine=0.021, glow=0.06 * GLOW[0], finish=dict(edge=0.6))
def mushroom(c, rng, x, z, s, t, name):
    lean = rng.normal() * 0.10 * s; top = [(0, 0x5A2440), (0.5, 0x9A3E5E), (1, 0xD07A78)] if rng.random() < 0.5 else [(0, 0x1E4A44), (0.5, 0x3A8060), (1, 0x8AC070)]
    c.add(name, block([(x, -0.05, z, 0.085 * s), (x + lean * 0.4, 0.4 * s, z, 0.055 * s), (x + lean, 0.80 * s, z, 0.065 * s)], [(0, 0x5A5468), (1, 0x9A90A4)], up=(0, 0, 1), sides=6), mat="hide", rough=0.12, fine=0.021); c.add(f"{name} cap", turned([(0.06 * s, 0.74 * s), (0.36 * s, 0.70 * s), (0.38 * s, 0.78 * s), (0.27 * s, 0.94 * s), (0.10 * s, 1.03 * s)], (x + lean, 0, z), color=top, sides=9), mat="hide", rough=0.14, fine=0.021); c.add(f"{name} gills", turned([(0.05 * s, 0.700 * s), (0.27 * s, 0.695 * s), (0.27 * s, 0.720 * s)], (x + lean, 0, z), color=t[4], sides=9), mat="glow", glow=0.3, fine=0.021)
def shard(c, rng, x, z, s, t, name):
    up = rng.uniform(0.15, 0.55) * s; c.add(name, stone([(0.04 * s, 0), (0.17 * s, 0.35 * s), (0.27 * s, 0.75 * s), (0.22 * s, 0.95 * s), (0.10 * s, 1.0 * s)], (x, up, z), (rng.normal() * 0.12, 1, 0), [(0, t[3]), (0.7, t[2]), (1, t[1])], cuts=17, seed=int(rng.integers(999))), mat="painted", rough=0, fine=0.021, finish=dict(crack=0.6, edge=0.5))
    if rng.random() < 0.6: gems(c, rng, x, z, s * 0.34, t, f"{name} gem"); c.pieces[-1]["light"] = [m.move(0, up + s * 0.98, 0) for m in c.pieces[-1]["light"]]; c.pieces[-1]["meshes"] = [m.move(0, up + s * 0.98, 0) for m in c.pieces[-1]["meshes"]]
def mug(c, rng, x, z, s, t, name):
    col = [0xA83C5A, 0x2A7E84, 0x5E4898, 0xB06A3C][rng.integers(4)]; k = s * 0.62
    if rng.random() < 0.6:
        c.add(name, turned([(0.26 * k, 0), (0.33 * k, 0.10 * k), (0.34 * k, 0.70 * k), (0.29 * k, 0.72 * k), (0.27 * k, 0.60 * k)], (x, 0, z), color=[(0, col), (0.8, col), (1, 0x2A1420)], sides=9), block([(x + 0.32 * k, 0.60 * k, z, 0.05 * k), (x + 0.55 * k, 0.56 * k, z, 0.05 * k), (x + 0.57 * k, 0.28 * k, z, 0.05 * k), (x + 0.32 * k, 0.17 * k, z, 0.05 * k)], col, up=(0, 0, 1), sides=5), mat="ceramic", rough=0.05, fine=0.021)
    else: c.add(name, turned([(0.22 * k, 0), (0.25 * k, 0.05 * k), (0.25 * k, 0.95 * k), (0.15 * k, 1.12 * k)], (x, 0, z), color=[(0, col), (0.75, col), (1, 0xC8A088)], sides=8), turned([(0.17 * k, 1.10 * k), (0.18 * k, 1.28 * k), (0.12 * k, 1.32 * k)], (x, 0, z), color=0x8A5A3C, sides=8), mat="ceramic", rough=0.05, fine=0.021)
GLOW = [0]  # crystals give light from step 3 on
THINGS = {"cindra": spire, "vitrix": gems, "mosshara": mushroom, "nocthra": shard, "cafe": mug}

def build(c, planet, step):
    GLOW[0] = int(step == 3); t = TONES[planet]; rng = np.random.default_rng([ord(planet[0]) * 7 + ord(planet[1]), 4]); thing = THINGS[planet]; soft = dict(edge=0.45, loose=0.9, crack=0.0 if planet == "cafe" else 0.35 * (step - 1), cells=0.20, line=0.6); c.slant = 0.6
    if planet == "cafe": c.add("floor", [box((-3.30 + 0.55 * i, -0.06, -0.4), (0.538, 0.12, 8.2), [(0, t[3]), (1, t[1] if i % 2 else t[0])]) for i in range(13)], mat="painted", rough=0, fine=0.036, finish=soft)
    else: c.add("floor", land([(0, t[3]), (0.5, t[0]), (1, t[0])], rng, 0.35 if planet == "vitrix" else 0.0), mat="painted", rough=0, fine=0.036, finish=soft)
    low = [(-0.66, -0.52, 0.30), (0.80, -0.72, 0.40)] if planet != "cafe" else []
    for i, (x, z, s) in enumerate(low): c.add(f"stone {i}", boulder(rng, x, z, s, [(0, t[3]), (1, t[2])]), mat="painted", rough=0, fine=0.021, finish=soft)
    if step >= 2:
        for i, (x, z, s) in enumerate(((-0.86, -1.30, 0.78), (1.02, -1.45, 0.98), (-1.45, -2.05, 1.25), (0.62, -2.60, 0.75))): thing(c, rng, x, z, s, t, f"thing {i}")
    if step == 3:
        for i, (x, z, s) in enumerate(((1.75, -2.35, 1.75), (-1.90, -2.90, 1.75), (1.62, -1.05, 0.72), (-1.48, -1.00, 0.70), (0.66, 0.40, 0.30), (-0.70, 0.38, 0.26))): thing(c, rng, x, z, s, t, f"far {i}")
        if planet == "cindra": c.add("embers", [rock((x, 0.02, z), (0.13, 0.05, 0.10), 0xFF8A3C, seed=i, n=9) for i, (x, z) in enumerate(((-0.62, -0.75), (0.68, -0.55), (-0.85, -1.2), (0.30, -1.5), (1.5, -1.3)))], mat="glow", glow=0.35, fine=0.021)
