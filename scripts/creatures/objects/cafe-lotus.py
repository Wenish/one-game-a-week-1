"""Dark Space Lotus: petals of black crystal, and the light of a far galaxy between them."""
from kit.anatomy import *

def build(c):
    c.slant = 0
    for k, (n, l, h, w, col, g, r0) in enumerate(((9, 0.62, 0.10, 0.155, [(0, 0x1A1034), (0.55, 0x3A2060), (0.85, 0x8A3A9A), (1, 0xFFA060)], 0.05, 0.12), (8, 0.52, 0.32, 0.145, [(0, 0x1E123C), (0.55, 0x4A2880), (0.85, 0xB04AB8), (1, 0xFFB878)], 0.08, 0.10), (7, 0.36, 0.50, 0.125, [(0, 0x2A1650), (0.5, 0x6A38A8), (0.85, 0xE070D0), (1, 0xFFE0B0)], 0.12, 0.08), (5, 0.18, 0.56, 0.095, [(0, 0x5A2A90), (0.5, 0xB060E0), (1, 0xFFF0D8)], 0.20, 0.05))):
        c.add(f"petals {k}", [plate([(np.sin(a) * r0, 0.22, np.cos(a) * r0), (np.sin(a) * l * 0.80, 0.24 + h * 0.36, np.cos(a) * l * 0.80), (np.sin(a) * l, 0.26 + h, np.cos(a) * l)], w, 0.030, col, face=(-np.sin(a) * 0.6, 1, -np.cos(a) * 0.6), outline=[(0, 0.35), (0.45, 1), (0.72, 0.85), (1, 0.03)], cup=0.4) for a in np.arange(n) * TAU / n + k * 0.35], mat="crystal", glow=g, rough=0.03)
    c.add("heart", rock((0, 0.42, 0), (0.24, 0.30, 0.24), 0xFFF4D8, seed=3, n=14), mat="glow", glow=0.8)
    c.add("stamens", [block([(np.sin(a) * 0.06, 0.46, np.cos(a) * 0.06, 0.012), (np.sin(a) * 0.12, 0.72, np.cos(a) * 0.12, 0.010), (np.sin(a) * 0.13, 0.76, np.cos(a) * 0.13, 0.026), (np.sin(a) * 0.14, 0.80, np.cos(a) * 0.14, 0.010)], [(0, 0xFFB060), (1, 0xFFF4C0)], up=(0, 0, 1), sides=5) for a in np.arange(5) * TAU / 5 + 0.3], mat="glow", glow=0.5, rough=0)
    c.add("pads", [plate([(np.sin(a) * 0.05, 0.14, np.cos(a) * 0.05), (np.sin(a) * 0.45, 0.16, np.cos(a) * 0.45), (np.sin(a) * 0.80, 0.07, np.cos(a) * 0.80)], 0.26, 0.035, [(0, 0x141030), (0.6, 0x24306A), (1, 0x4A6AC0)], face=(0, 1, 0), outline=[(0, 0.4), (0.6, 1), (1, 0.4)], cup=0.15) for a in np.arange(6) * TAU / 6 + 0.2], mat="ceramic", rough=0.06)
