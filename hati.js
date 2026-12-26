import { pic, face, hearts } from "./antarmuka.js";
import { residents, capacity } from "./kampung.js";
import { named } from "./barang.js";
import { put } from "./ekonomi.js";
import { date } from "./musim.js";
import { playFx } from "./suara.js";
import { chapters } from "./cerita-hati.js";
import { bondScene } from "./seni-ikatan.js";
import {
  allowed,
  atHome,
  birthday,
  birthdays,
  commitBond,
  familyDay,
  grown,
  nextStep,
  rings,
  status,
  venues,
} from "./hubungan.js";

const escapeText = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const tripLines = [
  "Ada kelopak di rambutmu. Tunggu, aku ambilkan... Boleh kusimpan di halaman buku harianku?",
  "Kalau kita duduk sampai matahari tenggelam, bayangan kita di air akan bertemu.",
  "Tulis satu harapan di lampion ini. Harapanku? Semoga besok kita masih tertawa seperti tadi.",
];
function valueForChild(s) {
  const kid = s.bond.child;
  return (
    kid.name +
    " · " +
    [
      "Besok main lagi, ya!",
      "Lihat, aku bisa menangkap bolanya!",
      "Nanti boleh ikut menyiram bunga?",
      "Aku mau piknik bertiga!",
    ][s.day % 4]
  );
}
export function bonds(s, { panel, save, conversation, visit }) {
  let scene;
  const dialog = document.getElementById("menu-panel");
  function frame(ms) {
    if (!scene) return;
    if (!dialog.open || !scene.canvas.isConnected) {
      scene = null;
      return;
    }
    const { canvas, i, kind, place, start } = scene;
    bondScene(
      canvas.getContext("2d"),
      s,
      i,
      kind,
      place,
      Math.max(0, (ms - start) / 1000),
      scene.ring,
    );
  }
  function directory() {
    const row = (r, i) => {
      const f = s.friends[i],
        today = birthday(s.day, i);
      return (
        '<button class="bond-row" data-resident="' +
        i +
        '" aria-label="Temui ' +
        r.name +
        '">' +
        face(i) +
        "<span><strong>" +
        r.name +
        " · " +
        status(s, i) +
        "</strong>" +
        hearts(f.points) +
        "<small>" +
        pic(named[r.gift].id) +
        r.gift +
        " · " +
        (today ? "Ulang tahun hari ini" : date(birthdays[i])) +
        "</small><small>" +
        (f.talk === s.day ? "Sudah ngobrol" : "Belum ngobrol") +
        " · " +
        (f.gift === s.day ? "Sudah diberi hadiah" : "Belum ada hadiah") +
        "</small></span></button>"
      );
    };
    panel(
      "Warga Kenanga",
      '<div class="ribbon">Pilih warga untuk menemuinya</div><div class="bond-grid">' +
        residents.map(row).join("") +
        "</div>",
      s.bond?.married ? [["Keluarga", family]] : [],
      { kind: "bond-book" },
    );
    for (const el of dialog.querySelectorAll("[data-resident]"))
      el.onclick = () => {
        dialog.close();
        visit(Number(el.dataset.resident));
      };
  }
  function card(i) {
    const f = s.friends[i],
      r = residents[i];
    return (
      '<div class="bond-card">' +
      face(i) +
      "<div><strong>" +
      r.name +
      " · " +
      status(s, i) +
      "</strong>" +
      hearts(f.points) +
      "<small>" +
      pic(named[r.gift].id) +
      "Favorit · " +
      r.gift +
      "</small><small>" +
      pic("date") +
      "Ulang tahun · " +
      (birthday(s.day, i) ? "Hari ini" : date(birthdays[i])) +
      "</small></div></div>"
    );
  }
  function profile(i, message = "") {
    const r = residents[i],
      f = s.friends[i],
      b = s.bond,
      story = chapters[i];
    const actions = [];
    const can = (k) => allowed(s, i, k);
    function add(label, fn, icon = "heart") {
      actions.push([label, fn, pic(icon) + label]);
    }
    if (can("birthday"))
      add("Rayakan ulang tahun", () =>
        show(
          i,
          "birthday",
          0,
          "Selamat ulang tahun!",
          [
            "Kamu ingat! Aku ingin membuat satu permintaan sebelum meniup lilinnya.",
            "Kalau boleh memilih, tahun depan aku ingin merayakannya lagi bersamamu.",
          ],
          "Tiup lilin bersama",
        ),
      );
    if (can("memory"))
      add(
        "Cerita · " + story.title,
        () =>
          show(
            i,
            "memory",
            story.place,
            story.title,
            [story.intro, story.ask],
            story.choices,
          ),
        "journal",
      );
    if (can("promise"))
      add(
        "Cerita · Kenangan kita",
        () =>
          show(
            i,
            "promise",
            story.place,
            "Kenangan kita",
            [story.echoes[f.memory], story.trust],
            "Simpan kenangan",
          ),
        "journal",
      );
    if (can("court"))
      add("Ungkapkan perasaan", () =>
        show(
          i,
          "court",
          1,
          "Sepucuk surat",
          [
            "Aku juga menunggu saat kita bertemu. Kamu mau jadi pacarku?",
            "Kita akan berpacaran hanya dengan satu sama lain. Bagaimana?",
          ],
          "Mulai berpacaran",
        ),
      );
    if (can("date")) add("Ajak kencan", () => dates(i), "tulip");
    if (can("propose"))
      add("Lamar " + r.name, () => proposal(i), "cincin-rubi");
    if (can("wedding"))
      add("Hadiri pernikahan", () => wedding(i), "cincin-rubi");
    if (b?.i === i && b.married) add("Keluarga", family, "house");
    if (can("part"))
      add(
        "Bicarakan perpisahan",
        () =>
          panel(
            "Tetap berteman?",
            "Kalian akan kembali bersahabat. Hati dan cerita pribadi tetap tersimpan. Progres kencan akan diulang.",
            [
              ["Kembali", () => profile(i)],
              ["Akhiri hubungan", () => finish(i, "part")],
            ],
          ),
        "chat",
      );
    if (!s.atHome || atHome(s, i))
      add("Kembali mengobrol", () => conversation(i), "chat");
    const details =
      b?.i === i
        ? '<div class="bond-details">Sejak hari ' +
          b.since +
          " · " +
          b.dates +
          " kencan" +
          (b.lastDate === s.day
            ? " · Sudah berkencan hari ini"
            : s.hour > 20
              ? " · Kencan lagi besok"
              : "") +
          "</div>"
        : "";
    panel(
      "Cerita & hati",
      card(i) +
        details +
        '<div class="ribbon">' +
        nextStep(s, i) +
        "</div>" +
        (message
          ? '<p class="bond-note">' + escapeText(message) + "</p>"
          : "") +
        (f.memory != null
          ? '<small class="memory-note">' +
            story.title +
            " · " +
            story.choices[f.memory] +
            "</small>"
          : "") +
        (birthday(s.day, i)
          ? "<small>Hadiah hari ini memberi 2 hati tambahan.</small>"
          : ""),
      actions,
      { kind: "bond-profile" },
    );
  }
  function dates(i) {
    panel(
      "Pilih lokasi",
      '<div class="ribbon">1 jam · +2 hati · Sekali sehari</div>' + card(i),
      venues.map((v, k) => [
        v,
        () =>
          show(
            i,
            "date",
            k,
            v,
            [chapters[i].date, tripLines[k]],
            "Selesaikan kencan",
            k,
          ),
      ]),
      { kind: "bond-profile", icons: ["tulip", "fish", "lamp"] },
    );
  }
  function proposal(i) {
    const actions = rings.map((name) => {
      const x = named[name],
        have = s.bag[name]?.n || 0;
      if (have)
        return [
          "Lamar dengan " + name,
          () =>
            show(
              i,
              "propose",
              2,
              "Di bawah lampion",
              [
                "Kamu benar-benar ingin menua bersamaku?",
                "Ya, aku mau! Kita bisa mengundang warga mulai besok. Cincin ini akan kupakai setiap hari.",
              ],
              "Berikan cincin",
              name,
            ),
        ];
      return [
        "Beli " + name + " · " + x.sell * 2,
        () => {
          if (s.gold < x.sell * 2)
            return profile(
              i,
              "Koin belum cukup. Kamu juga bisa membuat cincin lewat buku resep.",
            );
          s.gold -= x.sell * 2;
          put(s, x);
          save();
          proposal(i);
        },
      ];
    });
    panel(
      "Cincin lamaran",
      card(i) +
        '<p>Siapkan satu cincin dari tas atau beli di sini. Lamaran mengikat pilihan pasangan. Setelah bertunangan, upacara tersedia mulai besok.</p><div class="ribbon">' +
        s.gold +
        " koin</div>",
      [...actions, ["Kembali", () => profile(i)]],
      {
        kind: "bond-profile",
        icons: ["cincin-kecubung", "cincin-rubi", "chat"],
      },
    );
  }
  function wedding(i) {
    show(
      i,
      "wedding",
      0,
      "Pernikahan di Kenanga",
      [
        chapters[i].vow,
        "Di depan teman-teman kita, aku memilihmu. Maukah kamu berbagi rumah dan hari-harimu denganku?",
      ],
      "Ya, menikah",
    );
  }
  function show(i, kind, place, title, lines, final, value) {
    const start = performance.now();
    function page(k) {
      const last = k === lines.length - 1;
      const actions = last
        ? Array.isArray(final)
          ? final.map((label, n) => [label, () => finish(i, kind, n)])
          : [[final, () => finish(i, kind, value)]]
        : [["Lanjut", () => page(k + 1)]];
      panel(
        title,
        '<canvas id="bond-stage" width="384" height="172" aria-label="' +
          title +
          '"></canvas><div class="bond-dialogue">' +
          face(i) +
          "<div><strong>" +
          residents[i].name +
          "</strong> <small>" +
          (k + 1) +
          " / " +
          lines.length +
          "</small><div>" +
          escapeText(lines[k]) +
          "</div></div></div>",
        actions,
        { kind: "bond-story" },
      );
      scene = {
        canvas: document.getElementById("bond-stage"),
        i,
        kind,
        place,
        start,
        ring: named[value]?.id,
      };
      frame(performance.now());
      if (k === 0) playFx("reward", 0, 0.35);
    }
    page(0);
  }
  function finish(i, kind, value) {
    if (!commitBond(s, i, kind, value))
      return profile(i, "Syarat belum terpenuhi.");
    save();
    playFx("reward", 0, 0.72);
    if (["wedding", "adopt", "meal", "play"].includes(kind))
      return family(
        {
          wedding:
            "Kalian menikah! Pasanganmu akan pulang ke rumah setelah bekerja.",
          adopt: "Selamat datang di rumah, " + value + "!",
          meal: "Makan bersama · Tenaga pulih hingga 4 poin.",
          play: grown(s) ? valueForChild(s) : "Si kecil tertidur di pelukanmu.",
        }[kind],
      );
    profile(
      i,
      {
        birthday: "Lilin padam. Semoga doanya terkabul!",
        memory: "Pilihanmu akan diingat. Lanjutkan cerita di 8 hati.",
        promise: "Kenangan kalian tersimpan.",
        court: "Sekarang kalian berpacaran. Pilih tempat untuk kencan pertama.",
        date: "Kencan di " + venues[value] + " selesai. Satu jam berlalu.",
        propose:
          "Lamaran diterima! Temui pasanganmu mulai besok untuk menggelar upacara.",
        part: "Kalian sepakat untuk tetap berteman.",
      }[kind],
    );
  }
  function naming(i) {
    panel(
      "Nama anak",
      '<label class="child-label">Pilih nama untuk anak yang akan kalian adopsi<input id="child-name" autocomplete="off" maxlength="16" placeholder="Nama anak"></label><small>Maksimal 16 karakter. Keputusan disimpan setelah menyambut anak.</small>',
      [
        [
          "Lanjut",
          () => {
            const name = input.value.trim();
            if (name && !/[<>]/.test(name))
              show(
                i,
                "adopt",
                0,
                "Keluarga baru",
                [
                  "Kita sudah menyiapkan tempat tidur kecil di rumah. Rasanya masih seperti mimpi.",
                  "Selamat datang, " +
                    name +
                    ". Mulai hari ini, kamu bagian dari keluarga kita.",
                ],
                "Sambut anak",
                name,
              );
            else naming(i);
          },
        ],
        ["Kembali", family],
      ],
      { kind: "bond-profile" },
    );
    const input = document.getElementById("child-name"),
      go = dialog.querySelector(".choices button");
    go.disabled = true;
    input.oninput = () =>
      (go.disabled = !input.value.trim() || /[<>]/.test(input.value));
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) go.click();
    };
    input.focus();
  }
  function family(note = "") {
    const b = s.bond;
    if (!b?.married) return directory();
    const { i, child } = b,
      r = residents[i],
      actions = [];
    const home = s.atHome && atHome(s, i);
    if (!s.atHome) actions.push(["Pulang ke rumah", () => visit(i, true)]);
    if (home) {
      actions.push(["Sapa " + r.name, () => conversation(i)]);
      if (allowed(s, i, "meal") && s.energy < capacity(s))
        actions.push(["Makan bersama", () => finish(i, "meal")]);
      if (allowed(s, i, "adopt"))
        actions.push(["Adopsi anak", () => naming(i)]);
    }
    if (s.atHome && allowed(s, i, "play"))
      actions.push([
        grown(s) ? "Ajak bermain" : "Gendong anak",
        () => finish(i, "play"),
      ]);
    const info = home
      ? "Sedang di rumah"
      : "Bersama di rumah sebelum pukul 07.00 dan mulai " +
        (i === 5 ? "20.00" : "19.00");
    panel(
      "Keluarga",
      card(i) +
        '<div class="ribbon">Menikah sejak hari ' +
        b.married +
        " · " +
        (s.day - b.married + 1) +
        " hari</div><p>" +
        info +
        "</p>" +
        (child
          ? '<div class="little-one"><strong>' +
            escapeText(child.name) +
            " · " +
            (grown(s) ? "Balita" : "Bayi") +
            "</strong>" +
            hearts(child.care) +
            "Hari ke-" +
            (s.day - child.arrived + 1) +
            (child.played === s.day
              ? " · Sudah ditemani"
              : " · Temani hari ini") +
            "</div>"
          : "<small>Adopsi bersama di rumah mulai hari " +
            (b.married + 2) +
            ".</small>") +
        (note || familyDay(s)
          ? '<p class="bond-note">' + escapeText(note || familyDay(s)) + "</p>"
          : ""),
      actions,
      { kind: "bond-profile" },
    );
  }
  return { directory, profile, family, frame };
}
