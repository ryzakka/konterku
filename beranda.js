import { options, profile } from "./petani.js";
import { previewFarmer } from "./seni.js";
import { paintUI, pic } from "./antarmuka.js";
import { logo, panorama } from "./panorama.js";
import { season } from "./musim.js";

const keys = ["kenanga.farm.v1", "kenanga.farm.v1.2", "kenanga.farm.v1.3"];
function loadSlots() {
  return keys.map((key) => {
    const raw = localStorage.getItem(key);
    if (raw === null) return { key };
    try {
      const state = JSON.parse(raw);
      if (Array.isArray(state?.plots) && state.day > 0) return { key, state };
    } catch {}
    return { key, damaged: true };
  });
}
function opening() {
  const root = document.createElement("main");
  root.id = "welcome";
  document.documentElement.classList.add("opening");
  root.innerHTML =
    '<canvas id="panorama" aria-hidden="true"></canvas><div id="start-panel"></div>';
  document.body.append(root);
  const stop = panorama(root.querySelector("#panorama"));
  const panel = root.querySelector("#start-panel");
  let back;
  root.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape" && back) {
      e.preventDefault();
      back();
    }
  };
  function screen(content, previous) {
    panel.innerHTML = content;
    root.classList.toggle("shaded", !!previous);
    back = previous;
    paintUI(panel);
    if (back) panel.querySelector(".go-back").onclick = back;
    root.scrollTop = 0;
    panel.querySelector("h1,h2")?.focus({ preventScroll: true });
  }
  function close() {
    stop();
    root.remove();
    document.documentElement.classList.remove("opening");
  }
  return { screen, close, get: (s) => panel.querySelector(s) };
}
const backButton = '<button type="button" class="go-back">‹ Kembali</button>';
function customize(ui, current, submit, cancel) {
  const { screen, get } = ui;
  const p = profile(current);
  let facing = 0;
  screen(
    `<form id="creator" class="start-board">
  <h2 tabindex="-1">${current ? "Ubah Petani" : "Buat Petani"}</h2>
  <div class="create-grid">
   <div class="mirror">
    <canvas id="look" aria-label="Pratinjau petani"></canvas>
    <div class="rotation"><button type="button" aria-label="Putar kiri">‹</button>
     <button type="button" id="shuffle" title="Acak penampilan">${pic("leaf")} Acak</button>
     <button type="button" aria-label="Putar kanan">›</button></div>
   </div>
   <div class="identity">
    <label>Nama petani<input id="farmer-name" placeholder="Petani" maxlength="16" autocomplete="off" required></label>
    <label>Nama kebun<input id="farm-name" placeholder="Kenanga" maxlength="20" autocomplete="off" required></label>
   </div>
   <div class="wardrobe"></div>
  </div>
  <div class="start-buttons">${backButton}<button type="submit" class="start-primary" id="create">${pic(current ? "heart" : "hoe")}${current ? "Simpan" : "Mulai Berkebun"}</button></div>
 </form>`,
    cancel,
  );
  const name = get("#farmer-name"),
    farm = get("#farm-name");
  name.value = current ? p.name : "";
  farm.value = current ? p.farm : "";
  for (const el of [name, farm]) {
    el.pattern = ".*\\S.*";
    el.title = "Nama tidak boleh hanya berisi spasi.";
  }
  const labels = {
    skin: "Kulit",
    style: "Rambut",
    hair: "Warna rambut",
    hat: "Aksesori",
    outfit: "Baju",
  };
  function refresh() {
    previewFarmer(get("#look"), p, facing);
    for (const k of Object.keys(labels)) {
      const row = get("#pick-" + k),
        list = options[k];
      const value = list[p[k]];
      if (typeof value === "string")
        row.querySelector("span").textContent = value;
      else
        row
          .querySelectorAll("button")
          .forEach((b, i) => b.setAttribute("aria-pressed", i === p[k]));
    }
  }
  for (const [k, label] of Object.entries(labels)) {
    const row = document.createElement("div");
    const list = options[k];
    row.className = "option-row";
    row.innerHTML =
      "<b>" +
      label +
      '</b><div id="pick-' +
      k +
      '" role="group" aria-label="' +
      label +
      '"></div>';
    const controls = row.lastElementChild;
    if (typeof list[0] === "string") {
      controls.innerHTML =
        '<button type="button" aria-label="' +
        label +
        ' sebelumnya">‹</button><span aria-live="polite"></span><button type="button" aria-label="' +
        label +
        ' berikutnya">›</button>';
      controls.querySelectorAll("button").forEach(
        (b, j) =>
          (b.onclick = () => {
            p[k] = (p[k] + (j ? 1 : -1) + list.length) % list.length;
            refresh();
          }),
      );
    } else {
      controls.className = "swatches";
      list.forEach(([title, color, shade], j) => {
        const b = document.createElement("button");
        b.type = "button";
        b.title = title;
        b.setAttribute(
          "aria-label",
          (k === "hair" ? "Warna rambut" : label) + " " + title,
        );
        b.style.setProperty("--tint", color);
        b.style.setProperty("--shadow", shade);
        b.onclick = () => {
          p[k] = j;
          refresh();
        };
        controls.append(b);
      });
    }
    get(".wardrobe").append(row);
  }
  get(".rotation button:first-child").onclick = () => {
    facing = (facing + 3) % 4;
    refresh();
  };
  get(".rotation button:last-child").onclick = () => {
    facing = (facing + 1) % 4;
    refresh();
  };
  get("#shuffle").onclick = () => {
    for (const [k, list] of Object.entries(options))
      p[k] = Math.floor(Math.random() * list.length);
    refresh();
  };
  get("#creator").onsubmit = (e) => {
    e.preventDefault();
    submit(profile({ ...p, name: name.value, farm: farm.value }));
  };
  refresh();
}

export function editFarmer(current, apply) {
  const ui = opening();
  customize(
    ui,
    profile(current),
    (p) => {
      ui.close();
      apply(p);
    },
    ui.close,
  );
}
export function startMenu() {
  return new Promise((resolve) => {
    const ui = opening(),
      { screen, get } = ui;
    let slots,
      local = true;
    try {
      slots = loadSlots();
    } catch {
      slots = [{ key: keys[0] }];
      local = false;
    }
    const valid = slots.filter((s) => s.state);
    function play(slot, person) {
      ui.close();
      resolve({
        key: slot.key,
        saved: person ? null : slot.state,
        person: person || profile(slot.state.profile),
        local,
      });
    }
    function choose(replace) {
      screen(
        `<div class="start-board compact"><h2 tabindex="-1">${replace ? "Pilih slot" : "Lanjutkan"}</h2>
      ${replace ? "<p>Semua slot terisi. Pilih kebun yang ingin diganti.</p>" : ""}
      <div id="save-list"></div>${backButton}</div>`,
        home,
      );
      for (const slot of replace ? slots : valid) {
        const b = document.createElement("button");
        b.className = "save-slot";
        if (slot.damaged)
          b.textContent = "Slot " + (slots.indexOf(slot) + 1) + " · Data rusak";
        else {
          const s = slot.state,
            p = profile(s.profile);
          b.innerHTML =
            "<canvas></canvas><span><strong></strong><small></small></span>›";
          previewFarmer(b.querySelector("canvas"), p);
          b.querySelector("strong").textContent = p.name + " · " + p.farm;
          b.querySelector("small").textContent =
            "Hari " +
            s.day +
            " · " +
            season(s.day).name +
            " · " +
            s.gold +
            " koin";
        }
        b.onclick = () => (replace ? create(slot) : play(slot));
        get("#save-list").append(b);
      }
    }
    function create(slot) {
      const replace = !!(slot.state || slot.damaged);
      const back = replace ? () => choose(true) : home;
      customize(
        ui,
        null,
        (p) => {
          if (!replace) return play(slot, p);
          screen(
            `<div class="start-board compact">
         <h2 tabindex="-1">Ganti kebun?</h2><p id="replace-warning"></p>
         <div class="start-buttons">${backButton}<button id="replace-save">Ganti kebun</button></div></div>`,
            back,
          );
          const old = slot.damaged
            ? "Data yang rusak"
            : "Kebun " +
              profile(slot.state.profile).farm +
              " (hari " +
              slot.state.day +
              ")";
          get("#replace-warning").textContent =
            old +
            " akan diganti dengan kebun " +
            p.farm +
            ". Progres lama akan hilang.";
          get("#replace-save").onclick = () => play(slot, p);
        },
        back,
      );
    }
    function help() {
      screen(
        `<div class="start-board compact"><h2 tabindex="-1">Cara Main</h2>
       <div class="tips">
         <p>${pic("cut")} Ketuk tanah untuk berjalan. Bersihkan rumput dengan sabit, batu dengan palu, dan pohon dengan kapak.</p>
         <p>${pic("hoe")} Cangkul tanah, pilih benih, lalu siram setiap hari. Gunakan sabit saat tanaman matang.</p>
         <p>${pic("moon")} Ketuk jam untuk tidur dan memulihkan tenaga. Progres tersimpan di peramban ini.</p>
       </div>${backButton}</div>`,
        home,
      );
    }
    function home() {
      screen(`<div id="title-view">
       <h1 tabindex="-1" aria-label="Kebun Kenanga"><canvas width="250" height="96" aria-hidden="true"></canvas></h1>
       <div class="start-menu">
        ${valid.length ? `<button id="resume" class="start-primary">${pic("house")}Lanjutkan</button>` : ""}
        <button id="new-game" class="${valid.length ? "" : "start-primary"}">${pic("leaf")}Mulai Baru</button>
        <button id="how-to">${pic("journal")}Cara Main</button>
       </div>
       ${local ? "" : '<p class="warning">Penyimpanan tidak tersedia. Progres hanya berlaku selama halaman terbuka.</p>'}
     </div>`);
      logo(get("h1 canvas"));
      if (valid.length)
        get("#resume").onclick = () =>
          valid.length === 1 ? play(valid[0]) : choose(false);
      get("#new-game").onclick = () => {
        const free = slots.find((s) => !s.state && !s.damaged);
        if (free) create(free);
        else choose(true);
      };
      get("#how-to").onclick = help;
    }
    home();
  });
}
