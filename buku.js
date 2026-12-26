import { valueOfStack, describe } from "./keahlian.js";
import { timeText } from "./cuaca.js";
import { hookLabel } from "./kail.js";
import { regions, regionFor } from "./wilayah.js";
import { catalog, byId, named, replacements } from "./barang.js";
import {
  price,
  quantity,
  available,
  ingredients,
  make,
  plantError,
  clock,
  useGear,
  flower,
  flowerGift,
  buy,
  eat,
  sell,
  put,
} from "./ekonomi.js";
import { date, residents } from "./kampung.js";
import { pic, paintUI } from "./antarmuka.js";
import { itemArt } from "./seni.js";
import { scenery } from "./ikon.js";

const tabs = {
  Katalog: "journal",
  Pasar: "shop",
  Tas: "bag",
  Resep: "sup-labu",
  Bengkel: "hammer",
  Alam: "leaf",
  Pancing: "rod",
  Tambang: "beliung",
};
const seed = (x) => x.cat === "Benih" || x.cat === "Bibit pohon";
const opt = (v, label = v) =>
  '<option value="' + v + '">' + label + "</option>";
export function journal(s, api, tab, focus) {
  const d = document.createElement("dialog");
  d.id = "journal";
  d.setAttribute("aria-label", "Buku kebun");
  d.innerHTML = `<div class="board">
 <div class="plaque">${pic("leaf")}<h2>Buku Kebun</h2>${pic("leaf")}</div>
 <button class="cross" aria-label="Tutup buku">✕</button>
 <div class="jhead"></div><div class="jtabs"></div>
 <div class="jspread">
 <div class="jleft">
 <div class="jfilters"><input placeholder="Cari item…" aria-label="Cari item"><select aria-label="Kategori"></select><select aria-label="Musim"></select></div>
 <div class="jscene"></div><div class="jgrid"></div>
 <div class="jfoot"></div></div>
 <div class="jright"></div></div>
 </div>`;
  document.body.append(d);
  const $ = (q) => d.querySelector(q);
  const query = $("input"),
    group = $("select"),
    when = $('[aria-label="Musim"]');
  const npc = tab === "Hadiah" ? focus : null;
  const close = () => d.close();
  $(".cross").onclick = close;
  d.onclose = () => d.remove();
  const leave = (fn) => () => {
    close();
    fn();
  };
  let page = 0,
    chosen = byId[focus],
    swap = "",
    notice = "";
  function btn(parent, label, fn, icon, enabled = true, selected = false) {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = (icon ? pic(icon) : "") + label;
    b.disabled = !enabled;
    b.onclick = fn;
    b.classList.toggle("sel", selected);
    parent.append(b);
    return b;
  }
  function run(action) {
    notice = action() || "";
    api.save();
    render();
  }
  function choose(x) {
    chosen = x;
    swap = "";
    notice = "";
    render();
  }
  const list = () =>
    catalog.filter((x) => {
      switch (tab) {
        case "Pasar":
          return seed(x) && available(s, x);
        case "Tas":
          return quantity(s, x) > 0;
        case "Hadiah":
          return flower(x) && quantity(s, x) > 0;
        case "Resep":
          return x.station;
        case "Bengkel":
          return x.gear;
        case "Alam":
          return x.gather && available(s, x);
        case "Pancing":
          return x.place && available(s, x);
        case "Tambang":
          return x.low <= s.floor && x.high >= s.floor;
        default:
          return true;
      }
    });
  function reset() {
    page = 0;
    choose(null);
  }
  function open(key, x) {
    tab = key;
    query.value = "";
    page = 0;
    chosen = x;
    swap = "";
    notice = "";
    const labels = [...new Set(list().map((a) => a.cat))].sort();
    group.innerHTML =
      opt("", "Semua jenis") + labels.map((v) => opt(v)).join("");
    when.innerHTML =
      opt("", "Musim") +
      ["Semi", "Panas", "Gugur", "Dingin", "Semua"]
        .map((v) => opt(v, v === "Semua" ? "Sepanjang tahun" : v))
        .join("");
    when.hidden = !["Katalog", "Tas"].includes(tab);
    render();
  }
  query.oninput = group.onchange = when.onchange = reset;
  const area = () => ["Alam", "Pancing", "Tambang"].includes(tab);
  function render() {
    const category = group.value,
      seasonFilter = when.value;
    const matches = list().filter(
      (x) =>
        (!category || category === x.cat) &&
        (!seasonFilter || x.season === seasonFilter) &&
        x.name.toLowerCase().includes(query.value.trim().toLowerCase()),
    );
    const size = area() ? 12 : 24;
    if (chosen && matches.includes(chosen))
      page = Math.floor(matches.indexOf(chosen) / size);
    page = Math.min(page, Math.max(0, Math.ceil(matches.length / size) - 1));
    const show = matches.slice(page * size, (page + 1) * size);
    if (!show.includes(chosen)) chosen = show[0];
    const bar = $(".jtabs");
    bar.replaceChildren();
    for (const [k, id] of Object.entries(tabs))
      btn(bar, k, () => open(k), id, true, k === tab);
    $(".jhead").innerHTML =
      "<span>" +
      pic(s.rain ? "rain" : "sun") +
      date(s.day) +
      " · " +
      timeText(s.hour) +
      "</span><span>" +
      pic("bolt") +
      s.energy +
      pic("coin") +
      s.gold.toLocaleString("id-ID") +
      "</span>";
    const scene = $(".jscene");
    scene.hidden = !area();
    scene.replaceChildren();
    if (area()) {
      const canvas = document.createElement("canvas");
      scene.append(canvas);
      scenery(canvas, tab, chosen, s, itemArt);
      const line = document.createElement("div");
      scene.append(line);
      line.append(
        tab === "Tambang"
          ? "Lantai " + s.floor + " · Terbuka " + s.depth + "/20"
          : (chosen?.place || chosen?.source || tab) + " · " + clock(s),
      );
    }
    const grid = $(".jgrid");
    grid.replaceChildren();
    for (const x of show) {
      const count = quantity(s, x);
      const b = btn(
        grid,
        count ? "<b>" + count + "</b>" : "",
        () => choose(x),
        x.id,
        true,
        x === chosen,
      );
      b.title = x.name;
      b.dataset.item = x.id;
      b.setAttribute("aria-label", x.name);
      b.setAttribute("aria-pressed", String(x === chosen));
    }
    for (let i = show.length; i < size; i++)
      grid.append(document.createElement("i"));
    const foot = $(".jfoot");
    foot.replaceChildren();
    btn(
      foot,
      "◀",
      () => {
        page--;
        choose(null);
      },
      null,
      page > 0,
    );
    foot.append(
      matches.length
        ? page * size +
            1 +
            "–" +
            (page * size + show.length) +
            " / " +
            matches.length +
            " item"
        : "Kosong",
    );
    btn(
      foot,
      "▶",
      () => {
        page++;
        choose(null);
      },
      null,
      (page + 1) * size < matches.length,
    );
    details();
    paintUI(d);
  }
  function details() {
    const box = $(".jright");
    box.replaceChildren();
    const x = chosen;
    function text(t, cls = "jinfo") {
      const p = document.createElement("div");
      p.className = cls;
      p.innerHTML = t;
      box.append(p);
      return p;
    }
    if (!x) {
      text(notice || "Belum ada item. Coba kategori lain.");
      return;
    }
    const n = quantity(s, x),
      actual = x.sell ? price(s, x) : 0;
    text(
      pic(x.id) +
        "<div><small>" +
        x.cat +
        " · " +
        (x.season === "Semua" ? "Semua musim" : x.season) +
        "</small><h3>" +
        x.name +
        "</h3></div>",
      "jhero",
    );
    let values = [];
    if (x.buy != null)
      values.push(
        (x.materials ? "Biaya " : "Beli ") +
          pic("coin") +
          x.buy +
          (x.id === "hay" ? " / 10 ikat" : ""),
      );
    if (x.sell)
      values.push(
        "Jual " + pic("coin") + actual + (actual > x.sell ? " ↑25%" : ""),
      );
    if (n) values.push("Punya " + n);
    if (x.sell && s.bag[x.name]?.stars)
      values.push(
        describe(s.bag[x.name]) +
          " · Total " +
          valueOfStack(s.bag[x.name], actual) +
          " koin",
      );
    if (values.length)
      text(values.map((v) => "<span>" + v + "</span>").join(""), "jprices");
    if (notice) text(notice, "jmsg").setAttribute("role", "status");
    text(x.info);
    if (!seed(x)) text(x.source, "jsource");
    if (x.materials) {
      const substitutions = Object.keys(replacements).filter((name) =>
        Object.hasOwn(x.materials, replacements[name]),
      );
      if (substitutions.length) {
        const select = document.createElement("select");
        select.setAttribute("aria-label", "Pengganti bahan");
        select.innerHTML =
          opt("", "Bahan asli") +
          substitutions.map((a) => opt(a, "Ganti dengan " + a)).join("");
        select.value = swap;
        select.onchange = () => {
          swap = select.value;
          notice = "";
          render();
        };
        box.append(select);
      }
      const cost = text("", "jneeds");
      for (const [item, num] of ingredients(x, swap)) {
        const have = quantity(s, item);
        const b = btn(
          cost,
          item.name + " " + have + "/" + num,
          () => open("Katalog", item),
          item.id,
        );
        b.classList.toggle("lack", have < num);
      }
    }
    const actions = text("", "jactions");
    const act = (label, action, icon, enabled = true) =>
      btn(actions, label, () => run(action), icon, enabled);
    const jump = (label, t, x) =>
      btn(actions, label, () => open(t, x), tabs[t]);
    const exit = (label, cb, id) => btn(actions, label, leave(cb), id);
    if (tab === "Hadiah") {
      act(
        "Beri ke " + residents[npc].name,
        () => flowerGift(s, x, npc),
        "heart",
      );
      return;
    }
    if (seed(x)) {
      const plant = named[x.name.slice(6)],
        err = plantError(s, plant);
      if (err) text(err, "jsource");
      if (available(s, x)) act("Beli 1", () => buy(s, x), "coin");
      if (n && !err) exit("Pakai", () => api.equip(plant.id), "hoe");
      jump("Hasil · " + plant.sell, "Katalog", plant);
    }
    if (x.days || x.tree)
      jump(
        "Benih & bibit",
        "Katalog",
        x.tree ? named["Bibit " + x.name] : byId["seed-" + x.id],
      );
    if (x.gear && !n) act("Buat alat", () => make(s, x), "hammer");
    if (x.station === "Dapur")
      exit("Masak sendiri", () => api.cook(x, swap), "dapur");
    if (x.station) {
      if (x.station === "Bengkel Rafi" || s.owned[named[x.station].id])
        act("Buat 1", () => make(s, x, swap), "hammer");
      else jump("Buat " + x.station, "Bengkel", named[x.station]);
    }
    if (x.gather || x.place || x.low) {
      const dest = regions[regionFor(x)][0];
      const need = x.low
        ? "beliung"
        : x.cat === "Hasil bubu"
          ? "bubu"
          : x.place === "Laut lepas"
            ? "perahu"
            : null;
      if (need && !s.owned[need])
        jump("Buat " + byId[need].name, "Bengkel", byId[need]);
      if (!s.energy) exit("Istirahat", api.sleep, "moon");
      else if (!available(s, x)) text("Musim " + x.season, "jsource");
      else if (x.gather && s.found[x.id] === s.day)
        text("Kembali besok", "jsource");
      else {
        exit(
          "Ke " + dest,
          () => api.travelTo(x),
          x.low ? "beliung" : x.gather ? "leaf" : "rod",
        );
        if (x.low)
          text(
            "Pukul di zona hijau. Lilin memperlebar zona 30%. Semua pukulan sempurna memberi hasil ganda. Pecahkan dua batu untuk membuka tangga.",
            "jsource",
          );
        if (x.cat === "Ikan")
          text(hookLabel(x) + " · Tarik saat jarum di zona hijau.", "jsource");
        if (x.place)
          text(
            "Pagi 07–10 · Siang 11–14 · Sore 15–17 · Malam mulai 18.00",
            "jsource",
          );
      }
    }
    if (x.product || ["Kandang", "Pakan"].includes(x.cat))
      exit("Peternakan", api.ranch, "cow");
    if (
      ["Rumah", "Tata lahan", "Fasilitas"].includes(x.cat) &&
      x.id !== "irigasi"
    )
      exit("Bangun", api.construction, "hammer");
    if (["irigasi", "chest", "bag"].includes(x.id))
      exit("Buka tas", api.inventory, "bag");
    if (x.gear && n) {
      const station = catalog.find((a) => a.station === x.name);
      if (station) jump("Lihat resep", "Resep", station);
      if (["bubu", "perahu"].includes(x.id)) jump("Perairan", "Pancing");
      if (x.id === "beliung") jump("Ke tambang", "Tambang");
      if (x.id === "kolam-hias" && s.pondFish)
        act(
          "Ambil " + byId[s.pondFish].name,
          () => {
            put(s, byId[s.pondFish], 1, s.pondGrade);
            delete s.pondGrade;
            s.pondFish = null;
            return "Kembali ke tas";
          },
          s.pondFish,
        );
    }
    if (x.id === "lilin-tambang") jump("Ke tambang", "Tambang");
    if (n && x.sell) {
      if (x.energy) act("Makan +" + x.energy, () => eat(s, x), "bolt");
      const label =
        x.cat === "Ikan"
          ? "Pajang"
          : x.id === "pupuk-mineral"
            ? s.fertilize
              ? "Batalkan"
              : "Pupuk"
            : x.info.startsWith("Aksesori") || x.cat === "Perhiasan"
              ? s.outfit === x.id
                ? "Lepas"
                : "Pakai"
              : null;
      if (label)
        btn(
          actions,
          label,
          () => {
            run(() => useGear(s, x));
            if (x.id === "pupuk-mineral" && s.fertilize) {
              close();
              api.say("Ketuk tanah gembur untuk memupuk");
            }
          },
          x.id,
        );
      act("Jual 1", () => sell(s, x), "coin");
      if (n > 1) act("Jual semua", () => sell(s, x, true));
    }
    if (!x.materials) {
      const uses = catalog.filter((a) => a.materials?.[x.name]);
      if (uses.length) {
        const links = text("Bahan untuk", "jneeds");
        for (const r of uses) {
          const b = btn(
            links,
            "",
            () => open(r.station ? "Resep" : r.gear ? "Bengkel" : "Katalog", r),
            r.id,
          );
          b.title = r.name;
          b.setAttribute("aria-label", "Lihat " + r.name);
        }
      }
    }
    if (!actions.children.length) actions.remove();
  }
  open(tab, chosen);
  d.showModal();
}
