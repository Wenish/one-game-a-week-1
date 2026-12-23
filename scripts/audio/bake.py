"""Makes every file in public/assets/sound/ from free (CC0) recordings and a few sounds made here.

    uv run --with numpy scripts/audio/bake.py [name ...]     (needs ffmpeg, curl and unzip)

The recordings are downloaded to /tmp/moonhold-audio once. To change one sound, change its line in SOUNDS and give
its name. How loud a sound is in the game isn't set here but in src/client/soundConfig.ts: all files are equally loud.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

RATE = 44100
WORK = Path("/tmp/moonhold-audio")
OUT = Path(__file__).parents[2] / "public/assets/sound"
OGA = "https://opengameart.org/sites/default/files/"
# all CC0, see CREDITS.md
SOURCES = {
    "home": OGA + "MoreSounds.zip",
    "paper": OGA + "sounds_6.zip",
    "sfx1": OGA + "100-CC0-SFX_0.zip",
    "sfx2": OGA + "sfx_100_v2.zip",
    "casino": OGA + "kenney_casino-audio.zip",
    "rpg": OGA + "RPGsounds_Kenney.zip",
    "music": OGA + "chilllofir-loop.ogg",
    "cafe": "https://upload.wikimedia.org/wikipedia/commons/5/54/Cafe_ambiance.ogg",
}
rng = np.random.default_rng(7)


def source(pack: str, name: str = "") -> Path:
    url = SOURCES[pack]
    file = WORK / url.split("/")[-1]
    WORK.mkdir(exist_ok=True)
    if not file.exists():
        subprocess.run(["curl", "-sfL", "-A", "moonhold-cafe-game", "-o", file, url], check=True)
    if file.suffix != ".zip":
        return file
    folder = WORK / pack
    if not folder.exists():
        subprocess.run(["unzip", "-qo", file, "-d", folder], check=True)
    return next(p for p in folder.rglob("*") if p.stem == name and p.suffix in (".wav", ".ogg") and "__MACOSX" not in p.parts)


def read(path: Path, channels=1, start=0.0, seconds=None) -> np.ndarray:
    cut = ["-ss", str(start)] + (["-t", str(seconds)] if seconds else [])
    raw = subprocess.run(["ffmpeg", "-v", "error", *cut, "-i", path, "-ac", str(channels), "-ar", str(RATE), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(float).reshape(-1, channels)


def band(x, low=0.0, high=RATE):
    """Keeps what's between two frequencies, with soft edges."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    gain = 1 / np.sqrt(1 + (f / high) ** 6)
    if low:
        gain *= 1 / np.sqrt(1 + (low / np.maximum(f, 1e-6)) ** 6)
    return np.fft.irfft(np.fft.rfft(x, axis=0) * (gain if x.ndim == 1 else gain[:, None]), len(x), axis=0)


def write(name: str, x, bitrate="64k"):
    x = x if x.ndim == 2 else x[:, None]
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", str(x.shape[1]), "-i", "-",
                    "-map_metadata", "-1", "-b:a", bitrate, OUT / f"{name}.mp3"], input=x.astype(np.float32).tobytes(), check=True)
    print(f"{name}.mp3  {len(x) / RATE:.2f}s  peak {np.abs(x).max():.2f}")


def level(x, target=0.2):
    """The loudest twentieth of a second is always as loud, without clipping."""
    n = RATE // 20
    power = np.convolve(np.pad(x**2, n), np.ones(n) / n, "same")
    x = x * target / max(1e-9, np.sqrt(power.max()))
    return x * min(1, 0.9 / np.abs(x).max())


def rec(pack, name, high=6000, low=60, start=0.0, seconds=None, tail=0.06):
    """A recording: without the silence around it, softened, faded out."""
    x = band(read(source(pack, name))[:, 0], low, high)
    loud = np.flatnonzero(np.abs(x) > np.abs(x).max() * 0.03)
    x = x[max(0, loud[0] - 90):loud[-1] + 1][int(start * RATE):]
    if seconds:
        x = x[:int(seconds * RATE)]
    fade_in, fade_out = min(len(x) // 4, 90), min(len(x) // 2, int(tail * RATE))
    x[:fade_in] *= np.linspace(0, 1, fade_in)
    x[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.5
    return x


def mix(*parts):
    """Parts are (sound, second it starts, how loud)."""
    out = np.zeros(max(int(at * RATE) + len(x) for x, at, _ in parts))
    for x, at, gain in parts:
        i = int(at * RATE)
        out[i:i + len(x)] += x * gain
    return out


def times(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def mallet(note, seconds=1.2, soft=1.0):
    """A felt mallet on a wooden bar: a round tone with a short knock. `note` is a MIDI number."""
    t, f = times(seconds), 440 * 2 ** ((note - 69) / 12)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5 / seconds)
    x += 0.22 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 9 / seconds)
    x += 0.10 / soft * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 40)
    x *= np.minimum(1, t / 0.006)
    x[-2000:] *= np.linspace(1, 0, 2000)
    return x


def pad(notes, seconds, high=1400):
    """A warm held chord."""
    t = times(seconds)
    x = sum(np.sin(2 * np.pi * 440 * 2 ** ((n - 69 + d) / 12) * t + n) for n in notes for d in (-0.05, 0.05))
    return band(x * np.sin(np.pi * np.minimum(1, t / seconds)) ** 1.2 / len(notes), 60, high)


def chimes(notes, gap, seconds=1.2, gains=None):
    return mix(*[(mallet(n, seconds), i * gap, (gains or [1] * len(notes))[i]) for i, n in enumerate(notes)])


def noise(seconds, low, high):
    return band(rng.standard_normal(int(seconds * RATE)), low, high)


def air(seconds, low, high, peak=0.4):
    """A soft whoosh: air that swells and goes."""
    t = np.linspace(0, 1, int(seconds * RATE))
    return noise(seconds, low, high) * np.where(t < peak, t / peak, (1 - t) / (1 - peak)) ** 1.6


def coffee():
    """3 seconds: the pump hums, coffee runs into the cup, and a last breath of steam."""
    t = times(3.3)
    ramp = lambda a, b: np.clip((t - a) / (b - a), 0, 1)
    pump = band(np.sign(np.sin(2 * np.pi * 50 * t)) + 0.5 * rng.standard_normal(len(t)), 70, 420)
    pump *= (0.8 + 0.2 * np.sin(2 * np.pi * 12.5 * t)) * ramp(0, 0.35) * (1 - ramp(2.35, 2.75))
    water = level(read(source("sfx2", "sfx100v2_loop_water_01"), seconds=3.3)[:len(t), 0], 0.2)
    water = np.pad(band(water, 250, 2600), (0, len(t) - len(water))) * ramp(0.45, 0.9) * (1 - ramp(2.6, 3.05))
    steam = noise(3.3, 2200, 5200) * (0.35 * ramp(0.1, 0.4) * (1 - ramp(0.5, 0.9)) + ramp(2.3, 2.6) * (1 - ramp(2.65, 3.2)))
    clack = level(rec("sfx2", "sfx100v2_switch_01", 2500))
    return mix((level(pump), 0, 0.55), (water, 0, 0.9), (level(steam), 0, 0.3), (clack, 0, 0.4))


wood = lambda name, high=1800, **more: rec("sfx1", name, high, **more)
# the notes are in C major, like the music
SOUNDS = {
    # café
    **{f"step-{i + 1}": (lambda n=n: rec("rpg", n, 1500, tail=0.08)) for i, n in enumerate(["footstep01", "footstep04", "footstep06", "footstep07", "footstep09"])},
    "coffee-machine": coffee,
    "sip-1": lambda: rec("home", "Drink_02", 1500, 150),
    "sip-2": lambda: rec("home", "Drink_03", 1500, 150),
    "cup-drop-1": lambda: rec("sfx1", "glass_01", 3200, 150),
    "cup-drop-2": lambda: rec("sfx1", "glass_02", 3200, 150),
    "cup-trash": lambda: mix((level(rec("sfx1", "glass_03", 1800, 150)), 0, 0.6), (level(rec("rpg", "bookPlace2", 900)), 0.03, 0.9)),
    "chair-1": lambda: mix((level(rec("rpg", "creak3", 1500)), 0, 0.35), (level(rec("sfx2", "sfx100v2_wood_hit_01", 900)), 0.16, 1)),
    "chair-2": lambda: mix((level(rec("rpg", "creak1", 1700, start=0.12, seconds=0.3)), 0, 0.3), (level(rec("sfx2", "sfx100v2_footstep_wood_04", 900)), 0.2, 1)),
    # boosters and grading
    "register": lambda: mix((level(rec("rpg", "metalLatch", 3500)), 0, 0.35), (level(rec("rpg", "handleCoins", 5000)), 0.09, 0.6), (level(mallet(91, 0.7)), 0.14, 0.3)),
    "foil-rip": lambda: mix((level(rec("home", "Plastic_12", 8000, 200, seconds=0.55)), 0, 0.5), (level(rec("paper", "Paper Ripped - 1", 7000, 200)), 0.3, 1), (level(rec("casino", "cards-pack-open-1", 6500)), 0.55, 0.6)),
    "flip-1": lambda: rec("rpg", "bookFlip2", 5500, 150),
    "flip-2": lambda: rec("rpg", "bookFlip3", 5500, 150),
    "flip-3": lambda: rec("casino", "card-slide-4", 5500, 100),
    "reveal-uncommon": lambda: chimes([72, 79], 0.09, 0.8, [0.7, 1]),
    "reveal-rare": lambda: chimes([72, 76, 79, 84], 0.085, 1.3, [0.7, 0.8, 0.9, 1]),
    "reveal-super": lambda: mix((level(pad([48, 55, 64, 71], 2.6)), 0, 0.8), (level(chimes([67, 72, 76, 79, 83, 88], 0.11, 1.8, [0.8, 0.8, 0.8, 0.8, 0.7, 0.5])), 0.1, 0.75)),
    "stamp": lambda: mix((level(rec("rpg", "bookPlace1", 1600)), 0, 1), (level(rec("sfx1", "paper_01", 4500)), 0.02, 0.2)),
    "scan": lambda: mix((level(air(1.3, 500, 1500, 0.5)), 0, 0.5), (level(pad([60, 67], 1.3)), 0, 0.5)),
    "slab-click": lambda: mix((level(rec("home", "Plastic_08", 5000, 200)), 0, 0.5), (level(rec("sfx2", "sfx100v2_switch_02", 5500, 200)), 0.09, 1)),
    # the match
    "card-hover": lambda: rec("casino", "card-place-2", 2600, 150, seconds=0.12),
    **{f"card-draw-{i + 1}": (lambda n=n: rec("casino", n, 5000, 150)) for i, n in enumerate(["card-slide-7", "card-shove-1", "card-shove-3"])},
    **{f"card-slap-{i + 1}": (lambda n=n: rec("casino", n, 4200, 70)) for i, n in enumerate(["card-place-1", "card-place-3", "card-place-4"])},
    "spawn": lambda: mix((level(air(0.35, 300, 1500, 0.7)), 0, 0.5), (level(mallet(60, 0.5)), 0.2, 0.8), (level(mallet(67, 0.6)), 0.27, 0.8)),
    "move-1": lambda: mix((level(air(0.32, 250, 1300)), 0, 0.7), (level(rec("sfx2", "sfx100v2_wood_hit_01", 700)), 0.22, 0.7)),
    "move-2": lambda: mix((level(air(0.36, 220, 1100)), 0, 0.7), (level(rec("sfx2", "sfx100v2_footstep_wood_01", 700)), 0.24, 0.7)),
    "attack": lambda: air(0.45, 250, 1500, 0.75),
    "hit-1": lambda: mix((level(rec("sfx2", "sfx100v2_hit_02", 900, 45)), 0, 1), (level(rec("rpg", "dropLeather", 1200)), 0, 0.4)),
    "hit-2": lambda: rec("sfx1", "hit_04", 1000, 45),
    "hit-3": lambda: mix((level(rec("sfx2", "sfx100v2_hit_01", 900, 45)), 0, 1), (level(rec("rpg", "cloth1", 1200)), 0, 0.3)),
    "block": lambda: mix((level(rec("rpg", "bookPlace3", 1300)), 0, 0.9), (level(rec("rpg", "metalPot1", 2000, seconds=0.5, tail=0.35)), 0, 0.35)),
    "defeat-creature": lambda: mix((level(air(0.75, 500, 2600, 0.12)), 0, 0.6), (level(chimes([67, 64, 60], 0.08, 0.6)), 0, 0.5)),
    "turn": lambda: mix((level(wood("wooden_02")), 0, 0.35), (level(mallet(79, 1.1)), 0.02, 0.8)),
    "timer-tick": lambda: wood("wooden_01", 1300),
    "victory": lambda: mix((level(chimes([60, 64, 67, 72, 76], 0.15, 1.7)), 0, 1), (level(pad([48, 55, 64, 71], 3.2)), 0.5, 0.7)),
    "defeat": lambda: mix((level(pad([45, 52, 57, 60, 67], 3.0, 900)), 0, 1), (level(chimes([64, 60, 57], 0.28, 1.6)), 0.1, 0.45)),
    # buttons
    "click-1": lambda: wood("wooden_03", 2400, seconds=0.12),
    "click-2": lambda: rec("sfx2", "sfx100v2_wood_02", 2400, seconds=0.12),
    "hover": lambda: rec("sfx1", "paper_01", 3500, 200, seconds=0.09),
    "error": lambda: mix((level(rec("sfx2", "sfx100v2_wood_hit_02", 800, seconds=0.12)), 0, 1), (level(rec("sfx2", "sfx100v2_wood_hit_01", 700, seconds=0.16)), 0.13, 1)),
}

EDGE = 0.25
"""Loops have this much of their end before them and of their start after them, so where an mp3 begins doesn't matter."""


def loop(name, x, bitrate):
    n = int(EDGE * RATE)
    write(name, np.concatenate([x[-n:], x, x[:n]]), bitrate)
    print(f"  loop: {len(x) / RATE:.4f}")


def music():
    x = read(source("music"), 2)
    loop("music", x * 0.13 / np.sqrt((x**2).mean()), "112k")


def cafe():
    """The calmest minute of the recording, muffled, its end faded into its start."""
    start, seconds, fade = 0, 56, 4
    x = read(source("cafe"), 2)
    blocks = np.sqrt((x[:len(x) // RATE * RATE].reshape(-1, RATE, 2) ** 2).mean((1, 2)))
    span = seconds + fade
    start = min(range(5, len(blocks) - span - 5), key=lambda i: blocks[i:i + span].max() / blocks[i:i + span].mean())
    print(f"  from {start}s of the recording")
    x = band(x[start * RATE:(start + span) * RATE], 90, 2400)
    n, t = fade * RATE, np.linspace(0, np.pi / 2, fade * RATE)[:, None]
    x[:n] = x[:n] * np.sin(t) + x[-n:] * np.cos(t)
    x = x[:-n]
    loop("cafe", np.clip(x * 0.13 / np.sqrt((x**2).mean()), -0.95, 0.95), "80k")


if __name__ == "__main__":
    LOOPS = {"music": music, "cafe": cafe}
    for name in sys.argv[1:] or [*LOOPS, *SOUNDS]:
        if name in LOOPS:
            LOOPS[name]()
        else:
            write(name, level(SOUNDS[name]()))
