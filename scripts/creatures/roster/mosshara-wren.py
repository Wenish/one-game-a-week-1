"""Teacup Wren: a tiny round wren that nests in a teacup and takes it along, spoon and all."""
from kit.anatomy import *

BROWN, BUFF, CUPC, TEA = 0x9A5E3C, 0xF4DCB4, 0x3E9A8C, 0xB8622C

def build(c):
    # a saucer to stand on, and a cup with two little feet sticking through
    c.add("saucer", turned([(0.200, 0.0), (0.230, 0.012), (0.400, 0.062), (0.405, 0.078), (0.250, 0.052), (0.02, 0.05)], color=[(0, dark(CUPC)), (0.45, CUPC), (0.5, 0xF4E8D8), (0.56, CUPC), (1, 0x6AC0AC)], sides=10), mat="ceramic", rough=0.03)
    cup(c, (0, 0.050, 0), 0.310, 0.345, CUPC, sides=10, handle=-1, drink=None)
    c.add("nest", [horn([(np.sin(a) * 0.235, 0.385, np.cos(a) * 0.235), (np.sin(a + 0.5) * 0.290, 0.420 + 0.03 * (i % 2), np.cos(a + 0.5) * 0.290), (np.sin(a + 1.1) * 0.325, 0.440 + 0.05 * (i % 3), np.cos(a + 1.1) * 0.325)], 0.036, 0xC89A54, tip=0xF4D890, sides=4) for i, a in enumerate(np.arange(9) * TAU / 9)], mat="hide", rough=0.05)
    # one round bird
    c.add("body", stone([(0.14, -0.22), (0.255, -0.10), (0.275, 0.04), (0.205, 0.19), (0.09, 0.27)], (0, 0.630, 0.0), (0, 1, 0.10), [(0, dark(BROWN)), (0.4, BROWN), (1, 0xB87A4C)], cuts=26, seed=14, flats=[((s * 0.125, 0.11, 0.18), (s * 0.55, 0.25, 1)) for s in (-1, 1)]), mat="hide", rough=0)
    c.add("breast", stone([(0.10, -0.18), (0.205, -0.07), (0.205, 0.03), (0.10, 0.13)], (0, 0.565, 0.090), (0, 1, 0.15), [(0, 0xC8986C), (0.5, BUFF), (1, 0xFFF0D0)], cuts=16, seed=6, wide=(1, 0.95)), mat="hide", rough=0)
    eyes(c, (0.130, 0.775, 0.180), 0.096, out=0.60, up=0.18)
    c.add("cheeks", [plate([(s * 0.205, 0.775, 0.150), (s * 0.245, 0.720, 0.110), (s * 0.255, 0.650, 0.075)], 0.050, 0.022, BUFF, face=(s, 0.1, 0.8), outline="petal") for s in (-1, 1)], mat="hide")
    c.add("beak", block([(0, 0.745, 0.225, 0.050, 0.040), (0, 0.735, 0.300, 0.034, 0.026), (0, 0.735, 0.390, 0.005, 0.005)], [(0, 0xD8803A), (1, 0xFFC470)], sides=5), block([(0, 0.712, 0.225, 0.036, 0.020), (0, 0.705, 0.310, 0.006, 0.005)], 0xA85A2C, sides=5), mat="ceramic", rough=0.03)
    # wings held up, as if to say hello
    for s in (-1, 1):
        r = vec([s * 0.215, 0.70, -0.02]); way = dict(follow=(tuple(r), 0.5, 0.28), phase=0.12 * s)
        c.add(f"wing {s}", [plate([tuple(r - (0, 0.02 * i, 0)), tuple(r + vec([s * 0.13, 0.05 - 0.07 * i, -0.02 - 0.02 * i])), tuple(r + vec([s * (0.29 - 0.03 * i), 0.13 - 0.125 * i, -0.05 - 0.03 * i]))], 0.074, 0.022, [(0, BROWN), (0.55, 0xB87A4C), (0.75, BUFF), (1, 0x6A3C30)], face=(-s * 0.2, 0.3, 1), outline="feather") for i in range(3)], mat="painted", **way)
    # the tail sticks straight up, as wrens do
    c.add("tail", [plate([(x * 0.3, 0.60, -0.21), (x * 0.8, 0.80, -0.33), (x * 1.5, 1.02 - abs(x) * 0.6, -0.36)], 0.052, 0.018, [(0, BROWN), (0.7, 0xB87A4C), (0.85, BUFF), (1, 0x6A3C30)], face=(x, 0.2, 1), outline="slab") for x in (-0.085, 0.085, 0.0)], mat="painted", follow=((0, 0.6, -0.2), 0.5, 0.18))
    c.add("crest", [plate([(x * 0.4, 0.880, 0.05), (x, 0.965, 0.02), (x * 1.6, 1.035 - abs(x), -0.045)], 0.034, 0.014, [(0, BROWN), (1, 0xF0B060)], face=(x * 3, 0.3, 1), outline="leaf") for x in (-0.05, 0.05, 0.0)], mat="painted", follow=((0, 0.88, 0.05), 0.2, 0.12))
    # the spoon leans in the cup like a flagpole
    c.add("spoon", block([(0.16, 0.36, 0.17, 0.014, 0.020), (0.30, 0.66, 0.25, 0.013, 0.018), (0.375, 0.84, 0.285, 0.016, 0.024)], [(0, 0x8A90A8), (1, 0xE8ECF8)], up=(0, 0, 1), sides=5), plate([(0.370, 0.82, 0.285), (0.415, 0.92, 0.305), (0.452, 1.01, 0.32)], 0.062, 0.024, [(0, 0xA8B0C4), (1, 0xF4F8FF)], face=(-0.2, 0.0, 1), outline=[(0, 0.3), (0.5, 1), (0.85, 0.75), (1, 0.3)], cup=0.3), mat="metal", rough=0.03)
    c.mark("cup", [(0.19, 0.33, 0.235), (0.17, 0.24, 0.215), (0.14, 0.17, 0.18)], 0.018, 0xD8FFF0, 0.85)
