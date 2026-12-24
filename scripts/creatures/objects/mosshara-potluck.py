"""Potluck: everybody brought something, and there's enough for all of you."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4
    c.add("log", turned([(0.60, 0.0), (0.63, 0.03), (0.62, 0.15), (0.57, 0.17)], color=[(0, 0x5A3426), (0.6, 0xA8704A), (1, 0xF0D098)], sides=13, wide=(1, 0.72)), mat="hide", rough=0.03); c.add("cloth", [sheet([(np.sin(a) * 0.52, 0.176, np.cos(a) * 0.37), (np.sin(a + 0.52) * 0.52, 0.176, np.cos(a + 0.52) * 0.37), (0, 0.180, 0)], 0xF4F0DC if i % 2 else 0x7AC46A, 0.012) for i, a in enumerate(np.arange(12) * TAU / 12)], mat="painted", rough=0)
    # the pot of stew in the middle
    c.add("pot", turned([(0.17, 0.19), (0.245, 0.26), (0.255, 0.44), (0.27, 0.47), (0.23, 0.48), (0.22, 0.42)], (0.0, 0, -0.05), color=[(0, 0x2E5A4A), (0.6, 0x4E9A78), (0.9, 0xB8E8C0), (1, 0x2E5A4A)], sides=10), mat="ceramic", rough=0.02); c.add("stew", ball((0, 0.455, -0.05), (0.46, 0.07, 0.46), [(0, 0xC8602A), (1, 0xFFB050)], n=11), [ball((x, 0.49, z - 0.05), s, col, n=7) for x, z, s, col in ((-0.10, 0.06, 0.09, 0xF05A3A), (0.08, 0.10, 0.08, 0x8ADC58), (0.10, -0.05, 0.10, 0xFFE08A), (-0.03, -0.09, 0.08, 0x8ADC58))], mat="hide", rough=0)
    c.add("ladle", block([(0.06, 0.48, -0.05, 0.022), (0.24, 0.92, -0.12, 0.020), (0.30, 0.95, -0.13, 0.022)], [(0, 0x8A5A38), (1, 0xE8B878)], up=(0, 0, 1), sides=6), mat="hide", rough=0.02)
    # a pie, a bowl of berries, mushrooms on a stick, and bread
    c.add("pie", turned([(0.13, 0.18), (0.18, 0.25), (0.195, 0.26), (0.15, 0.30), (0.05, 0.32)], (-0.36, 0, 0.12), color=[(0, 0x8AA8C8), (0.4, 0xD8E4F0), (0.55, 0xD89048), (1, 0xFFD080)], sides=10), [block([(-0.36 + np.sin(a) * 0.10, 0.325, 0.12 + np.cos(a) * 0.10, 0.010), (-0.36 + np.sin(a) * 0.03, 0.335, 0.12 + np.cos(a) * 0.03, 0.010)], 0xA85A28, sides=4) for a in np.arange(5) * TAU / 5], mat="hide", rough=0.02)
    c.add("bowl", turned([(0.08, 0.18), (0.16, 0.27), (0.14, 0.27)], (0.38, 0, 0.12), color=[(0, 0x8A5A38), (1, 0xE0A870)], sides=9), [ball((0.38 + x, y, 0.12 + z), 0.095, [(0, 0x6A1E5A), (0.6, 0xD83A7A), (1, 0xFFA8C8)], n=8) for x, y, z in ((-0.06, 0.29, 0.04), (0.06, 0.29, 0.05), (0.0, 0.29, -0.05), (0.01, 0.355, 0.02))], mat="ceramic", rough=0.02)
    c.add("bread", stone([(0.05, -0.17), (0.095, -0.08), (0.10, 0.08), (0.05, 0.17)], (0.04, 0.255, 0.30), (1, 0.0, 0.15), [(0, 0xB86A2C), (0.5, 0xF0B060), (1, 0xFFE0A0)], cuts=16, seed=2, wide=(1, 0.8)), [block([(0.04 + x - 0.03, 0.34, 0.27, 0.012), (0.04 + x + 0.02, 0.335, 0.35, 0.012)], 0xFFF0CC, sides=4) for x in (-0.09, 0.0, 0.09)], mat="hide", rough=0)
    c.add("steam leaves", [leaf((x, y, -0.05), (x + d, y + 0.15, -0.03), 0.05, 0xA8E868, bow=0.03) for x, y, d in ((-0.06, 0.66, -0.07), (-0.13, 0.88, 0.07), (0.02, 1.03, -0.06))], mat="painted", rough=0.02)
