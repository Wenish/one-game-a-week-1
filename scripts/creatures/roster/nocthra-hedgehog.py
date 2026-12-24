"""Quill Hedgehog: writes nasty letters all night. Every spine is a pen with a full tank of ink."""
from kit.anatomy import *

COAT, FACE, BRASS, INKS = 0x443490, 0xE8CCC0, 0xE0A858, (0x6E54C8, 0xB8509A, 0x4A86C8)

def build(c):
    c.slant = 0.5
    A = vec([0, 0.40, -0.10])
    c.add("coat", stone([(0.20, -0.36), (0.335, -0.18), (0.355, 0.02), (0.300, 0.20), (0.19, 0.30)], A, (0, 0.18, 1), [(0, dark(COAT)), (0.5, COAT), (1, 0x5A44A4)], cuts=26, seed=9), mat="hide", rough=0)
    # pens in rings, all the way back
    n = 0
    for ring, (tilt, count, long, off) in enumerate(((0.62, 9, 0.300, 0.0), (1.08, 10, 0.350, 0.3), (1.58, 9, 0.370, 0.0), (2.12, 6, 0.330, 0.4))):
        for i in range(count):
            a = (i + off) * TAU / count
            d = unit(vec([np.sin(tilt) * np.sin(a), np.sin(tilt) * np.cos(a) * 0.98 + 0.10, np.cos(tilt)]))
            if d[1] < -0.30: continue
            lean = unit(d + vec([0, 0.22, -0.62])); r = A + d * (0.295, 0.300, 0.330); w = 0.042; col = INKS[(i + ring) % 3]; n += 1
            c.add(f"pen {ring} {i}", block([(*r, w), (*(r + lean * long * 0.62), w * 1.05)], [(0, dark(col)), (1, light(col, 0.2))], up=(0.1, 0.2, 1), sides=5, cap=(0, 0)), mat="ceramic", rough=0.05)
            c.add(f"nib {ring} {i}", block([(*(r + lean * long * 0.60), w * 1.12), (*(r + lean * long * 0.70), w * 1.05), (*(r + lean * long * 1.02), 0.004)], [(0, dark(BRASS)), (0.3, BRASS), (1, 0xFFE8B8)], up=(0.1, 0.2, 1), sides=4, cap=(0, 0)), mat="metal", rough=0.03)
    # a wide mild face
    c.add("face", stone([(0.235, -0.10), (0.245, 0.03), (0.175, 0.15), (0.085, 0.24)], (0, 0.395, 0.195), (0, -0.06, 1), [(0, 0xC09AA0), (0.4, FACE), (1, 0xF6E4D8)], cuts=20, wide=(1.05, 0.96), seed=3), mat="hide", rough=0)
    c.add("snout", block([(0, 0.355, 0.360, 0.078, 0.070), (0, 0.350, 0.465, 0.046, 0.042)], [(0, FACE), (1, 0xF6E4D8)], sides=7), mat="hide"); c.add("nose", ball((0, 0.370, 0.496), (0.082, 0.066, 0.060), 0x2A1A50, n=8), mat="ceramic")
    eyes(c, (0.128, 0.468, 0.372), 0.112, out=0.55, up=0.22, tall=1.15)
    c.add("cheeks", [ball((s * 0.165, 0.365, 0.330), (0.070, 0.044, 0.028), 0xF0909A, turn=(0, s * 0.75, 0), n=8) for s in (-1, 1)], mat="painted", rough=0)
    for s in (-1, 1):
        c.add(f"ear {s}", ear((s * 0.165, 0.565, 0.215), (s * 0.235, 0.685, 0.200), 0.070, 0x9A7090, inside=0xF0A8A8, face=(s * 0.35, 0.2, 1), outline=[(0, 0.8), (0.5, 1), (1, 0.4)]), mat="hide")
        c.add(f"front {s}", leg((s * 0.15, 0.22, 0.14), (s * 0.165, 0.12, 0.17), (s * 0.165, 0.045, 0.18 + 0.03 * s), 0.066, 0xA8848E, paw=0.062, paw_color=FACE, long=1.3), mat="hide"); c.add(f"back {s}", leg((s * 0.18, 0.20, -0.22), (s * 0.20, 0.12, -0.20), (s * 0.20, 0.045, -0.20 - 0.03 * s), 0.076, 0xA8848E, paw=0.066, paw_color=FACE, long=1.3), mat="hide")
