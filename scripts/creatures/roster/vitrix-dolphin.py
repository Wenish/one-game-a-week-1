"""Sonar Orca: a young orca in studio headphones, listening for the next card."""
from kit.anatomy import *

BLACK, NIGHT, WHITE, CUP, LIT, STEEL = 0x2A2E68, 0x181A44, 0xEEF0FC, 0xE0507C, 0x7CF0F0, 0x8C98C8

def build(c):
    c.slant = 0.6
    # it stands up out of the ground on its own tail, belly to you
    c.add("body", block([(0, 0.105, -0.13, 0.085, 0.070), (0, 0.22, -0.04, 0.150, 0.130), (0, 0.42, 0.015, 0.255, 0.225), (0, 0.64, 0.0, 0.290, 0.262), (0, 0.84, 0.01, 0.268, 0.255), (0, 1.00, 0.03, 0.200, 0.205), (0, 1.09, 0.05, 0.100, 0.110)], [(0, NIGHT), (0.5, BLACK), (1, 0x4C54A4)], up=(0, 0, 1), sides=9, cap=(0.2, 0.2)), mat="hide", rough=0.04)
    c.add("belly", plate([(0, 0.775, 0.250), (0, 0.55, 0.264), (0, 0.33, 0.212), (0, 0.17, 0.090)], 0.185, 0.050, [(0, WHITE), (0.7, 0xD0D4F4), (1, 0x9CA4DC)], outline=[(0, 0.80), (0.35, 1), (0.7, 0.78), (1, 0.25)], cup=-0.25), mat="hide", rough=0.03)
    # a blunt snout with a jaw that smiles
    c.add("snout", block([(0, 0.890, 0.16, 0.180, 0.120), (0, 0.880, 0.265, 0.142, 0.092), (0, 0.872, 0.325, 0.086, 0.054)], [(0, BLACK), (1, 0x5C64B4)], sides=8, cap=(0, 0.2)), mat="hide", rough=0.03); c.add("jaw", block([(0, 0.765, 0.16, 0.185, 0.105), (0, 0.775, 0.275, 0.128, 0.070), (0, 0.790, 0.312, 0.080, 0.044)], [(0, 0xC8CCF0), (1, WHITE)], sides=8, cap=(0, 0.2)), mat="hide", rough=0.03)
    for s in (-1, 1):
        c.add(f"patch {s}", ball((s * 0.182, 1.005, 0.165), (0.135, 0.190, 0.085), [(0, 0xC8CCF0), (1, WHITE)], turn=(-0.35, s * 0.72, s * 0.5), n=8), mat="hide", rough=0.03)
    eyes(c, (0.178, 0.915, 0.238), 0.092, out=0.55, up=0.05)
    # headphones: band over the head, big round cups with a ring of light
    c.add("band", block([(-0.275, 0.93, 0.02, 0.026, 0.050), (-0.255, 1.09, 0.02, 0.026, 0.050), (-0.13, 1.205, 0.03, 0.026, 0.050), (0.0, 1.235, 0.03, 0.026, 0.050), (0.13, 1.205, 0.03, 0.026, 0.050), (0.255, 1.09, 0.02, 0.026, 0.050), (0.275, 0.93, 0.02, 0.026, 0.050)], [(0, STEEL), (0.5, 0xDCE4F8), (1, STEEL)], up=(0, 0, 1), sides=4, cap=(0, 0)), mat="metal", rough=0.02)
    for s in (-1, 1):
        c.add(f"cup {s}", turned([(0.108, 0), (0.138, 0.018), (0.138, 0.068), (0.118, 0.095), (0.066, 0.100)], (s * 0.248, 0.900, 0.015), (s, 0.04, 0.22), [(0, 0x2A1C50), (0.24, 0x2A1C50), (0.3, CUP), (0.8, 0xF08CAC), (1, CUP)], sides=10), mat="ceramic", rough=0.02); c.add(f"light {s}", turned([(0.070, 0.092), (0.070, 0.112), (0.030, 0.118)], (s * 0.248, 0.900, 0.015), (s, 0.04, 0.22), LIT, sides=8), mat="glow", glow=0.40, rough=0)
        c.add(f"flipper {s}", plate([(s * 0.235, 0.640, 0.09), (s * 0.385, 0.520, 0.17), (s * (0.44 if s > 0 else 0.40), 0.35 if s > 0 else 0.42, 0.26)], 0.092, 0.034, [(0, BLACK), (1, NIGHT)], face=(s * 0.4, 0.6, 0.7), outline=[(0, 0.7), (0.5, 1), (1, 0.25)]), mat="hide", follow=((s * 0.23, 0.64, 0.09), 0.4, 0.14), phase=0.3 * s)
        c.add(f"fluke {s}", plate([(s * 0.03, 0.095, -0.13), (s * 0.185, 0.055, -0.03), (s * 0.335, 0.030, -0.08)], 0.105, 0.042, [(0, BLACK), (1, 0x4C54A4)], face=(0, 1, 0.1), outline=[(0, 0.8), (0.4, 1), (1, 0.08)]), mat="hide", rough=0.03)
    c.add("fin", plate([(0, 0.690, -0.22), (0, 0.800, -0.375), (0, 0.840, -0.500)], 0.130, 0.038, [(0, BLACK), (1, 0x4C54A4)], face=(1, 0, 0), outline=[(0, 1), (0.5, 0.75), (1, 0.05)]), mat="hide", rough=0.03)
    # a little microphone, and notes of light running down its belly like a meter
    c.add("mic", block([(-0.275, 0.850, 0.110, 0.013), (-0.250, 0.760, 0.270, 0.013), (-0.155, 0.735, 0.355, 0.013)], STEEL, up=(0, 1, 0), sides=5), mat="metal", rough=0); c.add("mic tip", ball((-0.130, 0.735, 0.365), (0.070, 0.056, 0.056), 0x2A1C50, n=7), mat="ceramic")
    for k, w in enumerate((0.095, 0.060, 0.080, 0.040)): c.mark("belly", [(-w, 0.60 - k * 0.075, 0.36), (w, 0.60 - k * 0.075, 0.36)], 0.014, 0x5CC8E8, 0.85, (0.8, 0.8))
