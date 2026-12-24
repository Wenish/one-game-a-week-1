"""Leech Lantern: the light in it has teeth, and it's always thirsty."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; K = [(0, 0x2A1838), (0.5, 0x7A4A48), (1, 0xD89A60)]
    c.add("base", turned([(0.28, 0), (0.30, 0.05), (0.25, 0.11), (0.23, 0.13)], color=K, sides=8), turned([(0.24, 0.72), (0.30, 0.76), (0.17, 0.90), (0.08, 0.93), (0.07, 0.99)], color=K, sides=8), mat="metal", rough=0.03); c.add("bars", [block([(np.sin(a) * 0.235, 0.10, np.cos(a) * 0.235, 0.020), (np.sin(a) * 0.275, 0.42, np.cos(a) * 0.275, 0.020), (np.sin(a) * 0.235, 0.76, np.cos(a) * 0.235, 0.020)], 0xC88850, up=(np.sin(a), 0, np.cos(a)), sides=5) for a in np.arange(6) * TAU / 6 + 0.52], mat="metal", rough=0.03)
    c.add("ring", block([(np.cos(a) * 0.13, 1.08 + np.sin(a) * 0.12, 0, 0.020) for a in np.linspace(-0.5 * np.pi, 1.5 * np.pi, 10)], 0xE8B070, up=(0, 0, 1), sides=5), mat="metal", rough=0)
    # the leech: a fat glowing curl
    L = [(0, 0x6A1A7A), (0.4, 0xC83AC0), (0.8, 0xFF8AE0), (1, 0xFFD8F4)]; c.add("leech", block([(0.12, 0.17, -0.05, 0.03), (-0.02, 0.17, 0.09, 0.075), (-0.11, 0.25, 0.0, 0.095), (0.0, 0.33, -0.08, 0.105), (0.09, 0.44, 0.0, 0.110), (0.0, 0.55, 0.08, 0.110), (-0.01, 0.57, 0.17, 0.095)], L, sides=7), mat="jelly", glow=0.42, rough=0.05)
    c.add("mouth", ball((-0.012, 0.555, 0.262), (0.115, 0.100, 0.04), 0x3A0A34, n=8), mat="ceramic", rough=0); c.add("teeth", [horn([(-0.012 + x, 0.555 + d * 0.045, 0.275), (-0.012 + x * 0.8, 0.555 + d * 0.012, 0.288)], 0.013, 0xFFFFFF) for x, d in ((-0.03, 1), (0.03, 1), (0.0, -1))], mat="ceramic", rough=0)
    for s in (-1, 1): c.add(f"eye {s}", ball((s * 0.058 - 0.012, 0.640, 0.232), (0.058, 0.066, 0.04), INK, turn=(-0.3, s * 0.3, 0), n=7), mat="ceramic", rough=0); c.add(f"spark {s}", ball((s * 0.058 - 0.002, 0.658, 0.248), (0.019, 0.022, 0.014), 0xFFFFFF, n=6), mat="eye", glow=0.7)
    c.add("drops", [ball((x, y, z), (0.05, 0.07, 0.05), 0xF05AC8, n=6) for x, y, z in ((0.12, 0.06, 0.27), (-0.06, 0.03, 0.30))], mat="glow", glow=0.4, rough=0)
