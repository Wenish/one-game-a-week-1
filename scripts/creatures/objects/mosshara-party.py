"""Garden Party: a round table with cake, tea and a string of flags."""
from kit.anatomy import *

def build(c):
    c.slant = 0.4
    c.add("cloth", turned([(0.52, 0.46), (0.54, 0.60), (0.50, 0.66), (0.02, 0.665)], color=[(0, 0xB04A60), (0.5, 0xF4E4D4), (1, 0xFFF4E4)], sides=11), [plate([(np.sin(a) * 0.525, 0.60, np.cos(a) * 0.525), (np.sin(a) * 0.560, 0.48, np.cos(a) * 0.560), (np.sin(a) * 0.550, 0.36, np.cos(a) * 0.550)], 0.155, 0.02, [(0, 0xF4E4D4), (0.6, 0xE87A8A), (1, 0xC8506A)], face=(np.sin(a), 0, np.cos(a)), outline=[(0, 0.95), (0.5, 0.95), (1, 0.05)]) for a in np.arange(11) * TAU / 11], mat="painted", rough=0.04)
    c.add("legs", [block([(x * 0.6, 0.50, z * 0.6, 0.045), (x, 0.0, z, 0.036)], [(0, 0x4A2E2E), (1, 0xA0704A)], up=(0, 0, 1), sides=5) for x, z in ((0.32, 0.28), (-0.32, 0.28), (0.0, -0.40))], mat="painted")
    c.add("cake", turned([(0.21, 0.67), (0.22, 0.76)], (-0.17, 0, 0.0), color=0xC88450, sides=9), turned([(0.225, 0.755), (0.235, 0.81), (0.18, 0.84), (0.02, 0.845)], (-0.17, 0, 0.0), color=[(0, 0xE87A9A), (1, 0xFFC8D0)], sides=9), turned([(0.13, 0.84), (0.135, 0.93), (0.10, 0.955), (0.02, 0.96)], (-0.17, 0, 0.0), color=[(0, 0xF4D8C0), (1, 0xFFF0E0)], sides=8), mat="ceramic", rough=0.05); c.add("berries", [ball((-0.17 + np.sin(a) * 0.175, 0.865, np.cos(a) * 0.175), 0.07, [(0, 0x8A1838), (1, 0xF05068)], n=7) for a in np.arange(7) * TAU / 7] + [ball((-0.17, 0.99, 0), 0.10, [(0, 0x8A1838), (1, 0xF05068)], n=8)], mat="ceramic", rough=0)
    c.add("pot", turned([(0.09, 0.67), (0.145, 0.72), (0.155, 0.80), (0.10, 0.88), (0.08, 0.89)], (0.24, 0, -0.04), color=[(0, 0x1E6470), (0.6, 0x3AA8A8), (1, 0xBFF0E4)], sides=8), block([(0.36, 0.75, -0.04, 0.035), (0.46, 0.80, -0.03, 0.028), (0.50, 0.89, -0.02, 0.022)], 0x3AA8A8, sides=6), ball((0.24, 0.925, -0.04), 0.06, 0xE8A050, n=7), mat="ceramic", rough=0.05)
    cup(c, (0.20, 0.665, 0.28), 0.085, 0.11, 0xF4E4D4, sides=8, handle=1)
    # flags on two poles
    c.add("poles", [block([(x, 0, -0.16, 0.026), (x, 1.36, -0.16, 0.020)], [(0, 0x5A3A34), (1, 0xC89058)], up=(0, 0, 1), sides=5) for x in (-0.66, 0.66)], mat="painted"); q = lambda t: vec([-0.66 + 1.32 * t, 1.32 - 0.62 * t * (1 - t), -0.16]); c.add("rope", block([(*q(t), 0.010) for t in np.linspace(0, 1, 9)], 0xE8D8C0, sides=4), mat="painted", rough=0)
    for i, t in enumerate(np.linspace(0.10, 0.90, 7)): p = q(t); c.add(f"flag {i}", plate([p, p - (0, 0.10, -0.01), p - (0, 0.21, 0)], 0.075, 0.014, [0xE8506A, 0xFFC050, 0x5AC0A8, 0xF08A4A, 0x8A6AE0, 0xFFC050, 0xE8506A][i], outline=[(0, 1), (1, 0.03)]), mat="painted", rough=0.03)
