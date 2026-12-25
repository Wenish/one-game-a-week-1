"""
Parts that many creatures share: eyes, ears, legs, wings, flames, cups. Each gives back blocks for `c.add`, or adds pieces itself if it takes `c`.
They are a start, not a style: change their numbers so that no two animals stand on the same legs. x to its left, y up, z where it looks.
"""
from .shape import *

INK = [(0, 0x2E2458), (0.45, 0x171030), (1, 0x0C081C)]

def dark(color, k=0.62):
    """The same color in shadow: darker and a little towards plum. For roots, undersides and the ends of a ramp."""
    a, b = rgb(color) * k, rgb(0x2A1746); m = a * 0.82 + b * 0.18; return int(m[0] * 255) << 16 | int(m[1] * 255) << 8 | int(m[2] * 255)
def light(color, k=0.3):
    m = rgb(color) * (1 - k) + rgb(0xFFE6E0) * k; return int(m[0] * 255) << 16 | int(m[1] * 255) << 8 | int(m[2] * 255)
def shades(color, k=0.35): return [(0, dark(color)), (0.45, color), (1, light(color, k * 0.6))]

def eyes(c, at, size=0.055, out=0.35, up=0.10, tall=1.25, iris=None, glow=0.3, name="eye", **more):
    """
    Two eyes, `at` is the one on its left. Plain dark beads with a spark of light, or lamps if `iris` is a color. `out` is how far they look to the
    side (0 straight ahead, 1.5 sideways). Bigger and wider apart is cuter. The form behind should be flat there.
    """
    x, y, z = at
    for s in (-1, 1):
        f = unit(vec([s * np.sin(out), up, np.cos(out)])); p = vec([s * x, y, z]); turn = (-up, s * out, 0)
        if iris is None:
            c.add(f"{name} {s}", ball(p, (size, size * tall, size * 0.62), INK, turn=turn, n=8), mat="ceramic", finish=dict(gloss=0, edge=0, light=0.25, rim=0.1), **more)
            c.add(f"{name} spark {s}", ball(p + f * size * 0.27 + vec([size * 0.14, size * tall * 0.20, 0]), (size * 0.30, size * 0.34, size * 0.16), 0xF4F0FF, turn=turn, n=6), mat="eye", glow=0.6, **more)
        else: c.add(f"{name} {s}", ball(p, (size, size * tall, size * 0.5), [(0, dark(iris, 0.8)), (0.4, iris), (1, light(iris, 0.6))], turn=turn, n=8), mat="eye", glow=glow, **more)

def ear(root, tip, wide, color, inside=None, face=(0, 0, 1), thick=0.022, outline="leaf", cup=0.35):
    """One ear (`both` makes the other): a leaf with a hollow front, and a smaller one in it in the color `inside`."""
    a, b = vec(root), vec(tip); f = unit(face); mid = (a + b) / 2 + f * -0.012; parts = [plate([a, mid, b], wide, thick, shades(color) if not isinstance(color, list) else color, face=face, outline=outline, cup=cup)]
    if inside is not None: q = f * thick * 1.7; parts.append(plate([a * 0.88 + b * 0.12 + q, mid + q, a * 0.16 + b * 0.84 + q * 0.8], wide * 0.56, thick * 0.4, inside, face=face, outline=outline, cup=cup))
    return parts

def leg(hip, knee, heel, wide, color, paw=None, paw_color=None, sides=5, long=1.5):
    """Hip to knee to heel, `wide` at the hip, with a paw that points forward. `paw` is half its width; None for a leg without."""
    h, k, e = vec(hip), vec(knee), vec(heel); w = wide; parts = [block([(*h, w, w * 1.15), (*k, w * 0.66, w * 0.72), (*e, w * 0.52, w * 0.55)], shades(color), up=(0, 0, 1), sides=sides, cap=(0.3, 0))]
    if paw: p = paw; parts.append(block([(e[0], p * 0.62, e[2] - p * 0.55, p * 0.72, p * 0.60), (e[0], p * 0.72, e[2] + p * 0.25, p * 0.98, p * 0.72), (e[0], p * 0.50, e[2] + p * long, p * 0.70, p * 0.48)], shades(paw_color or color), sides=6, cap=(0.2, 0.25)))
    return parts

def four_legs(c, front, back, wide, color, paw=None, paw_color=None, mat="hide", step=0.03, **more):
    """`front` and `back` are (x, height, z) of the hips on its left. Diagonal legs are half a step ahead, so it stands alive."""
    for n, (x, y, z), bend in (("front", front, 0.02), ("back", back, -0.05)):
        for s in (-1, 1):
            d = step * s * (1 if n == "front" else -1); w = wide * (1 if n == "front" else 1.18)
            parts = leg((s * x, y, z), (s * x * 1.06, y * 0.48, z + bend + d * 0.4), (s * x * 1.04, (paw or w * 0.3) * 0.9, z - bend * 0.3 + d), w, color, paw, paw_color)
            c.add(f"{n} leg {s}", parts[0], mat=mat, **more)
            if len(parts) > 1: c.add(f"{n} paw {s}", parts[1], mat=mat, **more)

def arm(shoulder, elbow, hand, wide, color, fist=None, fist_color=None, sides=5):
    parts = [block([(*shoulder, wide), (*elbow, wide * 0.76), (*hand, wide * 0.66)], shades(color), up=(0, 0, 1), sides=sides, cap=(0.4, 0.2))]
    if fist: parts.append(rock(hand, fist * 2, fist_color or color, seed=int(abs(hand[0]) * 100), n=11))
    return parts

def horn(path, wide, color, tip=None, sides=5, up=(0, 0, 1)):
    """A horn, claw, tusk or branch: a line of points that runs thin."""
    n = len(path); return block([(*p, max(0.004, wide * (1 - (i / (n - 1)) ** 1.3 * 0.94))) for i, p in enumerate(path)], [(0, dark(color)), (0.5, color), (1, tip or light(color, 0.5))], up=up, sides=sides, cap=(0.2, 0))

def flame(c, name, at, high, wide, lean=(0, 0), colors=(0xE8482A, 0xFF9A3C, 0xFFE9A8), seed=0, glow=0.34, tongues=3, **more):
    """Fire that belongs to the body: cut like a crystal, dark orange outside, pale inside. Not for smoke or anything that floats."""
    r = np.random.default_rng(abs(int(seed))); x, y, z = at; top = vec([x + lean[0], y + high, z + lean[1]]); outer, mid, pale = colors; sway = dict(dict(follow=((x, y, z), high * 1.2, 0.22), phase=(seed * 0.37) % 1), **more)
    tongue = lambda a, k, w: block([(x + np.sin(a) * wide * 0.25 * (k < 1), y - high * 0.02, z + np.cos(a) * wide * 0.25 * (k < 1), w * 0.62), (x + np.sin(a) * wide * 0.62 * (k < 1) + lean[0] * 0.15, y + high * k * 0.32, z + np.cos(a) * wide * 0.62 * (k < 1) + lean[1] * 0.15, w), (x + np.sin(a) * wide * 0.55 * (k < 1) + lean[0] * 0.5, y + high * k * 0.68, z + np.cos(a) * wide * 0.55 * (k < 1) + lean[1] * 0.5, w * 0.5), (x + np.sin(a) * wide * 0.95 * (k < 1) + lean[0] * k, y + high * k, z + np.cos(a) * wide * 0.95 * (k < 1) + lean[1] * k, 0.004)], [(0, pale), (0.3, mid), (0.75, outer), (1, dark(outer, 0.85))], up=(0, 0, 1), sides=5, cap=(0.2, 0))
    c.add(name, tongue(0, 1.0, wide * 0.72), [tongue(i * TAU / tongues + r.uniform(0, 1), r.uniform(0.5, 0.72), wide * 0.42) for i in range(tongues)], mat="glow", glow=glow, rough=0.10, **sway)
    c.add(f"{name} heart", block([(x, y + high * 0.02, z + wide * 0.50, wide * 0.30), (x + lean[0] * 0.2, y + high * 0.26, z + wide * 0.60 + lean[1] * 0.2, wide * 0.36, wide * 0.2), (x + lean[0] * 0.5, y + high * 0.58, z + wide * 0.36 + lean[1] * 0.5, 0.004)], [(0, 0xFFF6D8), (1, pale)], up=(0, 0, 1), sides=5, cap=(0.2, 0)), mat="glow", glow=glow + 0.2, rough=0.05, **sway)

def wing(c, s, root, long, high, colors, rows=3, n=3, back=0.35, up=0.35, sway=0.2, mat="painted", name="wing", thick=0.016):
    """An open wing of broad feathers on side `s`: `root` is its shoulder, `long` its span, `colors` one ramp for each row from the shoulder out."""
    r = vec(root) * (s, 1, 1)
    for k in range(rows):
        t = k / max(rows - 1, 1); fs = []
        for i in range(n):
            u = i / max(n - 1, 1); a = r + vec([s * long * (0.10 + 0.22 * t + 0.26 * u * (1 - 0.3 * t)), high * (0.16 - 0.18 * u) + up * long * (0.2 * t + 0.2 * (1 - u) * t), 0.022 - 0.022 * k - back * long * 0.10 * t]); d = vec([s * (0.55 + 0.45 * (1 - u)), up * (1 - u) * 1.1 - 0.75 * u - 0.15, -back]); l = long * (0.36 + 0.24 * t) * (1 - 0.22 * u)
            fs.append(plate([a, a + unit(d) * l * 0.55 + (0, 0.02 * long, 0), a + unit(d) * l], high * (0.23 - 0.02 * k), thick, colors[k % len(colors)], face=(0.1 * s, 0.15, 1), cup=-0.2))
        c.add(f"{name} {s} {k}", fs, mat=mat, finish=dict(cavity=0.35, cells=0.10), follow=(tuple(r), long, sway * (0.4 + 0.6 * t)), phase=0.15 * k + (0.1 if s > 0 else 0))
    c.add(f"{name} {s} arm", block([(*(r + (0, 0, 0.02)), high * 0.15), (*(r + (s * long * 0.30, high * 0.16 + up * long * 0.22, 0.02)), high * 0.12), (*(r + (s * long * 0.56, high * 0.02 + up * long * 0.36, 0.0)), high * 0.05)], colors[0], up=(0, 0, 1), sides=5), mat="hide", follow=(tuple(r), long, sway * 0.5))

def tuft(at, size, color, n=5, seed=0, squash=0.8):
    """Wool, moss, hedges, foam and clouds: a heap of a few rocks."""
    r = np.random.default_rng(abs(int(seed))); s = vec([size] * 3 if np.isscalar(size) else size); out = [rock(at, s * (0.78, 0.78 * squash, 0.78), color, seed=seed, n=13)]
    for i in range(n): a = i * TAU / n + r.uniform(-0.3, 0.3); k = r.uniform(0.42, 0.58); out.append(rock(vec(at) + s * (np.sin(a) * 0.30, r.uniform(-0.12, 0.16), np.cos(a) * 0.30), s * k * (1, squash, 1), color, seed=seed * 9 + i + 1, n=11))
    return out

def cup(c, at, r, high, color, sides=9, handle=0, drink=0x5A2C1C, name="cup", foot=0.62, mat="ceramic", **more):
    """A cup with its floor `at`, `r` wide at the rim. `handle` 1 or -1 is the side it's on, `drink` the color in it (None: empty and dark)."""
    x, y, z = at; t = 0.10 * r
    c.add(name, turned([(r * foot * 0.8, 0), (r * foot, high * 0.10), (r * 0.94, high * 0.62), (r, high * 0.94), (r * 0.98, high), (r - t * 1.3, high), (r - t * 1.6, high * 0.82)], at, color=[(0, dark(color)), (0.3, color), (0.62, color), (0.72, light(color, 0.5)), (0.8, dark(color)), (1, 0x241226)], sides=sides), mat=mat, rough=0.05, **more)
    if drink is not None: c.add(f"{name} drink", turned([(0.01, 0), (r * 0.90, 0), (0.01, 0.006)], (x, y + high * 0.84, z), color=[(0, dark(drink)), (0.6, drink), (1, light(drink, 0.2))], sides=sides), mat="ceramic", rough=0, finish=dict(edge=0.3), **more)
    if handle: h = handle; c.add(f"{name} handle", block([(x + h * r * 0.90, y + high * 0.80, z, 0.11 * r), (x + h * r * 1.42, y + high * 0.80, z, 0.105 * r), (x + h * r * 1.55, y + high * 0.48, z, 0.10 * r), (x + h * r * 0.86, y + high * 0.26, z, 0.09 * r)], [(0, color), (0.5, light(color, 0.35)), (1, dark(color))], up=(0, 0, 1), sides=5), mat=mat, rough=0.06, **more)

def leaf(root, tip, wide, color=0x5AA048, bow=0.03, face=(0, 1, 0.3), thick=0.012, outline="leaf", cup=0.25):
    a, b = vec(root), vec(tip); return plate([a, (a + b) / 2 + unit(face) * bow, b], wide, thick, [(0, dark(color)), (0.55, color), (1, light(color, 0.35))], face=face, outline=outline, cup=cup)

def ring(at, r, wide, color, face=(0, 0, 1), n=10, arc=TAU, start=0.0, sides=5):
    """A hoop of `n` straight pieces around `at` that looks along `face`: glasses, handles, rims, links. `arc` below TAU leaves it open."""
    f = unit(face); x = unit(np.cross([0, 1, 0] if abs(f[1]) < 0.9 else [0, 0, -1], f)); y = np.cross(f, x); a = start + np.linspace(0, arc, n + 1); a = np.append(a, a[1]) if arc >= TAU else a; q = vec(at) + (x * np.cos(a)[:, None] + y * np.sin(a)[:, None]) * r
    return block([(*p, wide) for p in q], color, up=f, sides=sides, cap=(0.1, 0.1))

def sheet(corners, color, thick=0.014):
    """Paper, card and folded cloth: a flat cut shape with real thickness. `corners` go around it, a ramp runs from the first one to the one farthest from it."""
    p = vec(corners); m = p.mean(0); n = unit(np.cross(p[1] - p[0], p[2] - p[0])) * thick / 2; k = len(p); v = np.concatenate([p + n, p - n, [m + n, m - n]]); d = np.linalg.norm(np.concatenate([p, p, [m, m]]) - p[0], axis=1); f = []
    for i in range(k): j = (i + 1) % k; f += [(i, j, 2 * k), (k + j, k + i, 2 * k + 1), (i, k + i, k + j), (i, k + j, j)]
    return Mesh(v, f, color, d / d.max())

def katana(guard, tip, wide=0.030, blade=0xC8D0E4, edge=0xFFFFFF, wrap=0x2A2350, brass=0xD8A050, face=(0, 0, 1), bow=0.04, handle=0.26):
    """A curved sword as (blade, grip and guard). `guard` is where the blade begins, `face` where its flat side looks, `bow` how much it curves, `handle` how long the grip is compared to the blade."""
    g, t = vec(guard), vec(tip); d = t - g; long = np.linalg.norm(d); a = d / long; side = unit(np.cross(a, vec(face))); mid = (g + t) / 2 + side * bow * long
    steel = plate([g, mid, t], wide, wide * 0.45, [(0, blade), (0.7, light(blade, 0.4)), (1, edge)], face=face, outline=[(0, 0.95), (0.45, 1), (0.88, 0.88), (1, 0.04)], lean=0.45)
    back = g - a * long * handle; grip = [block([(*(back + a * long * handle * k), wide * 0.72, wide * 0.55) for k in (0, 0.5, 1)], [(0, wrap), (0.5, light(wrap, 0.25)), (1, wrap)], up=face, sides=6, cap=(0.2, 0)), turned([(wide * 1.7, -wide * 0.3), (wide * 1.9, 0), (wide * 1.7, wide * 0.3)], tuple(g), tuple(a), brass, sides=8), turned([(wide * 0.8, -wide * 0.7), (wide * 0.95, 0), (wide * 0.8, wide * 0.4)], tuple(back), tuple(a), brass, sides=6)]
    return steel, grip

def lames(root, tip, wide, color, trim=None, rows=3, face=(0, 0, 1), thick=0.022, grow=0.0):
    """Armor of a samurai: rows of broad plates that overlap like roof tiles, from `root` down to `tip`. `trim` is the color of their lower border, `grow` how much wider each is."""
    a, b = vec(root), vec(tip); f = unit(vec(face)); out = []
    for i in range(rows):
        p, q = a + (b - a) * (i / rows), a + (b - a) * min(1.0, (i + 1.22) / rows); lift = f * thick * 0.75 * (rows - 1 - i)
        out.append(plate([p + lift, (p + q) / 2 + lift + f * thick * 0.4, q + lift + f * thick * 0.5], wide * (1 + grow * i), thick, [(0, dark(color)), (0.45, color), (0.74, light(color, 0.2)), (0.80, trim or light(color, 0.4)), (1, trim or light(color, 0.4))], face=face, outline="slab", ridge=0.5))
    return out

def shut(c, at, size=0.05, out=0.3, bend=-0.35, wide=0.010, color=0x24121E, name="lid", **more):
    """Two closed eyes: a bow each, down for sleep (`bend` below 0), up for a smile. `at` is the one on its left."""
    x, y, z = at
    for s in (-1, 1):
        r = vec([np.cos(out), 0, -s * np.sin(out)]); f = vec([s * np.sin(out), 0, np.cos(out)]); p = vec([s * x, y, z])
        c.add(f"{name} {s}", block([(*(p + r * size * k + (0, size * bend * (1 - k * k), 0) + f * size * 0.12 * (1 - k * k)), wide * (1 - 0.45 * abs(k))) for k in (-1, -0.5, 0, 0.5, 1)], color, up=tuple(f), sides=5), mat="ceramic", rough=0, **more)
