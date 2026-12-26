"""Create continuous ambiences and a single indexed bank of action sounds."""
from pathlib import Path
import json
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

out = Path(__file__).resolve().parents[1] / "assets" / "suara"
out.mkdir(exist_ok=True, parents=True)
rate = 24000
rng = np.random.default_rng(9018)
random = rng.uniform


def time(length):
    return np.arange(round(length * rate)) / rate


def sine(freq):
    return np.sin(np.cumsum(freq) * 2 * np.pi / rate)


def noise(t, lo, hi):
    band = butter(2, [lo*2/rate, hi*2/rate], btype="bandpass", output="sos")
    a = sosfilt(band, rng.normal(size=len(t)))
    return a / a.std()


def place(mix, sample, at):
    first = round(at * rate)
    length = min(len(sample), len(mix) - first)
    mix[first:first+length] += sample[:length]


def chirp(t, base, bend):
    f = base + bend*np.sin(t/t[-1]*4.2) + 28*np.sin(t*230)
    return sine(f) * np.sin(np.pi*t/t[-1])**2


def bubble(pitch):
    t = time(.1)
    return sine(pitch*(1+t*5)) * np.exp(-t*71)


def atmosphere(name):
    t = time(20)
    mix = noise(t, 100, 470) * (.34 + .09*np.cos(1.4*t))
    if name == "angin":
        mix += noise(t, 230, 1800) * (.29 + .18*np.sin(t*1.26))
    elif name == "burung":
        for at in [1.1, 3.5, 8.6, 10.1, 15.4, 18.7]:
            base = random(1560, 3100)
            for j in range(rng.integers(2,5)):
                place(mix, chirp(time(random(.09,.19)),base+random(-92,92),random(-470,680)),at+j*.21)
    elif name == "malam":
        for i in range(25):
            pitch = random(3040,4200)
            for j in range(4):
                place(mix,.34*chirp(time(.045),pitch,84),.37+i*.78+j*.072)
        for i in [4,5.3,14.9]:
            place(mix,chirp(time(.58),373,30),i)
    elif name == "hujan":
        mix += noise(t,720,8600)*.68
        for at in random(0,19.96,1600):
            u = time(.04)
            place(mix,noise(u,900,2800)*np.exp(-u*180)*random(.2,1.6),at)
    elif name in ("sungai","ombak"):
        waves = name == "ombak"
        mix += noise(t,210,5400) * (.49+(.36 if waves else .1)*np.sin(t*1.25))
        for at in random(0,19.8,40 if waves else 580):
            place(mix,bubble(random(280,1290))*random(.5,1.7),at)
    elif name == "perapian":
        mix += noise(t,61,224)*.33
        for at in random(0,19.8,290):
            u = time(.16)
            place(mix,noise(u,520,3800)*np.exp(-u*random(72,290))*random(.06,1.04),at)
    elif name == "gua":
        mix += noise(t,72,199)*.4
        for at in (2.7,6.1,6.5,12.25,16.1):
            a = bubble(random(670,1450))
            for j in range(9):
                place(mix,a*1.7*.69**j,at+j*.173)
    mix *= np.clip(np.minimum(t,20-t)/.2,0,1)
    mix *= .101/np.sqrt(np.mean(mix**2))
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(rate),
                    "-ac","1","-i","-","-b:a","64k",str(out/(name+".mp3"))],
                   input=np.clip(mix*32767,-32767,32767).astype("<i2").tobytes(),check=True)


def effect(kind):
    t = time(1.2)
    mix = np.zeros_like(t)

    def hit(at, pitch, decay, level=1, fall=.1):
        u = time(min(.99,6/decay))
        place(mix, level*sine(pitch*(1+fall*np.exp(-u*33)))*np.exp(-u*decay),at)

    def burst(at, length, low, high, level):
        u = time(length)
        place(mix,noise(u,low,high)*level*np.sin(np.pi*(u/length)**.52)**2,at)

    if kind in ("step","floor","snow","hoe","axe","door","fall"):
        wood = kind in ("axe","door","floor")
        burst(0,.135,72,680,.39)
        hit(.018,142 if wood else 86,24,1,.83)
        hit(.031,370 if wood else 210,31,.48)
        if kind == "snow":
            burst(.02,.29,700,6000,.48)
        elif kind=="door":
            hit(.12,588,12,.29)
            hit(.16,953,10,.19)
            burst(.18,.29,140,370,.28)
        elif kind in ("hoe","fall","axe"):
            burst(.07,.46,130,880,.22)
            for j in range(9):
                burst(random(.04,.37),.05,480,2900,.14)
            if kind=="fall":
                burst(.15,.91,75,330,.54)
                burst(.32,.8,1320,4900,.17)
        else:
            burst(.053,.14,720,3400,.15)
    elif kind in ("water","cast","splash","pail"):
        length = {"water":.96,"cast":.36,"splash":.62,"pail":.73}[kind]
        burst(0,length,870,7200,.28)
        burst(0,length*.63,170,720,.43)
        for j in range(round(length*74)):
            place(mix,bubble(random(365,1670))*random(.16,.83),random(.01,length))
        if kind=="pail":
            hit(.1,820,11,.39,0)
    elif kind in ("hammer","ore","coin","bite","shears"):
        metallic = kind in ("hammer","ore")
        if metallic:
            burst(0,.16,90,1150,.61)
            hit(.01,220,17,.72)
        for i,pitch in enumerate([1164,1875,2620]):
            hit(.003*i,pitch,7+i*6,.53,0)
        if kind in ("coin","shears"):
            hit(.124,1625,10,.52,0)
        if kind=="ore":
            for i in range(15):
                hit(.06+i*.033,random(230,883),35,.34)
                burst(.07+i*.023,.068,570,3130,.18)
    elif kind in ("harvest","seed","heart","reward","click"):
        hit(.002,{"seed":286,"click":516,"heart":760}.get(kind,620),29,1,1.14)
        burst(.01,.135,300,950,.16)
        if kind!="click":
            hit(.091,810 if kind=="seed" else 1150,13,.48,.08)
        if kind in ("harvest","reward"):
            hit(.204,1460,7,.32,0)
            burst(.045,.3,870,4510,.13)
    else:
        burst(0,.245,180,1380,.46)
        burst(.02,.23,1750,7200,.21)
        if kind!="swing":
            for i in range(9):
                burst(random(.05,.32),.09,1290,6200,.31)
        if kind=="cut":
            hit(.04,1280,27,.57)
    mix *= np.clip(t/.003,0,1)
    end = np.flatnonzero(abs(mix)>.002)[-1]+24
    return mix[:end]/max(abs(mix))*.77


if __name__=="__main__":
    for name in ("angin","burung","malam","hujan","sungai","ombak","perapian","gua"):
        atmosphere(name)
    bank = []
    index = {}
    for name in ("step","floor","snow","hoe","axe","door","fall","water","cast","splash",
                 "pail","hammer","ore","coin","bite","shears","harvest","seed","heart",
                 "reward","click","swing","cut","rustle"):
        wave = effect(name)
        index[name] = [sum(map(len,bank)),len(wave)]
        bank.extend([wave,time(.03)*0])
    write(out/"aksi.wav",rate,(np.concatenate(bank)*32767).astype("<i2"))
    (out/"aksi.json").write_text(json.dumps(index,indent=2)+"\n")
