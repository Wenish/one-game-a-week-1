"""Petal Formation: one petal is nothing, five in a row are a blade, and a whole ring of them is a plan."""
from kit.anatomy import *

def build(c):
    c.slant = 0.25; o = vec([0, 0.660, 0.0]); P = [(0, 0xD8507A), (0.45, 0xF898B8), (0.85, 0xFFDCE4), (1, 0xFFFFFF)]
    D = lambda t, r, z=0.0: o + (np.sin(t) * r, np.cos(t) * r, z)
    # a big blossom: five petals around golden threads
    for i, t in enumerate(np.arange(5) * TAU / 5): c.add(f"petal {i}", plate([D(t, 0.055, 0.050), D(t, 0.225, 0.110), D(t, 0.400, 0.030)], 0.158, 0.034, P, face=(np.sin(t) * 0.3, np.cos(t) * 0.3, 1), outline=[(0, 0.25), (0.35, 0.85), (0.7, 1), (0.9, 0.72), (1, 0.28)], cup=0.25), mat="painted", rough=0.02, glow=0.05)
    c.add("heart", rock(o + (0, 0, 0.085), (0.110, 0.110, 0.070), 0xE8C050, seed=3, n=13), [block([(*D(t, 0.030, 0.100), 0.008), (*D(t, 0.130, 0.165 + 0.02 * (i % 2)), 0.006)], 0xFFE8A0, up=(0, 0, 1), sides=4) for i, t in enumerate(np.arange(10) * TAU / 10 + 0.3)], [ball(D(t, 0.135, 0.175 + 0.02 * (i % 2)), 0.030, 0xFFD060, n=6) for i, t in enumerate(np.arange(10) * TAU / 10 + 0.3)], mat="glow", glow=0.3, rough=0)
    # around it, petals as sharp as swords, all turning the same way
    c.add("ring", [plate([D(t, 0.500, -0.03), D(t + 0.13, 0.570, 0.0), D(t + 0.30, 0.610, 0.0)], 0.046, 0.024, P, face=(0.2 * np.sin(t), 0.2, 1), outline="leaf") for t in np.arange(14) * TAU / 14], mat="painted", rough=0, glow=0.10); c.add("wind", [ribbon([D(t, 0.460, -0.05), D(t + 0.35, 0.480, -0.04), D(t + 0.70, 0.465, -0.05), D(t + 1.05, 0.440, -0.06)], 0.014, 0.010, [(0, 0x6AC87A), (1, 0xE8FFD8)], few=6) for t in np.arange(4) * TAU / 4 + 0.4], mat="glow", glow=0.6, rough=0)
    c.add("leaves", [leaf(D(t, 0.30, -0.05), D(t, 0.520, -0.09), 0.086, 0x5AA848, bow=0.02, face=(0, 0, 1)) for t in np.arange(5) * TAU / 5 + TAU / 10], mat="painted", rough=0.03)
