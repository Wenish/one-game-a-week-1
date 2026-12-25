"""Perfect Parry: an arrow of light, stopped by the flat of a blade. The blade didn't move. The arrow is thinking about its life."""
from kit.anatomy import *

def build(c):
    c.slant = 0.25; steel, grip = katana((-0.150, 0.330, 0.050), (0.060, 1.430, 0.0), 0.076, 0x5AA8F0, 0xF4FFFF, 0x1E2A60, 0x9AB0E8, face=(0.1, 0, 1), bow=0.05, handle=0.27); c.add("blade", steel, mat="crystal", glow=0.18, rough=0); c.add("grip", grip, mat="metal", rough=0)
    w = unit(vec([-0.21, -1.10, 0.05])); g = vec([-0.150, 0.330, 0.050]); c.add("knots", [ring(tuple(g + w * (0.070 + 0.058 * i)), 0.052, 0.012, 0x5C78D8, face=tuple(w), n=6) for i in range(4)], mat="painted", rough=0)
    # the shield that appears where the hit would have been: six cut panes
    o = vec([-0.030, 0.850, 0.150])
    for k in range(6):
        t, u = k * TAU / 6 + 0.26, (k + 1) * TAU / 6 + 0.26; p = lambda q, r, z=0.0: o + (np.sin(q) * r, np.cos(q) * r, z); c.add(f"pane {k}", sheet([p(t + 0.08, 0.150, 0.03), p(t + 0.03, 0.395, -0.05), p(u - 0.03, 0.395, -0.05), p(u - 0.08, 0.150, 0.03)], [(0, 0xE8FFFF), (0.5, 0x5CD8F8), (1, 0x2E78E0)], 0.024), mat="crystal", glow=0.30, rough=0)
    c.add("rim", ring(tuple(o - (0, 0, 0.055)), 0.420, 0.013, [(0, 0x5CE8F4), (0.5, 0xFFFFFF), (1, 0x5CE8F4)], n=18), mat="glow", glow=0.8, rough=0); c.add("hit", [crystal(o + unit(vec([np.sin(t), np.cos(t), 0.6])) * 0.02, o + unit(vec([np.sin(t), np.cos(t), 0.5])) * l, 0.026, 0xFFFFFF, sides=4, seed=i) for i, (t, l) in enumerate(zip(np.arange(7) * TAU / 7, (0.20, 0.13, 0.19, 0.12, 0.21, 0.13, 0.17)))], mat="glow", glow=1.0, rough=0)
    # the arrow, bent
    c.add("arrow", block([(0.090, 0.870, 0.215, 0.018), (0.250, 0.960, 0.270, 0.020), (0.360, 0.940, 0.290, 0.020), (0.640, 1.110, 0.300, 0.018)], [(0, 0xFFE0A0), (1, 0xF08A50)], up=(0, 0, 1), sides=6), mat="painted", rough=0); c.add("tip", rock((0.080, 0.865, 0.215), (0.085, 0.070, 0.070), 0xC8A0A0, seed=3, n=11), mat="metal", rough=0); c.add("vanes", [plate([(0.545, 1.052, 0.300), vec([0.600, 1.085, 0.300]) + v * 0.6, vec([0.700, 1.145, 0.300]) + v], 0.034, 0.014, [(0, 0xF08A50), (1, 0xFFE8C0)], face=f, outline="leaf") for v, f in ((vec([-0.035, 0.070, 0]), (0, 0, 1)), (vec([0.035, -0.070, 0]), (0, 0, 1)), (vec([0, 0, 0.080]), (0.5, -0.8, 0)))], mat="painted", rough=0)
