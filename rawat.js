import { technique } from "./hasil.js";
import { paintTask } from "./seni-panen.js";
import { playFx } from "./suara.js";
import { pic, paintUI } from "./antarmuka.js";
const prompts = {
  seed: ["Menanam", "Jatuhkan benih tepat di atas lubang.", "Jatuhkan", "seed"],
  water: [
    "Menyiram",
    "Hentikan air saat takarannya masuk hijau.",
    "Hentikan",
    "water",
  ],
  cut: [
    "Memanen",
    "Tarik saat lingkaran mengecil dan berubah hijau.",
    "Panen",
    "harvest",
  ],
  cook: [
    "Memasak",
    "Angkat saat penanda berada di bagian hijau.",
    "Angkat",
    "reward",
  ],
};
export function practice() {
  const d = document.createElement("dialog");
  d.id = "rawat";
  d.setAttribute("aria-labelledby", "task-title");
  d.innerHTML =
    '<div class="wood task-card"><div class="task-head"><div id="task-title"></div><button class="task-close" aria-label="Tutup">✕</button></div><canvas id="task-scene" width="288" height="128"></canvas><div class="task-body"><div id="task-bonus"></div><div id="task-bar"><i></i><b></b><em></em></div><div id="task-hint" role="status"></div><div class="task-buttons"><button id="task-skip">Cepat</button><button id="task-act"></button></div></div></div>';
  document.body.append(d);
  const get = (q) => d.querySelector(q),
    btn = get("#task-act"),
    quick = get("#task-skip"),
    bar = get("#task-bar"),
    hint = get("#task-hint"),
    scene = get("canvas#task-scene");
  let g, last, hold;
  function begin(kind, item, info, commit, parts = [], scale = 1) {
    if (d.open) return;
    const [title, help, verb] = prompts[kind];
    g = {
      kind,
      item,
      parts,
      commit,
      time: 0,
      age: 0,
      scale,
      level: technique(kind, 0, scale),
      started: kind === "seed" || kind === "cut",
      added: 0,
      toss: 1,
      done: false,
    };
    last = null;
    hold = false;
    d.dataset.kind = kind;
    get("#task-title").innerHTML = pic(item.id) + title + " · " + item.name;
    get("#task-bonus").textContent = info;
    paintUI(d);
    hint.textContent = help;
    btn.textContent = verb;
    quick.hidden = false;
    if (kind === "water") {
      hint.textContent = "Tahan lalu lepas di hijau, atau ketuk dua kali.";
      btn.textContent = "Tuang air";
    } else if (kind === "cook") nextPart();
    bar.querySelector("i").style.left = g.level.low * 100 + "%";
    bar.querySelector("i").style.width =
      (g.level.high - g.level.low) * 100 + "%";
    render();
    d.showModal();
    btn.focus();
  }
  function nextPart() {
    const x = g.parts[g.added];
    if (x) {
      btn.textContent = "Masukkan " + x.name;
      hint.textContent =
        "Bahan " + (g.added + 1) + " dari " + g.parts.length + " · " + x.name;
    } else {
      g.started = true;
      g.age = 0;
      btn.textContent = prompts.cook[2];
      hint.textContent = prompts.cook[1];
    }
  }
  function finish(quickly) {
    if (!d.open || g.done) return;
    hold = false;
    g.done = true;
    g.age = 0;
    g.score = !quickly && g.started && g.level.hit;
    const result = g.commit(g.score);
    btn.textContent = "Lanjut";
    quick.hidden = true;
    hint.textContent = result;
    get("#task-bonus").textContent = g.score
      ? {
          seed: "★ Tepat! Siram tepat sekali untuk panen +1",
          water: "★ Tepat! Takaran pas",
          cut: "★ Tepat! Panen +1",
          cook: "★ Tepat! Porsi ekstra",
        }[g.kind]
      : quickly
        ? "Selesai dengan cara cepat"
        : "Selesai · Hasil biasa";
    playFx(prompts[g.kind][3], 0, 0.78);
    if (g.score) playFx("reward", 0.22, 0.52);
    render();
  }
  function press() {
    if (!d.open) return;
    if (g.done) {
      if (g.age > 0.24) d.close();
      return;
    }
    if (!g.started) {
      if (g.kind === "cook") {
        g.added++;
        g.toss = 0;
        playFx("seed", 0, 0.72, 0.8 + g.added * 0.1);
        nextPart();
      } else {
        hold = true;
        g.started = true;
        g.age = 0;
        btn.textContent = prompts.water[2];
        hint.textContent = prompts.water[1];
        playFx("water", 0, 0.58, 0.7);
      }
      render();
      return;
    }
    finish(false);
  }
  function release() {
    if (hold && g.age >= 0.24) finish(false);
    hold = false;
  }
  function render() {
    const { value, hit } = g.level;
    d.dataset.stage = g.done ? "done" : g.started ? "aim" : "prepare";
    d.dataset.aim = g.started && hit ? "hit" : "miss";
    bar.querySelector("b").style.left = value * 100 + "%";
    bar.querySelector("em").style.width =
      (g.kind === "water" ? value : 0) * 100 + "%";
    paintTask(scene, g);
  }
  function frame(ms) {
    if (!d.open || document.hidden) {
      last = null;
      return;
    }
    const dt =
      last === null ? 0 : Math.min(0.1, Math.max(0, (ms - last) / 1000));
    last = ms;
    g.time += dt;
    g.age += dt;
    g.toss += dt;
    if (!g.done && g.started) {
      g.level = technique(g.kind, g.age, g.scale);
      if (g.kind === "water" && g.level.value === 1) finish(false);
    }
    render();
  }
  for (const el of [btn, scene]) {
    el.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      press();
    };
    el.onpointerup = (e) => {
      if (e.isPrimary) release();
    };
    el.onpointercancel = () => {
      hold = false;
    };
  }
  btn.onclick = (e) => {
    if (!e.detail) press();
  };
  quick.onclick = () => finish(true);
  get(".task-close").onclick = () => d.close();
  d.onkeydown = (e) => {
    e.stopPropagation();
    const k = e.key.toLowerCase();
    if (!["e", " ", "enter"].includes(k)) return;
    if (k !== "e" && e.target !== btn) return;
    e.preventDefault();
    if (!e.repeat) press();
  };
  d.onkeyup = (e) => {
    if (["e", " ", "enter"].includes(e.key.toLowerCase())) release();
  };
  return {
    begin,
    frame,
    get active() {
      return d.open;
    },
  };
}
