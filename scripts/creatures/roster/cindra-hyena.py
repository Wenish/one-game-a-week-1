"""Salsa Hyena: laughs at its own jokes, and shakes its maraca of a tail when nobody else does."""
from kit.anatomy import *

FUR, SPOT, DARK, SCARF, MANE = 0xD89A58, 0x7A3A34, 0x4A2838, 0x2E9A8C, 0xD8402E

def build(c):
    c.slant = 0.5
    # high shoulders, low behind: that's what makes it a hyena
    c.add("body", block([(0, 0.400, -0.42, 0.115, 0.115), (0, 0.440, -0.31, 0.160, 0.160), (0, 0.520, -0.03, 0.185, 0.185), (0, 0.610, 0.17, 0.185, 0.195), (0, 0.670, 0.27, 0.130, 0.135)], [(0, dark(FUR)), (0.4, FUR), (1, 0xE4AE6C)], sides=8, belly=0.08), mat="hide", rough=0.06)
    c.add("spots", [rock((s * x, y, z), (0.030, r, r * 1.15), SPOT, seed=i * 3 + (s > 0), n=11, turn=(0, 0, 0)) for i, (x, y, z, r) in enumerate(((0.176, 0.600, 0.060, 0.100), (0.174, 0.500, -0.050, 0.080), (0.158, 0.560, -0.140, 0.090), (0.148, 0.440, -0.220, 0.075), (0.142, 0.510, -0.310, 0.080), (0.176, 0.680, 0.180, 0.070))) for s in (-1, 1)], mat="hide", rough=0)
    N = dict(follow=((0, 0.62, 0.2), 0.6, 0.05))
    c.add("neck", block([(0, 0.650, 0.190, 0.150, 0.150), (0, 0.800, 0.300, 0.112, 0.112), (0, 0.890, 0.345, 0.105, 0.105)], [(0, FUR), (1, 0xE4AE6C)], up=(0, 0, 1), sides=7), mat="hide", **N)
    c.add("mane", [plate([(0, y, z), (0, y + 0.080, z - 0.060), (0, y + 0.150, z - 0.145)], 0.060, 0.055, [(0, SPOT), (0.5, MANE), (1, 0xFF9A3C)], face=(0, 1, 0.8), outline=[(0, 0.7), (0.4, 1), (1, 0.08)]) for y, z in ((0.640, -0.120), (0.715, -0.010), (0.790, 0.095), (0.880, 0.180), (0.980, 0.260))], mat="hide", rough=0.06, **N)
    # head thrown back, laughing
    h = lambda m: m.turn(-0.30, 0, 0.06, about=(0, 0.90, 0.33)); H = dict(follow=((0, 0.62, 0.2), 0.7, 0.10))
    c.add("head", h(block([(0, 0.960, 0.265, 0.105, 0.100), (0, 0.970, 0.375, 0.160, 0.140), (0, 0.955, 0.480, 0.125, 0.105), (0, 0.940, 0.600, 0.090, 0.066), (0, 0.935, 0.665, 0.070, 0.050)], [(0, FUR), (0.6, FUR), (0.75, DARK), (1, DARK)], sides=8)), mat="hide", rough=0.05, **H)
    c.add("jaw", h(block([(0, 0.850, 0.380, 0.100, 0.052), (0, 0.795, 0.500, 0.088, 0.036), (0, 0.765, 0.600, 0.062, 0.028)], [(0, FUR), (0.5, DARK), (1, DARK)], sides=6)), mat="hide", rough=0.04, **H)
    c.add("throat", h(block([(0, 0.880, 0.400, 0.090, 0.050), (0, 0.860, 0.500, 0.074, 0.060)], 0x5A1228, sides=6)), mat="hide", rough=0, **H); c.add("tongue", h(block([(0, 0.850, 0.440, 0.052, 0.022), (0, 0.825, 0.550, 0.050, 0.020), (0, 0.820, 0.620, 0.030, 0.014)], [(0, 0xC04058), (1, 0xF0808C)], sides=6)), mat="ceramic", rough=0.03, **H)
    c.add("teeth", [h(horn([(s * x, y, z), (s * x, y + d, z + 0.012)], 0.022, 0xFFF4E4, sides=5)) for s in (-1, 1) for x, y, z, d in ((0.060, 0.895, 0.610, -0.062), (0.078, 0.895, 0.530, -0.045), (0.048, 0.780, 0.585, 0.058))], mat="ceramic", rough=0, **H)
    c.add("nose", h(ball((0, 0.965, 0.678), (0.080, 0.056, 0.050), INK, n=8)), mat="ceramic", **H)
    # eyes squeezed shut from laughing: two dark arches
    c.add("eyes", [h(block([(s * 0.070, 1.005, 0.497, 0.012), (s * 0.090, 1.045, 0.476, 0.018), (s * 0.122, 1.045, 0.446, 0.018), (s * 0.143, 1.000, 0.428, 0.011)], 0x1E1028, up=(s * 0.5, 0.2, 1), sides=5)) for s in (-1, 1)], mat="ceramic", rough=0, finish=dict(light=0.3), **H)
    c.add("cheeks", [h(ball((s * 0.128, 0.950, 0.468), (0.060, 0.046, 0.022), 0xE8705A, turn=(0, s * 0.8, 0), n=7)) for s in (-1, 1)], mat="painted", rough=0, **H)
    c.add("ears", [[h(m) for m in ear((s * 0.115, 1.070, 0.310), (s * 0.215, 1.215, 0.285), 0.092, FUR, inside=0x8A4A48, face=(s * 0.3, 0.1, 1), outline=[(0, 0.7), (0.5, 1), (0.85, 0.7), (1, 0.3)])] for s in (-1, 1)], mat="hide", **H)
    # a scarf in the wrong color, tied in front
    c.add("scarf", block([(np.sin(a) * 0.142, 0.745 - 0.055 * np.cos(a), 0.250 + np.cos(a) * 0.150, 0.026, 0.046) for a in np.arange(9) * TAU / 8], [(0, dark(SCARF)), (0.5, SCARF), (1, dark(SCARF))], up=(0, 1, -0.4), sides=5, cap=(0, 0)), plate([(0, 0.720, 0.395), (0, 0.610, 0.405), (0, 0.480, 0.370)], 0.125, 0.030, [(0, SCARF), (0.7, 0x4AC0AC), (1, 0xF0C860)], outline=[(0, 1), (0.3, 0.85), (1, 0.05)]), mat="hide", rough=0.05, **N)
    for s in (-1, 1):
        c.add(f"front leg {s}", block([(s * 0.125, 0.560, 0.170, 0.082, 0.092), (s * 0.135, 0.300, 0.190 + 0.05 * s, 0.050), (s * 0.130, 0.055, 0.200 + 0.07 * s, 0.042)], [(0, FUR), (0.55, FUR), (0.68, DARK), (1, DARK)], up=(0, 0, 1), sides=6), block([(s * 0.130, 0.040, 0.170 + 0.07 * s, 0.046, 0.038), (s * 0.130, 0.044, 0.235 + 0.07 * s, 0.062, 0.043), (s * 0.130, 0.028, 0.300 + 0.07 * s, 0.045, 0.027)], shades(DARK), sides=6), mat="hide")
        c.add(f"back leg {s}", block([(s * 0.120, 0.420, -0.310, 0.092, 0.105), (s * 0.150, 0.250, -0.270 - 0.03 * s, 0.056), (s * 0.150, 0.150, -0.380 - 0.03 * s, 0.040), (s * 0.150, 0.050, -0.340 - 0.03 * s, 0.040)], [(0, FUR), (0.55, FUR), (0.68, DARK), (1, DARK)], up=(0, 0, 1), sides=6), block([(s * 0.150, 0.038, -0.365 - 0.03 * s, 0.044, 0.036), (s * 0.150, 0.042, -0.300 - 0.03 * s, 0.058, 0.041), (s * 0.150, 0.026, -0.240 - 0.03 * s, 0.042, 0.025)], shades(DARK), sides=6), mat="hide")
    # the maraca
    T = dict(follow=((0, 0.45, -0.42), 0.6, 0.28)); d = unit(vec([0.42, 0.80, -0.30])); e = vec([0.105, 0.690, -0.575])
    c.add("tail", block([(0, 0.450, -0.40, 0.046), (0.03, 0.530, -0.520, 0.034), (*e, 0.028)], [(0, FUR), (0.6, FUR), (1, 0xB86A38)], up=(0, 0, 1), sides=6), mat="hide", **T)
    c.add("maraca", turned([(0.036, -0.02), (0.050, 0.030), (0.105, 0.090), (0.128, 0.170), (0.105, 0.245), (0.045, 0.285)], tuple(e), tuple(d), [(0, dark(MANE)), (0.25, MANE), (0.38, 0xF0B83C), (0.62, 0xF0B83C), (0.70, SCARF), (1, 0x4AC0AC)], sides=8), mat="ceramic", rough=0.03, finish=dict(gloss=0.5), **T)
