"""Dusk Jackal: a temple guard from the far side of the moon. Two shells of plate, and patience."""
from kit.anatomy import *

COAL, PLUM, GOLD, DUSK = 0x3A2F78, 0x5A4AA8, 0xE0A850, 0xFF9A5A

def build(c):
    c.slant = 0.5
    # sits up straight
    c.add("back", block([(0, 0.17, -0.27, 0.175, 0.135), (0, 0.34, -0.21, 0.200, 0.170), (0, 0.58, -0.08, 0.170, 0.155), (0, 0.75, 0.02, 0.125, 0.125)], [(0, dark(COAL)), (0.5, COAL), (1, PLUM)], up=(0, 0, 1), sides=8), mat="ceramic", rough=0.05)
    c.add("chest", block([(0, 0.36, 0.08, 0.110, 0.080), (0, 0.55, 0.10, 0.152, 0.110), (0, 0.72, 0.075, 0.120, 0.105)], [(0, COAL), (1, PLUM)], up=(0, 0, 1), sides=7), mat="ceramic", rough=0.05)
    for s in (-1, 1):
        # thighs of plate with a golden seam, and straight front legs
        c.add(f"thigh {s}", block([(s * 0.165, 0.34, -0.20, 0.070, 0.120), (s * 0.215, 0.27, -0.09, 0.088, 0.150), (s * 0.215, 0.18, 0.06, 0.062, 0.090)], [(0, COAL), (0.6, PLUM), (1, COAL)], sides=8), mat="ceramic", rough=0.04)
        c.add(f"thigh ring {s}", turned([(0.082, -0.012), (0.094, 0.006), (0.066, 0.024), (0.040, 0.016)], (s * 0.292, 0.275, -0.085), (s, 0.1, 0.05), [(0, dark(GOLD)), (0.5, GOLD), (1, DUSK)], sides=8), mat="metal", rough=0.03)
        c.add(f"back foot {s}", block([(s * 0.215, 0.050, -0.06, 0.060, 0.048), (s * 0.220, 0.050, 0.12, 0.064, 0.050), (s * 0.220, 0.030, 0.20, 0.046, 0.030)], [(0, COAL), (1, PLUM)], sides=6), mat="ceramic")
        c.add(f"front leg {s}", block([(s * 0.095, 0.56, 0.095, 0.062, 0.070), (s * 0.100, 0.33, 0.150, 0.048), (s * 0.100, 0.06, 0.165, 0.046)], [(0, PLUM), (1, COAL)], up=(0, 0, 1), sides=6, cap=(0.2, 0)), block([(s * 0.100, 0.045, 0.150, 0.056, 0.045), (s * 0.100, 0.045, 0.265, 0.060, 0.044), (s * 0.100, 0.024, 0.310, 0.042, 0.022)], [(0, COAL), (1, PLUM)], sides=6), mat="ceramic")
        c.add(f"cuff {s}", block([(s * 0.100, 0.175, 0.160, 0.060), (s * 0.100, 0.250, 0.156, 0.060)], [(0, dark(GOLD)), (1, GOLD)], up=(0, 0, 1), sides=6, cap=(0, 0)), mat="metal", rough=0.03)
    # a broad collar of tiles in the colors of evening
    for k, (r, y, col) in enumerate(((0.235, 0.655, 0xC8486E), (0.200, 0.700, DUSK), (0.165, 0.745, GOLD))):
        c.add(f"collar {k}", [plate([(np.sin(a) * r * 0.55, y + 0.075, 0.035 + np.cos(a) * r * 0.50), (np.sin(a) * r * 0.90, y + 0.030, 0.035 + np.cos(a) * r * 0.82), (np.sin(a) * r * 1.02, y - 0.065, 0.035 + np.cos(a) * r * 0.94)], r * 0.36, 0.024, [(0, dark(col)), (0.6, col), (1, light(col, 0.3))], face=(np.sin(a), 0.4, np.cos(a)), outline="slab") for a in np.arange(11) * TAU / 11], mat="metal", rough=0.03)
    nod = ((0, 0.78, 0.04), 0.5, 0.05)
    c.add("neck", block([(0, 0.72, 0.040, 0.098, 0.098), (0, 0.90, 0.050, 0.080, 0.085)], [(0, COAL), (1, PLUM)], up=(0, 0, 1), sides=7), mat="ceramic", follow=nod)
    c.add("head", block([(0, 0.960, -0.070, 0.085, 0.080), (0, 0.975, 0.030, 0.128, 0.110), (0, 0.955, 0.130, 0.105, 0.092), (0, 0.915, 0.235, 0.060, 0.058), (0, 0.890, 0.350, 0.045, 0.043)], [(0, COAL), (0.6, PLUM), (1, 0x7A68C4)], sides=8, cap=(0.4, 0.2)), mat="ceramic", rough=0.05, follow=nod)
    c.add("jaw", block([(0, 0.875, 0.120, 0.060, 0.034), (0, 0.848, 0.310, 0.034, 0.022)], COAL, sides=6), mat="ceramic", follow=nod); c.add("nose", block([(0, 0.912, 0.340, 0.030, 0.026), (0, 0.900, 0.382, 0.022, 0.020)], GOLD, sides=6), mat="metal", follow=nod)
    # eyes: lamps in long gold settings
    for s in (-1, 1):
        a = unit(vec([s * 0.85, 0.28, 0.62])); p = vec([s * 0.092, 0.985, 0.120])
        c.add(f"setting {s}", plate([p + vec([-s * 0.020, 0.0, 0.085]), p + a * 0.014, p + vec([s * 0.018, 0.012, -0.125])], 0.046, 0.024, GOLD, face=a, outline=[(0, 0.15), (0.35, 1), (0.65, 0.7), (1, 0.05)]), mat="metal", rough=0.02, follow=nod); c.add(f"eye {s}", ball(p + a * 0.020 + (0, 0, 0.016), (0.090, 0.064, 0.030), [(0, 0xFF8A4A), (0.6, 0xFFD890), (1, 0xFFF4D8)], turn=(-0.28, s * 0.92, 0), n=8), mat="eye", glow=0.55, follow=nod)
        c.add(f"ear {s}", ear((s * 0.082, 1.035, -0.01), (s * 0.150, 1.400, -0.05), 0.072, COAL, inside=DUSK, face=(s * 0.30, 0.05, 1), outline=[(0, 0.7), (0.35, 1), (1, 0.03)], thick=0.030), mat="ceramic", follow=nod); c.add(f"ear ring {s}", turned([(0.024, -0.02), (0.032, -0.012), (0.032, 0.018), (0.02, 0.024)], (s * 0.142, 1.330, -0.043), (s * 0.18, 1, -0.1), GOLD, sides=6), mat="metal", rough=0.02, follow=nod)
    c.add("crown", plate([(0, 1.075, 0.0), (0, 1.055, 0.090), (0, 0.965, 0.200)], 0.030, 0.022, [(0, GOLD), (1, 0xFFE0A0)], face=(0, 1, 0.5), outline="blade"), mat="metal", rough=0.02, follow=nod)
    c.add("tail", block([(0, 0.13, -0.36, 0.044), (0.10, 0.075, -0.50, 0.050), (0.26, 0.070, -0.50, 0.054), (0.36, 0.070, -0.38, 0.048)], [(0, COAL), (0.7, PLUM), (1, PLUM)], sides=6), block([(0.345, 0.070, -0.40, 0.056), (0.375, 0.070, -0.28, 0.050), (0.360, 0.060, -0.18, 0.010)], [(0, GOLD), (1, DUSK)], sides=6), mat="ceramic")
