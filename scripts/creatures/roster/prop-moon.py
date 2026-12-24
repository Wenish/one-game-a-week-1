"""The moon the monsters fight over: half of it sits in the table. Hewn from one pale stone, with a few big craters. Round 0, half a unit wide each way."""
from kit.shape import *

PALE = [(0, 0x6A5A9C), (0.45, 0x9A88C4), (1, 0xD6C6EC)]
CRATERS = [((0.36, 0.72, 0.60), 0.155, 0.3), ((-0.56, 0.62, 0.55), 0.110, 1.1), ((-0.22, 0.95, -0.25), 0.125, 0.5), ((0.86, 0.36, 0.10), 0.095, 0.2), ((-0.90, 0.30, -0.10), 0.105, 0.7), ((0.02, 0.30, 0.96), 0.075, 0.4)]

def build(c):
    half = [(0.475, -0.08), (0.500, 0.02), (0.470, 0.17), (0.385, 0.32), (0.230, 0.445), (0.060, 0.500)]
    c.add("moon", stone(half, color=PALE, cuts=58, seed=11, uneven=0.07, flats=[(tuple(unit(vec(d)) * 0.482), d) for d, _, _ in CRATERS]), mat="painted", rough=0, fine=0.014, finish=dict(crack=0.7, loose=0.7, shade=0x2A1F5E, lit=0xFFE6F0))
    # a crater is a low uneven rim with a dark floor in it
    for k, (d, r, turn) in enumerate(CRATERS):
        n = unit(vec(d)); c.add(f"crater {k}", turned([(r * 1.22, -0.030), (r * 1.00, 0.007), (r * 0.80, 0.005), (r * 0.62, -0.004)], n * 0.474, n, [(0, 0x9A88C4), (0.45, 0xB8A6DA), (0.62, 0x6A5A9C), (1, 0x54458C)], sides=(7, 6, 7, 5, 6, 5)[k], turn=turn), mat="painted", rough=0.42, fine=0.012, finish=dict(shade=0x2A1F5E, lit=0xE8D4F4, line=0.35, edge=0.6))
