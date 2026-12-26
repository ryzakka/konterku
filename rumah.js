import { atHome } from "./hubungan.js";
import { forecast, timeText } from "./cuaca.js";
import { actorSounds } from "./suara.js";
import { arrival, unit } from "./senja.js";
import { interior } from "./seni-rumah.js";
import { portrait, villagerPortrait, itemArt } from "./seni.js";
import { reveal } from "./gerak-desa.js";
import { date, season } from "./musim.js";
import { byId, catalog } from "./barang.js";
import { ingredients, quantity, make } from "./ekonomi.js";
import { pic } from "./antarmuka.js";

const task =
  "Cangkul satu petak, tanam wortel, lalu siram. Ambil hadiah di meja surat.";
const letter =
  "Dulu, kamu menanam satu wortel lalu menggalinya tiap sore untuk melihat akarnya. Kali ini, biarkan ia tumbuh, ya. — Kakek";
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

export function storyGreeting(s, i) {
  if (s.friends[i].talk === s.day) return;
  if (s.letter === "active") {
    if (i === 0)
      return "Kakek selalu mulai dari dekat rumah. Coba sabit rumput di sana, lalu cangkul tanahnya.";
    if (i === 1)
      return "Benih wortelnya sudah ditanam? Siram sekali hari ini. Kalau sudah kena hujan, biarkan saja.";
  }
  if (s.letter === "ready" && i === 1)
    return "Wortelnya sudah disiram? Coba periksa lagi amplop di meja rumahmu. Kakek suka menyelipkan kejutan di sana.";
}
export function createCottage(
  s,
  { panel, save, sleep, customize, say, stop, handsOn, family },
) {
  const root = document.createElement("div");
  root.id = "cottage";
  root.hidden = true;
  root.innerHTML = `
 <div class="house-bar"><strong></strong><button id="skip-intro">Lewati</button></div>
 <div class="house-scene"><canvas width="432" height="232" aria-label="Rumah dan kebun"></canvas></div>
 <button id="story-next"><canvas></canvas><span><b></b><span id="story-text"></span></span><small></small></button>
 <div id="house-tools"><button id="furniture">Perabot</button><button id="house-action"></button><button id="leave-house">Keluar</button></div>`;
  document.body.append(root);
  const get = (q) => root.querySelector(q),
    canvas = get(".house-scene canvas"),
    ctx = canvas.getContext("2d");
  const next = get("#story-next"),
    skip = get("#skip-intro"),
    action = get("#house-action"),
    text = get("#story-text");
  const hero = { x: 216, y: 187 },
    face = get("#story-next canvas");
  let target,
    last,
    age = 0,
    lineAge = 0,
    line = "",
    waking = false;

  function script() {
    const { name, farm } = s.profile;
    return [
      [
        "Halte Kenanga · Sore",
        "Nara",
        `${name}! Di sini! Aku Nara. Masih ingat kita dulu suka sembunyi di bak gerobak Kakek?`,
        1,
      ],
      [
        "Halte Kenanga · Sore",
        name,
        "Sampai Kakek mendorong kita ke pasar! Apa pohon di depan rumah masih ada?",
      ],
      [
        `Kebun ${farm} · Senja`,
        "Rafi",
        "Pohonnya masih ada! Ini kunci yang Kakek titipkan padaku. Rumah dan kebun ini sekarang milikmu.",
        0,
      ],
      [
        `Kebun ${farm} · Senja`,
        "Rafi",
        "Rumputnya sudah setinggi lutut. Besok bersihkan sepetak dulu, ya. Kalau perlu bantuan, mampir ke bengkelku.",
        0,
      ],
      [
        "Rumah Kakek · Malam",
        "Nara",
        "Aku taruh benih di tasmu. Ada surat di meja, tulisan Kakek. Bacalah besok pagi, ya. Selamat tidur!",
        1,
      ],
      ["Hari pertama · Pagi", "Surat Kakek", letter],
    ][s.intro];
  }
  function show() {
    root.hidden = false;
    document.body.classList.add("at-cottage");
    const story = s.intro != null;
    skip.hidden = next.hidden = !story;
    get("#house-tools").hidden = story;
    age = lineAge = 0;
    last = null;
    target = null;
    waking = false;
    if (story) dialogue();
    else {
      get("strong").textContent = "Rumah · " + date(s.day);
      Object.assign(hero, { x: 216, y: 187, back: true, left: false });
      updateAction();
    }
  }
  function dialogue() {
    const [title, name, message, i] = script();
    get("strong").textContent = title;
    get("#story-next b").textContent = name;
    if (i != null) villagerPortrait(face, i);
    else if (s.intro === 5) itemArt(face, "seed-carrot");
    else portrait(face);
    next.querySelector("small").textContent =
      s.intro === 5 ? "Mulai berkebun ▶" : "Lanjut ▶";
    line = message;
    text.textContent = "";
    next.setAttribute("aria-label", name + ". " + line + " Lanjut");
    lineAge = 0;
  }
  function advance() {
    if (text.textContent !== line) {
      text.textContent = line;
      return;
    }
    if (s.intro === 5) {
      delete s.intro;
      s.letter = "active";
      enter();
      Object.assign(hero, { x: 187, y: 120, back: true });
      panel(
        "Tugas pertama",
        `<div class="rest">${pic("seed-carrot")}<div>${task}</div></div>`,
        [
          ["Jelajahi rumah", () => {}],
          ["Ke kebun", walkOutside],
        ],
      );
      return;
    }
    s.intro++;
    if (s.intro === 2 || s.intro >= 4) age = 0;
    dialogue();
    save();
  }
  function enter() {
    stop();
    s.atHome = true;
    show();
    save();
  }
  function leave() {
    target = null;
    root.hidden = true;
    document.body.classList.remove("at-cottage");
    delete s.intro;
    delete s.atHome;
    save();
    say(
      s.letter === "active"
        ? "Tugas Kakek · Tanam dan siram wortel"
        : s.letter === "ready"
          ? "Hadiah menunggu di meja surat"
          : "Kebun " + s.profile.farm,
    );
  }
  function readLetter() {
    if (!s.letter) {
      s.letter = "active";
      save();
    }
    const ready = s.letter === "ready";
    panel(
      "Surat Kakek",
      `<div class="sheet">${letter}</div><div class="rest">${pic("seed-carrot")}<div>${ready ? "Wortel pertama sudah disiram! Ada tiga benih tomat di dalam amplop." : s.letter === "claimed" ? "Tugas selesai · 3 benih tomat sudah diterima." : task}</div></div>`,
      ready
        ? [
            [
              "Ambil 3 benih tomat",
              () => {
                s.stock.tomato += 3;
                s.letter = "claimed";
                save();
                panel(
                  "Hadiah Kakek",
                  pic("seed-tomato") + " 3 benih tomat masuk ke tas.",
                );
              },
            ],
          ]
        : [["Simpan surat", () => {}]],
    );
  }
  function kitchen() {
    const built = s.owned.dapur;
    const recipes = built
      ? catalog.filter((x) => x.station === "Dapur")
      : [byId.dapur];
    const needs = (x) =>
      ingredients(x)
        .map(([item, n]) => item.name + " " + quantity(s, item) + "/" + n)
        .join(" · ");
    const cook = (x) => {
      const result = make(s, x);
      save();
      panel("Dapur", result, [["Kembali ke dapur", kitchen]]);
    };
    panel(
      "Dapur",
      built
        ? "Pilih Masak sendiri untuk bonus, atau ketuk resep untuk memasak cepat."
        : "Sewa dapur desa lewat Masak sendiri atau pasang kompor di rumah. Koinmu " +
            s.gold +
            ".",
      [
        ["Masak sendiri", handsOn],
        ...recipes.map((x) => [
          built ? x.name : "Pasang dapur",
          () => cook(x),
          pic(x.id) +
            "<span>" +
            (built ? x.name : "Pasang dapur · " + x.buy + " koin") +
            "<br><small>" +
            needs(x) +
            "</small></span>",
        ]),
      ],
    );
  }
  function showForecast() {
    const d = s.day + 1;
    const weather = forecast(d)
      .map(([h, type]) => timeText(h || 6) + " · " + type)
      .join("<br>");
    panel(
      "TV Kenanga",
      `<div class="sheet">Besok · ${date(d)}<br>${weather}<br>${d % season(d).rain !== 0 ? "Jangan lupa menyiram tanaman." : "Tanaman akan tersiram otomatis."}</div>Pasar besok memberi bonus 25% untuk ${season(d).bonus}.`,
    );
  }
  function rug() {
    panel(
      "Karpet",
      "Pilih warna karpet dan selimut.",
      ["Merah bata", "Hijau daun", "Ungu anggrek"].map((c, i) => [
        c,
        () => {
          s.rug = i;
          save();
        },
      ]),
    );
  }
  // Each object pairs its walkable approach with a larger pointer hit box.
  const objects = [
    ["Ranjang", 94, 135, [16, 50, 85, 157], sleep],
    ["TV", 116, 115, [86, 38, 145, 105], showForecast],
    ["Surat Kakek", 187, 117, [149, 49, 230, 105], readLetter],
    ["Dapur", 326, 115, [294, 24, 363, 105], kitchen],
    ["Lemari", 348, 135, [364, 38, 415, 140], customize],
    ["Karpet", 215, 156, [128, 128, 304, 185], rug],
    ["Pintu", 216, 195, [181, 193, 252, 232], leave],
  ].map(([name, x, y, area, use]) => ({ name, x, y, area, use }));
  function relatives() {
    if (!s.bond?.married) return [];
    const list = [];
    if (atHome(s, s.bond.i))
      list.push({
        name: "Pasangan",
        x: 228,
        y: 139,
        area: [231, 98, 266, 142],
        use: family,
      });
    if (s.bond.child)
      list.push({
        name: "Anak",
        x: 177,
        y: 152,
        area: [132, 118, 176, 155],
        use: family,
      });
    return list;
  }
  function nearest() {
    let best,
      distance = 41;
    for (const o of [...relatives(), ...objects]) {
      const d = Math.hypot(hero.x - o.x, hero.y - o.y);
      if (d < distance) {
        best = o;
        distance = d;
      }
    }
    return best;
  }
  function updateAction() {
    const name = nearest()?.name || "Lihat sekitar";
    if (action.textContent !== name) action.textContent = name;
  }
  function walk(o) {
    target = o;
    hero.left = o.x < hero.x;
    hero.back = o.y < hero.y - 4;
  }
  function move(x, y) {
    walk({ x: clamp(x, 94, 348), y: clamp(y, 115, 195) });
  }
  function furniture() {
    target = null;
    panel(
      "Perabot rumah",
      "Ketuk perabot atau pilih tujuan. Gunakan tombol arah dan E untuk berinteraksi.",
      [
        ...objects.slice(0, -1).map((o) => [o.name, () => walk(o)]),
        ...(s.bond?.married ? [["Keluarga", family]] : []),
      ],
      {
        kind: "directory",
        icons: ["moon", "date", "seed-carrot", "dapur", "bag", "leaf", "heart"],
      },
    );
  }
  function use() {
    const o = nearest();
    if (o) walk(o);
    else furniture();
  }
  skip.onclick = leave;
  next.onclick = advance;
  get("#furniture").onclick = furniture;
  function walkOutside() {
    walk(objects.at(-1));
  }
  get("#leave-house").onclick = walkOutside;
  action.onclick = use;
  canvas.onclick = (e) => {
    if (s.intro != null) return advance();
    const r = canvas.getBoundingClientRect(),
      x = (432 * (e.clientX - r.left)) / r.width,
      y = (232 * (e.clientY - r.top)) / r.height;
    const hit = [...relatives(), ...objects].find(
      ({ area: [l, u, r, b] }) => x >= l && x <= r && y >= u && y <= b,
    );
    if (hit) walk(hit);
    else move(x, y);
  };
  function keys(e) {
    if (e.key === "Tab" || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (e.target.matches?.("button") && (k === "enter" || k === " ")) return;
    e.preventDefault();
    if (s.intro != null) {
      if (!e.repeat && ["enter", " ", "e"].includes(k)) advance();
      return;
    }
    const dir = {
      arrowleft: [-1, 0],
      arrowright: [1, 0],
      arrowup: [0, -1],
      arrowdown: [0, 1],
      a: [-1, 0],
      d: [1, 0],
      w: [0, -1],
      s: [0, 1],
    }[k];
    if (dir) {
      if (!e.repeat || !target)
        move(hero.x + dir[0] * 15, hero.y + dir[1] * 15);
    } else if (k === "escape") leave();
    else if (!e.repeat && ["e", "enter", " "].includes(k)) use();
  }
  function wake() {
    show();
    waking = true;
    Object.assign(hero, { x: 94, y: 135, back: false });
  }
  function frame(ms) {
    const dt = last == null ? 0 : clamp((ms - last) / 1000, 0, 0.1);
    last = ms;
    age += dt;
    if (s.intro != null) {
      lineAge += dt;
      const n = Math.max(
        0,
        Math.floor((lineAge - (s.intro === 5 ? 1 : 0)) * 48),
      );
      if (text.textContent !== line) text.textContent = line.slice(0, n);
      if (s.intro < 4) {
        const t =
          s.intro === 3 ? 4 + lineAge : s.intro === 1 ? 2.7 + lineAge : age;
        arrival(ctx, s, t, s.intro);
      } else {
        const morning = s.intro === 5,
          p = unit((age - 1.15) / 1.45);
        const x = morning ? 94 + p * 93 : 178 + unit(age) * 30;
        interior(
          ctx,
          s,
          age,
          { x, y: morning ? 135 - p * 18 : 165, back: morning && p === 1 },
          (morning ? p < 1 : age < 1) ? { x: 230, y: 155 } : null,
          null,
          morning ? age - 0.9 : 1,
        );
      }
    } else {
      if (
        target &&
        (!waking || age > 0.9) &&
        !document.querySelector("dialog[open]")
      ) {
        const dx = target.x - hero.x,
          dy = target.y - hero.y,
          d = Math.hypot(dx, dy),
          step = dt * 125;
        if (d <= step) {
          hero.x = target.x;
          hero.y = target.y;
          const done = target;
          target = null;
          done.use?.();
        } else {
          hero.x += (step * dx) / d;
          hero.y += (step * dy) / d;
        }
      }
      updateAction();
      actorSounds(hero, ms, !!target, true);
      interior(ctx, s, age, hero, target, nearest(), waking ? age - 0.9 : 1);
    }
    reveal(ctx, age);
  }
  if (s.atHome) stop();
  if (s.intro != null || s.atHome) show();
  return {
    get active() {
      return !root.hidden;
    },
    enter,
    wake,
    keys,
    frame,
  };
}
