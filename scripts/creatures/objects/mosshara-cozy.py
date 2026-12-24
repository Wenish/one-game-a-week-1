"""Tea Cozy: knitted by a grandmother with eight arms. Warm, soft, and surprisingly hard to dent."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4; A, B, K = 0x5AAE6A, 0xF4E4C0, 0xE8785A
    # the pot's own parts look out of it
    c.add("spout", block([(0.30, 0.34, 0.02, 0.105), (0.52, 0.44, 0.04, 0.075), (0.64, 0.66, 0.05, 0.060)], [(0, 0xB8C8D8), (1, 0xF8FCFF)], up=(0, 0, 1), sides=7), ball((0.655, 0.695, 0.05), (0.09, 0.03, 0.09), 0x3A2A38, n=7), ring((-0.44, 0.44, 0), 0.20, 0.045, [(0, 0xB8C8D8), (0.5, 0xF8FCFF), (1, 0xB8C8D8)], n=9, arc=3.6, start=1.35, sides=6), mat="ceramic", rough=0.02); c.add("foot", turned([(0.26, 0.0), (0.30, 0.04), (0.30, 0.10)], color=[(0, 0x9AAAC0), (1, 0xF0F6FC)], sides=11), mat="ceramic", rough=0)
    # the knitted cover: rows of stitches, each a fat ring, in stripes
    rows = [(0.385, 0.12, B), (0.435, 0.20, A), (0.455, 0.29, A), (0.460, 0.38, K), (0.450, 0.47, A), (0.425, 0.56, A), (0.375, 0.65, B), (0.300, 0.73, A), (0.200, 0.79, K)]
    for i, (r, y, col) in enumerate(rows):
        n = max(8, int(r * 40)); c.add(f"row {i}", turned([(r - 0.05, y - 0.055), (r, y - 0.03), (r, y + 0.03), (r - 0.05, y + 0.055)], color=[(0, dark(col, 0.75)), (0.5, col), (1, light(col, 0.2))], sides=n), mat="hide", rough=0.015); c.add(f"stitch {i}", [block([(np.sin(a) * r, y + 0.038, np.cos(a) * r, 0.014), (np.sin(a + 1.6 / n) * (r + 0.010), y - 0.030, np.cos(a + 1.6 / n) * (r + 0.010), 0.014)], light(col, 0.25), up=(np.sin(a), 0, np.cos(a)), sides=4) for a in np.arange(n) * TAU / n if np.cos(a) > -0.2], mat="hide", rough=0)
    c.add("bobble", tuft((0, 0.90, 0), 0.25, [(0, 0xC85A40), (0.6, K), (1, 0xFFC0A0)], n=7, seed=4), mat="hide", rough=0)
    # buttons for eyes and a stitched smile
    for s in (-1, 1): c.add(f"button {s}", turned([(0.062, 0), (0.068, 0.015), (0.050, 0.03)], (s * 0.140, 0.475, 0.425), axis=(s * 0.3, 0.05, 1), color=[(0, 0x2A1830), (1, 0x5A3A5A)], sides=9), [ball((s * 0.140 + s * 0.010 + d * 0.018, 0.478, 0.458), 0.017, 0xFFF0D0, n=6) for d in (-1, 1)], mat="ceramic", rough=0)
    c.add("smile", block([(-0.075, 0.345, 0.462, 0.013), (-0.03, 0.315, 0.470, 0.014), (0.03, 0.315, 0.470, 0.014), (0.075, 0.345, 0.462, 0.013)], 0x2A1830, up=(0, 0, 1), sides=5), [ball((s * 0.225, 0.375, 0.410), (0.085, 0.05, 0.03), 0xF49A8A, turn=(0, s * 0.5, 0), n=7) for s in (-1, 1)], mat="painted", rough=0)
    # its ball of wool, with needles
    c.add("wool", ball((-0.42, 0.13, 0.36), 0.26, [(0, 0xA84A34), (0.6, K), (1, 0xFFB89A)], n=11), [ring((-0.42, 0.13, 0.36), 0.132, 0.012, 0xFFB89A, face=f, n=12) for f in ((0.4, 0.2, 1), (-0.5, 0.5, 1), (0.1, -0.7, 1))], mat="hide", rough=0); c.add("needles", [block([(-0.42 - d * 0.10, 0.10, 0.36, 0.012), (-0.42 + d * 0.17, 0.40, 0.34, 0.012)], [(0, 0xC89858), (1, 0xFFE0A8)], up=(0, 0, 1), sides=5) for d in (-1, 1)], mat="hide", rough=0)
