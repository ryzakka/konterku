import { bonds } from "./hati.js";
import { chapters } from "./cerita-hati.js";
import {
  birthday,
  birthdayBonus,
  birthdays,
  familyDay,
  status,
  atHome,
} from "./hubungan.js";
import {
  gain,
  quality,
  addUnits,
  gradedPrice,
  valueOfStack,
  qualities,
} from "./keahlian.js";
import { spread, multiplier } from "./perkakas.js";
import { career } from "./profil.js";
import { practice } from "./rawat.js";
import { stall } from "./lapak.js";
import { resetCare, yieldCount } from "./mutu.js";
import { nearbyAction, plotAction } from "./aksi-dekat.js";
import {
  worldClock,
  timeText,
  updateWeather,
  weatherAt,
  forecast,
} from "./cuaca.js";
import { sky, skyLabel } from "./langit.js";
import { trackingCamera } from "./kamera.js";
import { installAudio, soundPanel, mix, playFx, actorSounds } from "./suara.js";
import { createCinema } from "./santai.js";
import { createCottage, storyGreeting } from "./rumah.js";
import { startMenu, editFarmer } from "./beranda.js";
import { choppingGame } from "./ayunan.js";
import { variant, treeSize, fruitSize } from "./tebang.js";
import { fishingGame } from "./kail.js";
import { reveal } from "./gerak-desa.js";
import { village, services } from "./dusun.js";
import { currentTask, emblems, roomBlocked } from "./jadwal-desa.js";
import { explorer } from "./jelajah.js";
import { crops, byId, named, seedFor, catalog } from "./barang.js";
import {
  restore,
  plantError,
  treeReady,
  flower,
  quantity,
  fertilize,
} from "./ekonomi.js";
import { journal } from "./buku.js";
import { createBarnRoom } from "./gembala.js";
import { initLivestock, slots, owned } from "./ternak.js";
import { ranchMenu } from "./kandang.js";
import {
  farmBounds,
  villageBounds,
  home,
  forestSign,
  inPen,
  houseAt,
  apples,
  route,
  blocked,
} from "./peta.js";
import {
  pic,
  face,
  badge,
  hearts,
  resources,
  paintUI,
  windowPanel,
} from "./antarmuka.js";
import { openPack, produce } from "./tas.js";
import {
  initFarm,
  plans,
  season,
  seasonIndex,
  seasons,
  date,
  capacity,
  morning,
  residents,
  order,
  socialize,
} from "./kampung.js";
import { inPond, expand, position, fieldIndex, blocks } from "./lahan.js";
import { editor } from "./tata.js";
import { doorway, spawn } from "./bangun.js";
import { draw, icon, portrait, blueprint, setFarmer } from "./seni.js";
const $ = (s) => document.querySelector(s);
const world = $("#world"),
  ctx = world.getContext("2d"),
  dialog = $("#menu-panel");
const tools = {
  hoe: "Cangkul",
  seed: "Benih",
  water: "Siram",
  cut: "Sabit",
  axe: "Kapak",
  hammer: "Palu",
  rod: "Pancing",
  bag: "Tas",
};
installAudio();
const { key, saved, person, local } = await startMenu();
function fresh() {
  return {
    intro: 0,
    day: 1,
    hour: 7,
    energy: 20,
    gold: 120,
    bag: {},
    seed: "carrot",
    stock: { carrot: 6, corn: 3, tomato: 2 },
    plots: [],
    herd: [],
  };
}
const state = saved || fresh();
let balance = state.gold;
let persistent = local;
state.profile = person;
setFarmer(person);
expand(state);
initFarm(state);
initLivestock(state);
restore(state);
updateWeather(state);
const ranch = ranchMenu(state, {
  panel,
  construction,
  save,
  collect,
  work,
  sleep,
  inside: () => barnRoom.active,
  enter() {
    if (player.village) travel();
    visitSite("barn", () => barnRoom.show());
  },
});
const barnRoom = createBarnRoom(state, {
  panel,
  save,
  work,
  collect,
  sleep,
  ranch,
});
const player = { ...spawn };
const layout = editor(world, state, player, save, () => {
  player.focus = -1;
  hud();
});
function design(kind = "barn") {
  barnRoom.leave();
  if (player.village) travel();
  target = null;
  player.focus = -1;
  notice = "";
  layout.open(kind);
}
function visitSite(kind, action) {
  const i = state.sites?.[kind];
  const dest = i != null ? doorway(kind, i, state) : { x: 466, y: 166 };
  go(dest.x, dest.y, action);
}
let target,
  tool = "cut",
  notice,
  timer;
const activity = practice();
const journey = career(state, panel, save);
function returnHome() {
  if (player.village) travel();
  cottage.enter();
}
const social = bonds(state, {
  panel,
  save,
  conversation,
  visit(i, home) {
    if (home || atHome(state, i)) return returnHome();
    if (!player.village) travel();
    town.visit(i);
  },
});
function celebration(day) {
  const names = residents.filter((r, i) => birthday(day, i)).map((r) => r.name);
  if (names.length) return "Ulang tahun " + names.join(", ");
  if (day === state.day && state.bond?.engaged && state.bond.engaged < day)
    return "Hari pernikahan · Temui " + residents[state.bond.i].name;
  return day === state.day ? familyDay(state) : "";
}
const stallUI = stall(state, dialog, panel, save, activity, market);
function book(tab = "Katalog", focus) {
  target = null;
  if (dialog.open) dialog.close();
  if ($("#pack").open) $("#pack").close();
  journal(
    state,
    {
      save,
      say,
      ranch,
      construction,
      inventory,
      market,
      cook: stallUI.cook,
      sleep,
      travelTo: trek.travelTo,
      equip(k) {
        if (player.village) travel();
        state.seed = k;
        tool = "seed";
        notice = "";
        save();
      },
    },
    tab,
    focus,
  );
}
function save() {
  journey.sync();
  updateWeather(state);
  if (balance !== state.gold) playFx("coin", 0, 0.65);
  balance = state.gold;
  if (state.outfit && !state.bag[byId[state.outfit].name]?.n)
    state.outfit = null;
  if (state.fertilize && !state.bag["Pupuk mineral"]?.n)
    state.fertilize = false;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    persistent = false;
  }
  hud();
}
function hud() {
  $("#day span").textContent =
    "Hari " + state.day + " · " + timeText(state.hour);
  $("#sky span").textContent = skyLabel(
    state.hour,
    weatherAt(state.day, state.hour),
  );
  $("#calendar span").textContent = date(state.day);
  $("#calendar").classList.toggle("special-day", !!celebration(state.day));
  const max = capacity(state);
  const gauge = $("#energy .gauge");
  gauge.setAttribute("aria-valuemax", max);
  gauge.setAttribute("aria-valuenow", state.energy);
  gauge.firstElementChild.style.width = (state.energy / max) * 100 + "%";
  gauge.classList.toggle("low", state.energy <= max / 4);
  $("#energy span").textContent = state.energy + "/" + max;
  $("#money span").textContent = state.gold.toLocaleString("id-ID");
  icon(
    $("#day canvas"),
    state.rain
      ? seasonIndex(state.day) === 3
        ? "snow"
        : "rain"
      : state.hour >= 17
        ? "moon"
        : "sun",
  );
  $("output").textContent =
    notice ||
    (player.village ? town.hint() : "") ||
    (tool === "seed"
      ? crops[state.seed][0] + " × " + state.stock[state.seed]
      : tools[tool]) +
      " · " +
      {
        hoe: "Ketuk tanah kosong",
        seed: "Ketuk petak · E untuk bonus",
        water: "Ketuk tanaman · E untuk bonus",
        cut: "Panen atau potong rumput",
        axe: "Ketuk pohon · ayun di zona hijau",
        hammer: "Pecahkan batu",
        rod: "Ketuk kolam",
      }[tool];
  for (const b of document.querySelectorAll("nav button"))
    b.setAttribute("aria-pressed", b.id === tool);
}
function say(text) {
  notice = text;
  hud();
  clearTimeout(timer);
  timer = setTimeout(() => {
    notice = "";
    hud();
  }, 2400);
}
function panel(title, body, actions = [], options) {
  target = null;
  windowPanel(dialog, title, body, actions, options);
}
$("#close").onclick = () => dialog.close();
function calendar() {
  const current = season(state.day);
  panel(
    "Kalender",
    `<div class="ribbon">Tahun ${Math.floor((state.day - 1) / 28) + 1} · Hari ${state.day} · ${weatherAt(state.day, state.hour)}</div>
 <div class="week">${Array.from({ length: 7 }, (_, i) => `<b class="${i === (state.day - 1) % 7 ? "now" : ""}">${i + 1}</b>`).join("")}</div>
 <div class="season-list">${seasons.map((s) => `<div class="season-row ${s === current ? "now" : ""}">${pic(produce[s.bonus])}<b>${s.name}</b><span>${s.bonus} +25%</span></div>`).join("")}
 </div><div class="birth-list">${residents
   .map((r, i) => ({ r, i, day: birthdays[i] }))
   .sort((a, b) => a.day - b.day)
   .map(
     ({ r, i, day }) =>
       '<div class="' +
       (birthday(state.day, i) ? "today" : "") +
       '">' +
       face(i) +
       "<span>" +
       r.name +
       "<small>" +
       date(day) +
       "</small></span></div>",
   )
   .join("")}</div>
 <small>Ulang tahun · Hadiah memberi 2 hati ekstra. Musim berganti tiap 7 hari.</small>`,
    [
      ["Istirahat", sleep],
      ["Relasi warga", friends],
    ],
    { kind: "birthday-calendar", icons: ["moon", "heart"] },
  );
}
function construction(id) {
  const m = state.materials;
  const supplies = resources(state.gold, m.Kayu, m.Batu, m.Serat);
  if (state.project)
    return panel(
      "Sedang dibangun",
      supplies +
        plans[state.project][state[state.project]][0] +
        " selesai besok pagi.",
      [
        ["Tata lahan", () => design("path")],
        ["Istirahat", sleep],
      ],
    );
  if (id) {
    const [title, gold, wood, rock, fiber, benefit] = plans[id][state[id]];
    return panel(
      title,
      supplies +
        `<div class="sheet"><b>Biaya pembangunan</b>${resources(gold, wood, rock, fiber)}${benefit}. Selesai besok pagi.${id === "barn" && !state.barn ? " Lokasi permanen, tidak bisa dipindah. Pilih lokasi sendiri atau pesan di padang timur. Hewan dijual terpisah." : ""}</div>`,
      [
        ...(id === "barn" && !state.barn
          ? [["Pilih lokasi di lahan", () => design("barn")]]
          : []),
        [
          "Pesan pembangunan",
          () => {
            if (!order(state, id)) return say("Koin atau bahan belum cukup");
            save();
            say("Proyek dimulai • Selesai besok");
          },
        ],
        ["Kembali", () => construction()],
      ],
    );
  }
  const actions = [
    ["Tata lahan", () => design(state.barn ? "shed" : "barn")],
    ["Peternakan", () => ranch()],
    ["Alat produksi", () => book("Bengkel")],
    ["Upgrade alat", journey.smith],
  ];
  let body = supplies;
  for (const k of ["barn", "home"]) {
    const plan = plans[k][state[k]];
    body += `<div class="sheet"><b>${k === "barn" ? "Kandang" : "Rumah"} · ${state[k]}/2</b>${plan ? plan[5] + resources(...plan.slice(1, 5)) : "Sudah maksimal"}</div>`;
    if (plan) actions.push([plan[0], () => construction(k)]);
  }
  panel("Bengkel Rafi", body, actions, {
    kind: "workshop",
    icons: actions.map(([label]) =>
      label === "Peternakan"
        ? "cow"
        : label === "Tata lahan"
          ? "hammer"
          : label.includes("kandang")
            ? "hen"
            : "house",
    ),
  });
}
function travel() {
  aimed = -1;
  pickNext = false;
  target = null;
  player.effect = null;
  player.village = !player.village;
  player.back = false;
  player.x = player.village ? 240 : spawn.x;
  player.y = player.village ? 208 : spawn.y;
  player.focus = -1;
  $("#travel span").textContent = player.village ? "Kebun" : "Desa";
  $("nav").hidden = player.village;
  $("#villagers").hidden = !player.village;
  notice = "";
  town.reset();
}
function conversation(i, response) {
  const r = residents[i],
    f = state.friends[i];
  const actions = [];
  function interact(kind) {
    const result = socialize(state, i, kind);
    if (result) {
      save();
      player.greeted = true;
    }
    conversation(
      i,
      !result
        ? "Belum ada " + r.gift + " di tas."
        : kind === "gift"
          ? chapters[i].gift +
            (result.startsWith("Teman dekat") ? " " + result : "")
          : result,
    );
  }
  if (f.talk !== state.day)
    actions.push(["Mengobrol +1 ♥", () => interact("talk")]);
  if (f.gift !== state.day)
    actions.push([
      "Beri " +
        r.gift +
        " +" +
        (2 + birthdayBonus(state, i)) +
        " ♥ (" +
        (state.bag[r.gift]?.n || 0) +
        " di tas)",
      () => interact("gift"),
    ]);
  actions.push(["Cerita & hati", () => social.profile(i)]);
  if (
    f.gift !== state.day &&
    catalog.some((x) => flower(x) && quantity(state, x))
  )
    actions.push(["Beri bunga", () => book("Hadiah", i)]);
  const available = town.canServe(i);
  if (!cottage.active)
    actions.push(
      available
        ? [services[i], () => town.service(i)]
        : ["Jadwal", () => town.timetable(i)],
    );
  const task = currentTask(state, i);
  function greeting() {
    if (task.action === "Tidur")
      return "Sudah larut. Kita lanjutkan besok pagi, ya?";
    if (birthday(state.day, i))
      return f.wish === state.day
        ? "Terima kasih sudah merayakan ulang tahunku!"
        : "Hari ini ulang tahunku! Temani aku meniup lilin, ya?";
    if (state.bond?.i !== i)
      return storyGreeting(state, i) || (f.points >= 5 ? r.friend : r.hello);
    if (state.bond.engaged)
      return "Aku sudah memberi tahu teman-teman kita. Kapan kita mengucapkan janji?";
    if (!state.bond.married) return chapters[i].date;
    if (cottage.active) return chapters[i].home;
    return "Nanti ceritakan harimu di rumah, ya. Aku suka mendengar kabar dari kebun.";
  }
  const message = response || greeting();
  const icons = actions.map(([label], k) =>
    label === "Cerita & hati"
      ? "heart"
      : !cottage.active && k === actions.length - 1
        ? available
          ? emblems[i]
          : "date"
        : label.startsWith("Beri")
          ? label === "Beri bunga"
            ? "tulip"
            : produce[r.gift]
          : "chat",
  );
  panel(
    r.name,
    `<div class="speech">
 <div class="speaker">${face(i)}<span>${r.job}</span></div>
 <div class="words"><div class="tip">${task.action} · ${task.place}</div>${hearts(f.points)}<div class="line">${message}</div>
 ${i === 1 ? `<div class="tip">${pic(produce[season(state.day).bonus])}${season(state.day).bonus} laku 25% lebih mahal.</div>` : ""}
 </div></div>
 <div class="hint">${status(state, i)} · ${f.points}/10 · ${birthday(state.day, i) ? "Ulang tahun hari ini" : "Favorit · " + r.gift}</div>`,
    actions,
    { kind: "talk", icons },
  );
}
$("#build").onclick = () => construction();
$("#calendar").onclick = calendar;
$("#travel").onclick = travel;
const town = village(state, player, {
  smith: journey.smith,
  returnHome,
  panel,
  go,
  save,
  say,
  conversation,
  market,
  ranch,
  construction,
  book,
  stop() {
    target = null;
  },
  hud,
  resize,
});

function friends() {
  social.directory();
}
function farmStatus() {
  const m = state.materials;
  const open = state.plots.filter((p) => !p.block).length;
  panel(
    "Kebunku",
    `<div class="sheet">Rumah · Renovasi ${state.home}/2<br>Kandang ${state.barn}/2 · ${owned(state)} ternak · ${slots(state)} slot<br>${open}/${state.plots.length} petak bersih<br>${state.plots.filter((p) => p.tilled).length} dicangkul<br>${state.irrigation ? "Irigasi aktif" : "Siram manual"}</div>
 <p>Di tas · ${m.Kayu} kayu · ${m.Batu} batu · ${m.Serat} serat</p>`,
    [
      ...(!state.irrigation
        ? [
            [
              "Buat irigasi • 4 kayu, 2 batu, 2 serat",
              () => {
                if (m.Kayu < 4 || m.Batu < 2 || m.Serat < 2)
                  return say("Bahan belum cukup");
                m.Kayu -= 4;
                m.Batu -= 2;
                m.Serat -= 2;
                state.irrigation = true;
                for (const p of state.plots) p.wet = true;
                save();
                say("Irigasi aktif • Disiram setiap pagi");
              },
            ],
          ]
        : []),
      ["Bengkel & pembangunan", () => construction()],
      ["Kembali ke tas", inventory],
    ],
  );
}
function inventory(warehouse = false) {
  target = null;
  openPack({
    warehouse,
    state,
    crops,
    tools,
    active: tool,
    inVillage: player.village,
    save,
    salePrice,
    equip(item) {
      if (item.seed) {
        state.seed = item.key;
        tool = "seed";
        notice = "";
        save();
      } else select(item.id);
    },
    book,
    shortcuts: [
      ["shop", "Pasar", market],
      ["water", "Kebunku", farmStatus],
      ["hammer", "Bengkel", () => construction()],
      ["date", "Kalender", calendar],
      ["heart", "Warga", friends],
    ],
  });
}
function salePrice(name, price) {
  return Math.round(price * (name === season(state.day).bonus ? 1.25 : 1));
}
function market() {
  const bonus = season(state.day).bonus;
  const goods = Object.entries(state.bag);
  const value = ([name, item]) =>
    valueOfStack(item, salePrice(name, item.price));
  const total = goods.reduce((sum, entry) => sum + value(entry), 0);
  const actions = [];
  if (total)
    actions.push([
      "Jual semua +" + total,
      () => {
        state.gold += total;
        state.bag = {};
        save();
        say("Terjual! +" + total + " koin");
      },
    ]);
  const seeds = Object.entries(crops)
    .filter(([id]) => byId[id].legacy)
    .map(([id, [name, days, cost]]) => {
      const index = actions.length;
      actions.push([
        "Beli benih " + name + " • " + cost + " koin",
        () => {
          if (state.gold < cost) return say("Koin belum cukup");
          state.gold -= cost;
          state.stock[id]++;
          state.seed = id;
          tool = "seed";
          save();
          say("Benih " + name + " dipilih");
        },
        `${pic("seed-" + id)}<span>${name}<em>Stok ${state.stock[id]} · ${days} hari</em></span><b>${pic("coin")}${cost}</b>`,
      ]);
      return `<i data-action="${index}"></i>`;
    })
    .join("");
  actions.push(
    ["Pesanan warga", stallUI.board, pic("journal") + "Pesanan warga"],
    ["Masak sendiri", stallUI.kitchen, pic("dapur") + "Masak sendiri"],
    ["Peternakan", () => ranch()],
    ["Benih musim & buah", () => book("Pasar")],
  );
  const rows = goods
    .map(([name, item]) => {
      const key = actions.length;
      actions.push([
        "Pilih jumlah " + name,
        () => stallUI.sell(named[name]),
        `<div class="sale-row">${pic(produce[name])}<span>${name} × ${item.n} ${badge(item)}</span><b>${value([name, item])} koin</b></div>`,
      ]);
      return `<i data-action="${key}"></i>`;
    })
    .join("");
  panel(
    "Pasar Kenanga",
    `
 <div class="market-top"><strong>${pic("coin")}${state.gold.toLocaleString("id-ID")}</strong><span>${pic(produce[bonus])}${bonus} +25%</span></div>
 <div class="trade">
 <div class="selling"><h3>${pic("bag")} Jual hasil</h3>${total ? "<small>Ketuk hasil untuk memilih jumlah.</small>" : ""}
 ${rows || `<div class="empty">${pic("chest")}Belum ada hasil di tas.</div>`}
 ${total ? '<i data-action="0"></i>' : ""}</div>
 <div class="buying"><h3>${pic("seed")} Beli benih</h3>${seeds}</div>
 </div>`,
    actions,
    { kind: "market" },
  );
}
function sleep() {
  panel(
    "Istirahat",
    `<div class="rest">${pic("moon")}<div>Tanaman yang disiram akan tumbuh satu tahap. Tenaga pulih saat pagi.</div></div><div class="ribbon">Besok · ${date(state.day + 1)}</div>`,
    [
      [
        "Tidur sampai besok",
        () => {
          barnRoom.leave();
          aimed = -1;
          pickNext = false;
          const built = morning(state);
          playFx("reward", 0.12, 0.6);
          if (cottage.active) cottage.wake();
          player.effect = null;
          if (player.village) travel();
          player.x = home.x - 19;
          player.y = home.y + 36;
          save();
          say(
            celebration(state.day) ||
              (built
                ? (built === "barn" ? "Kandang" : "Rumah") + " selesai!"
                : date(state.day) + " · " + weatherAt(state.day, state.hour)),
          );
        },
      ],
    ],
  );
}
function go(x, y, action, obstacle = -1) {
  aimed = -1;
  pickNext = false;
  player.effect = null;
  const waypoints = route(player, x, y, state.plots, obstacle);
  if (!waypoints) {
    target = null;
    return say("Buka jalan dari tepi lahan dulu");
  }
  function next() {
    const point = waypoints.shift();
    player.left = point.x < player.x;
    player.back = !!player.village && point.y < player.y;
    target = { ...point, action: waypoints.length ? next : action };
  }
  next();
}
function overview() {
  const left = -321,
    top = -115;
  panel(
    "Peta lahan",
    `<canvas id="atlas" width="1550" height="1300" aria-label="Peta kebun"></canvas>
 <p>${state.plots.filter((p) => !p.block).length} dari ${state.plots.length} petak bersih · Ketuk peta untuk berjalan.</p>`,
    [["Ke ladang", () => go(218, 196)]],
    { kind: "map" },
  );
  const map = $("#atlas"),
    pen = map.getContext("2d");
  pen.translate(-left, -top);
  draw(pen, state, { ...player, focus: -1 }, performance.now() / 1000, null);
  pen.lineWidth = 7;
  pen.strokeStyle = "#60283c";
  pen.beginPath();
  pen.arc(player.x, player.y - 17, 32, 0, 2 * Math.PI);
  pen.stroke();
  pen.strokeStyle = "#fff2a4";
  pen.lineWidth = 4;
  pen.stroke();
  map.onclick = (e) => {
    const rect = map.getBoundingClientRect();
    const x = left + ((e.clientX - rect.left) * map.width) / rect.width,
      y = top + ((e.clientY - rect.top) * map.height) / rect.height;
    dialog.close();
    go(
      clamp(x, farmBounds.left, farmBounds.right),
      clamp(y, farmBounds.top, farmBounds.bottom),
    );
  };
}
function homeScreen() {
  if (!persistent) return say("Simpanan tidak tersedia · tetap di kebun");
  save();
  if (persistent) location.reload();
}
function customize() {
  editFarmer(state.profile, (p) => {
    state.profile = p;
    setFarmer(p);
    portrait($("#avatar"));
    save();
    say("Petani " + p.name + " · Kebun " + p.farm);
  });
}
function audioMenu() {
  soundPanel(panel, dialog, state.day);
}
function menu() {
  if (player.village)
    return panel("Desa Kenanga", "Kunjungi warga atau kembali ke kebun.", [
      ["Kembali ke kebun", travel],
      ["Profil petani", journey.profile],
      ["Peta desa", town.atlas],
      ["Jadwal warga", town.directory],
      ["Relasi warga", friends],
      ...(state.bond?.married ? [["Keluarga", social.family]] : []),
      ["Tas", inventory],
      ["Tidur", sleep],
      ["Beranda", homeScreen],
      ["Pengaturan suara", audioMenu],
    ]);
  panel(
    "Kebun " + state.profile.farm,
    '<div class="save-info"><span></span><p>' +
      (persistent
        ? "Tersimpan otomatis di perangkat ini."
        : "Penyimpanan lokal tidak tersedia.") +
      '</p><a href="klasik.html">Mainkan Konterku klasik</a></div>',
    [
      ["Peta lahan", overview],
      ["Ke kandang", () => visitSite("barn", () => ranch())],
      ["Ke kolam", () => go(378, 300)],
      ["Lahan depan rumah", () => go(153, 287)],
      ["Rumah", () => go(home.x - 19, home.y + 36, cottage.enter)],
      ["Kebun apel", () => go(-211, 183)],
      ["Tas & milikku", inventory],
      ["Tidur", sleep],
      ["Buku kebun", () => book()],
      ["Profil petani", journey.profile],
      ["Ubah Petani", customize],
      ["Beranda", homeScreen],
      ["Mode Santai", cinema.open],
      ["Pengaturan suara", audioMenu],
      ["Relasi warga", friends],
      ...(state.bond?.married ? [["Keluarga", social.family]] : []),
      ...(state.sites?.shed != null
        ? [["Ke gudang", () => visitSite("shed", () => inventory(true))]]
        : []),
    ],
    {
      kind: "directory",
      icons: [
        "leaf",
        "hen",
        "rod",
        "hoe",
        "house",
        "leaf",
        "bag",
        "moon",
        "leaf",
        "carrot",
        "heart",
        "house",
        "moon",
        "leaf",
        "heart",
        ...(state.bond?.married ? ["house"] : []),
        "chest",
      ],
    },
  );
  dialog.querySelector(".save-info span").textContent =
    "Petani " + state.profile.name;
  if (state.letter === "active" || state.letter === "ready")
    dialog
      .querySelector(".save-info p")
      .append(
        state.letter === "active"
          ? " Tugas Kakek · Tanam dan siram wortel."
          : " Tugas selesai · Ambil hadiah di meja rumah.",
      );
}
$("#day").onclick = sleep;
$("#sky").onclick = () => {
  const hours = forecast(state.day);
  const next = hours.find(([h]) => h > state.hour);
  const wait = (h) => {
    state.hour = h;
    save();
    say(timeText(state.hour) + " · " + weatherAt(state.day, state.hour));
  };
  const actions = [];
  if (state.hour < 23)
    actions.push(["Tunggu 1 jam", () => wait(state.hour + 1)]);
  if (next && next[0] - state.hour > 1)
    actions.push(["Tunggu hingga " + timeText(next[0]), () => wait(next[0])]);
  panel(
    "Langit hari ini",
    '<div class="ribbon">' +
      date(state.day) +
      " · " +
      timeText(state.hour) +
      '</div><div class="outlook">' +
      hours
        .map(
          ([h, type], i) =>
            '<div class="' +
            (state.hour >= h && state.hour < (hours[i + 1]?.[0] ?? 24)
              ? "now"
              : "") +
            '">' +
            timeText(h || 6) +
            "<b>" +
            type +
            "</b></div>",
        )
        .join("") +
      "</div><small>10 detik bermain = 10 menit di Kenanga. Jam berhenti saat membuka menu atau minigame.</small>",
    actions,
  );
};
$("#menu").onclick = menu;
$("#book").onclick = () => book();
$("#money").onclick = market;
function select(id) {
  aimed = -1;
  pickNext = false;
  target = null;
  notice = "";
  if (id === "bag") return inventory();
  if (id === "seed") {
    const options = Object.entries(crops).filter(
      ([k]) => byId[k].legacy || state.stock[k] > 0,
    );
    return panel(
      "Pilih benih",
      "Stok • Lama tumbuh • Harga jual",
      [
        ...options.map(([k, [name, days, , price]]) => [
          name +
            " × " +
            state.stock[k] +
            " • " +
            days +
            " hari • " +
            salePrice(name, price) +
            " koin",
          () => {
            tool = id;
            state.seed = k;
            save();
          },
        ]),
        ["Toko benih & bibit", () => book("Pasar")],
      ],
      { icons: [...options.map(([k]) => seedFor(byId[k]).id), "shop"] },
    );
  }
  tool = id;
  hud();
}
for (const [i, [id, label]] of Object.entries(tools).entries()) {
  const b = document.createElement("button");
  b.id = id;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.innerHTML = "<small>" + (i + 1) + "</small><canvas></canvas>";
  icon(b.querySelector("canvas"), id);
  b.onclick = () => select(id);
  $("nav").append(b);
}
journey.refresh();
paintUI(document.body);
portrait($("#avatar"));
icon($("#money canvas"), "coin");
icon($("#energy canvas"), "bolt");
if (!saved) save();
say(
  persistent
    ? "Selamat datang, " + state.profile.name + "!"
    : "Penyimpanan lokal tidak tersedia.",
);
const line = fishingGame(state, save);
const axe = choppingGame(state, save);
const trek = explorer(state, {
  axe,
  line,
  save,
  book,
  stop() {
    target = null;
    if (player.village) travel();
  },
});
$("#explore").onclick = () => {
  target = null;
  trek.mainMap();
};
function collect(name, price, amount = 1, precise = false) {
  const animal = named[name].cat === "Hasil ternak";
  if (!animal) gain(state, "farm", precise ? 16 : 12);
  const grade = quality(state, animal ? "ranch" : "farm", precise);
  addUnits(state.bag, name, price, amount, grade);
  return (
    "+" +
    amount +
    " " +
    name +
    (grade ? " · " + qualities[grade] : "") +
    " • " +
    gradedPrice(salePrice(name, price), grade) * amount +
    " koin di pasar"
  );
}
function work(action, index) {
  if (!state.energy) return sleep();
  const previous = index === undefined ? null : { ...state.plots[index] };
  let result = action();
  if (!result) return;
  const extra = previous ? spread(state, tool, index) : [];
  state.energy--;
  const start = performance.now() / 1000;
  if (previous) {
    const [x, y] = position(index);
    if (previous.block === "r") gain(state, "mine", 6);
    else if (previous.block) gain(state, "farm", 2);
    else if (tool !== "cut")
      gain(state, "farm", { hoe: 4, water: 5, seed: 6 }[tool]);
    if (extra.length) result += " · " + (extra.length + 1) + " petak";
    player.effect = {
      extra,
      x: x + 13,
      y: y + 13,
      index,
      previous,
      start,
      tool,
      item: tool === "cut" ? previous.crop : undefined,
    };
  }
  state.hour += 0.5;
  const plot = state.plots[index];
  const completed =
    state.letter === "active" &&
    ((plot?.crop === "carrot" && plot.wet) ||
      extra.some(
        (i) => state.plots[i].crop === "carrot" && state.plots[i].wet,
      )) &&
    (tool === "seed" || tool === "water");
  if (completed) state.letter = "ready";
  save();
  const message = completed
    ? "Tugas selesai · Ambil hadiah di meja surat"
    : result;
  say(message);
  return message;
}
function farm(i, precise = false) {
  const p = state.plots[i];
  if (p.block) {
    const [name, required, resource, count] = blocks[p.block];
    if (tool !== required)
      return say(
        p.block === "t"
          ? "Tekan E atau Tebang pohon"
          : name + " • Gunakan " + tools[required],
      );
    if (p.block === "t") {
      axe.begin(
        treeSize(variant(i)),
        () => {
          delete p.block;
        },
        say,
      );
      return;
    }
    state.materials[resource] += count;
    if (p.block === "g") state.hay++;
    delete p.block;
    return (
      "+" +
      count +
      " " +
      resource +
      (resource === "Serat" ? " • +1 Jerami" : " • Bisa dicangkul")
    );
  }
  if (p.crop && byId[p.crop].tree) {
    if (tool === "axe") {
      panel(
        "Tebang pohon?",
        byId[p.crop].name + " akan hilang dari petak ini.",
        [
          [
            "Tebang",
            () =>
              axe.begin(
                fruitSize(state.day, p.planted),
                () => {
                  state.plots[i] = { wet: state.irrigation || state.rain };
                },
                say,
                byId[p.crop],
              ),
          ],
          ["Batal", () => {}],
        ],
      );
      return;
    }
    const x = byId[p.crop];
    if (tool === "cut" && treeReady(state, p)) {
      p.picked = state.day;
      return collect(x.name, x.sell, precise ? 2 : 1, precise);
    }
    return say(
      treeReady(state, p)
        ? "Gunakan sabit untuk memetik"
        : x.name + " · " + x.season + " · Hari 1, 4, 7",
    );
  }
  if (tool === "cut" && p.crop && p.age >= p.days) {
    const [name, , , price] = crops[p.crop];
    const amount = yieldCount(p, precise);
    resetCare(p);
    if (byId[p.crop].repeat) {
      p.age = 0;
      p.days = byId[p.crop].repeat;
    } else state.plots[i] = { wet: state.rain || state.irrigation };
    return collect(name, price, amount, precise || amount > 1);
  }
  if (!p.tilled) {
    if (tool !== "hoe") return say("Cangkul tanah ini dulu");
    p.tilled = true;
    return "Tanah siap ditanami";
  }
  if (!p.crop) {
    if (tool !== "seed") return say("Pilih benih di bilah alat");
    if (!state.stock[state.seed]) return say("Beli benih lewat tas");
    const error = plantError(state, byId[state.seed]);
    if (error) return say(error);
    if (byId[state.seed].tree) p.planted = state.day;
    state.stock[state.seed]--;
    resetCare(p);
    if (precise) p.sownWell = true;
    p.crop = state.seed;
    p.days = crops[p.crop][1];
    p.age = 0;
    return p.wet ? "Benih sudah tersiram" : "Benih ditanam • Siram sekarang";
  }
  if (p.age >= p.days) return say("Siap dipanen dengan sabit");
  if (tool === "water" && !p.wet) {
    p.wet = true;
    if (precise) p.wateredWell = true;
    return "Tersiram • Tumbuh besok";
  }
  say(
    crops[p.crop][0] +
      " • " +
      (p.days - p.age) +
      " hari • " +
      (p.wet ? "Tersiram" : "Perlu air"),
  );
}
function targetPlot(x, y) {
  const tile = fieldIndex(x, y);
  if (
    !state.plots[tile]?.fixture &&
    (tool === "axe" ||
      (!state.plots[tile]?.block && !state.plots[tile]?.tilled)) &&
    !["t", "l"].includes(state.plots[tile]?.block)
  ) {
    // The tree crown extends into the row above its trunk.
    const below = fieldIndex(x, y + 26);
    if (state.plots[below]?.block === "t") return below;
  }
  return tile;
}
let aimed = -1,
  pickNext = false;
const useFarm = $("#use-farm"),
  output = $("output");
let cropHint = false;
function actionHere() {
  return nearbyAction(state, player, tool, aimed);
}
function updateAction() {
  useFarm.hidden = !!(player.village || target || layout.active);
  if (useFarm.hidden) return;
  const act = actionHere();
  const label = pickNext ? "Batal" : act?.name || "Pilih objek";
  if (!notice && !pickNext) {
    const plot = state.plots[act?.index];
    if (plot?.tilled) {
      const crop = byId[plot.crop];
      const note = !crop
        ? "Benih · " + byId[state.seed].name
        : crop.name +
          " · " +
          (act.tool === "cut"
            ? "Panen × " + yieldCount(plot)
            : "Tumbuh " + plot.age + "/" + plot.days + " · Perlu air");
      if (output.textContent !== note) output.textContent = note;
    } else if (cropHint) hud();
    cropHint = !!plot?.tilled;
  }
  if (useFarm.textContent !== label) useFarm.textContent = label;
  player.aim = act?.index ?? -1;
}
function useNearby() {
  if (player.village || target || layout.active) return;
  const act = actionHere();
  if (pickNext || !act) {
    pickNext = !pickNext;
    return say(
      pickNext ? "Ketuk pohon, air, atau petak" : "Pilihan dibatalkan",
    );
  }
  interact(act.x, act.y, true, act.index);
}
useFarm.onclick = useNearby;
function interact(x, y, auto = pickNext, fixedIndex) {
  pickNext = false;
  const bounds = player.village ? villageBounds : farmBounds;
  if (player.village) return town.interact(x, y);
  if (
    Math.abs(x - forestSign.x) < 32 &&
    y >= forestSign.y - 34 &&
    y <= forestSign.y + 3
  )
    return go(forestSign.x + 23, forestSign.y + 10, trek.toForest);
  const apple = apples.find(
    ([a, b]) => Math.abs(x - a) < 24 && y > b - 64 && y < b + 6,
  );
  if (apple)
    return go(apple[0] + 3, apple[1] + 15, () => {
      if (state.appleDay === state.day) return say("Apel matang lagi besok");
      const amount = Math.min(4, capacity(state) - state.energy);
      if (!amount) return say("Tenaga masih penuh");
      state.appleDay = state.day;
      state.energy += amount;
      save();
      playFx("harvest");
      say("Apel segar • +" + amount + " tenaga");
    });
  const fixture = state.plots[fieldIndex(x, y)]?.fixture;
  if (fixture === "shed") return visitSite("shed", () => inventory(true));
  if (fixture === "barn") {
    if (!state.barn) return say("Kandang selesai besok pagi");
    return visitSite("barn", () => (state.barn ? barnRoom.show() : ranch()));
  }
  if (fixture === "gate" || fixture === "path") return go(x, y);
  if (fixture) return say("Bangun · Tata lahan untuk membongkar");
  const index = fixedIndex ?? targetPlot(x, y);
  if (index !== -1) {
    const [px, py] = position(index);
    const choice = plotAction(state, index);
    if (auto && choice && !state.fertilize) {
      tool = choice.tool;
      hud();
    }
    const stand = () => {
      aimed = index;
      if (state.fertilize) {
        const previous = { ...state.plots[index] };
        if (fertilize(state, state.plots[index])) {
          player.effect = {
            x: px + 13,
            y: py + 13,
            index,
            previous,
            start: performance.now() / 1000,
            tool: "seed",
          };
          save();
          say("Dipupuk · basah satu hari lagi");
        } else say("Pilih tanah gembur atau batalkan lewat buku");
        return;
      }
      const soil = state.plots[index];
      const item = byId[soil.crop || state.seed];
      const manual =
        auto &&
        choice?.tool === tool &&
        !soil.block &&
        ["seed", "water", "cut"].includes(tool);
      if (
        manual &&
        state.energy &&
        item &&
        !(
          tool === "seed" &&
          (item.tree || !state.stock[state.seed] || plantError(state, item))
        )
      ) {
        const bonus =
          tool === "cut"
            ? "Panen " + yieldCount(soil) + " · Tepat dapat 1 ekstra"
            : tool === "seed"
              ? "Tumbuh " +
                item.days +
                " hari · Tanam dan siram tepat untuk panen +1"
              : soil.wateredWell
                ? "Takaran tepat sudah tercatat"
                : soil.sownWell
                  ? "Takaran tepat memberi bonus panen +1"
                  : "Siram agar tanaman tumbuh besok";
        const chosen = tool;
        activity.begin(
          chosen,
          item,
          bonus,
          (hit) => {
            tool = chosen;
            return work(() => farm(index, hit), index);
          },
          [],
          chosen === "cut" ? multiplier(state, "cut") : 1,
        );
        return;
      }
      work(() => farm(index), index);
    };
    // Sisakan jarak agar hasil kerja terlihat saat petani menghadap petak.
    const dir = player.x < px + 13 ? -1 : 1;
    if (state.plots[index].block) {
      // Step beside a nearby obstacle if there is an open approach on this side.
      const x = px + 13 + dir * 25;
      if (
        Math.hypot(player.x - x, player.y - py - 16) < 40 &&
        player.x * dir >= (px + 13) * dir + 14 &&
        !blocked(x, py + 16, false, state.plots) &&
        !blocked(x, player.y, false, state.plots)
      )
        return go(x, py + 16, stand);
      return go(px + 13, py + 13, stand, index);
    }
    if (!state.plots[index].tilled && tool !== "hoe")
      return go(px + 13, py + 13, () => {
        aimed = index;
        if (tool === "seed") say("Cangkul tanah ini dulu");
      });
    for (const side of [dir, -dir]) {
      const x = px + 13 + side * 25;
      if (!blocked(x, py + 16, false, state.plots))
        return go(x, py + 16, stand);
    }
    return go(px + 13 + dir * 11, py + 8, stand);
  }
  if (houseAt(x, y, false)) return go(home.x - 19, home.y + 36, cottage.enter);
  if (inPen(x, y)) {
    return visitSite("barn", () => (state.barn ? barnRoom.show() : ranch()));
  }
  if (inPond(x, y) || (x >= 340 && x < 405 && Math.abs(y - 300) < 15)) {
    const south = y > 700;
    return go(south ? 772 : 381, south ? 868 : 300, () => {
      if (auto) {
        tool = "rod";
        hud();
      }
      if (tool !== "rod") return say("Tekan E atau Pancing");
      if (!state.energy) return sleep();
      line.begin(
        player,
        { x: player.x + 51, y: player.y + 19 },
        byId.fish,
        say,
      );
    });
  }
  go(clamp(x, bounds.left, bounds.right), clamp(y, bounds.top, bounds.bottom));
}
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
let cx, cy;
world.onpointermove = (e) => {
  if (layout.active) return;
  const x = cx + (e.clientX * world.width) / world.clientWidth,
    y = cy + (e.clientY * world.height) / world.clientHeight;
  player.focus = targetPlot(x, y);
};
world.onpointerleave = () => (player.focus = -1);
world.onpointerdown = (e) =>
  !layout.active &&
  interact(
    cx + (e.clientX * world.width) / world.clientWidth,
    cy + (e.clientY * world.height) / world.clientHeight,
  );
window.onkeydown = (e) => {
  if (document.documentElement.classList.contains("opening")) return;
  if (cinema.active || e.target.closest?.("#cinema")) return;
  if (activity.active || axe.active) return;
  if (line.active) return line.keys(e);
  if (dialog.open || $("#pack").open || $("#journal")?.open) return;
  if (
    !trek.panelOpen &&
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    e.key.toLowerCase() === "v"
  )
    return audioMenu();
  if (cottage.active) return cottage.keys(e);
  if (trek.panelOpen) return;
  if (trek.active) return trek.keys(e);
  if (barnRoom.active) return barnRoom.keys(e);
  if (layout.active) return layout.key(e);
  if (player.village && town.keys(e)) return;
  if (
    !player.village &&
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    e.key.toLowerCase() === "c"
  )
    return cinema.open();
  if (
    !player.village &&
    ["e", "enter"].includes(e.key.toLowerCase()) &&
    !e.ctrlKey &&
    !e.metaKey
  ) {
    if (e.key === "Enter" && e.target.closest?.("button")) return;
    e.preventDefault();
    if (!e.repeat) useNearby();
    return;
  }
  if (e.key.toLowerCase() === "j") return $("#explore").click();
  if (e.key.toLowerCase() === "b") return book();
  if (!player.village && e.key.toLowerCase() === "m") return overview();
  if (e.key.toLowerCase() === "i") return inventory();
  if (e.key.toLowerCase() === "p" && !e.ctrlKey && !e.metaKey && !e.repeat)
    return journey.profile();
  const direction = {
    w: [0, -1],
    a: [-1, 0],
    s: [0, 1],
    d: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  }[e.key];
  if (direction) {
    e.preventDefault();
    if (e.repeat && target) return;
    const x = player.x + 18 * direction[0],
      y = player.y + 18 * direction[1];
    if (!player.village && state.plots[fieldIndex(x, y)]?.block) {
      aimed = fieldIndex(x, y);
      target = null;
      player.left = direction[0] < 0;
      return;
    }
    if (
      player.room
        ? !roomBlocked(player.room, x, y)
        : !blocked(x, y, player.village, state.plots)
    )
      go(x, y);
    return;
  }
  if (!player.village && /^[1-8]$/.test(e.key))
    select(Object.keys(tools)[Number(e.key) - 1]);
};
function resize() {
  if (player.room) {
    const scale = Math.max(
      Math.min(innerWidth / 430, innerHeight / 397),
      innerHeight / 560,
    );
    world.width = Math.round(innerWidth / scale);
    world.height = Math.round(innerHeight / scale);
    return;
  }
  const scale = Math.max(
    innerHeight / 600,
    innerWidth / 840,
    Math.min(
      innerWidth / 245,
      Math.max(innerWidth / 690, innerHeight / 410),
      innerHeight / 300,
    ),
  );
  world.width = Math.round(innerWidth / scale);
  world.height = Math.round(innerHeight / scale);
}
window.onresize = resize;
resize();
const cottage = createCottage(state, {
  handsOn: stallUI.kitchen,
  family: social.family,
  panel,
  save,
  sleep,
  customize,
  say,
  stop() {
    target = null;
    player.x = home.x - 19;
    player.y = home.y + 36;
    player.effect = null;
  },
});
const follow = trackingCamera();
const cinema = createCinema(state);
function currentPlace() {
  if (cottage.active) return state.intro < 4 ? "farm" : "home";
  if (trek.active) return state.trip.id;
  if (barnRoom.active) return barnRoom.outside ? "field" : "barn";
  if (player.room) return "room";
  return player.village ? "village" : "farm";
}
const tick = worldClock();
const skyCanvas = $("#sky canvas");
let prev = 0,
  skyFrame = -1;
function frame(ms) {
  journey.frame(ms);
  social.frame(ms);
  const opening = document.documentElement.classList.contains("opening");
  const place = currentPlace();
  const paused =
    opening ||
    cinema.active ||
    state.intro != null ||
    document.hidden ||
    layout.active ||
    !!document.querySelector("dialog[open]");
  if (tick(state, ms, paused)) save();
  if (
    !opening &&
    !cinema.active &&
    (place === "farm" || place === "village" || place === "room") &&
    Math.floor(ms / 100) !== skyFrame
  ) {
    skyFrame = Math.floor(ms / 100);
    sky(
      skyCanvas,
      state.hour,
      weatherAt(state.day, state.hour),
      ms / 1000,
      state.day,
    );
  }
  mix(
    state,
    place,
    opening || cinema.active,
    dialog.open || activity.active || state.intro != null,
    ms / 1000,
  );
  if (opening) {
    prev = ms;
    requestAnimationFrame(frame);
    return;
  }
  if (cinema.active) {
    prev = ms;
    cinema.frame(ms);
    requestAnimationFrame(frame);
    return;
  }
  activity.frame(ms);
  if (cottage.active) {
    prev = ms;
    cottage.frame(ms);
    requestAnimationFrame(frame);
    return;
  }
  axe.frame(ms);
  line.frame(ms);
  const step = Math.min(16, (ms - prev) * (player.village ? 0.32 : 0.21));
  prev = ms;
  if (trek.active) {
    trek.frame(ms);
    requestAnimationFrame(frame);
    return;
  }
  if (player.village) town.step(ms, !!target);
  if (target) {
    const dx = target.x - player.x,
      dy = target.y - player.y,
      d = Math.hypot(dx, dy);
    if (d <= step) {
      const done = target;
      player.x = done.x;
      player.y = done.y;
      target = null;
      done.action?.();
    } else {
      player.x += (step * dx) / d;
      player.y += (step * dy) / d;
    }
  }
  if (barnRoom.active) {
    barnRoom.frame(ms);
    requestAnimationFrame(frame);
    return;
  }
  updateAction();
  actorSounds(player, ms, !!target, !!player.room);
  if (player.room) {
    [cx, cy] = town.inside(ctx, target);
    if (player.changedAt) reveal(ctx, ms / 1000 - player.changedAt);
    requestAnimationFrame(frame);
    return;
  }
  const w = world.width,
    h = world.height;
  // Keep the yard steady during close interactions, then track the farmer.
  const centerX = player.village ? 240 : spawn.x;
  const centerY = player.village ? 175 : 198;
  const pan = (offset, radius) => offset - clamp(offset, -radius, radius);
  if (layout.active) {
    layout.camera.x = clamp(layout.camera.x, 0, 1110);
    layout.camera.y = clamp(layout.camera.y, 36, 1100);
  }
  let viewX = layout.active
    ? layout.camera.x
    : centerX + pan(player.x - centerX, Math.min(48, w * 0.09));
  let viewY = layout.active
    ? layout.camera.y
    : centerY + pan(player.y - centerY - 40, Math.min(42, h * 0.1));
  if (line.active) {
    viewX = player.x + 22;
    viewY = player.y + 12;
  }
  const bounds = player.village ? villageBounds : farmBounds;
  if (!player.village && !layout.active && state.barn && !state.compactBarn) {
    // Ease the camera up to show the roof and both rows at the entrance.
    const door =
      state.sites?.barn != null
        ? doorway("barn", state.sites.barn, state)
        : { x: 466, y: 166 };
    const near = clamp(
      1 - Math.hypot(player.x - door.x, player.y - door.y) / 105,
      0,
      1,
    );
    viewX += (door.x - viewX) * near;
    viewY += (door.y - Math.min(82, h * 0.18) - viewY) * near;
  }
  [cx, cy] = follow(
    clamp(viewX - w / 2, bounds.left - w * 0.23, bounds.right - w * 0.77),
    clamp(viewY - h / 2, bounds.top - h * 0.31, bounds.bottom - h * 0.65),
    ms,
    !layout.active && !line.active && place,
  );
  ctx.setTransform(1, 0, 0, 1, -cx, -cy);
  draw(ctx, state, player, ms / 1000, target, layout.plan);
  if (layout.active) blueprint(ctx, state, layout.plan);
  if (player.village && player.changedAt)
    reveal(ctx, ms / 1000 - player.changedAt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
