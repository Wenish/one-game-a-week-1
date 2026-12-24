"""Absolute Zero: a popsicle so cold that it froze everything around it, an alien included."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; I = [(0, 0x2A5AC8), (0.5, 0x5AB0F0), (1, 0xD4F6FF)]
    c.add("ice", block([(0, 0.30, 0, 0.27, 0.15), (0, 0.42, 0, 0.32, 0.18), (0, 1.00, 0, 0.32, 0.18), (0, 1.20, 0, 0.24, 0.14), (0, 1.29, 0, 0.12, 0.07)], I, up=(0, 0, 1), sides=8, cap=(0.2, 0.2)), mat="crystal", glow=0.10, rough=0.03)
    c.add("stick", block([(0, 0.34, 0, 0.075, 0.032), (0, 0.02, 0, 0.075, 0.032)], [(0, 0x9A6A48), (1, 0xE8C08A)], up=(0, 0, 1), sides=6), mat="painted", rough=0.04)
    c.add("frozen", block([(0, 0.98, 0.115, 0.16, 0.065), (0, 0.84, 0.135, 0.19, 0.075), (0, 0.70, 0.125, 0.115, 0.055), (0, 0.63, 0.115, 0.06, 0.04)], [(0, 0x7AF0C0), (1, 0x2E9A94)], up=(0, 0, 1), sides=8), mat="hide", rough=0.04)
    for s in (-1, 1): c.add(f"eye {s}", ball((s * 0.085, 0.825, 0.198), (0.095, 0.130, 0.05), INK, turn=(0, s * 0.2, s * 0.35), n=8), mat="ceramic", rough=0); c.add(f"spark {s}", ball((s * 0.085 + 0.018, 0.860, 0.224), (0.028, 0.034, 0.016), 0xF4F0FF, n=6), mat="eye", glow=0.6)
    c.add("mouth", ball((0, 0.705, 0.182), (0.045, 0.034, 0.02), 0x171030, n=7), mat="ceramic", rough=0); c.add("hands", both(block([(0.17, 0.50, 0.13, 0.022, 0.02), (0.185, 0.62, 0.155, 0.045, 0.025), (0.19, 0.70, 0.15, 0.025, 0.018)], 0x7AF0C0, up=(0, 0, 1), sides=6)), mat="hide", rough=0.03)
    c.add("icicles", [crystal((x, y, z), (x * 1.02, y - h, z), 0.040, I, sides=5, seed=i, shoulder=0.2) for i, (x, y, z, h) in enumerate(((-0.24, 0.36, 0.08, 0.24), (-0.14, 0.32, 0.12, 0.17), (0.15, 0.32, 0.11, 0.22), (0.25, 0.36, 0.05, 0.15)))], mat="crystal", glow=0.12)
    c.add("frost", [crystal((x, 0.0, z), (x * 1.35, h, z * 1.35), 0.085, I, sides=5, seed=i + 9) for i, (x, h, z) in enumerate(((-0.22, 0.26, 0.10), (0.22, 0.30, 0.08), (0.12, 0.17, 0.20), (-0.10, 0.18, 0.20), (0.05, 0.20, -0.18), (-0.30, 0.15, -0.06), (0.32, 0.17, -0.06)))], mat="crystal", glow=0.12); c.add("snow", [rock((x, 0.05, z), s, 0xE8F6FF, seed=i, n=13) for i, (x, z, s) in enumerate(((0, 0, (0.46, 0.17, 0.36)), (-0.18, 0.12, (0.24, 0.12, 0.2)), (0.19, 0.12, (0.24, 0.13, 0.2))))], mat="hide", rough=0)
    c.mark("ice", [(-0.22, 1.12, 0.12), (-0.26, 0.94, 0.15), (-0.255, 0.72, 0.15)], 0.024, 0xFFFFFF, 0.95)
