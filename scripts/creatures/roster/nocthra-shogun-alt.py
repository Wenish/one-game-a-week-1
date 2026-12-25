"""Gasha unleashed: the jaw wide open, and both hands around one dying star that it presses until it breaks."""
from kit.anatomy import *
import importlib.util, os

VOID = 0xE060FF

def build(c):
    here = importlib.util.spec_from_file_location("shogun", os.path.join(os.path.dirname(os.path.abspath(__file__)), "nocthra-shogun.py")); base = importlib.util.module_from_spec(here); here.loader.exec_module(base)
    base.build(c, wide=True)
    # the power breaks out of its shoulders like a second pair of horns
    for s in (-1, 1): c.add(f"spikes {s}", [crystal((s * (0.215 + 0.075 * i), 0.850 - 0.020 * i, -0.060), (s * (0.260 + 0.145 * i), 1.120 - 0.105 * i, -0.130), 0.048 - 0.006 * i, [(0, 0x6A1EC0), (0.5, 0xB040F0), (1, 0xFFD8FF)], sides=5, seed=i) for i in range(3)], mat="crystal", glow=0.6)
