"""Original scores and stereo instrument rendering for Kebun Kenanga.
Run with Python, NumPy, SciPy and ffmpeg. No external samples.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

OUT = Path(__file__).resolve().parents[1] / "assets" / "suara"
RATE = 32000
OUT.mkdir(exist_ok=True, parents=True)
rng = np.random.default_rng(3719)

# Each measure has a bass note, a close voicing and a phrase on a half-beat
# grid. A dot holds the space open for the instrument's natural decay.
scores = {
    "semi": (82, 4, "felt", [
        (38,[57,61,64,66],"69 . 73 76 . 78 . 76"),
        (42,[57,61,64,68],"73 . . . 69 68 66 ."),
        (43,[55,59,62,66],"67 69 . 71 . . 74 ."),
        (45,[55,59,61,64],"76 . . 73 . . . ."),
        (35,[54,57,62,66],"74 . 73 69 . 66 . ."),
        (40,[55,59,62,66],"67 . 71 . 78 . 76 74"),
        (43,[57,59,62,66],"71 . . 69 . 66 67 ."),
        (45,[55,59,62,64],"69 . . . . . 64 ."),
        (42,[57,61,64,69],"66 . . 69 73 . 76 ."),
        (35,[54,57,61,62],"78 . 81 . . . 78 73"),
        (40,[55,59,62,66],"74 . . 71 . 67 . ."),
        (45,[55,57,61,64],"69 . . . . . . 68"),
        (38,[54,57,61,64],"69 . 66 64 . 62 . ."),
        (41,[53,57,60,64],"65 . 69 . . 72 69 ."),
        (43,[55,59,62,66],"71 . . 67 66 . 62 ."),
        (45,[55,59,61,64],"64 . . . . . . ."),
    ]),
    "panas": (99, 4, "marimba", [
        (41,[57,60,64,67],"72 69 . 67 65 . . 69"),
        (43,[55,59,62,65],"71 . 74 . . 71 67 ."),
        (40,[55,59,62,64],"64 . . 67 . 71 . 74"),
        (45,[55,60,64,67],"72 . . . 69 67 . ."),
        (38,[53,57,60,64],"65 . 69 . 76 . . 72"),
        (43,[53,57,59,62],"71 69 . . 67 . 62 ."),
        (36,[55,59,62,64],"64 . 67 72 . . 76 ."),
        (36,[55,58,60,64],"79 . 76 . . . . ."),
        (41,[53,57,60,64],"77 . 72 . 69 . . 65"),
        (40,[55,59,62,64],"67 . 71 74 . . 71 ."),
        (38,[53,57,60,64],"69 . 65 . 64 65 . 69"),
        (43,[53,57,59,62],"71 . . . . 67 . ."),
        (45,[55,60,64,67],"72 . 76 . 79 . 81 ."),
        (40,[55,59,62,64],"76 . . 71 . 67 . 64"),
        (41,[57,60,64,67],"65 . 67 69 . 72 . ."),
        (43,[53,57,59,62],"74 71 . . 67 . . ."),
    ]),
    "gugur": (69, 3, "nylon", [
        (38,[53,57,60,64],"65 . 69 72 . 76"),
        (36,[52,55,60,64],"74 . . 72 67 ."),
        (34,[53,57,60,62],"65 . . 62 64 65"),
        (33,[52,55,58,61],"64 . . . . ."),
        (38,[53,57,60,64],"62 . 65 . 69 ."),
        (41,[53,57,60,64],"72 . . 69 67 ."),
        (43,[53,58,62,65],"70 69 . 65 62 ."),
        (36,[52,55,58,62],"64 . . . . 67"),
        (41,[53,57,60,64],"69 . 72 . . 69"),
        (40,[55,58,62,64],"67 . 64 . 62 ."),
        (38,[53,57,60,64],"65 69 72 . 74 ."),
        (45,[55,58,61,64],"73 . . . . ."),
        (34,[53,57,60,62],"74 . 72 . 69 ."),
        (43,[53,58,62,65],"70 . 67 65 . 62"),
        (33,[52,57,60,64],"64 . 60 . . 57"),
        (33,[52,55,58,61],"61 . . . . ."),
    ]),
    "dingin": (62, 4, "glass", [
        (39,[55,58,62,65],"77 . . . 74 . 70 ."),
        (34,[53,57,62,65],"69 . . 70 . . . ."),
        (36,[55,58,62,63],"67 . 70 . . 75 74 ."),
        (32,[55,58,60,63],"72 . . . . . . ."),
        (41,[56,60,63,67],"68 . . 72 . 75 . ."),
        (46,[56,60,62,65],"77 . . . 79 . 74 ."),
        (39,[55,58,62,65],"70 . . 67 65 . . ."),
        (43,[53,58,62,65],"62 . . . . . . ."),
        (32,[55,58,60,63],"68 . 70 . 72 . . 75"),
        (34,[53,58,62,65],"74 . . . 70 . 65 ."),
        (36,[55,58,62,63],"67 . . . 74 75 . 79"),
        (43,[53,58,62,65],"77 . . . . . . ."),
        (32,[55,58,60,63],"75 . 72 . . 68 . ."),
        (41,[56,60,63,67],"67 . . 65 . . 63 ."),
        (34,[53,58,60,63],"65 . 70 . . 72 70 ."),
        (34,[53,56,58,62],"74 . . . . . . ."),
    ]),
}


def instrument(key, kind, sustain):
    f = 440 * 2 ** ((key - 69) / 12)
    length = sustain + (1.8 if kind == "strings" else 2.2)
    t = np.arange(int(length * RATE)) / RATE
    phase = 2 * np.pi * f * t
    if kind == "strings":
        wave = sum(np.sin(phase * r + .17 * np.sin(t * 19 + i) + i)
                   for i, r in enumerate((.997, 1, 1.003, 2.002))) / 3
        return wave * (1 - np.exp(-t * 2.6)) * np.exp(-np.maximum(t-sustain, 0) * 2.8)
    attack, decay, spectrum = {
        "felt": (.007, 1.57, [(1,1),(2.001,.36),(3.004,.21),(4.01,.07),(5.014,.1)]),
        "nylon": (.003, 2.06, [(1,1),(2,.51),(3,.19),(4,.1),(6,.11),(7,.06)]),
        "marimba": (.004, 2.7, [(1,1),(3.97,.30),(9.8,.10)]),
        "glass": (.016, 1.27, [(1,1),(2.006,.36),(3.01,.09),(4.19,.08)]),
        "bass": (.017, 1.8, [(1,.85),(2,.43),(3,.14)]),
    }[kind]
    attack *= rng.uniform(.9, 1.12)
    wave = np.zeros_like(t)
    for ratio, volume in spectrum:
        partial = np.sin(phase * ratio + .09 * np.sin(phase * .5) * np.exp(-t*15))
        wave += volume * partial * np.exp(-t * decay * (1 + .47 * (ratio - 1)))
    if kind in ("felt", "glass"):
        wave += .27 * np.sin(phase * .998) * np.exp(-t * 1.62)
    return wave * (1 - np.exp(-t/attack)) * np.exp(-np.maximum(t-sustain,0)*6)


def render(name, tempo, beats, lead, score):
    beat = 60 / tempo
    frames = round(beat * beats * 24 * RATE)
    mix = np.zeros((frames,2))

    def add(at, signal, volume, pan):
        offset = round(at*beat*RATE) % frames
        sample = signal[:,None] * volume * np.sqrt([1-pan, 1+pan])
        end = min(frames-offset, len(sample))
        mix[offset:offset+end] += sample[:end]
        if end < len(sample):
            mix[:len(sample)-end] += sample[end:]

    def play(at, key, kind, hold, volume, pan=0):
        signal = instrument(key, kind, hold*beat)
        add(at+rng.uniform(-.012,.012),signal,volume*rng.uniform(.88,1.05),pan)

    for bar, (root, chord, phrase) in enumerate(score + score[:8]):
        start = bar * beats
        reprise = bar >= 16
        play(start, root, "bass", 1.85, .33)
        if name == "panas":
            play(start+2.5,root+7,"bass",.7,.21)
            for at in (.5,1.5,2.5,3.5):
                tap = sosfilt(butter(2, .44, "high", output="sos"),rng.normal(size=2800))
                add(start+at,tap*np.exp(-np.arange(len(tap))/720),.019,.42)
        if name != "panas" or reprise:
            for i in (0,2,3):
                play(start,chord[i],"strings",beats-.35,.075,(i-1.5)*.4)
        backing = "felt" if name in ("dingin","gugur") else "nylon"
        pattern = [(0,0),(.5,1),(1,2),(1.5,3),(2.5,1),(3,2)]
        if beats == 3:
            pattern = [(0,0),(1,1),(1.04,3),(2,2)]
        if name == "dingin":
            pattern = [(0,0),(1,2),(2,3),(3.5,1)]
        for at,i in pattern:
            play(start+at,chord[i],backing,.96,.145, -.38+i*.13)
        notes = phrase.split()
        assert len(notes) == beats * 2
        for i,k in enumerate(notes):
            if k == ".":
                continue
            at = start + i/2 + (.064 if i%2 and name=="panas" else 0)
            play(at,int(k),lead,1.4,.31 if name=="dingin" else .39,.12)
            if reprise and i%2==0:
                play(at+.04,int(k)-12,"felt",1.3,.16,-.27)
        if bar%4==3:
            for i in range(3):
                play(start+beats-1.5+i*.49,chord[i]+12,"glass",.85,.10,-.38)
    # Stereo room tail wraps to the beginning for gapless looping.
    t = np.arange(RATE*2) / RATE
    for side in range(2):
        room = rng.normal(size=len(t))*np.exp(-t*3.9)
        room = sosfilt(butter(2, .42,output="sos"),room)
        room[:700]=0
        room /= np.linalg.norm(room)
        tail = fftconvolve(mix.mean(axis=1),room)*.22
        mix[:,side]+=tail[:frames]
        mix[:len(tail)-frames,side]+=tail[frames:]
    mix = np.tanh(mix*.85)
    mix *= .138/np.sqrt(np.mean(mix**2))
    print(name, round(frames/RATE,1), "seconds, peak", abs(mix).max(), flush=True)
    pcm = np.clip(mix*32767,-32767,32767).astype("<i2")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(RATE),
                    "-ac","2","-i","-","-b:a","112k",str(OUT/(name+".mp3"))],
                   input=pcm.tobytes(),check=True)


if __name__ == "__main__":
    for name, settings in scores.items():
        render(name, *settings)
