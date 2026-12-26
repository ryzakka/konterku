"""Render the original stereo nature effects for Mode Santai. Requires NumPy, SciPy and ffmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

rate = 32000
seconds = 42
rng = np.random.default_rng(1794)
n = rate * seconds
t = np.arange(n) / rate
mix = np.zeros((n, 2))


def band(size, low, high):
    sos = butter(3, (low, high), fs=rate, btype="bandpass", output="sos")
    filtered = sosfilt(sos, rng.standard_normal(size))
    return filtered / filtered.std()


def window(start, end, fade=1.6):
    fraction = np.clip(np.minimum(t - start, end - t) / fade, 0, 1)
    return np.sin(fraction * np.pi / 2) ** 2


def place(when, sound, pan):
    a = round(when * rate)
    b = min(n, a + len(sound))
    mix[a:b] += sound[:b-a, None] * np.sqrt([1 - pan, 1 + pan])


def chirp(when, duration, pitch, sweep, pan, amp):
    # A short glissando with a little natural flutter.
    u = np.arange(round(rate * duration)) / rate
    freq = pitch + sweep * np.sin(4 * u / duration) + 38 * np.sin(u * 140)
    phase = 2 * np.pi * np.cumsum(freq) / rate
    wave = np.sin(phase) + .08 * np.sin(2 * phase)
    place(when, amp * wave * np.sin(np.pi * u / duration) ** 2, pan)


for channel in range(2):
    breeze = band(n, 120, 545) + .18 * band(n, 550, 2700)
    gust = 1 + .23 * np.sin(t * 1.14 + channel) + .17 * np.cos(t * 2.22)
    mix[:, channel] += breeze * gust * .06
    mix[:, channel] += band(n, 750, 4700) * .036 * window(10, 24)
    mix[:, channel] += band(n, 65, 250) * .065 * window(29, 37)
    mix[:, channel] += band(n, 2800, 5300) * .006 * window(23, 43)

# Birds answering each other across the valley.
for start in [1.2, 3.6, 6.8, 9.5, 14.5, 19.1, 21.9]:
    pan = rng.uniform(-.7, .7)
    base = rng.uniform(1820, 2900)
    for j in range(rng.integers(2, 5)):
        chirp(start + j * .23, rng.uniform(.095, .21), base + rng.uniform(-160, 160),
              rng.uniform(-560, 625), pan, rng.uniform(.061, .126))

# Soft water bubbles, then the sound of a wood stove.
for at in rng.uniform(12, 23, 208):
    u = np.arange(1152) / rate
    base = rng.uniform(400, 1650)
    droplet = np.sin(2 * np.pi * base * u * (1 + 3 * u)) * np.exp(-u * 129)
    place(at, droplet * rng.uniform(.02, .094), rng.uniform(-.83, .83))
for at in rng.uniform(30.7, 36.4, 93):
    u = np.arange(1800) / rate
    pop = band(len(u), 280, rng.uniform(1300, 4100)) * np.exp(-u * rng.uniform(85, 400))
    place(at, pop * rng.uniform(.01, .1), .4)

for at in [24.9, 26.4, 28.3, 36.9, 38.6, 40.2]:
    for j in range(4):
        chirp(at + j * .059, .046, 3970, 66, -.52, .025)
for at in (37.5, 39.5):
    chirp(at, .63, 422, 40, .52, .052)

mix *= window(0, seconds, 1.2)[:, None]
pcm = (mix / np.max(abs(mix)) * 10500).astype("<i2")
output = Path(__file__).resolve().parents[1] / "assets" / "alam-kenanga.mp3"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate),
                "-ac", "2", "-i", "-", "-b:a", "112k", str(output)],
               input=pcm.tobytes(), check=True)
