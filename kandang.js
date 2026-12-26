import {
  livestock,
  owned,
  slots,
  ranchPrice,
  purchaseRanch,
  buyAnimal,
  takeProduce,
  feed,
  yieldCount,
} from "./ternak.js";
import { pic } from "./antarmuka.js";
import { ranchPortrait } from "./seni.js";

export function ranchMenu(
  state,
  { panel, construction, save, collect, work, sleep, enter, inside },
) {
  const balance = () =>
    `<div class="market-top"><strong>${pic("coin")}${state.gold}</strong><span>${pic("bolt")}${state.energy} tenaga</span><span>${slots(state) ? owned(state) + " / " + slots(state) + " slot" : owned(state) + " ternak"}</span></div>`;
  const animalArt = (kind) => `<span class="pasture">${pic(kind)}</span>`;
  function open(note = "") {
    const capacity = slots(state);
    const pending = state.project === "barn";
    const actions = [];
    let body = balance();
    if (!capacity) {
      body += `<div class="ranch-offer"><canvas id="ranch-art"></canvas><div><b>Peternakan Kenanga</b><p>Kandang besar 9 × 7 petak dengan 4 slot. Bisa diperluas hingga 8 slot. Hewan dijual terpisah.</p><strong>Lokasi permanen</strong></div></div>`;
      if (pending) {
        body += '<div class="ribbon">Kandang selesai besok pagi</div>';
        actions.push(["Istirahat", sleep]);
      } else {
        actions.push([
          "Beli peternakan · " + ranchPrice + " koin",
          confirmRanch,
        ]);
        actions.push(["Bangun dengan bahan", () => construction("barn")]);
      }
    }
    const size = capacity || owned(state);
    if (size) {
      body += `<div class="stock-heading">${capacity ? "Kandang tingkat " + state.barn : "Padang ternak"}<span>${capacity ? "Permanen" : "Ternak lama"}</span></div><div class="pens">`;
      for (let i = 0; i < size; i++) {
        const a = state.herd[i];
        const info = a && livestock[a.kind];
        const tag = "Slot " + (i + 1);
        const markup =
          `<small>${tag}</small>` +
          (a
            ? `${animalArt(a.kind)}<b>${info.name}</b><em>${a.outside ? "Di padang" : a.last === state.day ? "Sudah dirawat" : pic(info.item) + " " + yieldCount(state, a.kind) + " " + info.product}</em>`
            : '<span class="pasture vacant"></span><b>Kosong</b><em>Beli hewan</em>');
        body += '<i data-action="' + actions.length + '"></i>';
        actions.push([
          tag + " · " + (a ? info.name : "Beli hewan"),
          () => (a ? details(i) : shop(i)),
          markup,
        ]);
      }
      body += "</div>";
    }
    if (note) body += '<div class="ribbon">' + note + "</div>";
    if (capacity) {
      if (!inside()) actions.push(["Masuk kandang", enter]);
      const free = Array.from({ length: capacity }, (_, i) => i).find(
        (i) => !state.herd[i],
      );
      if (free != null) actions.push(["Beli hewan", () => shop(free)]);
      else if (!note) body += "<p>Semua slot terisi.</p>";
      if (state.barn === 1)
        actions.push([
          pending ? "Perluasan selesai besok" : "Perluas kandang",
          () => construction("barn"),
        ]);
    }
    panel("Peternakan", body, actions, { kind: "ranch" });
    const art = document.querySelector("#ranch-art");
    if (art) ranchPortrait(art);
  }
  function confirmRanch() {
    panel(
      "Beli peternakan",
      balance() +
        `<div class="sheet"><b>Padang timur · ${ranchPrice} koin</b>Kandang langsung siap di sebelah timur rumah. Lokasi ini permanen dan tidak bisa dipindah atau dibongkar. ${owned(state) ? "Ternak lama otomatis menempati slot." : "Keempat slot awal kosong."}</div>`,
      [
        [
          "Beli sekarang",
          () => {
            const error = purchaseRanch(state);
            if (!error) save();
            open(error || "Peternakan siap · Pilih slot untuk membeli hewan");
          },
        ],
        ["Batal", () => open()],
      ],
    );
  }
  function shop(index) {
    let body =
      balance() +
      `<div class="stock-heading">Ternak Bima<span>Slot ${index + 1}</span></div><div class="stock-list">`;
    const actions = [];
    for (const [kind, info] of Object.entries(livestock)) {
      body += '<i data-action="' + actions.length + '"></i>';
      actions.push([
        "Pilih " + info.name,
        () => confirmAnimal(kind, index),
        `${animalArt(kind)}<b>${info.name}</b><span>${pic(info.item)}${yieldCount(state, kind)} ${info.product} / hari</span><strong>${pic("coin")}${info.price}</strong>`,
      ]);
    }
    panel(
      "Beli hewan",
      body + "</div>",
      [...actions, ["Kembali ke kandang", () => open()]],
      { kind: "ranch" },
    );
  }
  function confirmAnimal(kind, index) {
    const info = livestock[kind];
    const enough = state.gold >= info.price;
    const actions = [];
    if (enough)
      actions.push([
        "Beli " + info.name,
        () => {
          const error = buyAnimal(state, kind, index);
          if (!error) save();
          open(error || info.name + " menempati slot " + (index + 1));
        },
      ]);
    panel(
      "Slot " + (index + 1),
      balance() +
        `<div class="animal-info">${animalArt(kind)}<b>${info.name} · ${info.price} koin</b><p>${yieldCount(state, kind)} ${info.product} per hari · 1 tenaga untuk merawat</p></div>` +
        (enough ? "" : '<div class="ribbon">Koin belum cukup</div>'),
      [...actions, ["Kembali", () => shop(index)]],
    );
  }
  function details(index) {
    const a = state.herd[index],
      info = livestock[a.kind];
    const actions = [];
    if (a.last !== state.day)
      actions.push([
        state.energy ? "Rawat · 1 tenaga" : "Istirahat",
        () => {
          if (!state.energy) return sleep();
          let note;
          work(() => {
            if (a.fed !== state.day && !feed(state, index)) {
              note = "Jerami habis · Masuk kandang untuk melepas ternak";
              return;
            }
            const goods = takeProduce(state, index);
            if (goods)
              return (note = collect(...goods, a.petted === state.day));
          });
          open(note);
        },
      ]);
    if (state.barn && !inside()) actions.push(["Masuk kandang", enter]);
    actions.push(["Kembali ke kandang", () => open()]);
    panel(
      info.name + " · " + (index + 1),
      balance() +
        `<div class="animal-info">${animalArt(a.kind)}<b>${yieldCount(state, a.kind)} ${info.product} per hari</b><p>${a.outside ? "Di padang" : "Di kandang"} · ${a.fed === state.day ? "Kenyang" : "Lapar"} · ${a.bond || 0}/5 ♥</p><p>${a.last === state.day ? "Sudah dirawat. Kembali besok untuk mengambil hasilnya." : a.fed === state.day ? "Rawat untuk mengambil hasilnya." : "Rawat memakai 1 jerami dan mengambil hasilnya."}</p></div>`,
      actions,
    );
  }
  return open;
}
