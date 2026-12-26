"""Original weather beds and a single thunderclap. NumPy, SciPy, FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

root = Path(__file__).resolve().parents[1] / "assets" / "suara"
rate = 24000
rng = np.random.default_rng(2411)


def noise(t, low, high):
    bands = butter(2, [low, high], btype="bandpass", fs=rate, output="sos")
    wave = sosfilt(bands, rng.normal(size=len(t)))
    return wave / wave.std()


def render(name, t, wave, rms=.091):
    wave *= np.clip(np.minimum(t, len(t)/rate - t) / (.005 if name == "guntur" else .15), 0, 1)
    wave = np.tanh(wave * rms / wave.std())
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le",
                    "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "80k",
                    str(root / (name + ".mp3"))],
                   input=(wave*32767).astype("<i2").tobytes(), check=True)


t = np.arange(rate*20)/rate
gust = (.5 + .5*np.sin(t*1.26 + 1.2*np.cos(t*.63)))**2
wind = noise(t, 81, 346)*(.43 + gust)
render("kabut", t, .36*noise(t, 200, 580) + wind*.7 +
       np.sin(t*882 + 4*np.sin(t*1.9))*.14*gust, .054)
render("badai", t, wind + (.22+gust*.52)*noise(t, 356, 2650) +
       .37*noise(t, 41, 98), .115)

drizzle = .24*noise(t, 680, 7200) + .19*noise(t, 127, 530)
for at in rng.integers(0, len(t)-1640, 740):
    u = np.arange(1640)/rate
    drop = noise(u, 1300, 6900)*.56
    drop += np.sin(rng.uniform(3800, 12500)*u*(1+1.2*u))
    drizzle[at:at+len(u)] += rng.uniform(.13, 1.4)*drop*np.exp(-u*96)
render("gerimis", t, drizzle, .066)

t = np.arange(rate*5)/rate
roll = noise(t, 38, 114) + .53*noise(t, 115, 320)
rumble = roll * (.63 + .33*np.cos(18*t + 1.3*np.sin(6*t))) * np.exp(-t*.74)
for start, level in [(0, 1), (.106, .6), (.35, .44), (.85, .35), (1.28, .24), (2.55, .19)]:
    u = np.maximum(0, t-start)
    rumble += level*(1-np.exp(-u*180))*(noise(t, 90, 1800)*np.exp(-u*15)
                                       + roll*np.exp(-u*3.8))
render("guntur", t, rumble, .14)
