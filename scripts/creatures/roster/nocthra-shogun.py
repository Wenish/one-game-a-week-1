"""Gasha, the Hollow Shogun: a giant skeleton in a general's helmet. In each hand it holds what's left of a star."""
from kit.anatomy import *

BONE, IRON, GOLD, RAG, PLUM, VOID = 0xD8C8B8, 0x44345E, 0xD8A048, 0x4A2E6E, 0x7A4A9A, 0xE060FF

def hands(c, B, M):
    """An arm on each side, and a hand that closes from above over an orb."""
    for s, e, h in ((-1, (-0.400, 0.560, 0.030), (-0.360, 0.450, 0.265)), (1, (0.400, 0.560, 0.030), (0.360, 0.450, 0.265))):
        e, h = vec(e), vec(h); S = vec([s * 0.215, 0.790, -0.020]); f = dict(follow=(tuple(S), 0.8, 0.05))
        c.add(f"arm {s}", block([(*S, 0.030), (*(S * 0.5 + e * 0.5), 0.021), (*e, 0.032)], [(0, BONE), (1, 0xF0E4D4)], sides=6), **B, **f); d = unit(h - e); c.add(f"bracer {s}", block([(*(e + d * 0.020), 0.040), (*(e * 0.4 + h * 0.6), 0.058), (*(h - d * 0.020), 0.050)], [(0, IRON), (0.8, 0x6A548A), (1, GOLD)], sides=6, cap=(0.2, 0)), **M, **f)
        o = h + d * 0.070 + (0, -0.070, 0.030); c.add(f"palm {s}", rock(h + d * 0.035, (0.115, 0.070, 0.115), BONE, seed=6, n=13), **{**B, "rough": 0}, **f)
        c.add(f"fingers {s}", [block([(*(h + d * 0.045 + (np.sin(t) * 0.035, 0.0, np.cos(t) * 0.035)), 0.019), (*(o + (np.sin(t) * 0.098, 0.050, np.cos(t) * 0.098)), 0.018), (*(o + (np.sin(t) * 0.095, -0.050, np.cos(t) * 0.095)), 0.007)], [(0, BONE), (1, 0xF0E4D4)], up=(np.cos(t), 0, -np.sin(t)), sides=5) for t in (-1.35, -0.55, 0.15, 0.85, 2.5)], **B, **f)
        c.add(f"orb {s}", ball(o, 0.150, [(0, 0x7A1EC8), (0.5, VOID), (1, 0xFFD8FF)], n=10), mat="eye", glow=0.7, **f)

def build(c, wide=False):
    c.slant = 0.4; B = dict(mat="hide", rough=0.05); M = dict(mat="metal", rough=0.03, finish=dict(metal=0.3, gloss=0.4))
    # it rises out of a whirl of torn cloth
    c.add("rags", [plate([(np.sin(a) * 0.075, 0.460, np.cos(a) * 0.065 - 0.02), (np.sin(a + 0.35) * 0.200, 0.260, np.cos(a + 0.35) * 0.170), (np.sin(a + 0.95) * 0.360, 0.012 + 0.05 * (i % 2), np.cos(a + 0.95) * 0.310)], 0.115, 0.026, [(0, 0x241440), (0.6, RAG if i % 2 else 0x5E3A8A), (1, 0xA86AD8)], face=(np.sin(a + 0.4), 0.25, np.cos(a + 0.4)), outline=[(0, 0.4), (0.6, 1), (0.85, 0.7), (1, 0.05)], cup=-0.2) for i, a in enumerate(np.arange(8) * TAU / 8)], mat="painted", rough=0.06, follow=((0, 0.45, 0), 0.6, 0.12))
    spine = spline([(0, 0.330, -0.02), (0, 0.480, -0.045), (0, 0.640, -0.060), (0, 0.800, -0.040)], 6); c.add("spine", [rock(p, (0.095, 0.070, 0.085), BONE, seed=i, n=12) for i, p in enumerate(spine)], mat="hide", rough=0)
    # four pairs of ribs around an ember
    c.add("ribs", [block([(s * 0.020, y + 0.020, -0.060, 0.021), (s * w, y + 0.010, -0.020, 0.024), (s * w * 0.95, y - 0.020, 0.075, 0.023), (s * w * 0.35, y - 0.045, 0.128, 0.018)], [(0, 0x9A8A90), (0.5, BONE), (1, 0xF0E4D4)], up=(0, 1, 0), sides=5) for s in (-1, 1) for y, w in ((0.735, 0.150), (0.665, 0.165), (0.595, 0.150), (0.530, 0.115))], block([(0, 0.750, 0.120, 0.036, 0.020), (0, 0.640, 0.140, 0.030, 0.018), (0, 0.560, 0.120, 0.012, 0.012)], BONE, up=(0, 0, 1), sides=5), **B); c.add("ember", rock((0, 0.630, 0.030), (0.120, 0.170, 0.110), [(0, 0x8A2AD8), (1, 0xF0A0FF)], seed=5, n=13), mat="glow", glow=0.7, rough=0)
    # shoulders: plates of iron, a ragged mantle behind
    for s in (-1, 1):
        S = vec([s * 0.215, 0.790, -0.020]); c.add(f"collarbone {s}", block([(s * 0.020, 0.770, 0.060, 0.020), (*S, 0.030)], BONE, sides=5), **B)
        c.add(f"sode {s}", lames(tuple(S + (-s * 0.040, 0.075, 0.0)), tuple(S + (s * 0.160, -0.120, 0.020)), 0.125, IRON, GOLD, rows=3, face=(s, 0.8, 0.2), thick=0.028, grow=0.08), **M)
        c.add(f"mantle {s}", [plate([S + (-s * 0.09, 0.060, -0.060), S + (s * (0.090 + 0.050 * i), 0.040 + 0.030 * i, -0.140), S + (s * (0.170 + 0.100 * i), -0.230 + 0.190 * i, -0.190)], 0.088, 0.022, [(0, 0x241440), (0.6, RAG), (1, 0xA86AD8)], face=(s * 0.2, 0.1, 1), outline=[(0, 0.5), (0.5, 1), (1, 0.04)], cup=0.2) for i in range(3)], mat="painted", rough=0.06, follow=(tuple(S), 0.7, 0.18), phase=0.2 * (s > 0))
    if wide:
        # both hands around one dying star, pressed small
        O = vec([0, 0.560, 0.360]); f = dict(follow=((0, 0.79, 0), 0.8, 0.04)); c.add("star", ball(O, 0.300, [(0, 0x5A14A8), (0.5, VOID), (1, 0xFFF0FF)], n=13), mat="eye", glow=1.0, **f)
        c.add("shards", [crystal(O + unit(vec(d)) * 0.110, O + unit(vec(d)) * l, 0.040, [(0, VOID), (1, 0xFFF0FF)], sides=4, shoulder=0.3) for d, l in (((0.2, 1, 0.5), 0.27), ((-0.6, 0.7, 0.6), 0.23), ((0.5, -0.8, 0.6), 0.25), ((-0.35, -0.9, 0.5), 0.24))], mat="glow", glow=0.8, rough=0, **f)
        for s in (-1, 1):
            S, e, h = vec([s * 0.215, 0.790, -0.020]), vec([s * 0.480, 0.590, 0.090]), vec([s * 0.245, 0.550, 0.350]); d = unit(h - e)
            c.add(f"arm {s}", block([(*S, 0.032), (*(S * 0.5 + e * 0.5), 0.023), (*e, 0.034)], [(0, BONE), (1, 0xF0E4D4)], sides=6), **B, **f); c.add(f"bracer {s}", block([(*(e + d * 0.020), 0.042), (*(e * 0.4 + h * 0.6), 0.060), (*(h - d * 0.020), 0.050)], [(0, IRON), (0.8, 0x6A548A), (1, GOLD)], sides=6, cap=(0.2, 0)), **M, **f)
            c.add(f"palm {s}", rock(h - (s * 0.020, 0, 0), (0.070, 0.125, 0.120), BONE, seed=6, n=13), **{**B, "rough": 0}, **f)
            c.add(f"fingers {s}", [block([(*(O + unit(vec([s * 1.0, y * 0.45, z * 0.45])) * 0.205), 0.021), (*(O + unit(vec([s * 0.75, y, z])) * 0.205), 0.019), (*(O + unit(vec([s * 0.22, y * 1.05, z * 1.05])) * 0.180), 0.007)], [(0, BONE), (1, 0xF0E4D4)], sides=5) for y, z in ((0.85, 0.15), (0.40, 0.75), (-0.10, 0.90), (-0.60, 0.65))], **B, **f)
    else: hands(c, B, M)
    # the skull
    N = dict(follow=((0, 0.80, 0), 0.6, 0.03)); h = vec([0, 1.010, 0.035])
    c.add("neck", rock((0, 0.850, -0.010), (0.095, 0.090, 0.090), BONE, seed=3, n=12), mat="hide", rough=0, **N)
    c.add("skull", stone([(0.110, -0.080), (0.165, -0.03), (0.182, 0.06), (0.130, 0.15)], tuple(h), color=[(0, 0xA89AA0), (0.4, BONE), (1, 0xF0E4D4)], cuts=26, seed=8, wide=(1.0, 1.0), flats=[((s * 0.070, 0.015, 0.140), (s * 0.25, 0, 1)) for s in (-1, 1)]), block([tuple(h + (0, -0.070, 0.100)) + (0.095, 0.060), tuple(h + (0, -0.085, 0.165)) + (0.080, 0.046)], [(0, BONE), (1, 0xF0E4D4)], sides=7), [plate([h + (s * 0.145, -0.010, 0.080), h + (s * 0.120, -0.030, 0.145), h + (s * 0.060, -0.050, 0.175)], 0.028, 0.026, 0xF0E4D4, face=(s * 0.5, 0.2, 1), outline="slab") for s in (-1, 1)], mat="hide", rough=0, **N)
    c.add("sockets", [ball(h + (s * 0.073, 0.020, 0.140), (0.105, 0.098, 0.060), 0x1E0A30, turn=(0, s * 0.25, 0), n=9) for s in (-1, 1)], [plate([h + (s * 0.004, -0.030, 0.198), h + (s * 0.020, -0.068, 0.200)], 0.014, 0.012, 0x1E0A30, outline=[(0, 0.3), (1, 1)]) for s in (-1, 1)], mat="ceramic", rough=0, finish=dict(gloss=0, edge=0), **N); c.add("eyes", [ball(h + (s * 0.071, 0.018, 0.166), (0.050, 0.046, 0.030), [(0, VOID), (1, 0xFFE0FF)], n=8) for s in (-1, 1)], mat="eye", glow=1.0, **N)
    gape = 0.135 if wide else 0.055
    c.add("teeth", [box(h + (x, -0.128, 0.196 - x * x * 5), (0.026, 0.036, 0.024), 0xFFF4E0) for x in (-0.060, -0.030, 0, 0.030, 0.060)], [box(h + (x, -0.132 - gape + 0.020, 0.182 - x * x * 5), (0.026, 0.034, 0.024), 0xFFF4E0) for x in (-0.050, -0.017, 0.017, 0.050)], mat="ceramic", rough=0.02, **N)
    c.add("jaw", [block([tuple(h + (s * 0.130, -0.050, 0.010)) + (0.028, 0.030), tuple(h + (s * 0.118, -0.120 - gape * 0.8, 0.060)) + (0.026, 0.030), tuple(h + (s * 0.050, -0.165 - gape, 0.165)) + (0.026, 0.028)], [(0, 0xA89AA0), (1, BONE)], sides=5) for s in (-1, 1)], block([tuple(h + (-0.060, -0.168 - gape, 0.160)) + (0.030, 0.028), tuple(h + (0.060, -0.168 - gape, 0.160)) + (0.030, 0.028)], BONE, sides=6), **B, **N)
    c.add("throat", rock(h + (0, -0.125 - gape * 0.45, 0.105), (0.135, 0.050 + gape * 0.8, 0.090), [(0, 0x6A1AB0), (1, 0xD070FF)] if not wide else [(0, VOID), (1, 0xFFE8FF)], seed=4, n=12), mat="glow", glow=0.95 if wide else 0.45, rough=0, **N)
    # the helmet and its horns of gold
    c.add("helmet", turned([(0.225, 0.075), (0.232, 0.100), (0.205, 0.180), (0.130, 0.245), (0.035, 0.270)], tuple(h + (0, 0, -0.020)), color=[(0, GOLD), (0.12, GOLD), (0.2, dark(IRON)), (0.6, IRON), (1, 0x7A629A)], sides=11), turned([(0.030, 0.262), (0.040, 0.285), (0.012, 0.320)], tuple(h + (0, 0, -0.020)), color=GOLD, sides=7), plate([h + (0, 0.115, 0.170), h + (0, 0.095, 0.235), h + (0, 0.090, 0.262)], 0.175, 0.024, [(0, IRON), (1, GOLD)], face=(0, 1, 0.3), outline=[(0, 1), (0.6, 0.9), (1, 0.6)]), **M, **N)
    c.add("neck guard", [lames(tuple(h + (np.sin(a) * 0.205, 0.085, np.cos(a) * 0.200 - 0.02)), tuple(h + (np.sin(a) * 0.300, -0.085, np.cos(a) * 0.280 - 0.02)), 0.098, IRON, GOLD, rows=3, face=(np.sin(a), 0.4, np.cos(a)), grow=0.10) for a in (1.35, -1.35, 2.15, -2.15, np.pi)], [plate([h + (s * 0.190, 0.110, 0.090), h + (s * 0.265, 0.130, 0.120), h + (s * 0.310, 0.175, 0.095)], 0.060, 0.024, [(0, IRON), (1, GOLD)], face=(s * 0.2, 0.3, 1), outline="slab") for s in (-1, 1)], **M, **N)
    c.add("horns", [plate([h + (s * 0.015, 0.145, 0.205), h + (s * 0.120, 0.215, 0.195), h + (s * 0.185, 0.345, 0.165), h + (s * 0.255, 0.425, 0.140)], 0.050, 0.026, [(0, 0xA87030), (0.5, GOLD), (1, 0xFFE09A)], face=(s * 0.15, 0, 1), outline=[(0, 0.9), (0.45, 1), (0.8, 0.95), (1, 0.12)], lean=0.2) for s in (-1, 1)], ball(h + (0, 0.150, 0.222), (0.075, 0.075, 0.035), [(0, 0xA87030), (1, 0xFFE09A)], n=9), mat="metal", rough=0, **N)
