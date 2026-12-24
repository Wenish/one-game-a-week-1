"""Null Signal: a listening dish that catches a spell and lets nothing out."""
from kit.anatomy import *

def build(c):
    c.slant = 0.3; M = [(0, 0x2A3A6A), (0.5, 0x5A7AB8), (1, 0xB8D8F4)]; a = unit(vec([0.42, 0.36, 0.84])); o = vec([-0.04, 0.78, 0.0]); x = unit(np.cross([0, 1, 0], a)); y = np.cross(a, x)
    c.add("base", turned([(0.34, 0), (0.35, 0.06), (0.24, 0.11), (0.09, 0.16), (0.07, 0.50)], color=M, sides=9), mat="metal", rough=0.03); c.add("fork", block([(0, 0.46, -0.04, 0.09), (0, 0.62, -0.10, 0.10), (*(o - a * 0.10), 0.085)], 0xC8783E, up=(1, 0, 0), sides=7), mat="metal")
    c.add("dish", turned([(0.05, -0.04), (0.28, 0.05), (0.46, 0.20), (0.485, 0.215), (0.47, 0.235), (0.44, 0.215), (0.26, 0.085), (0.02, 0.02)], o, a, [(0, 0x2A3A6A), (0.4, 0x5A7AB8), (0.55, 0xE8F4FF), (0.65, 0x3A5AA0), (1, 0x122050)], sides=12), mat="metal", rough=0.02, finish=dict(line=0.6))
    c.add("ribs", [block([(*(o + a * 0.045 + (x * np.cos(t) + y * np.sin(t)) * 0.06), 0.010), (*(o + a * 0.105 + (x * np.cos(t) + y * np.sin(t)) * 0.26), 0.010), (*(o + a * 0.225 + (x * np.cos(t) + y * np.sin(t)) * 0.43), 0.010)], 0x5AE0F0, up=a, sides=4) for t in np.arange(6) * TAU / 6], mat="glow", glow=0.3, rough=0)
    f = o + a * 0.46; c.add("arms", [block([(*(o + a * 0.20 + (x * np.cos(t) + y * np.sin(t)) * 0.42), 0.014), (*f, 0.012)], 0xE8A050, up=a, sides=4) for t in np.arange(3) * TAU / 3 + 0.5], mat="metal", rough=0)
    # what it caught: a spell, shut up in a crystal
    c.add("cage", crystal(f - a * 0.13, f + a * 0.17, 0.115, [(0, 0x8A2A9A), (0.5, 0xF05AB8), (1, 0xFFD0F0)], sides=6, seed=3, shoulder=0.5), mat="crystal", glow=0.32); c.add("bars", [turned([(0.118, 0), (0.128, 0.012), (0.118, 0.024)], f + a * d, a, 0xF0C070, sides=8) for d in (-0.055, 0.045)], mat="metal", rough=0)
    c.add("panel", box((0.0, 0.30, 0.10), (0.20, 0.17, 0.10), M), mat="metal", rough=0.03); c.add("off", [block([(-0.045 * s, 0.255, 0.156, 0.015), (0.045 * s, 0.345, 0.156, 0.015)], 0xFF5A6A, up=(0, 0, 1), sides=4) for s in (-1, 1)], mat="glow", glow=0.6, rough=0)
