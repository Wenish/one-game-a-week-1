"""Flowerpot Snail: it lives in a terracotta pot, tipped over on its back, with a cactus still growing out of it."""
from kit.anatomy import *

SLIME, CLAY, MOSS, PINK = 0x9CB85A, 0xC0603C, 0x4A8A48, 0xF07A9A

def build(c):
    c.slant = 0.5
    c.add("foot", block([(0, 0.055, -0.56, 0.05, 0.020), (0, 0.075, -0.36, 0.17, 0.065), (0, 0.095, 0.02, 0.215, 0.085), (0, 0.115, 0.28, 0.185, 0.105), (0, 0.20, 0.42, 0.125, 0.125)], [(0, dark(SLIME)), (0.5, SLIME), (1, 0xC4D47C)], sides=8, cap=(0, 0.2), belly=-0.25), mat="hide")
    c.add("skirt", [plate([(s * 0.16, 0.085, z), (s * 0.265, 0.055, z - 0.02), (s * 0.31, 0.022, z - 0.05)], 0.095, 0.022, [(0, SLIME), (1, 0xE4E49A)], face=(0, 1, 0.1), outline="petal") for s in (-1, 1) for z in (0.24, 0.06, -0.12, -0.30)], mat="hide")
    c.add("neck", block([(0, 0.16, 0.34, 0.125, 0.130), (0, 0.36, 0.46, 0.110, 0.115), (0, 0.55, 0.475, 0.140, 0.125), (0, 0.65, 0.455, 0.090, 0.080)], [(0, SLIME), (1, 0xC4D47C)], up=(0, 0, 1), sides=7), mat="hide")
    for s, y in ((-1, 0.93), (1, 1.00)):
        w = dict(follow=((s * 0.06, 0.64, 0.46), 0.4, 0.14), phase=0.2 * s)
        c.add(f"stalk {s}", block([(s * 0.060, 0.62, 0.46, 0.040), (s * 0.115, 0.78, 0.475, 0.030), (s * 0.130, y - 0.04, 0.500, 0.034)], [(0, 0xC4D47C), (1, SLIME)], up=(0, 0, 1), sides=5), mat="hide", **w)
        c.add(f"eye {s}", ball((s * 0.133, y, 0.505), (0.150, 0.158, 0.140), [(0, 0xC8C090), (0.5, 0xFFF6DC), (1, 0xFFFFFF)], n=8), mat="ceramic", rough=0, finish=dict(light=0.5), **w)
        c.add(f"pupil {s}", ball((s * 0.137, y + 0.002, 0.572), (0.074, 0.090, 0.030), INK, turn=(0, s * 0.10, 0), n=8), ball((s * 0.137 + 0.012, y + 0.022, 0.588), (0.024, 0.026, 0.010), 0xFFFFFF, n=6), mat="ceramic", rough=0, **w)
    c.add("mouth", block([(-0.055, 0.525, 0.595, 0.008), (0.0, 0.498, 0.608, 0.013), (0.055, 0.525, 0.595, 0.008)], 0x3A3A18, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    # the pot leans back on it, open side up
    ax = unit(vec([0, 1, -0.42])); P = lambda h, r=0: tuple(vec([0, 0.165, -0.06]) + ax * h)
    c.add("pot", turned([(0.205, 0), (0.225, 0.02), (0.300, 0.36), (0.300, 0.37)], P(0), ax, [(0, dark(CLAY)), (0.5, CLAY), (1, dark(CLAY, 0.8))], sides=9), mat="ceramic", rough=0.06)
    c.add("rim", turned([(0.325, 0), (0.352, 0.02), (0.352, 0.115), (0.325, 0.135), (0.275, 0.135), (0.262, 0.08)], P(0.345), ax, [(0, dark(CLAY)), (0.35, 0xD87A4C), (0.7, 0xF0A070), (0.8, dark(CLAY)), (1, 0x3A1C24)], sides=9), mat="ceramic", rough=0.05)
    c.add("soil", turned([(0.01, 0), (0.285, 0), (0.18, 0.045), (0.01, 0.055)], P(0.425), ax, [(0, 0x2E1C24), (1, 0x5A3A30)], sides=9), mat="hide", rough=0.12)
    # a round cactus with ribs, and its flower
    q = vec(P(0.45)); at = lambda h, x=0.0: tuple(q + vec([x, 0, 0]) + unit(vec([0, 1, -0.2])) * h)
    c.add("cactus", turned([(0.120, 0), (0.185, 0.09), (0.190, 0.20), (0.135, 0.305), (0.04, 0.345)], at(0), (0, 1, -0.2), [(0, dark(MOSS)), (0.5, MOSS), (1, 0x7ABE5C)], sides=7), mat="hide", rough=0.04)
    c.add("arm", block([(0.14, *at(0.13)[1:], 0.055), (0.285, *at(0.15)[1:], 0.062), (0.315, *at(0.29)[1:], 0.050)], [(0, MOSS), (1, 0x7ABE5C)], up=(0, 0, 1), sides=6), mat="hide")
    c.add("flower", [plate([at(0.33), tuple(vec(at(0.40)) + (np.sin(a) * 0.075, 0, np.cos(a) * 0.075)), tuple(vec(at(0.41)) + (np.sin(a) * 0.160, 0, np.cos(a) * 0.160))], 0.058, 0.016, [(0, 0xFFE08A), (0.4, PINK), (1, 0xFFB8C4)], face=(-np.sin(a) * 0.6, 1, -np.cos(a) * 0.6), outline="petal") for a in np.arange(5) * TAU / 5], ball(at(0.385), 0.075, 0xFFD060, n=6), mat="painted", follow=(at(0.3), 0.2, 0.05))
    c.mark("pot", [(-0.24, 0.50, 0.02), (-0.21, 0.36, 0.09)], 0.022, 0xF4B890, 0.8)
