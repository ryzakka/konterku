import {
  gain,
  quality,
  addUnits,
  removeUnits,
  valueOfStack,
} from "./keahlian.js";
import { resetCare } from "./mutu.js";
import { catalog, byId, named, plantables, replacements } from "./barang.js";
import { season, capacity, seasonIndex } from "./musim.js";

export function restore(s) {
  s.owned ??= {};
  s.found ??= {};
  s.floor ??= 1;
  s.depth ??= 1;
  s.samples ??= {};
  s.bait ??= {};
  for (const x of plantables) s.stock[x.id] ??= 0;
}
export const available = (s, x) =>
  x.season === "Semua" || x.season === season(s.day).name;
export const price = (s, x) =>
  Math.round(x.sell * (x.name === season(s.day).bonus ? 1.25 : 1));
export const dayOf = (s) => ((s.day - 1) % 7) + 1;
export function quantity(s, x) {
  if (x.sell) return s.bag[x.name]?.n || 0;
  if (x.gear) return Number(!!s.owned[x.id]);
  if (x.product) return s.herd.filter((a) => a?.kind === x.id).length;
  if (x.cat === "Bahan") return s.materials[x.name];
  if (x.cat === "Benih" || x.cat === "Bibit pohon")
    return s.stock[named[x.name.slice(6)].id] || 0;
  if (x.id === "hay") return s.hay;
  return 0;
}
export function put(s, x, n = 1, grade = 0) {
  if (x.sell) {
    addUnits(s.bag, x.name, x.sell, n, grade);
  } else if (x.cat === "Bahan") s.materials[x.name] += n;
  else if (x.gear) s.owned[x.id] = s.day;
  else s.stock[named[x.name.slice(6)].id] += n;
}
function take(s, x, n = 1) {
  if (x.cat === "Bahan") {
    s.materials[x.name] -= n;
    return;
  }
  removeUnits(s.bag, x.name, n);
}
export function sell(s, x, all = false) {
  const n = quantity(s, x);
  if (!n || !x.sell) return "Tidak ada di tas";
  const units = all ? n : 1,
    total = valueOfStack(s.bag[x.name], price(s, x), units);
  removeUnits(s.bag, x.name, units, true);
  s.gold += total;
  return "Terjual · +" + total + " koin";
}
export function eat(s, x) {
  if (!x.energy || !quantity(s, x)) return "Bekal tidak tersedia";
  const gain = Math.min(x.energy, capacity(s) - s.energy);
  if (!gain) return "Tenaga sudah penuh";
  take(s, x);
  s.energy += gain;
  return "+" + gain + " tenaga";
}
export function buy(s, x) {
  if (!["Benih", "Bibit pohon"].includes(x.cat) || !available(s, x))
    return "Tidak tersedia musim ini";
  if (s.gold < x.buy) return "Koin belum cukup";
  s.gold -= x.buy;
  put(s, x);
  return "+1 " + x.name;
}
export function ingredients(x, swap) {
  return Object.entries(x.materials || {}).map(([name, n]) => [
    named[replacements[swap] === name ? swap : name],
    n,
  ]);
}
export function make(s, x, swap, borrowedStation, precise = false) {
  if (!x.gear && !x.station) return "Tidak dapat dibuat";
  if (x.gear && s.owned[x.id]) return "Sudah dimiliki";
  if (
    x.station &&
    x.station !== "Bengkel Rafi" &&
    x.station !== borrowedStation &&
    !s.owned[named[x.station].id]
  )
    return "Bangun " + x.station + " dahulu";
  if ((x.buy || 0) > s.gold) return "Koin belum cukup";
  const inputs = ingredients(x, swap);
  for (const [item, n] of inputs)
    if (quantity(s, item) < n)
      return "Kurang " + (n - quantity(s, item)) + " " + item.name;
  for (const [item, n] of inputs) take(s, item, n);
  s.gold -= x.buy || 0;
  if (x.station === "Dapur") {
    gain(s, "cook", precise ? 18 : 12);
    put(s, x, precise ? 2 : 1, quality(s, "cook", precise));
    if (precise) return "+2 " + x.name;
  } else put(s, x);
  return "+1 " + x.name;
}
export function treeReady(s, p) {
  const x = byId[p.crop];
  return (
    x?.tree &&
    available(s, x) &&
    s.day >= p.planted + 3 &&
    [1, 4, 7].includes(dayOf(s)) &&
    p.picked !== s.day
  );
}
export function plantError(s, x) {
  if (!available(s, x)) return "Musim tanam · " + x.season;
  if (!x.legacy && !x.tree && dayOf(s) + x.days > 7)
    return "Terlambat · tanam paling lambat hari " + (7 - x.days);
}
export function advance(s) {
  if (!s.owned) return;
  for (const p of s.plots) {
    if (byId[p.crop]?.days && !available(s, byId[p.crop])) {
      delete p.crop;
      delete p.age;
      delete p.days;
      resetCare(p);
    }
    if (p.boost) {
      p.wet = true;
      delete p.boost;
    }
  }
  if (s.owned["kotak-lebah"] && (s.day - s.owned["kotak-lebah"]) % 3 === 0) {
    put(s, byId.madu);
    put(s, byId["lilin-lebah"]);
  }
  s.samples = {};
  s.takenSites = {};
  delete s.trip;
  s.lit = false;
}
export function useGear(s, x) {
  if (!x.sell || !quantity(s, x)) return "Ambil dari peti dulu";
  if (x.info.startsWith("Aksesori") || x.cat === "Perhiasan") {
    s.outfit = s.outfit === x.id ? null : x.id;
    return s.outfit ? "Dipakai · " + x.name : "Dilepas";
  }
  if (x.id === "lilin-tambang") {
    if (!s.owned.beliung) return "Buat beliung dahulu";
    if (s.lit) return "Lantai sudah terang";
    take(s, x);
    s.lit = true;
    return "Terang · zona pukulan 30% lebih lebar";
  }
  if (x.id === "pupuk-mineral") {
    if (s.fertilize) {
      s.fertilize = false;
      return "Pemupukan dibatalkan";
    }
    s.fertilize = true;
    return "Ketuk tanah gembur";
  }
  if (x.cat === "Ikan") {
    if (!s.owned["kolam-hias"]) return "Buat kolam hias dahulu";
    if (s.pondFish) put(s, byId[s.pondFish], 1, s.pondGrade);
    s.pondGrade = removeUnits(s.bag, x.name)[0].grade;
    s.pondFish = x.id;
    return x.name + " masuk kolam hias";
  }
}
export function fertilize(s, p) {
  if (
    !s.fertilize ||
    !p.tilled ||
    p.fixture ||
    p.boost ||
    !quantity(s, byId["pupuk-mineral"])
  )
    return false;
  take(s, byId["pupuk-mineral"]);
  s.fertilize = false;
  p.boost = true;
  p.wet = true;
  return true;
}
export function flowerGift(s, x, i) {
  const f = s.friends[i];
  if (!f || f.gift === s.day || !quantity(s, x) || !flower(x))
    return "Hadiah tidak tersedia";
  take(s, x);
  f.gift = s.day;
  const before = f.points;
  f.points = Math.min(10, before + (x.id.startsWith("buket-") ? 2 : 1));
  if (before < 5 && f.points >= 5) s.stock.tomato += 3;
  return "Diberikan · " + f.points + "/10 hati";
}
export const flower = (x) =>
  x.cat === "Bunga" || x.id === "bunga-liar" || x.id.startsWith("buket-");
export const clock = (s) =>
  s.hour < 11 ? "Pagi" : s.hour < 15 ? "Siang" : s.hour < 18 ? "Sore" : "Malam";
export function catchError(s, x) {
  if (!available(s, x)) return "Musim " + x.season;
  const trap = x.cat === "Hasil bubu";
  if (trap && !s.owned.bubu) return "Buat bubu di bengkel";
  if (x.place === "Laut lepas" && !s.owned.perahu)
    return "Buat perahu di bengkel";
  if ((trap ? s.bait.day : s.fish) === s.day) return "Kembali besok";
  const weather = s.rain ? (seasonIndex(s.day) === 3 ? "Salju" : "Hujan") : "";
  if (!["Bebas", clock(s), weather].includes(x.time))
    return "Syarat · " + x.time;
}
// A whole rod challenge costs one action. Only traps use random catch odds.
export function finishFishing(s, x, phase, precise = false) {
  if (x.cat !== "Ikan") return "Pilih ikan";
  if (phase === "caught") return expedition(s, x, Math.random, precise);
  if (!["miss", "timeout"].includes(phase)) return "Pancing diangkat";
  const error = catchError(s, x);
  if (error || !s.energy) return error || "Istirahat dulu";
  s.energy--;
  s.hour += 0.5;
  return (
    (phase === "miss" ? "Meleset" : "Waktu habis") + " · −1 tenaga · coba lagi"
  );
}
export function expedition(s, x, rng = Math.random, precise = false) {
  if (!s.energy) return "Istirahat dulu";
  if (!available(s, x)) return "Di luar musim";
  if (x.cat === "Bahan") {
    if (x.id === "grass") s.hay++;
  } else if (x.gather) {
    if (s.found[x.id] === s.day) return "Kembali besok";
    s.found[x.id] = s.day;
  } else if (x.place) {
    const err = catchError(s, x);
    if (err) return err;
    const trap = x.cat === "Hasil bubu";
    if (trap && s.bait.id !== x.id) {
      s.bait.id = x.id;
      s.bait.at = x.place;
      return "Bubu dipasang · pilih Periksa bubu";
    }
    const chance = { Umum: 1, Sedang: 0.8, Langka: 0.5 }[x.rarity];
    if (trap && rng() >= chance) {
      s.energy--;
      s.hour += 0.5;
      return "Lolos · coba lagi";
    }
    if (trap) s.bait = { day: s.day };
    else s.fish = s.day;
  } else if (x.low) {
    if (!s.owned.beliung) return "Buat beliung di bengkel";
    if (s.floor < x.low || s.floor > x.high)
      return "Pilih lantai " + x.low + "–" + x.high;
    s.samples[s.floor] = (s.samples[s.floor] || 0) + 1;
    if (s.samples[s.floor] >= 2 && s.floor === s.depth)
      s.depth = Math.min(20, s.depth + 1);
  } else return "Pilih sasaran";
  s.hour += 0.5;
  s.energy--;
  const skill = x.place ? "fish" : x.low ? "mine" : null;
  if (skill) gain(s, skill, (skill === "fish" ? 18 : 12) + (precise ? 5 : 0));
  put(s, x, 1, skill ? quality(s, skill, precise) : 0);
  return "+1 " + x.name;
}

// One completed rock is one action, regardless of how many strikes it took.
export function finishMining(s, item, key, game) {
  if (
    !s.energy ||
    !item.low ||
    !s.owned.beliung ||
    s.takenSites?.[key] ||
    game.floor !== s.floor ||
    s.floor > s.depth ||
    s.floor < item.low ||
    s.floor > item.high
  )
    return;
  if (game.phase === "failed" || game.phase === "timeout") {
    s.energy--;
    s.hour += 0.5;
    return (
      (game.phase === "failed" ? "Dua kali meleset" : "Waktu habis") +
      " · −1 tenaga"
    );
  }
  if (game.phase !== "broken") return;
  const bonus = game.perfect === game.required && !game.misses;
  expedition(s, item, Math.random, bonus);
  s.takenSites ??= {};
  s.takenSites[key] = true;
  if (bonus) put(s, item, 1, quality(s, "mine", true));
  return (bonus ? "Sempurna! +2 " : "+1 ") + item.name;
}
