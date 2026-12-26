import { lightning, weatherFor } from "./cuaca.js";
import { seasonIndex } from "./musim.js";
import { impact } from "./aksi.js";

const songs = ["semi", "panas", "gugur", "dingin"];
const titles = [
  "Embun di Pagar",
  "Riak Siang",
  "Surat dari Kebun",
  "Lampu di Balik Salju",
];
const labels = {
  music: "Musik musim",
  nature: "Suara alam",
  effects: "Efek aktivitas",
};
const settings = { music: 48, nature: 36, effects: 66, muted: false };
const storage = "kenanga.audio.v1";
const bankRate = 24000; // Offsets use source samples even when the output device resamples.

export function soundscape(s, place) {
  const season = seasonIndex(s.day),
    night = s.hour >= 17,
    cold = season === 3 || place === "lake";
  const inside = ["home", "room", "barn"].includes(place);
  const type = weatherFor(s);
  const storm = type.startsWith("Badai");
  const weather =
    type === "Kabut"
      ? "kabut"
      : cold
        ? storm
          ? "badai"
          : "angin"
        : type === "Gerimis"
          ? "gerimis"
          : s.rain
            ? "hujan"
            : "angin";
  const local = {
    home: "perapian",
    room: "perapian",
    barn: "angin",
    mine: "gua",
    shore: "ombak",
    ocean: "ombak",
    river: "sungai",
    marsh: "sungai",
  }[place];
  const nature =
    local || (s.rain || cold ? weather : night ? "malam" : "burung");
  return {
    music: songs[season],
    nature,
    gust: storm && !cold && place !== "mine" ? "badai" : null,
    background:
      place === "mine" || nature === weather || (inside && !s.rain)
        ? null
        : weather,
    inside,
    cold,
  };
}

let ctx, master, channels, bank, clips, previous, soundtrack, lastPlace;
const layers = new Map();
const cache = new Map();
function load(name) {
  if (!cache.has(name)) {
    const file = name === "aksi" ? "aksi.wav" : name + ".mp3";
    cache.set(
      name,
      fetch("assets/suara/" + file)
        .then((r) => {
          if (!r.ok) throw Error(file);
          return r.arrayBuffer();
        })
        .then((bytes) => ctx.decodeAudioData(bytes))
        .catch(() => null),
    );
  }
  return cache.get(name);
}
function gainNode(destination, level) {
  const g = ctx.createGain();
  g.gain.value = level;
  g.connect(destination);
  return g;
}
function levels() {
  if (!ctx) return;
  master.gain.setTargetAtTime(
    settings.muted ? 0 : 0.73,
    ctx.currentTime,
    0.025,
  );
  for (const key in channels)
    channels[key].gain.setTargetAtTime(
      settings[key] / 100,
      ctx.currentTime,
      0.04,
    );
}
export function installAudio() {
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    for (const key in labels)
      if (Number.isFinite(saved?.[key]))
        settings[key] = Math.min(100, Math.max(0, saved[key]));
    settings.muted = saved?.muted === true;
  } catch {}
  function wake() {
    if (document.hidden || !window.AudioContext) return;
    if (!ctx) {
      try {
        ctx = new AudioContext();
      } catch {
        return;
      }
      master = gainNode(ctx.destination, 0);
      channels = Object.fromEntries(
        Object.keys(labels).map((key) => [key, gainNode(master, 0)]),
      );
      levels();
      load("aksi").then((b) => (bank = b));
      fetch("assets/suara/aksi.json")
        .then((r) => r.json())
        .then((map) => (clips = map))
        .catch(() => {});
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  for (const event of ["pointerdown", "keydown", "click"])
    document.addEventListener(event, wake, true);
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else wake();
  });
}
export function muted() {
  return settings.muted;
}
export function soundPanel(panel, dialog, day) {
  panel(
    "Pengaturan suara",
    '<div class="ribbon">♫ ' +
      titles[seasonIndex(day)] +
      "</div>" +
      Object.entries(labels)
        .map(
          ([key, name]) =>
            "<label>" +
            name +
            "<span>" +
            settings[key] +
            '%</span><input type="range" min="0" max="100" data-key="' +
            key +
            '" value="' +
            settings[key] +
            '"></label>',
        )
        .join("") +
      '<button class="mute"></button><p>Tombol V · Pengaturan suara</p>',
    [],
    { kind: "mixer" },
  );
  const mute = dialog.querySelector(".mute");
  function refresh() {
    mute.textContent = settings.muted
      ? "Nyalakan semua suara"
      : "Bisukan semua suara";
    levels();
    try {
      localStorage.setItem(storage, JSON.stringify(settings));
    } catch {}
  }
  mute.onclick = () => {
    settings.muted = !settings.muted;
    refresh();
    playFx("click");
  };
  for (const slider of dialog.querySelectorAll("input")) {
    slider.oninput = () => {
      settings[slider.dataset.key] = slider.valueAsNumber;
      slider.previousElementSibling.textContent = slider.value + "%";
      refresh();
    };
    slider.onchange = () => {
      if (slider.dataset.key === "effects") playFx("coin");
    };
  }
  refresh();
}

async function loop(slot, name, level, fade) {
  const old = layers.get(slot);
  if (old?.name === name) {
    old.gain?.gain.setTargetAtTime(level, ctx.currentTime, 0.35);
    old.level = level;
    return;
  }
  if (old?.source) {
    old.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
    old.source.stop(ctx.currentTime + fade);
  }
  // Keep only the current long track decoded. A late response cannot revive a previous scene.
  if (slot === "music" && old) cache.delete(old.name);
  const layer = { name, level };
  layers.set(slot, layer);
  if (!name) return;
  const buffer = await load(name);
  if (!buffer || layers.get(slot) !== layer) return;
  const source = (layer.source = ctx.createBufferSource());
  source.buffer = buffer;
  source.loop = true;
  layer.gain = gainNode(channels[slot === "music" ? "music" : "nature"], 0);
  source.connect(layer.gain);
  layer.gain.gain.setTargetAtTime(layer.level, ctx.currentTime, fade / 4);
  source.start(ctx.currentTime);
}
let thunder, lastRoll;
function stormAudio(day, t, inside) {
  const strike = lightning(day, t);
  const key = day + "-" + strike.cycle;
  if (
    !thunder ||
    key === lastRoll ||
    strike.age < strike.delay ||
    strike.age > strike.delay + 0.22 ||
    document.hidden
  )
    return;
  lastRoll = key;
  const roll = ctx.createBufferSource();
  roll.buffer = thunder;
  roll.playbackRate.value = 0.95 + 0.07 * Math.sin(strike.cycle * 1.6);
  roll.connect(
    gainNode(
      channels.nature,
      (inside ? 0.42 : 1) * (1.5 - strike.delay * 0.38),
    ),
  );
  roll.start(ctx.currentTime);
}
export function mix(s, place, cinema, dialogue, t) {
  if (!ctx) return;
  const type = weatherFor(s);
  if (!cinema && type === "Badai" && place !== "mine" && place !== "lake") {
    if (!thunder && !cache.has("guntur"))
      load("guntur").then((b) => (thunder = b));
    stormAudio(s.day, t, ["barn", "home", "room"].includes(place));
  }
  const id = [s.day, s.hour >= 17, type, place, cinema, dialogue].join("-");
  if (previous === id) return;
  previous = id;
  if (cinema) {
    for (const key of layers.keys()) loop(key, null, 0, 0.28);
    lastPlace = null;
    return;
  }
  soundtrack = soundscape(s, place);
  const { music, nature, background, inside } = soundtrack;
  if (
    lastPlace !== place &&
    lastPlace &&
    (inside || ["home", "room", "barn"].includes(lastPlace))
  )
    playFx("door", 0, 0.55);
  lastPlace = place;
  loop(
    "music",
    music,
    dialogue
      ? 0.45
      : inside || s.hour >= 17 || type.startsWith("Badai")
        ? 0.74
        : 1,
    1.8,
  );
  loop("nature", nature, inside ? 0.56 : type === "Kabut" ? 0.48 : 0.85, 1.2);
  loop("gust", soundtrack.gust, inside ? 0.36 : 0.88, 1.4);
  loop("background", background, inside ? 0.21 : s.rain ? 0.68 : 0.28, 1.3);
}

export function playFx(name, delay = 0, volume = 1, rate = 1) {
  if (!bank || !clips?.[name] || settings.muted || document.hidden) return;
  const [offset, length] = clips[name];
  const source = ctx.createBufferSource();
  source.buffer = bank;
  source.playbackRate.value = rate;
  source.connect(gainNode(channels.effects, volume));
  source.start(ctx.currentTime + delay, offset / bankRate, length / bankRate);
}
const steps = new WeakMap(),
  played = new WeakSet();
export function actorSounds(actor, ms, moving, indoors = false) {
  const effect = actor.effect;
  if (effect && !played.has(effect) && ms / 1000 - effect.start >= impact) {
    played.add(effect);
    if (ms / 1000 - effect.start < impact + 0.2) {
      const sound =
        {
          cut: effect.item ? "harvest" : "cut",
          beliung: "hammer",
          gather: "harvest",
          hay: "rustle",
          brush: "rustle",
          bubu: "splash",
        }[effect.tool] || effect.tool;
      playFx(effect.care && !clips?.[sound] ? "harvest" : sound);
    }
  }
  if (!moving || ms - (steps.get(actor) ?? -Infinity) < 285) return;
  steps.set(actor, ms);
  playFx(
    indoors ? "floor" : soundtrack?.cold ? "snow" : "step",
    0,
    0.4,
    0.92 + Math.random() * 0.16,
  );
}
