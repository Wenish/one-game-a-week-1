"""Double Shot: two espressos on one tray, both on fire."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; c.add("tray", turned([(0.52, 0), (0.62, 0.04), (0.64, 0.085), (0.58, 0.085), (0.55, 0.045), (0.02, 0.045)], color=[(0, 0x5A2A2A), (0.5, 0xE8A050), (0.75, 0xB8703A), (1, 0x8A4A34)], sides=12, wide=(1, 0.62)), mat="metal", rough=0.03)
    for i, (x, z, col, h) in enumerate(((-0.24, 0.02, 0xB83A38, -1), (0.26, 0.04, 0x4A2A44, 1))):
        cup(c, (x, 0.045, z), 0.205, 0.30, col, sides=8, handle=h, drink=0xFFB050, name=f"cup {i}"); flame(c, f"flame {i}", (x, 0.30, z), 0.52 if i == 0 else 0.44, 0.17, lean=(0.05 * h, 0), seed=i + 2)
        for s in (-1, 1): c.add(f"eye {i} {s}", ball((x + s * 0.062, 0.215, z + 0.175), (0.052, 0.064, 0.03), INK, turn=(0.1, s * 0.25, 0), n=7), mat="ceramic", rough=0); c.add(f"spark {i} {s}", ball((x + s * 0.062 + 0.01, 0.232, z + 0.190), (0.017, 0.020, 0.012), 0xFFFFFF, n=6), mat="eye", glow=0.6)
        c.add(f"smile {i}", block([(x - 0.026, 0.158, z + 0.170, 0.007), (x, 0.145, z + 0.172, 0.011), (x + 0.026, 0.158, z + 0.170, 0.007)], 0x1A0C20, up=(0, 0, 1), sides=5), mat="ceramic", rough=0)
    c.add("spoon", block([(-0.02, 0.075, 0.31, 0.012), (0.24, 0.075, 0.33, 0.014)], 0xF4E0D0, sides=4), ball((-0.07, 0.078, 0.305), (0.13, 0.035, 0.08), 0xF4E0D0, n=8), mat="metal", rough=0)
