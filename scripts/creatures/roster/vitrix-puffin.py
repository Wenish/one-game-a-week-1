"""Propeller Puffin: a small pilot with a loud hat. It flies badly, but it blows everyone else away."""
from kit.anatomy import *

COAT, NIGHT, WHITE, BEAK, YELLOW, SCARF, BRASS, FOOT = 0x2C3468, 0x1C1E44, 0xF0F0FC, 0xE8642C, 0xFFC04C, 0x38B0C8, 0xB8743A, 0xF08438

def build(c):
    c.slant = 0.5
    # leaning forward into its own wind
    lean = lambda m: m.turn(0.10, 0, 0.05, about=(0, 0.2, 0))
    c.add("body", lean(stone([(0.100, 0.15), (0.215, 0.23), (0.262, 0.37), (0.245, 0.52), (0.180, 0.66), (0.12, 0.73)], (0, 0, -0.03), color=[(0, NIGHT), (0.5, COAT), (1, 0x44509C)], cuts=24, seed=21, wide=(1.0, 0.95)), ), mat="hide", rough=0)
    c.add("bib", lean(stone([(0.075, 0.0), (0.165, 0.07), (0.195, 0.19), (0.165, 0.34), (0.08, 0.43)], (0, 0.185, 0.115), (0, 1, 0.02), [(0, 0xA8B0E0), (0.5, 0xE0E4FA), (1, WHITE)], cuts=18, seed=2, wide=(0.98, 0.72))), mat="hide", rough=0)
    h = lambda m: lean(m).turn(0, 0, 0.08, about=(0, 0.8, 0))
    c.add("head", h(stone([(0.110, -0.15), (0.190, -0.09), (0.215, 0.02), (0.180, 0.13), (0.09, 0.185)], (0, 0.845, 0.020), color=[(0, NIGHT), (0.5, COAT), (1, 0x44509C)], cuts=22, seed=6)), mat="hide", rough=0)
    c.add("cheeks", [h(ball((s * 0.112, 0.838, 0.120), (0.215, 0.235, 0.215), [(0, 0xC4C8F0), (1, WHITE)], turn=(0, s * 0.75, 0), n=9)) for s in (-1, 1)], mat="hide", rough=0.03)
    # the beak: tall, narrow, in three painted slices
    for i, (z0, z1, a, b, col) in enumerate(((0.150, 0.225, 0.118, 0.110, 0x4C5CA8), (0.225, 0.275, 0.110, 0.094, YELLOW), (0.275, 0.420, 0.096, 0.012, BEAK))): c.add(f"beak {i}", h(block([(0, 0.830 - 0.02 * i, z0, a * 0.52, a), (0, 0.830 - 0.02 * i - (0.030 if i == 2 else 0.012), z1, b * 0.50, b)], [(0, dark(col, 0.8)), (0.5, col), (1, light(col, 0.2))], sides=8, cap=(0, 0))), mat="ceramic", rough=0.02)
    for s in (-1, 1):
        c.add(f"eye {s}", h(ball((s * 0.176, 0.868, 0.196), (0.086, 0.096, 0.052), INK, turn=(-0.05, s * 0.72, 0), n=8)), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25)); c.add(f"spark {s}", h(ball((s * 0.182 + 0.010, 0.890, 0.214), (0.028, 0.030, 0.018), 0xF4F0FF, n=6)), mat="eye", glow=0.6)
    # cap with goggles pushed up, and the propeller
    c.add("cap", h(turned([(0.212, 0.0), (0.206, 0.06), (0.150, 0.125), (0.05, 0.155)], (0, 0.925, 0.012), (0, 1, -0.10), [(0, 0x7A3A34), (0.3, 0xA85C44), (1, 0xC87C54)], sides=10)), mat="hide", rough=0.03)
    c.add("goggles", [h(turned([(0.056, 0), (0.066, 0.012), (0.066, 0.040), (0.048, 0.046)], (s * 0.076, 1.000, 0.165), (s * 0.30, 0.30, 1), [(0, dark(BRASS)), (1, 0xE8A860)], sides=8)) for s in (-1, 1)], mat="metal", rough=0.02); c.add("glass", [h(ball((s * 0.091, 1.014, 0.208), (0.090, 0.090, 0.030), [(0, 0x3C9CD0), (1, 0xC8F8FF)], turn=(-0.30, s * 0.30, 0), n=8)) for s in (-1, 1)], mat="eye", glow=0.15)
    c.add("mast", h(turned([(0.030, 0), (0.024, 0.12), (0.040, 0.13), (0.034, 0.17)], (0, 1.070, 0.0), color=[(0, BRASS), (1, 0xE8A860)], sides=7)), mat="metal", rough=0)
    c.add("propeller", [h(plate([(0, 1.215, 0), (np.sin(a) * 0.17, 1.222, np.cos(a) * 0.17), (np.sin(a) * 0.36, 1.215, np.cos(a) * 0.36)], 0.066, 0.018, [(0, dark(col)), (0.5, col), (1, light(col))], face=(np.cos(a) * 0.35, 1, -np.sin(a) * 0.35), outline=[(0, 0.35), (0.7, 1), (1, 0.6)])) for a, col in ((1.25, BEAK), (1.25 + TAU / 3, YELLOW), (1.25 + 2 * TAU / 3, SCARF))], h(ball((0, 1.230, 0), (0.075, 0.066, 0.075), 0xE8A860, n=7)), mat="ceramic", rough=0.02)
    # the scarf blows straight back
    c.add("scarf", lean(block([(0, 0.690, -0.01, 0.195, 0.185), (0, 0.745, 0.0, 0.180, 0.172)], [(0, dark(SCARF)), (1, 0x7CE0EC)], up=(0, 0, 1), sides=8, cap=(0, 0))), lean(ribbon([(0.13, 0.715, -0.12), (0.25, 0.74, -0.24), (0.36, 0.68, -0.33), (0.49, 0.72, -0.42)], 0.066, 0.022, [(0, dark(SCARF)), (0.5, SCARF), (1, 0xA8F0F4)], face=(0.3, 0.3, 1), few=5, outline=[(0, 0.7), (0.5, 0.9), (1, 1)])), mat="painted", rough=0.03, follow=((0, 0.7, -0.05), 0.6, 0.35))
    for s in (-1, 1):
        c.add(f"wing {s}", [lean(plate([(s * 0.215, 0.60 - 0.03 * k, -0.01 - 0.02 * k), (s * (0.37 - 0.03 * k), 0.53 - 0.07 * k, -0.07), (s * (0.50 - 0.07 * k), 0.40 - 0.11 * k, -0.12)], 0.080, 0.022, [(0, 0x44509C), (0.6, COAT), (1, NIGHT)], face=(s * 0.4, 0.3, 1))) for k in range(3)], mat="painted", rough=0.03, follow=((s * 0.2, 0.58, 0), 0.4, 0.28), phase=0.25 * s)
        c.add(f"leg {s}", block([(s * 0.105, 0.20, -0.02, 0.040), (s * 0.112, 0.055, 0.02, 0.032)], [(0, dark(FOOT)), (1, FOOT)], up=(0, 0, 1), sides=5, cap=(0, 0)), [plate([(s * 0.112, 0.035, 0.0), (s * 0.115 + np.sin(a) * 0.085, 0.028, np.cos(a) * 0.085 + 0.02), (s * 0.118 + np.sin(a) * 0.165, 0.014, np.cos(a) * 0.165 + 0.02)], 0.040, 0.024, [(0, FOOT), (1, 0xFFB46C)], face=(0, 1, 0.1), outline=[(0, 0.5), (0.65, 1), (1, 0.5)]) for a in (-0.45, 0.0, 0.45)], mat="ceramic", rough=0.03)
