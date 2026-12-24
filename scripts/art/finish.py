"""
Finishes the arena's bake and paints the sky. Needs numpy, scipy and pillow.
  python scripts/art/finish.py arena <arena-raw.npz> <out dir>
  python scripts/art/finish.py sky <out dir>
  python scripts/art/finish.py rings <out dir>
  python scripts/art/finish.py floor <out dir>
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from painterly import color, kuwahara, linear, noise, ramp, srgb, strokes

def save(img, path, quality=86): Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=quality, method=6); print("Saved", path)

def arena(raw, out):
    data = np.load(raw); rng = np.random.default_rng(3); up = lambda a: a[::-1].astype(np.float32)
    shade, spill, lamp = up(data["shade"]), up(data["spill"]), up(data["lamp"])
    calm = lambda a: nd.median_filter(a, size=(3, 3, 1))
    lit = calm(shade) * 0.6; gray = lit.mean(-1, keepdims=True); stone = linear(color(0x5F5880)) / linear(color(0x5F5880)).mean()
    # most of the violet goes, so the neon is what has color
    lit = lit * 0.3 + gray * stone * 0.7
    base = kuwahara(srgb(lit), shade.shape[0] / 420); base = strokes(base, rng, 0.05)
    # contrast around the stone's own value, so grooves go dark and worn edges come up
    base = np.clip(0.17 + (base - 0.17) * 1.3, 0, 1)
    save(base, f"{out}/arena-color.webp")
    peak = lamp.max(-1, keepdims=True); neon = np.where(peak > 0.05, lamp / np.maximum(peak, 1e-3), 0)
    glow = nd.gaussian_filter(calm(spill), (1.2, 1.2, 0)) * 0.55
    save(srgb(np.where(peak > 0.05, neon, np.minimum(glow, 0.8))), f"{out}/arena-glow.webp")

def sky(out, w=4096, h=2048):
    """All around, 0 at the top. The middle of the picture is what's behind the table; the match looks at its lower half."""
    rng = np.random.default_rng(11); y, x = np.mgrid[0:h, 0:w].astype(np.float32); s = w / 2048
    n = lambda size, o=5: noise((h, w), size * s, rng, wrap=True, octaves=o)
    wx, wy = (n(420) - 0.5) * 520 * s, (n(420) - 0.5) * 380 * s
    warp = lambda a: nd.map_coordinates(a, [np.clip(y + wy, 0, h - 1), (x + wx) % w], order=1, mode="grid-wrap")
    a, b, c = warp(n(360, 6)), warp(n(230, 6)), warp(n(130, 6)); v = y / h
    img = np.zeros((h, w, 3), np.float32) + linear(color(0x0C0A1C))
    put = lambda col, k: linear(color(col)) * k[..., None]
    band = np.exp(-((v - 0.60 - 0.05 * np.sin(x / w * 2 * np.pi * 2 + 1)) / 0.17) ** 2)
    img += put(0x3B2470, ramp(0.35, 0.85, a) * 0.95) + put(0x5A2F9E, ramp(0.5, 0.95, b) * (0.25 + band) * 0.9)
    img += put(0xC8389A, ramp(0.55, 0.95, c) * band * ramp(0.35, 0.8, a) * 1.0) + put(0x2A6FB0, ramp(0.6, 0.98, 1 - b) * ramp(0.4, 0.9, c) * 0.5)
    # the brightest edges, where two clouds meet
    edge = np.exp(-(np.abs(a - b) / 0.018) ** 1.3) * band * ramp(0.45, 0.75, c); img += put(0xFF7AC8, edge * 0.55) + put(0xFFB06A, edge * ramp(0.62, 0.85, c) * 0.6)
    img *= (1 - 0.72 * ramp(0.5, 0.95, warp(n(300, 5))))[..., None]
    img = kuwahara(srgb(img), 5 * s / 2 * 2, sigma=4.0); img = strokes(img, rng, 0.04, 14)
    save(img, f"{out}/sky.webp", 80)

def floor(out, w=1776, h=1104):
    """The café's floor from above, 14.8 by 9.2 m: slabs of dark stone, a rug from the door to the counter, and the light of the lamps on both."""
    rng = np.random.default_rng(8); y, x = np.mgrid[0:h, 0:w].astype(np.float32); k = w / 14.8; u, v = x / k - 7.4, y / k - 4.5; big, fine = noise((h, w), 420, rng), noise((h, w), 60, rng)
    # slabs of one metre, every other one turned by 45 degrees in its middle
    a, b = np.abs((u + 0.5) % 1 - 0.5), np.abs((v + 0.1) % 1 - 0.5); i, j = np.floor(u + 0.5), np.floor(v + 0.1); odd = (i + j) % 2; gap = np.minimum(0.5 - a, 0.5 - b); star = np.abs(a + b - 0.36); tone = rng.random((40, 40))[(i + 20).astype(int) % 40, (j + 20).astype(int) % 40]
    base = color(0x2C2144) * (0.72 + 0.4 * odd + 0.32 * tone + 0.55 * (big - 0.5) + 0.3 * (fine - 0.5))[..., None]; groove = np.maximum(ramp(0.022, 0.006, gap), 0.8 * ramp(0.016, 0.004, star) * odd); worn = ramp(0.05, 0.024, gap) * (1 - groove) * ramp(0.35, 0.8, fine)
    base = base * (1 - 0.72 * groove[..., None]) + color(0x7A68B0) * (worn * 0.28)[..., None]
    # the rug: plum wool, two gold borders, and moons in all their phases
    inside = np.minimum(0.56 - np.abs(u), 3.02 - np.abs(v - 1.1)); rug = ramp(0.0, 0.015, inside); weave = 0.9 + 0.1 * np.sin(x * 1.9) * np.sin(y * 1.9) + 0.35 * (fine - 0.5); wool = color(0x5E2450) * weave[..., None]
    wool = np.where((inside < 0.13)[..., None], color(0x361A40) * weave[..., None], wool); gold = np.maximum(ramp(0.012, 0.004, np.abs(inside - 0.04)), ramp(0.012, 0.004, np.abs(inside - 0.13))); s = (v - 1.1 + 0.42) / 0.84; n = np.floor(s); cx, cy = u, (s - n - 0.5) * 0.84; d = np.hypot(cx, cy); phase = n * 0.09
    moon = ramp(0.21, 0.2, d) * (1 - ramp(0.2, 0.19, np.hypot(cx - phase, cy)) * (np.abs(n) > 0)); gold = np.maximum(gold, np.maximum(moon * 0.9, ramp(0.008, 0.003, np.abs(d - 0.27)))); gold = np.maximum(gold, ramp(0.03, 0.02, np.hypot(np.abs(cx) - 0.33, np.abs(cy) - 0.42)))
    wool = wool * (1 - gold[..., None] * 0.85) + color(0xD89A54) * (gold * (0.55 + 0.6 * fine))[..., None]; base = base * (1 - rug[..., None]) + wool * rug[..., None]; base *= (1 - 0.55 * ramp(-0.1, 0.0, inside) * (1 - rug))[..., None]
    lin = linear(np.clip(base, 0, 1)); pool = lambda cx, cy, r: np.exp(-((u - cx) ** 2 + (v - cy) ** 2) / r ** 2)
    lin *= (0.62 + 1.1 * pool(0, -1.9, 2.6) + 0.35 * pool(0, 1.5, 3.4))[..., None]; lin += linear(color(0xFFB45E)) * (0.05 * pool(0, -2.2, 1.9))[..., None] + linear(color(0xFF4FAD)) * (0.045 * pool(-7.2, 0.8, 2.6))[..., None] + linear(color(0x40E5D0)) * (0.035 * pool(7.2, 1.5, 2.6))[..., None]
    lin *= (0.55 + 0.45 * ramp(0, 0.9, np.minimum(7.4 - np.abs(u), np.minimum(v + 4.5, 4.7 - v))))[..., None]; save(strokes(kuwahara(srgb(lin).astype(np.float32), 3.2), rng, 0.05, 6), f"{out}/cafe-floor.webp", 84)

def rings(out, size=1024):
    """The planet's rings from above, with alpha: ribbons of orange, pink and violet dust, streaked along their way."""
    rng = np.random.default_rng(5); y, x = (np.mgrid[0:size, 0:size].astype(np.float32) - size / 2 + 0.5) / (size / 2)
    r, a = np.hypot(x, y), np.arctan2(y, x); streak = noise((512, 2048), 60, rng, wrap=True)
    around = (a / (2 * np.pi) + 0.5) * 2047
    n = nd.map_coordinates(streak, [np.clip(r * 511, 0, 511), around], order=1, mode="grid-wrap"); fine = nd.map_coordinates(noise((512, 256), 9, rng, wrap=True), [np.clip(r * 511, 0, 511), around / 8], order=1, mode="grid-wrap")
    rr = r + (n - 0.5) * 0.02; img = np.zeros((size, size, 3), np.float32); alpha = np.zeros((size, size), np.float32)
    for at, wide, col, k in ((0.655, 0.030, 0xFFB45E, 1.0), (0.715, 0.018, 0xE0608C, 0.75), (0.80, 0.042, 0xFF4FAD, 0.9), (0.885, 0.022, 0xA66BFF, 0.7), (0.93, 0.010, 0x6E48C8, 0.5)):
        band = np.exp(-(np.abs(rr - at) / wide) ** 2.4) * k * (0.35 + 0.65 * ramp(0.25, 0.7, fine)); img = img * (1 - band[..., None]) + color(col) * band[..., None]; alpha = alpha + band * (1 - alpha)
    img = img / np.maximum(alpha, 1e-3)[..., None] * (0.72 + 0.4 * fine[..., None]); alpha *= 0.6 + 0.4 * np.sin(a * 2 + 0.7) ** 2
    save(np.dstack([img, alpha]), f"{out}/rings.webp", 84)

if sys.argv[1] == "rings": rings(sys.argv[2])
elif sys.argv[1] == "floor": floor(sys.argv[2])
elif sys.argv[1] == "arena": arena(sys.argv[2], sys.argv[3])
else: sky(sys.argv[2])
