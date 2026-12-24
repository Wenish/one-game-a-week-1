"""
Paints the cards: takes what paint.py rendered, puts it in front of a painted sky, and goes over it with the brush.
Needs numpy, scipy and pillow.

  python scripts/art/cards.py <work> <out dir> [id...]

For each common and uncommon: <id>.webp, 480x396. For each rare: <id>.webp, the figure cut out at 512x512, <id>-z.webp,
how close each of its points is, and <id>-back.webp, the world behind it at 360x500.
"""
import os
import sys
import zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from painterly import color, kuwahara, linear, noise, ramp, srgb, strokes

# deep, cloud, bright edge, haze between things, sparks
SKIES = {
    "cindra": (0x180A18, 0x7A2438, 0xFF7A3C, 0x5A1E34, 0xFFB45E), "vitrix": (0x0A1030, 0x24489A, 0x40E5D0, 0x1C3A78, 0x9FF4FF), "mosshara": (0x0A1420, 0x1F5A52, 0xB4FF6A, 0x1E4A44, 0xD8FF9A),
    "nocthra": (0x0E0820, 0x4A2488, 0xFF4FAD, 0x34205E, 0xE0B8FF), "cafe": (0x180E1E, 0x6A3440, 0xFFB45E, 0x4A2838, 0xFFD89A),
}
put = lambda col, k: linear(color(col)) * k[..., None]
def disc(shape, cx, cy, r, soft=1.2):
    y, x = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32); return np.clip((r - np.hypot(x - cx, y - cy)) / soft + 0.5, 0, 1), (x - cx) / r, (y - cy) / r

def sky(planet, h, w, rng, side):
    """Clouds of its planet's color, a world hanging in them, and light behind where the figure stands."""
    deep, cloud, edge, haze, spark = SKIES[planet]; n = lambda s, o=5: noise((h, w), s * w, rng, octaves=o); y, x = np.mgrid[0:h, 0:w].astype(np.float32); u, v = x / w, y / h
    wx, wy = (n(0.4) - 0.5) * 0.5 * w, (n(0.4) - 0.5) * 0.35 * w; warp = lambda a: nd.map_coordinates(a, [np.clip(y + wy, 0, h - 1), np.clip(x + wx, 0, w - 1)], order=1); a, b, c = warp(n(0.42, 6)), warp(n(0.26, 6)), warp(n(0.14, 6))
    img = np.zeros((h, w, 3), np.float32) + linear(color(deep)); img += put(cloud, ramp(0.35, 0.9, a) * 0.9) + put(0x5A2F9E, ramp(0.5, 0.95, b) * 0.35); behind = np.exp(-(((u - 0.5) / 0.38) ** 2 + ((v - 0.44) / 0.36) ** 2)); img += put(cloud, behind * (0.45 + 0.75 * c)) + put(edge, behind ** 3 * 0.16 * (0.4 + c))
    rim = np.exp(-(np.abs(a - b) / 0.03) ** 1.3) * ramp(0.4, 0.75, c); img += put(edge, rim * 0.42 * (0.3 + behind))
    if planet != "cafe":
        # a moon or a ringed planet, across from where the figure looks
        cx, cy, r = (0.5 + side * rng.uniform(0.26, 0.36)) * w, rng.uniform(0.2, 0.32) * h, rng.uniform(0.11, 0.19) * w; k, px, py = disc((h, w), cx, cy, r); lit = np.clip(-0.62 * px * side * -1 - 0.62 * py + 0.52 * np.sqrt(np.clip(1 - px * px - py * py, 0, 1)), 0, 1)
        tone = [0xC8A8D8, cloud, 0x7A5FB8][rng.integers(3)]; body = put(tone, lit * (0.55 + 0.6 * c) * 0.7) + put(edge, np.clip(1 - np.abs(np.hypot(px, py) - 0.97) * 9, 0, 1) * lit * 0.55) + linear(color(deep)) * 0.5
        glow = np.exp(-np.maximum(np.hypot(px, py) - 1, 0) * 3.2) * 0.16; img += put(edge, glow) * (1 - k[..., None]); img = img * (1 - k[..., None]) + body * k[..., None]
        if rng.random() < 0.55:
            tilt = rng.uniform(0.15, 0.5) * rng.choice([-1, 1]); qx, qy = px * np.cos(tilt) + py * np.sin(tilt), (py * np.cos(tilt) - px * np.sin(tilt)) / 0.26; q = np.hypot(qx, qy); front = (qy > 0) | (k < 0.5)
            for at, wide, col, s in ((1.5, 0.07, 0xFFB45E, 0.6), (1.72, 0.05, 0xFF4FAD, 0.55), (1.9, 0.035, 0xA66BFF, 0.4)): img += put(col, np.exp(-(np.abs(q - at) / wide) ** 2.2) * front * s * (0.5 + 0.7 * c))
        stars = np.zeros((h, w), np.float32); m = 130; stars[rng.integers(0, h, m), rng.integers(0, w, m)] = rng.random(m) ** 3 * 14; img += (nd.gaussian_filter(stars, w / 900) * 2.2 * (1 - k))[..., None]
    else:
        # the café at night: lamps out of focus, and the window's light
        for _ in range(16):
            r = rng.uniform(0.02, 0.055) * w; k, px, py = disc((h, w), rng.uniform(0, w), rng.uniform(0.02, 0.6) * h, r, r * 0.25); img += put([0xFFB45E, 0xFF7A8A, 0xFFD89A, 0xA66BFF][rng.integers(4)], k * (0.3 + 0.35 * np.clip(np.hypot(px, py), 0, 1) ** 4) * rng.uniform(0.25, 0.8))
    return img

def motes(planet, h, w, rng, count, near):
    """Embers, bubbles, pollen or stardust. The near ones are large and out of focus."""
    out = np.zeros((h, w, 3), np.float32); tone = SKIES[planet][4]
    for _ in range(count):
        big = rng.random() < 0.18 and near; r = w * (rng.uniform(0.008, 0.02) if big else rng.uniform(0.0014, 0.0038)); cx, cy = rng.uniform(0, w), rng.uniform(0.05, 1) * h; x0, x1, y0, y1 = int(max(0, cx - r * 5)), int(min(w, cx + r * 5)), int(max(0, cy - r * 5)), int(min(h, cy + r * 5))
        if x1 <= x0 or y1 <= y0: continue
        y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32); d = np.hypot(x - cx, y - cy) / r; k = np.clip(1.4 - d, 0, 1) * (0.14 if big else 1.5) + np.exp(-d * 1.1) * (0.03 if big else 0.32); out[y0:y1, x0:x1] += put(tone, k * rng.uniform(0.3, 1.1))
    return out

def film(x):
    """Bright light rolls off instead of clipping, and shadows keep a little violet."""
    x = np.maximum(x, 0) * 0.92; peak = x.max(-1, keepdims=True); x = x + np.maximum(peak - 1.6, 0) * 0.14; y = 1 - np.exp(-x * 1.25); return y + linear(color(0x120C24)) * (1 - y) ** 6 * 0.7
def bloom(x, w):
    hot = np.minimum(np.maximum(x - 0.8, 0), 4); return sum(nd.gaussian_filter(hot, (w * s, w * s, 0)) * k for s, k in ((0.006, 0.35), (0.018, 0.22), (0.05, 0.16)))
def brush(img, rng, radius, hairs):
    """Large strokes first, then smaller ones where there's detail, as a painter works."""
    big, small = kuwahara(img, radius, sigma=4.0), kuwahara(img, radius * 0.42, sigma=1.8); gray = img.mean(-1); detail = nd.gaussian_filter(np.abs(gray - nd.gaussian_filter(gray, radius * 0.8)), radius * 0.7); k = ramp(0.012, 0.05, detail)[..., None]
    return strokes(big * (1 - k) + small * k, rng, hairs, 7)
def grade(img, planet, dark=0.55):
    h, w, _ = img.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = np.hypot((x / w - 0.5) / 0.72, (y / h - 0.46) / 0.74); img = img * (1 - dark * ramp(0.55, 1.15, d))[..., None]; gray = img @ np.array([0.3, 0.59, 0.11], np.float32); tint = color(0x2A1A4A); img = img + (tint * 0.35 - img * 0.12) * (1 - ramp(0, 0.35, gray))[..., None] * 0.35
    return np.clip(gray[..., None] + (img - gray[..., None]) * 1.16, 0, 1)

def join(raw, z, planet, back, rng):
    """The render over the sky, with haze that takes over with distance."""
    alpha = np.clip(raw[..., 3:4], 0, 1); rgb = np.maximum(raw[..., :3], 0); z = np.where(z > 1e3, 60, z); near = np.percentile(z[raw[..., 3] > 0.5], 12) if (raw[..., 3] > 0.5).any() else 4; k = (1 - np.exp(-np.maximum(z - near - 1.3, 0) * 0.3))[..., None]; h, w = z.shape; clouds = noise((h, w), w * 0.35, rng)[..., None]
    haze = linear(color(SKIES[planet][3])) * (0.25 + 0.85 * clouds); rgb = rgb * (1 - k) + haze * alpha * k; return rgb + back * (1 - alpha)

def small(img, w, h): return Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((w, h), Image.LANCZOS)

def paint(job):
    work, out, card = job; data = np.load(f"{work}/raw/{card}.npz"); planet = card.split("-")[0]; seed = zlib.crc32(card.encode()); rng = np.random.default_rng(seed + 1); side = 1 if data["turn"] > 0 else -1
    if "framed" in data:
        raw = data["framed"].astype(np.float32); h, w = raw.shape[:2]; img = join(raw, data["framed_z"].astype(np.float32), planet, sky(planet, h, w, rng, side), rng); img += motes(planet, h, w, rng, 46, True); img += bloom(img, w); img = grade(brush(srgb(film(img)), rng, 5.4, 0.02), planet); small(img, 480, 396).save(f"{out}/{card}.webp", quality=82, method=6)
        return card, os.path.getsize(f"{out}/{card}.webp")
    raw = data["back"].astype(np.float32); h, w = raw.shape[:2]; img = join(raw, data["back_z"].astype(np.float32), planet, sky(planet, h, w, rng, side), rng); img += motes(planet, h, w, rng, 40, False); img += bloom(img, w); img = grade(brush(srgb(film(img)), rng, 5.0, 0.022), planet, 0.3); small(img, 360, 499).save(f"{out}/{card}-back.webp", quality=78, method=6)
    raw = data["figure"].astype(np.float32); z = data["figure_z"].astype(np.float32); h, w = z.shape; alpha = np.clip(raw[..., 3:4], 0, 1); body = np.maximum(raw[..., :3], 0) / np.maximum(alpha, 1e-3) * (alpha > 0.01)
    # colors run out past the edge, so the brush doesn't pull in black
    grown = body * alpha; weight = alpha.copy(); soft = sum(nd.gaussian_filter(grown, (s, s, 0)) for s in (2, 6, 14)) / np.maximum(sum(nd.gaussian_filter(weight, (s, s, 0)) for s in (2, 6, 14)), 1e-4); full = body * alpha + soft * (1 - alpha); full += bloom(full * alpha, w); pic = grade(brush(srgb(film(full)), rng, 4.6, 0.02), planet, 0.0)
    halo = np.clip(bloom(body * alpha, w).max(-1, keepdims=True) * 1.1, 0, 0.75) * (1 - alpha); a = np.clip(nd.gaussian_filter(alpha, (0.6, 0.6, 0)) + halo, 0, 1); small(np.dstack([pic, a[..., 0]]), 512, 512).save(f"{out}/{card}.webp", quality=84, method=6, exact=False)
    solid = alpha[..., 0] > 0.6; zz = np.where(solid & (z < 1e3), z, np.nan); lo, hi = np.nanpercentile(zz, 1), np.nanpercentile(zz, 99); near = np.where(np.isnan(zz), 0, np.clip((hi - zz) / max(hi - lo, 1e-3), 0, 1)); spread = nd.gaussian_filter(solid.astype(np.float32), 7); near = nd.gaussian_filter(near.astype(np.float32), 7) / np.maximum(spread, 0.05) * np.clip(spread * 3, 0, 1) + 0.35 * (1 - np.clip(spread * 3, 0, 1)); Image.fromarray((np.clip(near, 0, 1) * 255).astype(np.uint8)).resize((128, 128), Image.LANCZOS).save(f"{out}/{card}-z.webp", quality=70, method=6)
    return card, sum(os.path.getsize(f"{out}/{card}{e}.webp") for e in ("", "-z", "-back"))

if __name__ == "__main__":
    work, out, *only = sys.argv[1:]; os.makedirs(out, exist_ok=True); cards = only or [f[:-4] for f in sorted(os.listdir(f"{work}/raw")) if f.endswith(".npz")]; total = 0
    with ProcessPoolExecutor(5) as pool:
        for card, size in pool.map(paint, [(work, out, c) for c in cards]): total += size
    print(f"{len(cards)} cards, {total / 1024:.0f} KB")
