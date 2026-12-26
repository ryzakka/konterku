import { gain } from "./keahlian.js";
import { catalog, named } from "./barang.js";
// An unowned slot is null. Each animal keeps its own last collection day.
export const livestock = Object.fromEntries(
  catalog
    .filter((x) => x.product)
    .map((x) => {
      const y = named[x.product];
      return [
        x.id,
        {
          name: x.name,
          price: x.buy,
          product: y.name,
          item: y.id,
          value: y.sell,
        },
      ];
    }),
);
export const ranchPrice = 80;
export const barnSize = { w: 9, h: 7 };
export const pasture = { x: 349, y: -30 };
export const slots = (s) => (s.barn === 2 ? 8 : s.barn === 1 ? 4 : 0);
export const owned = (s) => s.herd.filter(Boolean).length;
export const yieldCount = (s, kind) =>
  s.barn === 2 || (s.barn === 1 && kind === "hen") ? 2 : 1;
export function initLivestock(s) {
  s.hay ??= 12;
  if (Array.isArray(s.herd)) return;
  // v1 gave everyone a hen and a cow before the first building project.
  s.herd = [
    { kind: "hen", last: s.Telur ?? 0 },
    { kind: "cow", last: s.Susu ?? 0 },
  ];
  if (s.sites?.barn != null) s.compactBarn = true;
}
export function purchaseRanch(s) {
  if (s.barn || s.sites?.barn != null || s.project === "barn")
    return "Peternakan sudah dimiliki atau dipesan";
  if (s.gold < ranchPrice) return "Koin belum cukup";
  s.gold -= ranchPrice;
  s.barn = 1;
  return "";
}
export function buyAnimal(s, kind, index) {
  const info = livestock[kind];
  if (!Object.hasOwn(livestock, kind)) return "Pilih ternak";
  if (!slots(s)) return "Beli atau bangun kandang dulu";
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= slots(s) ||
    s.herd[index]
  )
    return "Slot tidak tersedia";
  if (s.gold < info.price) return "Koin belum cukup";
  s.gold -= info.price;
  s.herd[index] = { kind, last: 0 };
  return "";
}
export function takeProduce(s, index) {
  const animal = s.herd[index];
  if (!animal || animal.fed !== s.day || animal.last === s.day || s.energy <= 0)
    return null;
  animal.last = s.day;
  gain(s, "ranch", 12);
  const { product, value } = livestock[animal.kind];
  return [product, value, yieldCount(s, animal.kind)];
}

// A day stamp keeps care idempotent across visits, saves and trips outside.
export const harvestLabel = {
  kerbau: "Perah susu",
  bebek: "Ambil telur",
  puyuh: "Ambil telur",
  "kelinci-anggora": "Sisir bulu",
  alpaka: "Cukur wol",
  cow: "Perah susu",
  goat: "Perah susu",
  hen: "Ambil telur",
  pig: "Cari trufel",
  sheep: "Cukur wol",
};
export function feed(s, index) {
  const a = s.herd[index];
  if (!a || a.fed === s.day || !s.hay) return false;
  s.hay--;
  a.fed = s.day;
  gain(s, "ranch", 5);
  return true;
}
export function stroke(s, index) {
  const a = s.herd[index];
  if (!a || a.petted === s.day) return false;
  a.petted = s.day;
  gain(s, "ranch", 6);
  a.bond = Math.min(5, (a.bond || 0) + 1);
  return true;
}
export function graze(s, outside, index = null) {
  for (const [i, a] of s.herd.entries()) {
    if (!a || (index !== null && index !== i)) continue;
    a.outside = outside;
    if (outside && a.fed !== s.day) {
      a.fed = s.day;
      gain(s, "ranch", 5);
    }
  }
}
export function buyHay(s) {
  if (s.gold < 5) return false;
  s.gold -= 5;
  s.hay += 10;
  return true;
}
