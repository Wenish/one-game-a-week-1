"""Umbra Cat: the shadow of a cat without the cat. Its back is an arch, and a crescent hangs on its tail."""
from kit.anatomy import *

NIGHT, PLUM, MOON = 0x322A6A, 0x5A48A4, 0xFFD890

def build(c):
    c.slant = 0.3
    # a bridge of a back
    c.add("body", block([(0, 0.52, 0.30, 0.105, 0.130), (0, 0.66, 0.185, 0.125, 0.140), (0, 0.800, 0.02, 0.122, 0.125), (0, 0.770, -0.17, 0.120, 0.125), (0, 0.61, -0.310, 0.118, 0.145)], [(0, NIGHT), (0.5, PLUM), (1, NIGHT)], up=(0, 1, 0), sides=7), mat="hide", rough=0.07)
    # the coat stands up along the spine
    c.add("ridge", [plate([(0, y, z), (0, y + 0.045, z - 0.03), (0, y + 0.120, z - 0.075)], 0.055, 0.034, [(0, PLUM), (1, 0xA88AE0)], face=(1, 0, 0), outline="blade") for y, z in ((0.745, 0.250), (0.850, 0.135), (0.905, 0.005), (0.885, -0.130), (0.790, -0.265))], mat="hide")
    for s in (-1, 1):
        c.add(f"front leg {s}", block([(s * 0.070, 0.53, 0.29, 0.066, 0.085), (s * 0.080, 0.27, 0.315 + 0.02 * s, 0.044), (s * 0.085, 0.045, 0.300 + 0.035 * s, 0.040)], [(0, NIGHT), (1, dark(NIGHT, 0.8))], up=(0, 0, 1), sides=6, cap=(0.3, 0)), block([(s * 0.085, 0.034, 0.275 + 0.035 * s, 0.046, 0.034), (s * 0.088, 0.034, 0.375 + 0.035 * s, 0.050, 0.032)], PLUM, sides=6), mat="hide")
        c.add(f"back leg {s}", block([(s * 0.075, 0.62, -0.30, 0.082, 0.115), (s * 0.090, 0.36, -0.285 - 0.02 * s, 0.056, 0.066), (s * 0.090, 0.20, -0.375 - 0.03 * s, 0.040), (s * 0.090, 0.045, -0.335 - 0.03 * s, 0.038)], [(0, NIGHT), (1, dark(NIGHT, 0.8))], up=(0, 0, 1), sides=6, cap=(0.3, 0)), block([(s * 0.090, 0.034, -0.36 - 0.03 * s, 0.046, 0.034), (s * 0.092, 0.034, -0.265 - 0.03 * s, 0.050, 0.032)], PLUM, sides=6), mat="hide")
    nod = ((0, 0.60, 0.34), 0.5, 0.06)
    c.add("neck", block([(0, 0.55, 0.30, 0.095, 0.105), (0, 0.615, 0.44, 0.085, 0.085)], NIGHT, sides=6), mat="hide", follow=nod)
    c.add("head", stone([(0.085, -0.135), (0.180, -0.05), (0.198, 0.04), (0.150, 0.125), (0.07, 0.155)], (0, 0.655, 0.505), color=[(0, NIGHT), (0.5, 0x443890), (1, PLUM)], cuts=20, wide=(1.10, 0.82), seed=11, flats=[((s * 0.085, 0.0, 0.145), (s * 0.4, 0.05, 1)) for s in (-1, 1)]), mat="hide", rough=0, follow=nod)
    for s in (-1, 1): c.add(f"ear {s}", ear((s * 0.125, 0.755, 0.50), (s * 0.215, 0.965, 0.46), 0.076, NIGHT, inside=0xC05898, face=(s * 0.25, 0.1, 1), outline=[(0, 0.95), (0.4, 0.72), (1, 0.03)]), mat="hide", follow=nod)
    eyes(c, (0.090, 0.670, 0.640), 0.108, out=0.36, up=0.05, tall=1.15, iris=0x7CE8E0, glow=0.42, follow=nod)
    c.add("pupils", [ball((s * 0.099, 0.670, 0.664), (0.026, 0.092, 0.022), 0x120C28, turn=(-0.05, s * 0.36, 0), n=8) for s in (-1, 1)], mat="ceramic", finish=dict(gloss=0, light=0.2, edge=0), follow=nod)
    c.add("cheeks", [rock((s * 0.036, 0.605, 0.655), (0.078, 0.060, 0.060), 0x7460B8, seed=3, n=11) for s in (-1, 1)], mat="hide", rough=0, follow=nod); c.add("nose", ball((0, 0.632, 0.686), (0.036, 0.026, 0.024), 0xE88AB0, n=6), mat="ceramic", follow=nod)
    # tail up and over, with a crescent on its tip
    tail = ((0, 0.65, -0.36), 0.9, 0.20)
    c.add("tail", block([(0, 0.62, -0.36, 0.052), (0.03, 0.70, -0.52, 0.046), (0.05, 0.90, -0.62, 0.042), (0.03, 1.08, -0.56, 0.036), (0.0, 1.16, -0.45, 0.024)], [(0, NIGHT), (0.6, PLUM), (1, 0x9A80D8)], up=(1, 0, 0), sides=6), mat="hide", follow=tail)
    a = np.linspace(-1.9, 1.9, 7); w = np.array([0.006, 0.036, 0.056, 0.064, 0.056, 0.036, 0.006]); m = vec([0.015, 1.255, -0.385])
    c.add("crescent", block([(*(m + (0.145 * np.sin(-t + 0.9) * 0.95, -0.145 * np.cos(t - 0.9), 0.0)), k, k * 0.62) for t, k in zip(a, w)], [(0, 0xFFF0C8), (0.5, MOON), (1, 0xFFF0C8)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="glow", glow=0.36, rough=0.05, follow=tail)
