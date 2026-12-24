"""
Three cards were asked for with a picture: Deathskull in Space Wood (by wenish), Dose of Insanity (by endel) and Deny (by M4rkusch).
People know them by those pictures, so they aren't built from parts and rendered like the others. Their shapes are
redrawn here stroke by stroke, in the pixels of the painting's photo (1659 x 2212, none is in the repo). Every stroke
has a height, and the light of all cards falls on it: a key from the top left, pink from the left, cyan from the right.

  python scripts/art/originals.py <out dir> [cindra-skull] [cafe-dose] [mosshara-deny]

Writes what cards.py writes for a rare: <id>.webp, <id>-z.webp and <id>-back.webp. Run it after cards.py.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from cards import bloom, brush, grade, small
from painterly import color, noise, ramp

def curve(points, steps=14):
    """A smooth line through the points."""
    p = np.array(points, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for t in np.linspace(0, 1, steps, endpoint=False): out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [p[-2]])

class Canvas:
    """`window` is what's seen of the painting: left, top, width, height. `bend` moves a y of the painting, to fit a tall one in."""
    def __init__(self, window, size, seed, bend=lambda y: y):
        self.x, self.y, w, h = window; self.k = size[0] / w; self.w, self.h = size; self.bend = bend; self.rng = np.random.default_rng(seed)
        self.color = np.zeros((self.h, self.w, 3), np.float32); self.high = np.zeros((self.h, self.w), np.float32); self.alpha = np.zeros((self.h, self.w), np.float32); self.glow = np.zeros((self.h, self.w), np.float32); self.near = np.zeros((self.h, self.w), np.float32)
    def at(self, p): p = np.array(p, float).reshape(-1, 2); return np.column_stack([(p[:, 0] - self.x) * self.k, (np.array([self.bend(y) for y in p[:, 1]]) - self.y) * self.k])
    def hairs(self, angle, long=26, fine=1.6):
        """Bristles of a brush pulled in this direction, -1 to 1."""
        n = self.rng.standard_normal((self.h, self.w)).astype(np.float32); pad = nd.rotate(n, angle, reshape=False, mode="reflect", order=1); pad = nd.gaussian_filter(pad, (fine, long)); pad = nd.rotate(pad, -angle, reshape=False, mode="reflect", order=1); return np.clip(pad / (pad.std() * 2.2), -1, 1)
    def lay(self, mask, tone, thick=10, lift=0.5, angle=0, rough=0.16, glow=0.0, near=None, shade=0.45, second=None):
        """One shape of paint. `thick` is how far in from its edge it swells, `lift` how much, `second` a color mixed in along the bristles."""
        t = thick * self.k; inside = nd.distance_transform_edt(mask > 0.5); swell = np.sqrt(np.clip(1 - (1 - np.minimum(inside / max(t, 1), 1)) ** 2, 0, 1)) * t * lift; m = mask[..., None]
        dark = nd.gaussian_filter(mask, 9 * self.k) * (1 - mask) * shade; self.color *= 1 - dark[..., None]; b = self.hairs(angle); c = color(tone)[None, None] * (1 + rough * b)[..., None]
        if second is not None: s = ramp(-0.1, 0.7, self.hairs(angle, 40, 5))[..., None]; c = c * (1 - s) + color(second)[None, None] * (1 + rough * b)[..., None] * s
        self.color = self.color * (1 - m) + c * m; self.high = self.high * (1 - mask) + (nd.gaussian_filter(self.high, 3) + swell + b * 0.35 * self.k) * mask; self.alpha = np.maximum(self.alpha, mask); self.glow = self.glow * (1 - mask) + glow * mask
        if near is not None: self.near = self.near * (1 - mask) + near * mask
    def mask(self, draw):
        im = Image.new("L", (self.w * 2, self.h * 2)); draw(ImageDraw.Draw(im)); return np.asarray(im.resize((self.w, self.h), Image.BOX), np.float32) / 255
    def shape(self, points, tone, smooth=True, **options):
        p = curve(list(points) + [points[0]]) if smooth else np.array(points, float); p = self.at(p) * 2; self.lay(self.mask(lambda d: d.polygon([tuple(q) for q in p], fill=255)), tone, **options)
    def oval(self, x, y, rx, ry, tone, **options): self.shape([(x + np.cos(a) * rx, y + np.sin(a) * ry) for a in np.linspace(0, 2 * np.pi, 24, endpoint=False)], tone, **options)
    def stroke_mask(self, points, wide, end=None, wobble=0.12):
        p = self.at(curve(points, 40)) * 2; end = wide if end is None else end; n = len(p); shake = nd.gaussian_filter1d(self.rng.standard_normal(n + 80), 9)[40:-40]; shake = shake / (np.abs(shake).max() + 1e-6)
        def draw(d):
            for i, (x, y) in enumerate(p): r = (wide + (end - wide) * i / n) * (1 + wobble * shake[i]) * self.k; d.ellipse((x - r, y - r, x + r, y + r), fill=255)
        return self.mask(draw)
    def stroke(self, points, wide, tone, end=None, wobble=0.12, **options):
        (x0, y0), (x1, y1) = points[0], points[-1]; self.lay(self.stroke_mask(points, wide, end, wobble), tone, **{"thick": wide * 0.5, "angle": -np.degrees(np.arctan2(y1 - y0, x1 - x0)), **options})
    def spiral(self, x, y, r, side, tone, wide, turns=1.5, start=0.0, inner=0.12, **options):
        self.stroke([(x + side * np.cos(start + t * turns * 2 * np.pi) * r * (1 - t * (1 - inner)), y + np.sin(start + t * turns * 2 * np.pi) * r * (1 - t * (1 - inner))) for t in np.linspace(0, 1, 22)], wide, tone, end=wide * 0.4, **options)
    def lit(self, key=1.0, sides=1.0):
        """The three lights of all cards on the paint."""
        h = nd.gaussian_filter(self.high, 1.0); gy, gx = np.gradient(h); n = np.dstack([-gx, -gy, np.full_like(h, 0.85)]); n /= np.linalg.norm(n, axis=-1, keepdims=True); c = self.color
        # each light is a wash from its side, and an edge where the paint turns towards it
        side = np.linspace(-1, 1, self.w)[None, :]; light = lambda v: np.clip(n @ (np.array(v) / np.linalg.norm(v)), 0, 1)[..., None]; out = c * (0.26 + 0.98 * key * light((-0.35, -0.62, 0.7)))
        for v, tone, here in (((-0.95, 0.05, 0.2), 0xFF3F9E, 0.45 - 0.55 * side), ((0.95, -0.05, 0.2), 0x2FE0D8, 0.45 + 0.55 * side)): out += (c * 1.1 + 0.05) * color(tone) * light(v) ** 1.6 * np.clip(here, 0.1, 1)[..., None] * 1.25 * sides
        half = np.array([-0.2, -0.36, 0.91]); out += (light(half) ** 60) * 0.2 * color(0xFFF0E0); g = self.glow[..., None]; return out * (1 - np.clip(g, 0, 1)) + c * (0.85 + g) * np.clip(g, 0, 1)

def finish(canvas, out, card, back):
    pic = canvas.lit(); a = canvas.alpha[..., None]; full = pic * a; soft = sum(nd.gaussian_filter(full, (s, s, 0)) for s in (3, 8, 18)) / np.maximum(sum(nd.gaussian_filter(a, (s, s, 0)) for s in (3, 8, 18)), 1e-4); full = full + soft * (1 - a); shine = bloom(np.where(canvas.glow[..., None] > 0.2, pic * 1.5, 0) * a, canvas.w)
    halo = np.clip(shine.max(-1) * 1.3, 0, 0.7) * (1 - canvas.alpha); img = grade(np.clip(strokes_over(full + shine * 0.6, canvas.rng, 3.2), 0, 1), card, 0.0); small(np.dstack([img, np.clip(canvas.alpha + halo, 0, 1)]), 512, 512).save(f"{out}/{card}.webp", quality=88, method=6, exact=False)
    spread = nd.gaussian_filter(canvas.alpha, 10); near = nd.gaussian_filter(canvas.near * canvas.alpha, 10) / np.maximum(spread, 0.05) * np.clip(spread * 3, 0, 1) + 0.35 * (1 - np.clip(spread * 3, 0, 1)); Image.fromarray((np.clip(near, 0, 1) * 255).astype(np.uint8)).resize((128, 128), Image.LANCZOS).save(f"{out}/{card}-z.webp", quality=70, method=6)
    small(grade(np.clip(strokes_over(back, canvas.rng, 4.6), 0, 1), card, 0.25), 360, 499).save(f"{out}/{card}-back.webp", quality=80, method=6)
def strokes_over(img, rng, radius): return brush(np.clip(img, 0, 1.4).astype(np.float32), rng, radius, 0.022)

# ------------------------------------------------------------------------------------------- Deathskull in Space Wood
BONE, SOOT, TOOTH = 0xD6C8C4, 0x0E090F, 0x7C727C
TREES = [([(160, -20), (195, 200), (200, 600), (205, 900), (200, 1300), (190, 1600), (165, 1810)], 22, 34), ([(215, 380), (400, 200), (505, 45)], 13, 5), ([(185, 735), (85, 645), (38, 470)], 15, 7), ([(85, 650), (-20, 662)], 9, 7), ([(645, -20), (590, 250), (575, 450), (590, 600), (575, 750), (585, 850), (575, 962)], 16, 18), ([(570, 390), (520, 335), (395, 285)], 14, 7),
    ([(595, 545), (640, 500), (662, 448)], 9, 5), ([(630, 15), (760, -5)], 9, 6), ([(1270, -20), (1310, 150), (1295, 350), (1300, 560), (1300, 800), (1298, 955)], 14, 15), ([(1305, 160), (1400, 50), (1490, -10)], 11, 8), ([(1290, 490), (1230, 440), (1143, 393)], 10, 6), ([(1545, 335), (1515, 600), (1540, 800), (1525, 1100), (1530, 1400), (1520, 1700), (1540, 1965)], 9, 24), ([(1535, 1000), (1670, 875)], 13, 13), ([(1505, 580), (1420, 485)], 9, 4), ([(1512, 1262), (1450, 1200), (1385, 1173)], 9, 6)]

def wood(size, rng):
    """A red sky over a burning hedge and a dark green floor, with black bare trees in front."""
    c = Canvas((30, 0, 1593, 2210), size, 5); y, x = np.mgrid[0:c.h, 0:c.w].astype(np.float32); u, v = x / c.w, y / c.h; down, over, cloud = c.hairs(90, 60, 4), c.hairs(4, 50, 5), noise((c.h, c.w), c.w * 0.3, rng); mix = lambda a, b, k: a * (1 - k[..., None]) + b * k[..., None]
    sky = mix(mix(np.broadcast_to(color(0x8E1428), (c.h, c.w, 3)), color(0xD8361E), ramp(0.05, 0.45, u)), color(0xA84A22), ramp(0.6, 1.0, u)); sky = sky * (0.86 + 0.3 * down + 0.4 * (cloud - 0.5))[..., None]; sky = mix(sky, color(0xFF6A34), ramp(0.55, 0.95, down * 0.5 + cloud * 0.7) * 0.5)
    # between the trees the sky is open to the stars
    tear = ramp(0.6, 0.72, noise((c.h, c.w), c.w * 0.45, rng)) * ramp(0.34, 0.12, v) * ramp(0.25, 0.5, u); sky = mix(sky, color(0x1A1030), tear * 0.85); stars = (rng.random((c.h, c.w)) > 0.9985) * tear; sky += nd.gaussian_filter(stars.astype(np.float32), 0.9)[..., None] * 7
    floor = mix(mix(np.broadcast_to(color(0x173A34), (c.h, c.w, 3)), color(0x8C8A30), ramp(0.35, 0.95, u + 0.25 * over)), color(0x0E1614), ramp(0.6, 0.92, v)) * (0.9 + 0.5 * over)[..., None]; edge = 0.455 + 0.05 * np.sin(u * 5 + 0.6) + 0.05 * (cloud - 0.5); c.color = mix(sky, floor, ramp(-0.035, 0.03, v - edge + 0.035 * over)).astype(np.float32); c.alpha[:] = 1
    for px, py, r in ((640, 830, 130), (760, 850, 90), (860, 760, 130), (980, 800, 140), (1120, 830, 130), (1240, 880, 120), (1390, 930, 110), (330, 850, 120), (480, 870, 110)):
        for i in range(3): c.stroke([(px + np.cos(a) * r * (1 - i * 0.22), py + np.sin(a) * r * 0.8 * (1 - i * 0.22)) for a in np.linspace(-3.0, 0.1, 9)], 7 - i, 0xE8502A if i == 0 else 0x7A2A1C, end=2, shade=0.1, lift=0.4)
    for px, py, tall in ((230, 1980, 90), (520, 2060, 70), (1310, 1880, 150), (1420, 1990, 110), (1230, 2080, 80)): c.stroke([(px, py), (px + 6, py - tall)], 10, 0x39453A, shade=0.1); c.stroke([(px + 4, py - tall * 0.7), (px + 34, py - tall * 1.05)], 8, 0x39453A, shade=0.1)
    for line, wide, end in TREES: c.stroke(line, wide * 1.12, 0x120A12, end=end * 1.12, wobble=0.16, rough=0.5, lift=0.8, second=0x241420, shade=0.5)
    return c.lit(0.9, 0.55) * 1.05

def skull(out):
    c = Canvas((195, 800, 1400, 1400), (1100, 1100), 3); bone = dict(angle=30, rough=0.12, lift=0.75, second=0xA99AA4, near=0.8)
    c.shape([(880, 1800), (1000, 1810), (1088, 1862), (1040, 1925), (1000, 1945), (985, 1995), (900, 1998), (850, 1950), (812, 1900)], SOOT, thick=40, near=0.2); c.stroke([(1115, 1790), (1116, 1940)], 6, SOOT, end=3, near=0.2)
    c.shape([(900, 893), (1000, 900), (1100, 935), (1190, 1000), (1260, 1085), (1295, 1170), (1300, 1230), (1285, 1300), (1285, 1390), (1272, 1470), (1265, 1560), (1230, 1620), (1190, 1680), (1192, 1725), (1150, 1775), (1060, 1820), (940, 1848), (820, 1840), (700, 1815), (600, 1790), (572, 1740), (530, 1660), (505, 1600), (497, 1500), (495, 1380), (497, 1280), (490, 1200), (505, 1130), (540, 1080), (590, 1020), (660, 965), (740, 920), (820, 897)], BONE, thick=34, **{**bone, "near": 0.55})
    c.shape([(870, 940), (960, 945), (1050, 975), (1120, 1015), (1190, 1080), (1235, 1150), (1253, 1220), (1240, 1290), (1212, 1350), (1215, 1440), (1228, 1520), (1195, 1580), (1125, 1610), (1128, 1660), (1145, 1695), (1080, 1740), (960, 1768), (820, 1772), (700, 1755), (660, 1710), (640, 1650), (600, 1600), (535, 1575), (535, 1480), (545, 1420), (568, 1370), (550, 1290), (535, 1230), (550, 1160), (600, 1075), (670, 1020), (760, 965)], SOOT, thick=150, lift=0.55, rough=0.35, second=0x1D1220, near=0.75, shade=0.75)
    for line, wide in (([(848, 930), (860, 990), (868, 1040), (960, 1078)], 14), ([(868, 1040), (800, 1060), (760, 1088), (690, 1070), (645, 1015)], 14), ([(682, 1070), (668, 1100), (660, 1145)], 11), ([(1100, 980), (1065, 1035), (1040, 1085), (1062, 1110), (1040, 1138)], 14), ([(540, 1165), (595, 1190), (665, 1168)], 11), ([(595, 1190), (612, 1230)], 14), ([(525, 1562), (600, 1590), (662, 1612)], 14),
        ([(748, 1160), (785, 1220), (797, 1290)], 15), ([(958, 1182), (925, 1240), (910, 1298)], 15), *[([(824, y + 20), (862, y - 8), (904, y + 12)], w) for y, w in ((1350, 11), (1392, 13), (1442, 16), (1492, 16), (1545, 17))], ([(816, 1592), (870, 1582), (926, 1590)], 11), ([(742, 1612), (748, 1640), (900, 1640), (1040, 1632), (1054, 1598)], 13)): c.stroke(line, wide, BONE, wobble=0.22, **bone)
    # eyes: a pale lid that fills the top, a thin rim, and a ring that looks at you
    for x, y, rx, ry, lid, px, py, r in ((716, 1410, 68, 144, 1335, 722, 1422, 44), (1003, 1385, 67, 130, 1352, 1009, 1412, 41)):
        c.oval(x, y, rx, ry, BONE, thick=14, **bone); c.oval(x, y + 4, rx - 13, ry - 14, 0x07040A, thick=30, near=0.7, shade=0.2); top = c.mask(lambda d: d.polygon([tuple(q * 2) for q in c.at([(x + np.cos(a) * (rx - 8), y + np.sin(a) * (ry - 8)) for a in np.linspace(0, 2 * np.pi, 60)])], fill=255)); yy = np.mgrid[0:c.h, 0:c.w][0]; row = (lid - c.y) * c.k + 16 * c.k * ((np.mgrid[0:c.h, 0:c.w][1] - (x - c.x) * c.k) / (rx * c.k)) ** 2; c.lay(top * ramp(1.5, -1.5, yy - row), BONE, thick=16, **bone)
        c.oval(px, py, r, r, BONE, thick=16, **bone); c.oval(px, py, r * 0.44, r * 0.44, 0x07040A, thick=8, near=0.7, shade=0.2); c.stroke([(px - 6, py - 12), (px + 8, py - 2), (px - 4, py + 12)], 5, 0xFF5A2A, glow=0.9, near=0.85)
    xs = (728, 764, 812, 852, 900, 942, 986, 1046)
    for a, b in zip(xs, xs[1:]):
        for top, bottom in ((1656, 1704), (1712, 1766)): c.shape([(a + 5, top + 8), ((a + b) / 2, top), (b - 5, top + 8), (b - 4, bottom - 6), ((a + b) / 2, bottom), (a + 4, bottom - 6)], TOOTH, thick=14, near=0.8, angle=90, second=0x9A8E96)
    for x in (712, 1062):
        for y in range(1656, 1756, 24): c.stroke([(x, y), (x + 1, y + 11)], 5, BONE, **bone)
    c.stroke([(858, 1862), (852, 1918)], 17, BONE, **bone); c.color *= 0.9; finish(c, out, "cindra-skull", wood((720, 998), np.random.default_rng(8)))

# ------------------------------------------------------------------------------------------- Dose of Insanity
CEILING = [(-40, 770), (60, 720), (100, 725), (170, 650), (225, 600), (330, 510), (430, 478), (520, 545), (560, 560), (600, 500), (650, 480), (690, 430), (750, 398), (775, 490), (800, 520), (850, 470), (900, 400), (950, 330), (1000, 288), (1070, 325), (1130, 420), (1200, 480), (1300, 470), (1360, 400), (1345, 590), (1400, 632), (1500, 570), (1600, 600), (1700, 615), (1700, -60), (-40, -60)]
DRIPS = [([(120, 310), (140, 400), (165, 520), (190, 600), (198, 735)], 10), ([(365, 470), (375, 600), (365, 800), (395, 930), (390, 1050), (405, 1150), (405, 1250)], 14), ([(405, 1100), (440, 1180), (455, 1290), (455, 1410)], 10), ([(455, 205), (510, 290), (520, 480), (545, 620), (568, 755)], 8), ([(665, 260), (690, 400), (735, 520), (727, 765)], 10), ([(8, 580), (18, 700), (8, 960)], 12), ([(1570, 340), (1470, 520), (1280, 700), (1220, 860), (1240, 950), (1230, 1050), (1240, 1185)], 13),
    ([(1455, 570), (1500, 600), (1480, 700), (1465, 870)], 10), ([(1450, 880), (1460, 1000), (1440, 1190)], 6), ([(1600, 610), (1590, 720), (1565, 830)], 8), ([(1255, 740), (1240, 900)], 9)]
BOLTS = [([(10, 830), (20, 940), (110, 1080), (155, 1220), (130, 1370), (135, 1500), (215, 1650)], 8), ([(130, 1370), (200, 1450), (295, 1530)], 5), ([(200, 590), (340, 680), (430, 800), (455, 880), (430, 1000), (440, 1130)], 6), ([(300, 700), (290, 900), (320, 1060), (360, 1100)], 5), ([(1390, 640), (1370, 850), (1330, 960)], 5), ([(1250, 740), (1200, 850), (1210, 980), (1180, 1090)], 6)]

def cave(size, rng):
    """Black, with a ceiling of torn white and yellow paint that runs down in pink, and lightning."""
    c = Canvas((30, 0, 1593, 2210), size, 6); y, x = np.mgrid[0:c.h, 0:c.w].astype(np.float32); u, v = x / c.w, y / c.h; cloud = noise((c.h, c.w), c.w * 0.4, rng); c.alpha[:] = 1
    c.color[:] = color(0x0C0912) * (0.7 + 0.8 * cloud)[..., None] + color(0x4A1F5C) * (np.exp(-((u - 0.55) / 0.3) ** 2 - ((v - 0.42) / 0.3) ** 2) * 0.55)[..., None] + color(0x14286A) * (ramp(0.55, 1.0, v) * (0.4 + 0.8 * cloud))[..., None]
    for line, wide in BOLTS: c.stroke(line, wide * 3.2, 0x2C2450, end=2, shade=0, lift=0.1); c.stroke(line, wide, 0xC8C4E4, end=1.5, glow=0.35, shade=0)
    down = c.hairs(90, 46, 4); m = c.mask(lambda d: d.polygon([tuple(q * 2) for q in c.at(curve(CEILING[:-2] + CEILING[-2:], 8))], fill=255)); reach = nd.gaussian_filter1d(rng.standard_normal(c.w), 3.0) * 1.0; reach = reach / np.abs(reach).max(); shift = (reach * 34 * c.k * 2).astype(int); rag = np.zeros_like(m)
    for i in range(c.w): k = shift[i]; rag[max(k, 0):c.h + min(k, 0), i] = m[max(-k, 0):c.h - max(k, 0), i]; rag[:max(k, 0), i] = 1
    c.lay(rag, 0xDDD6D2, thick=26, lift=0.8, angle=90, rough=0.24, second=0x8C8894); gray = ramp(0.4, 0.0, u + v * 2.2 + 0.2 * down) * rag; c.color = c.color * (1 - 0.6 * gray[..., None]) + color(0x3C3A44) * 0.6 * gray[..., None]
    for line, wide in (([(45, 200), (40, 420), (60, 690)], 26), ([(180, 480), (300, 640)], 16), ([(285, 220), (300, 440)], 18), ([(480, 130), (520, 300), (555, 530)], 15), ([(670, 60), (640, 260), (640, 450)], 13), ([(790, 300), (775, 500)], 16), ([(1020, 80), (930, 280), (800, 500)], 20), ([(1110, 60), (1050, 230), (1080, 320)], 30), ([(1560, 70), (1430, 160), (1390, 380), (1370, 520)], 46), ([(1680, 160), (1520, 280), (1400, 450)], 26)): c.lay(np.minimum(c.stroke_mask(line, wide, wide * 0.6, 0.3), rag), 0xE8CC3C, thick=12, angle=90, rough=0.25, second=0xB8A83C, shade=0.1)
    for line, wide in DRIPS: c.stroke(line, wide * 1.1, 0xF07AB4, end=wide * 0.7, lift=0.9, second=0xFFA8D0, glow=0.12)
    return c.lit(0.95, 0.5)

def dose(out):
    # the pointed head is long: what's above the brows is pressed together, so the face stays large on a card
    c = Canvas((-50, 290, 1830, 1830), (1100, 1100), 4, bend=lambda y: y if y > 1270 else 1270 - (1270 - y) * 0.7); ink = 0x120A1C
    c.shape([(995, 530), (930, 590), (850, 690), (770, 790), (715, 885), (690, 950), (640, 1030), (590, 1110), (555, 1190), (545, 1250), (528, 1340), (530, 1420), (560, 1500), (640, 1580), (720, 1660), (760, 1760), (770, 1860), (830, 1960), (910, 1995), (990, 1980), (1050, 1900), (1085, 1760), (1100, 1600), (1172, 1480), (1190, 1420), (1160, 1340), (1132, 1270), (1132, 1180), (1105, 1000), (1080, 880), (1050, 780), (1022, 660), (1008, 540)], 0x6A3468, thick=170, lift=0.75, angle=72, rough=0.2, second=0x86487E, near=0.45)
    for line, wide, tone in (([(985, 548), (900, 630), (820, 720), (715, 880)], 7, 0xF08AC8), ([(810, 905), (700, 960), (625, 1060), (570, 1150), (545, 1235)], 7, 0xF08AC8), ([(1000, 548), (1040, 740), (1075, 860), (1110, 1010), (1130, 1195)], 7, 0xFFA8D8), ([(915, 720), (950, 770), (1030, 815)], 6, 0xD884C0), ([(710, 1130), (800, 1087), (910, 1085), (1040, 1110), (1122, 1165)], 13, 0xA868B4), ([(1145, 1340), (1176, 1400), (1190, 1465)], 8, 0xE07AC0), ([(528, 1330), (528, 1420), (548, 1480)], 7, 0xE8C8E8)): c.stroke(line, wide, tone, end=wide * 0.4, near=0.5)
    c.shape([(862, 1285), (892, 1285), (908, 1400), (935, 1500), (938, 1565), (900, 1588), (845, 1572), (800, 1592), (745, 1572), (752, 1500), (812, 1400)], 0x4A2248, thick=46, lift=1.0, near=0.8, second=0x5E2C58, angle=80)
    for line in ([(798, 1440), (765, 1490), (748, 1530)], [(740, 1572), (782, 1582)], [(936, 1540), (924, 1582)]): c.stroke(line, 5, 0xF0E0F0, end=2, near=0.82)
    c.oval(802, 1566, 26, 11, ink, near=0.75); c.oval(886, 1566, 24, 11, ink, near=0.75)
    # the eyes are shut, and gold runs out of them
    for eye in ([(568, 1425), (590, 1378), (650, 1350), (760, 1328), (795, 1342), (745, 1412), (680, 1440)], [(898, 1328), (980, 1343), (1060, 1380), (1115, 1420), (1085, 1472), (1010, 1472), (950, 1425)]): c.shape(eye, 0x160A1A, thick=16, near=0.5); c.stroke(eye[2::-1] + eye[:-3:-1], 5, 0xE8D0EC, near=0.52); c.stroke(eye[2:5], 5, 0xE8D0EC, end=2, near=0.52)
    for brow in ([(838, 1290), (780, 1256), (690, 1244), (590, 1252), (436, 1270), (536, 1300), (496, 1322), (616, 1330), (548, 1370), (655, 1338), (745, 1322), (822, 1312)], [(893, 1280), (985, 1240), (1100, 1224), (1250, 1214), (1196, 1240), (1094, 1270), (1150, 1300), (1030, 1328), (1170, 1326), (1060, 1350), (985, 1345), (908, 1312)]):
        c.shape([(x, y - 8) for x, y in brow], 0xB04A16, smooth=False, thick=16, lift=0.9, near=0.85, second=0x7A2C10, angle=0, rough=0.2, glow=0.1); inner = brow[0][0]; side = -1 if inner < 860 else 1; c.lay(c.stroke_mask([(inner + side * 20, brow[0][1] - 8), (inner + side * 90, 1284), (inner + side * 190, 1274)], 17, 7), 0xFF8A2C, thick=12, near=0.88, glow=0.35, second=0xFFC25E, shade=0.0)
        for a, b in zip(brow, brow[1:]): c.stroke([(a[0], a[1] - 8), (b[0], b[1] - 8)], 4.5, 0xF6ECF2, end=3, near=0.88, shade=0.1)
    # the scream
    c.shape([(845, 1700), (960, 1706), (1078, 1710), (1078, 1800), (1042, 1890), (980, 1958), (880, 1968), (800, 1918), (768, 1850), (800, 1770)], 0x060308, thick=60, lift=-0.4, near=0.3); c.shape([(775, 1645), (860, 1632), (960, 1642), (1078, 1648), (1090, 1712), (960, 1718), (860, 1710), (765, 1706)], 0xD4223E, thick=30, lift=1.0, near=0.7, second=0xF04A5E, angle=4)
    for a, b in ((850, 898), (906, 956), (966, 1014), (1022, 1072)): c.shape([(a, 1708), (b, 1708), (b - 2, 1768), (a + 4, 1764)], 0xE0C840, smooth=False, thick=14, near=0.62, second=0xC4B038, angle=90)
    for a, b, t in ((806, 838, 1900), (846, 886, 1904), (894, 934, 1908), (942, 986, 1896)): c.shape([(a + 4, t), (b - 3, t + 2), (b, 1966), (a, 1962)], 0xB4BC42, smooth=False, thick=14, near=0.6, second=0x8A9A3A, angle=90)
    # a sea of curls, from the back to the front
    def curl(x, y, r, side, tone, light, start=0.4):
        c.oval(x, y, r, r, tone, thick=r * 0.7, lift=0.7, near=0.9, second=light, angle=35, rough=0.2); c.spiral(x, y, r * 0.86, side, light, r * 0.085, start=start, near=0.93, second=0xA8CCF4); c.spiral(x, y, r * 0.7, side, ink, r * 0.05, start=start + 0.5, near=0.92, shade=0.1); c.spiral(x, y, r * 0.98, side, 0x0E1440, r * 0.035, turns=0.62, start=start - 0.6, inner=0.9, near=0.92, shade=0.1); c.spiral(x, y, r * 0.5, side, 0x86B4EC, r * 0.05, turns=1.2, start=start + 2.2, near=0.94, shade=0.1)
    c.shape([(70, 2110), (95, 1980), (300, 1880), (520, 1850), (700, 1850), (790, 1930), (900, 1985), (1010, 1970), (1080, 1880), (1240, 1840), (1480, 1880), (1510, 2110)], 0x23408C, thick=60, near=0.85, second=0x35589E, angle=8)
    curl(598, 1592, 128, 1, 0x3A62A8, 0x6A98D8, 2.2); curl(1180, 1562, 100, -1, 0x3E6CAE, 0x74A4DC, 0.6); curl(1240, 1740, 128, 1, 0x34589E, 0x5C8CD0, 3.4); curl(1370, 1850, 182, 1, 0x2C3F88, 0x4A74C0, 3.6); curl(442, 1765, 168, 1, 0x2A4CA8, 0x5484DC, 3.2); curl(746, 1738, 112, -1, 0x426EB4, 0x78A6E0, 0.2); curl(225, 1965, 152, 1, 0x2A4684, 0x4E7CC4, 3.0); curl(1155, 1905, 92, -1, 0x34609E, 0x6496D0, 0.2)
    for line, wide, tone in (([(690, 1830), (760, 1930), (880, 1995), (1000, 1985), (1080, 1900)], 30, 0x3E6CC4), ([(700, 1812), (770, 1912), (885, 1975), (995, 1968)], 6, 0x9CC4F4), ([(440, 1960), (620, 2020), (820, 2060), (1040, 2040)], 14, 0x3A64B4), ([(600, 1990), (740, 2050), (900, 2070)], 5, ink), ([(1000, 2040), (1200, 1990), (1420, 2030)], 12, 0x4474C0)): c.stroke(line, wide, tone, end=wide * 0.5, near=0.95)
    gold = dict(second=0xFFE08A, glow=0.5, near=1.0, lift=1.0)
    for line, wide in (([(618, 1397), (690, 1384), (757, 1343)], 9), ([(660, 1392), (667, 1530), (648, 1650), (655, 1700), (630, 1770), (632, 1850), (640, 1950), (712, 2040), (718, 2110)], 13), ([(943, 1384), (1000, 1404), (1052, 1448)], 12), ([(1048, 1440), (1078, 1520), (1052, 1650), (1056, 1760), (1032, 1850), (978, 1950)], 13)): c.stroke(line, wide, 0xF2B23C, end=wide * 0.7, wobble=0.4, **gold)
    c.oval(1068, 1512, 20, 24, 0xF2B23C, thick=14, **gold)
    # the flask, half empty, and the hand that tips it. Both are a little larger than in the painting, to be seen on a card
    big = lambda p: [(1000 + (x - 1000) * 1.16, 560 + (y - 560) * 1.12) for x, y in p]; c.stroke(big([(1165, 385), (1080, 450), (1000, 512)]), 23, 0xF0359C, end=17, second=0xFF6AC0, glow=0.55, near=0.7)
    ball = [(1250 + np.cos(a) * 124, 312 + np.sin(a) * 128) for a in np.linspace(0, 2 * np.pi, 20, endpoint=False)]; c.shape(big(ball), 0xE4DCDC, thick=80, lift=0.9, near=0.75, second=0xC8C0CC); fill = c.mask(lambda d: d.polygon([tuple(q * 2) for q in c.at(curve(big([(1250 + np.cos(a) * 116, 312 + np.sin(a) * 120) for a in np.linspace(0.18, np.pi - 0.18, 14)] + [(1190, 352), (1250, 366), (1310, 344)])))], fill=255)); c.lay(fill, 0xF23C9E, thick=40, lift=0.7, near=0.76, second=0xFF7AC4, glow=0.45); c.stroke(big([(1182, 262), (1206, 226)]), 9, 0xFFFFFF, end=4, near=0.8, glow=0.3)
    hand = [(1165, 60), (1480, 60), (1425, 160), (1372, 230), (1340, 290), (1295, 330), (1272, 368), (1208, 352), (1218, 312), (1252, 272), (1292, 236), (1288, 196), (1240, 180), (1192, 200), (1162, 262), (1132, 332), (1106, 362), (1080, 300), (1088, 230), (1108, 170), (1138, 110)]; c.stroke(big(hand + [hand[0]]), 12, ink, near=0.86); c.shape(big(hand), 0xE88AA8, thick=60, lift=1.0, near=0.9, second=0xF6A8BE, angle=50)
    for line in ([(1112, 180), (1098, 260), (1104, 340)], [(1142, 170), (1122, 250), (1118, 320)], [(1180, 96), (1240, 104), (1310, 100)], [(1196, 128), (1260, 120)], [(1215, 344), (1238, 322), (1264, 340), (1262, 360)], [(1312, 256), (1330, 262)], [(1372, 120), (1362, 170)]): c.stroke(big(line), 5, ink, end=3, near=0.92)
    # the sea runs out under the text
    c.alpha *= ramp(1.0, 0.87, np.mgrid[0:c.h, 0:c.w][0] / c.h)
    finish(c, out, "cafe-dose", cave((720, 998), np.random.default_rng(9)))

# ------------------------------------------------------------------------------------------- Deny
def barrier(size, rng):
    """A nebula in teal and wine, darker behind the astronaut, with the green of the barrier on it. Spells, hexagons and moons are light, and move: they're in foil.ts."""
    c = Canvas((0, 335, 1613, 2237), size, 7); y, x = np.mgrid[0:c.h, 0:c.w].astype(np.float32); u, v = x / c.w, y / c.h; n = lambda s: noise((c.h, c.w), c.w * s, rng, octaves=6); a, b, d = n(0.5), n(0.3), n(0.16)
    lay = lambda tone, k: np.multiply.outer(np.clip(k, 0, 2), color(tone)); band = np.exp(-((u * 0.5 + v - 0.62) / 0.3) ** 2)
    img = lay(0x0A1028, 0.7 + 0.5 * a) + lay(0x1E6A6E, ramp(0.35, 0.85, b) * (0.35 + 0.7 * band)) + lay(0x6A2466, ramp(0.45, 0.85, a) * band * 0.8) + lay(0x5FE0B0, np.exp(-(np.abs(a - b) / 0.03) ** 1.3) * ramp(0.4, 0.75, d) * 0.4)
    inside = np.hypot((u - 1.06) / 0.8, (v - 0.32) / 0.58); img += lay(0x2DFF94, np.exp(-np.abs(inside - 1) * 9) * 0.32 + ramp(1.02, 0.7, inside) * 0.1 * (0.5 + d))
    stars = np.zeros((c.h, c.w), np.float32); stars[rng.integers(0, c.h, 150), rng.integers(0, c.w, 150)] = rng.random(150) ** 3 * 12; img += nd.gaussian_filter(stars, 0.9)[..., None] * 2
    return (img * (1 - 0.5 * ramp(0.62, 1.0, v))[..., None]).astype(np.float32)

def deny(out):
    """An astronaut with a smirk behind the visor, one large palm held up. After a picture M4rkusch shared, in the coordinates of the first version of the card."""
    c = Canvas((56, 397, 1500, 1500), (1100, 1100), 11); ink, suit, shade, trim, glove, deep, glow, face = 0x0C1626, 0xC8C6D4, 0x77779A, 0xD85A2C, 0x8C93A6, 0x454A66, 0x5FFFA8, 0x9DFF6A
    def inked(points, tone, wide=7, **o): o = {"thick": 60, "lift": 0.8, "near": 0.45, "second": shade, **o}; c.stroke(points + [points[0]], wide, ink, near=o["near"], shade=0.2); c.shape(points, tone, **o)
    pairs = lambda flat: list(zip(flat[::2], flat[1::2])); arc = lambda x, y, rx, ry, a, b: [(x + np.cos(t) * rx, y + np.sin(t) * ry) for t in np.linspace(a, b, 14)]
    # the pack on the back, legs, body
    inked(pairs([950, 1100, 1180, 1050, 1200, 1700, 1010, 1720, 940, 1560]), 0x8E8CA8, near=0.2, second=0x565478); c.stroke([(985, 1220), (1000, 1600)], 5, suit, near=0.2)
    inked(pairs([1420, 1230, 1540, 1300, 1660, 1500, 1640, 1660, 1540, 1640, 1440, 1480]), suit, near=0.35); inked(pairs([1500, 1470, 1610, 1440, 1660, 1560, 1560, 1620]), trim, near=0.38, second=0x9A3420)
    inked(pairs([1110, 1600, 1500, 1590, 1580, 1840, 1180, 1850]), suit, near=0.35); inked(pairs([1060, 1200, 1250, 1190, 1440, 1200, 1530, 1330, 1520, 1700, 1120, 1720, 1060, 1480]), suit, near=0.4, thick=110); c.stroke([(1110, 1300), (1110, 1660)], 5, glow, glow=0.8, near=0.42)
    # belt, hose, and the box on the chest
    inked(pairs([1100, 1610, 1520, 1590, 1530, 1660, 1110, 1690]), trim, thick=30, near=0.45, second=0x9A3420)
    for x in (1130, 1250, 1420): inked([(x, 1612), (x + 96, 1612), (x + 96, 1728), (x, 1728)], 0xA88A5E, thick=26, near=0.5, second=0x6C5238); c.stroke([(x + 8, 1642), (x + 88, 1642)], 7, 0x5C4830, near=0.5)
    hose = [(1130, 1470), (1200, 1540), (1290, 1510), (1330, 1420)]; c.stroke(hose, 17, ink, near=0.5); c.stroke(hose, 12, 0x8A8896, near=0.52, lift=1.0)
    inked([(1234, 1314), (1350, 1308), (1466, 1314), (1470, 1395), (1466, 1476), (1350, 1482), (1234, 1476), (1230, 1395)], 0xDCD8E0, thick=30, near=0.55); c.shape([(1258, 1342), (1290, 1342), (1290, 1438), (1258, 1438)], 0x2F6FC4, thick=10, near=0.56); c.stroke([(1274, 1356), (1274, 1384)], 9, glow, glow=0.9, near=0.57)
    c.oval(1432, 1350, 22, 22, trim, thick=14, near=0.57); c.oval(1354, 1366, 38, 30, shade, thick=14, near=0.56); c.oval(1425, 1418, 25, 16, shade, thick=10, near=0.56)
    # the helmet: a gold rim, dark glass, and who's in there finds this funny
    c.oval(1290, 1225, 172, 52, ink, near=0.5); c.oval(1290, 1225, 164, 45, trim, thick=30, near=0.5, second=0x9A3420); c.oval(1285, 1050, 198, 198, ink, near=0.5); c.oval(1285, 1050, 189, 189, 0xD6D4E0, thick=150, lift=0.8, near=0.6, second=0x9A98B8)
    c.shape(pairs([1250, 866, 1390, 868, 1440, 932, 1330, 907]), trim, thick=24, near=0.62); c.stroke(arc(1285, 1050, 174, 174, np.pi * 1.1, np.pi * 1.45), 5, glow, end=3, glow=0.8, near=0.62)
    c.oval(1322, 1062, 152, 144, ink, near=0.62); c.oval(1322, 1062, 147, 139, 0xF0A83C, thick=20, lift=1.0, near=0.64, second=0xB06A24); c.oval(1326, 1062, 127, 119, 0x0A1420, thick=110, lift=0.35, near=0.6, second=0x122A2A, rough=0.4)
    c.shape(pairs([1220, 1008, 1262, 962, 1326, 953, 1282, 1000, 1240, 1072]), 0x8A5A3C, thick=12, near=0.6, rough=0.3); c.oval(1262, 992, 13, 13, 0xFFF3D0, glow=0.9, near=0.62); c.stroke([(1424, 1086), (1424, 1134)], 9, 0x9FE8FF, end=4, glow=0.6, near=0.62)
    c.oval(1108, 1040, 49, 49, ink, near=0.6); c.oval(1108, 1040, 43, 43, suit, thick=24, near=0.62); c.oval(1108, 1040, 22, 22, shade, thick=10, lift=-0.6, near=0.62)
    for k in (-1, 1):
        x = 1336 + k * 46; c.shape(arc(x, 1066, 26, 25, 0.0, np.pi), face, smooth=False, glow=0.95, near=0.62); c.stroke([(x - k * 32, 1055), (x + k * 32, 1026 if k > 0 else 1040)], 7, face, glow=0.95, near=0.62)
    c.stroke([(1296, 1118), (1340, 1140), (1388, 1108)], 7, face, end=5, glow=0.95, near=0.62)
    # the arm, thicker the nearer it comes
    inked(pairs([1180, 1190, 1180, 1420, 1010, 1470, 800, 1420, 660, 1350, 640, 1220, 760, 1190, 900, 1130, 1060, 1130]), suit, thick=110, lift=0.9, near=0.7, angle=10)
    for band in ([960, 1130, 1040, 1130, 1060, 1290, 1000, 1450, 920, 1440, 975, 1290], [620, 1230, 700, 1290, 850, 1210, 880, 1150, 910, 1210, 870, 1290, 720, 1360, 640, 1330]): inked(pairs(band), trim, thick=34, lift=1.0, near=0.8, second=0x9A3420)
    # the hand: outlines first, so the fingers grow out of the palm
    fingers = ((600, 1010, 542, 880, 34), (668, 960, 616, 780, 39), (738, 940, 706, 728, 42), (806, 960, 822, 766, 39), (830, 1130, 948, 1012, 42)); palm = pairs([560, 960, 700, 890, 860, 930, 850, 1100, 880, 1190, 760, 1270, 620, 1260, 565, 1130])
    for x, y, tx, ty, w in fingers: c.stroke([(x, y), (tx, ty)], w + 9, ink, near=0.95, wobble=0.04)
    c.stroke(palm + [palm[0]], 10, ink, near=0.95); c.shape(palm, glove, thick=90, lift=0.8, near=1.0, second=0x676C88, angle=60)
    for x, y, tx, ty, w in fingers:
        far = np.hypot(tx - x, ty - y); dx, dy = (tx - x) / far, (ty - y) / far; c.stroke([(x - dx * 50, y - dy * 50), (tx, ty)], w, glove, thick=w, lift=1.0, wobble=0.05, near=1.0, second=0x676C88)
        c.oval(tx - dx * 8, ty - dy * 8, w * 0.62, w * 0.62, 0xBCC0D0, thick=20, near=1.0, shade=0.1)
        for way in (0.3, 0.68): mx, my = x + (tx - x) * way, y + (ty - y) * way; c.stroke([(mx - dy * w * 0.8, my + dx * w * 0.8), (mx + dx * 7, my + dy * 7), (mx + dy * w * 0.8, my - dx * w * 0.8)], 4, deep, near=1.0)
        c.stroke([(x + dy * w * 0.85 + dx * 30, y - dx * w * 0.85 + dy * 30), (tx + dy * w * 0.8, ty - dx * w * 0.8)], 5, glow, end=3, glow=0.75, near=1.0, shade=0.0)
    c.shape(pairs([640, 960, 780, 930, 800, 1010, 690, 1050, 620, 1040]), 0xA6ACBE, thick=40, lift=0.7, near=1.0, shade=0.2); c.shape(pairs([760, 1090, 850, 1100, 850, 1190, 760, 1240, 720, 1170]), 0xA6ACBE, thick=44, lift=0.8, near=1.0, shade=0.2)
    for line in ([(610, 1040), (705, 1062), (820, 1010)], [(620, 1100), (700, 1135), (740, 1235)], [(780, 1050), (726, 1130), (755, 1230)]): c.stroke(line, 5, deep, end=3, near=1.0)
    c.stroke([(588, 1010), (584, 1130), (635, 1230)], 6, glow, end=4, glow=0.75, near=1.0, shade=0.0)
    # it fades into the dark behind the text
    c.alpha *= ramp(1.0, 0.84, np.mgrid[0:c.h, 0:c.w][0] / c.h); finish(c, out, "mosshara-deny", barrier((720, 998), np.random.default_rng(12)))

if __name__ == "__main__":
    out, *only = sys.argv[1:]
    for name, paint in (("cindra-skull", skull), ("cafe-dose", dose), ("mosshara-deny", deny)):
        if not only or name in only: paint(out); print("Painted", name)
