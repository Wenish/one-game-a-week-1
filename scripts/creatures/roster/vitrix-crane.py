"""Origami Crane: folded from one sheet of blue paper, and it would like to be unfolded only by a friend."""
from kit.anatomy import *

DEEP, BLUE, PALE, WHITE = 0x2A56C8, 0x4E94F0, 0xA8DCFF, 0xF2FAFF

def build(c):
    # the body: a folded diamond, open at the top like a boat
    for s in (-1, 1):
        c.add(f"side {s}", sheet([(0, 0.270, 0.02), (s * 0.170, 0.480, -0.02), (0, 0.560, 0.330)], [(0, DEEP), (0.7, BLUE), (1, PALE)], 0.030), sheet([(0, 0.270, 0.02), (s * 0.170, 0.480, -0.02), (0, 0.560, -0.330)], [(0, dark(DEEP)), (0.8, BLUE), (1, PALE)], 0.030), mat="painted", rough=0)
        c.add(f"top {s}", sheet([(s * 0.170, 0.485, -0.02), (0, 0.565, 0.325), (0, 0.660, 0.0)], [(0, BLUE), (1, WHITE)], 0.022), sheet([(s * 0.170, 0.485, -0.02), (0, 0.565, -0.325), (0, 0.660, 0.0)], [(0, DEEP), (1, PALE)], 0.022), mat="painted", rough=0)
        # a wing: two big folds, and the white inside of the paper where the tip is turned over
        root = (s * 0.02, 0.625, 0); w = dict(follow=(root, 0.55, 0.26), phase=0.05 * s)
        c.add(f"wing {s} front", sheet([(s * 0.05, 0.560, 0.260), (s * 0.640, 0.830, 0.200), (s * 0.740, 1.030, -0.020), (s * 0.055, 0.690, 0.060)], [(0, BLUE), (0.55, PALE), (1, WHITE)], 0.024), mat="painted", rough=0, **w)
        c.add(f"wing {s} back", sheet([(s * 0.045, 0.680, 0.050), (s * 0.730, 1.025, -0.040), (s * 0.560, 1.020, -0.230), (s * 0.04, 0.700, -0.240)], [(0, DEEP), (0.6, BLUE), (1, PALE)], 0.024), mat="painted", rough=0, **w)
        c.add(f"tip {s}", sheet([(s * 0.520, 0.790, 0.235), (s * 0.655, 0.842, 0.225), (s * 0.765, 1.055, -0.010), (s * 0.620, 0.985, 0.030)], [(0, WHITE), (1, 0xFFD88C)], 0.024), mat="painted", rough=0, **w)
        # neat folded legs
        c.add(f"leg {s}", sheet([(s * 0.015, 0.400, 0.040), (s * 0.095, 0.400, 0.000), (s * 0.110, 0.020, 0.030), (s * 0.085, 0.020, 0.045)], [(0, DEEP), (1, 0xFFB45A)], 0.034), sheet([(s * 0.098, 0.030, -0.020), (s * 0.030, 0.014, 0.175), (s * 0.175, 0.014, 0.175)], [(0, 0xE8863A), (1, 0xFFD07A)], 0.026), mat="painted", rough=0)
    n = dict(follow=((0, 0.6, 0.3), 0.6, 0.12))
    # neck and tail: narrow folds, light on one side
    for s in (-1, 1):
        c.add(f"neck {s}", sheet([(0, 0.500, 0.340), (s * 0.075, 0.575, 0.205), (s * 0.030, 1.080, 0.395), (0, 1.090, 0.450)], [(0, BLUE), (1, PALE if s > 0 else WHITE)], 0.024), mat="painted", rough=0, **n)
        c.add(f"tail {s}", sheet([(0, 0.530, -0.340), (s * 0.075, 0.590, -0.190), (0, 1.060, -0.560)], [(0, DEEP), (1, PALE)], 0.024), mat="painted", rough=0, follow=((0, 0.55, -0.3), 0.6, 0.12))
        # the head is bent down from the neck, with a beak that ends in gold
        c.add(f"head {s}", sheet([(0, 1.180, 0.400), (s * 0.090, 1.060, 0.400), (0, 0.975, 0.420), (0, 1.010, 0.640)], [(0, PALE), (1, WHITE)], 0.030), sheet([(0, 1.180, 0.400), (s * 0.090, 1.060, 0.400), (0, 1.050, 0.330)], [(0, BLUE), (1, PALE)], 0.024), mat="painted", rough=0, **n)
        c.add(f"beak {s}", sheet([(0, 1.090, 0.550), (s * 0.040, 1.025, 0.550), (0, 0.990, 0.560), (0, 0.975, 0.790)], [(0, 0xF09A3C), (1, 0xFFD88C)], 0.022), mat="painted", rough=0, **n)
        c.add(f"eye {s}", ball((s * 0.056, 1.078, 0.462), (0.040, 0.080, 0.066), INK, turn=(0, -s * 0.25, 0), n=8), mat="ceramic", rough=0, finish=dict(gloss=0, edge=0), **n); c.add(f"spark {s}", ball((s * 0.074, 1.094, 0.474), (0.014, 0.024, 0.022), 0xF4F0FF, n=6), mat="eye", glow=0.6, **n)
        c.add(f"cheek {s}", ball((s * 0.066, 1.022, 0.425), (0.022, 0.030, 0.045), 0xFF9AB8, turn=(0, -s * 0.25, 0), n=6), mat="painted", rough=0, **n)
