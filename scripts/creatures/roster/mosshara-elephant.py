"""Watering Elephant: a watering can on four round feet. Its trunk is the spout, and whatever it walks past starts to grow."""
from kit.anatomy import *

TIN, EDGE, BRASS, WATER = 0x4FA89A, 0x9AE0C4, 0xD8A048, 0x6ED8F0

def build(c):
    # the can: a fat barrel with two hoops, open at the top
    c.add("can", turned([(0.300, 0.255), (0.390, 0.330), (0.415, 0.540), (0.385, 0.745), (0.330, 0.820), (0.285, 0.825), (0.280, 0.760)], (0, 0, -0.14), color=[(0, dark(TIN)), (0.3, TIN), (0.72, 0x7AC8B4), (0.86, EDGE), (0.93, 0x2A4A50), (1, 0x1E3A44)], sides=11), mat="metal", rough=0.03, finish=dict(metal=0.2, gloss=0.4))
    c.add("hoops", [turned([(r, y - 0.028), (r + 0.024, y - 0.022), (r + 0.024, y + 0.022), (r, y + 0.028)], (0, 0, -0.14), color=[(0, dark(BRASS)), (0.6, BRASS), (1, 0xFFE09A)], sides=11) for r, y in ((0.396, 0.380), (0.386, 0.715))], mat="metal", rough=0.02)
    c.add("water", ball((0, 0.785, -0.14), (0.52, 0.05, 0.52), [(0, 0x2A88B8), (1, WATER)], n=11), mat="jelly", rough=0, glow=0.12)
    # something already grows in there
    c.add("stem", block([(-0.06, 0.78, -0.20, 0.024), (-0.09, 0.95, -0.22, 0.020), (-0.05, 1.10, -0.20, 0.016)], [(0, 0x3E7A34), (1, 0x9AD860)], up=(0, 0, 1), sides=5), leaf((-0.08, 0.93, -0.21), (-0.30, 1.03, -0.16), 0.070, 0x6EBE4A), leaf((-0.08, 0.99, -0.21), (0.14, 1.06, -0.18), 0.060, 0x86D45A), mat="hide", rough=0.03, follow=((-0.06, 0.8, -0.2), 0.4, 0.14))
    c.add("flower", [plate([(-0.05, 1.12, -0.17), (-0.05 + np.sin(a) * 0.075, 1.12 + np.cos(a) * 0.075, -0.145), (-0.05 + np.sin(a) * 0.135, 1.12 + np.cos(a) * 0.135, -0.15)], 0.052, 0.020, [(0, 0xF07AA0), (1, 0xFFD0DC)], outline="petal") for a in np.arange(5) * TAU / 5], ball((-0.05, 1.12, -0.145), (0.085, 0.085, 0.06), 0xFFD060, n=8), mat="painted", rough=0, follow=((-0.06, 0.8, -0.2), 0.4, 0.14))
    # the handle goes over its back, down to where a tail would be
    c.add("handle", block([(0, 0.800, -0.440, 0.036), (0, 0.980, -0.560, 0.036), (0, 0.960, -0.700, 0.036), (0, 0.640, -0.700, 0.034), (0, 0.440, -0.530, 0.034)], [(0, BRASS), (0.5, 0xF0C068), (1, dark(BRASS))], up=(1, 0, 0), sides=6), mat="metal", rough=0.02)
    # the head: round, low, with ears like big leaves of tin
    c.add("head", stone([(0.13, -0.27), (0.265, -0.13), (0.295, 0.03), (0.215, 0.20), (0.10, 0.27)], (0, 0.665, 0.345), (0, 1, 0.10), [(0, dark(TIN)), (0.4, TIN), (1, 0x86D0BC)], cuts=26, seed=12, wide=(1, 0.88), flats=[((s * 0.150, 0.030, 0.23), (s * 0.45, 0.1, 1)) for s in (-1, 1)]), mat="metal", rough=0, finish=dict(metal=0.15, gloss=0.3))
    eyes(c, (0.158, 0.715, 0.572), 0.092, out=0.42, up=0.08, tall=1.25)
    c.add("cheeks", [ball((s * 0.205, 0.620, 0.545), (0.075, 0.046, 0.030), 0xF09AA0, turn=(0, s * 0.55, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.225, 0.735, 0.300), (s * 0.600, 0.700, 0.230), 0.225, [(0, dark(TIN)), (0.5, TIN), (1, EDGE)], 0xF0B8A8, face=(s * 0.25, 0.05, 1), thick=0.036, outline=[(0, 0.45), (0.35, 0.95), (0.7, 1), (0.92, 0.65), (1, 0.4)], cup=0.25), mat="metal", rough=0.02, follow=((s * 0.22, 0.73, 0.3), 0.4, 0.16), phase=0.1 * s)
        c.add(f"tusk {s}", horn([(s * 0.120, 0.545, 0.545), (s * 0.165, 0.490, 0.650), (s * 0.150, 0.520, 0.735)], 0.036, 0xFFE8C0, tip=0xFFFFFF), mat="ceramic", rough=0)
        c.add(f"nails {s}", [ball((s * 0.215 + x, 0.045, z), (0.052, 0.050, 0.030), 0xFFE8C0, n=6) for x in (-0.055, 0.0, 0.055) for z in (0.315 - abs(x) * 0.5,)], mat="ceramic", rough=0)
        for n, z in (("front", 0.170), ("back", -0.330)): c.add(f"{n} leg {s}", turned([(0.125, 0.0), (0.145, 0.045), (0.110, 0.130), (0.120, 0.330)], (s * 0.215, 0, z), color=[(0, dark(TIN)), (0.3, 0x3E8A80), (1, TIN)], sides=8), mat="metal", rough=0.03)
    # the trunk: a spout that goes down and up again, with a brass rose of holes
    t = [(0, 0.610, 0.560, 0.105), (0, 0.460, 0.690, 0.086), (0, 0.430, 0.830, 0.072), (0, 0.560, 0.950, 0.062)]; f = dict(follow=((0, 0.6, 0.55), 0.5, 0.12)); d = unit(vec([0, 0.130, 0.110])); p = vec([0, 0.560, 0.950])
    c.add("trunk", block(t, [(0, TIN), (0.6, 0x7AC8B4), (1, EDGE)], up=(1, 0, 0), sides=7), mat="metal", rough=0.02, **f); c.add("rings", [turned([(r, -0.018), (r + 0.014, 0), (r, 0.018)], q, axis=a, color=BRASS, sides=7) for q, a, r in (((0, 0.505, 0.650), (0, -0.75, 0.65), 0.100), ((0, 0.432, 0.795), (0, 0.0, 1), 0.084))], mat="metal", rough=0, **f)
    c.add("rose", turned([(0.055, -0.02), (0.125, 0.075), (0.130, 0.100), (0.085, 0.120)], p, axis=d, color=[(0, dark(BRASS)), (0.6, BRASS), (1, 0xFFE09A)], sides=9), mat="metal", rough=0, **f)
    x = vec([1, 0, 0]); y = np.cross(d, x); c.add("holes", [ball(p + d * 0.118 + (x * np.cos(a) + y * np.sin(a)) * r, 0.026, 0x1E3A44, n=6) for r, k in ((0, 1), (0.058, 6)) for a in np.arange(k) * TAU / k], mat="ceramic", rough=0, **f)
    c.mark("can", [(-0.300, 0.70, 0.12), (-0.330, 0.56, 0.13), (-0.310, 0.44, 0.12)], 0.022, 0xE8FFF4, 0.85); c.mark("head", [(-0.130, 0.900, 0.42), (-0.05, 0.930, 0.42), (0.04, 0.925, 0.43)], 0.018, 0xE8FFF4, 0.8)
