"""The brush: turns rendered pictures into painted ones. Used by every picture the tools in this folder make. Needs numpy and scipy."""
import numpy as np
from scipy import ndimage as nd

def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)
def linear(x): return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
def color(h): return np.array([(h >> 16) & 255, (h >> 8) & 255, h & 255], np.float32) / 255
def ramp(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def noise(shape, scale, rng, wrap=False, octaves=5, fall=0.55):
    """Soft clouds from 0 to 1. `scale` is the size of the largest ones in pixels."""
    h, w = shape; out = np.zeros(shape, np.float32); total = 0; k = 1.0
    for _ in range(octaves):
        gh, gw = max(3, int(np.ceil(h / scale)) + 3), max(3, int(np.ceil(w / scale)))
        g = rng.random((gh, gw)).astype(np.float32)
        y, x = np.mgrid[0:h, 0:w].astype(np.float32); y = y / scale + 1; x = x / w * gw if wrap else x / scale * (gw - 2) / max(1, w / scale) + 0.5
        out += nd.map_coordinates(g, [y, x], order=3, mode="grid-wrap" if wrap else "nearest") * k; total += k
        k *= fall; scale = max(2.0, scale / 2)
    out /= total; return np.clip((out - 0.5) * 1.9 + 0.5, 0, 1)

def flow(gray, sigma):
    """Which way the forms run at each point, and how clearly: brush strokes follow them."""
    gx, gy = nd.gaussian_filter(gray, 1.0, order=(0, 1)), nd.gaussian_filter(gray, 1.0, order=(1, 0))
    a, b, c = nd.gaussian_filter(gx * gx, sigma), nd.gaussian_filter(gx * gy, sigma), nd.gaussian_filter(gy * gy, sigma)
    d = np.sqrt((a - c) ** 2 + 4 * b * b); return 0.5 * np.arctan2(2 * b, a - c) + np.pi / 2, d / (a + c + 1e-5)

def kuwahara(img, radius, sectors=8, sharp=8.0, sigma=3.0):
    """An anisotropic Kuwahara filter: every point becomes the calmest patch next to it, along the form. Flat areas turn into dabs of paint and edges stay."""
    h, w, _ = img.shape; gray = img @ np.array([0.3, 0.59, 0.11], np.float32)
    angle, clear = flow(gray, sigma); ca, sa = np.cos(angle), np.sin(angle); long = radius * (1 + clear * 0.9); short = radius / (1 + clear * 0.9)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); num = np.zeros_like(img); den = np.zeros((h, w, 1), np.float32)
    for s in range(sectors):
        total = np.zeros_like(img); square = np.zeros_like(img); weight = 0.0
        for r in (0.0, 0.35, 0.68, 1.0):
            for off in ((0,) if r == 0 else (-0.3, 0.0, 0.3)):
                a = (s + off) * 2 * np.pi / sectors; u, v = np.cos(a) * r * long, np.sin(a) * r * short
                sx, sy = np.clip(x + u * ca - v * sa, 0, w - 1), np.clip(y + u * sa + v * ca, 0, h - 1); k = np.exp(-1.5 * r * r)
                p = img[np.rint(sy).astype(np.int32), np.rint(sx).astype(np.int32)]
                total += p * k; square += p * p * k; weight += k
        mean = total / weight; dev = np.sqrt(np.maximum(square / weight - mean * mean, 0)).sum(-1, keepdims=True)
        k = 1 / (1 + (255 * dev / 6) ** (sharp / 2)); num += mean * k; den += k
    return num / den

def strokes(img, rng, strength=0.05, length=9):
    """The hairs of the brush: noise dragged along the forms."""
    h, w, _ = img.shape; angle, _ = flow(img @ np.array([0.3, 0.59, 0.11], np.float32), 5.0); grain = nd.gaussian_filter(rng.standard_normal((h, w)).astype(np.float32), 0.7)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); out = np.zeros((h, w), np.float32); c, s = np.cos(angle), np.sin(angle)
    for t in np.linspace(-length, length, 2 * length + 1): out += nd.map_coordinates(grain, [np.clip(y + s * t, 0, h - 1), np.clip(x + c * t, 0, w - 1)], order=1)
    out /= out.std() + 1e-6; light = img.mean(-1, keepdims=True)
    out = out[..., None] * strength * (1 - 0.8 * ramp(0.65, 0.95, light))  # light has no hairs
    return np.clip(img * (1 + out) + out * 0.12 * (0.2 + light), 0, 1)
