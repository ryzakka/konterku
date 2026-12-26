import { byId } from "./barang.js";
import { make, ingredients, quantity, put, price } from "./ekonomi.js";
import { seasonIndex } from "./musim.js";

export function technique(kind, seconds) {
  const wave = (period) => (1 - Math.cos((seconds * Math.PI * 2) / period)) / 2;
  const value =
    kind === "water"
      ? Math.min(1, seconds / 2.5)
      : kind === "seed"
        ? wave(3.6)
        : kind === "cut"
          ? wave(2.65)
          : wave(4.2);
  const [low, high] = {
    seed: [0.36, 0.64],
    water: [0.57, 0.81],
    cut: [0.64, 0.9],
    cook: [0.62, 0.84],
  }[kind];
  return { value, low, high, hit: value >= low && value <= high };
}

export const stoveFee = (s) => (s.owned.dapur ? 0 : 5);
export function checkRecipe(s, x, swap) {
  if (x?.station !== "Dapur") return "Resep tidak tersedia";
  for (const [item, n] of ingredients(x, swap)) {
    const missing = n - quantity(s, item);
    if (missing > 0) return "Kurang " + missing + " " + item.name;
  }
  if (stoveFee(s) > s.gold) return "Sewa dapur perlu 5 koin";
}
export function serve(s, x, precise, swap) {
  const error = checkRecipe(s, x, swap);
  if (error) return error;
  const fee = stoveFee(s);
  const result = make(s, x, swap, "Dapur");
  if (!result.startsWith("+1 ")) return result;
  s.gold -= fee;
  if (precise) put(s, x);
  s.hour += 0.5;
  return "+" + (precise ? 2 : 1) + " " + x.name + " · Masuk tas";
}

const seasonal = [
  ["stroberi", "lobak", "pakcoy", "kentang"],
  ["melon", "mentimun", "terung", "semangka"],
  ["ubi-jalar", "bayam", "anggur", "labu-kuning"],
  ["kubis", "bit", "brokoli", "lobak-salju"],
];
export function requests(s) {
  const index = (s.day - 1) % 3;
  const ids = [
    ["carrot", "corn", "tomato"][index],
    seasonal[seasonIndex(s.day)][(s.day - 1) % 4],
    ["jagung-bakar", "telur-rebus", "sup-ikan"][index],
  ];
  return ids.map((id, i) => {
    const item = byId[id],
      n = i === 0 ? 2 : 1;
    const base = price(s, item) * n;
    return {
      id,
      item,
      n,
      base,
      bonus: Math.ceil(base * 0.5),
      person: (s.day + 2 * i) % 6,
      done: s.deliveries?.[id] === s.day,
    };
  });
}

// Recheck the current offer and inventory before touching either balance.
export function deliver(s, id) {
  const offer = requests(s).find((r) => r.id === id);
  if (!offer || offer.done || quantity(s, offer.item) < offer.n) return;
  const result = sellUnits(s, id, offer.n);
  if (!result) return;
  s.gold += offer.bonus;
  // Discard yesterday's tickets on the first delivery of the day.
  s.deliveries = Object.fromEntries(
    requests(s)
      .filter((r) => r.done || r.id === id)
      .map((r) => [r.id, s.day]),
  );
  return { ...result, bonus: offer.bonus, person: offer.person };
}
export function sellUnits(s, id, n) {
  const item = byId[id],
    entry = s.bag[item?.name];
  if (!item?.sell || !Number.isInteger(n) || n < 1 || !entry || entry.n < n)
    return;
  const base = price(s, item) * n;
  entry.n -= n;
  if (!entry.n) delete s.bag[item.name];
  s.gold += base;
  return { item, n, base, bonus: 0 };
}
