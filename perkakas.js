import { position, fieldIndex, tile } from "./lahan.js";
import { removeUnits } from "./keahlian.js";

export const toolNames = {
  water: "Penyiram",
  hoe: "Cangkul",
  cut: "Sabit",
  axe: "Kapak",
  hammer: "Palu & beliung",
  rod: "Pancing",
};
export const metals = ["Kayu", "Tembaga", "Besi", "Emas", "Mithril"];
export const rank = (s, id) => s.ranks?.[id] || 0;
const costs = [
  [55, { Kayu: 3, Batu: 2 }],
  [120, { "Batangan besi": 2, Kayu: 5 }],
  [240, { "Batangan emas": 2, "Batangan besi": 1 }],
  [480, { "Batangan perak": 3, Berlian: 1 }],
];
export function quote(s, id) {
  const level = rank(s, id);
  if (!Object.hasOwn(toolNames, id) || level >= costs.length) return;
  const [fee, items] = costs[level];
  const parts = Object.entries(items).map(([name, n]) => ({
    name,
    n,
    have: s.materials[name] ?? s.bag[name]?.n ?? 0,
  }));
  return {
    fee,
    parts,
    level,
    can: s.gold >= fee && parts.every((x) => x.have >= x.n),
  };
}
export function upgrade(s, id, expected) {
  const q = quote(s, id);
  if (!q?.can || q.level !== expected) return false;
  s.gold -= q.fee;
  for (const { name, n } of q.parts) {
    if (Object.hasOwn(s.materials, name)) s.materials[name] -= n;
    else removeUnits(s.bag, name, n);
  }
  s.ranks ??= {};
  s.ranks[id] = expected + 1;
  return true;
}
export function benefit(id, level) {
  if (id === "water" || id === "hoe")
    return [1, 3, 5, 7, 9][level] + " petak per aksi";
  const label = {
    cut: "Zona panen",
    axe: "Zona tebang",
    rod: "Zona tarik",
    hammer: "Zona tambang",
  }[id];
  return label + (level ? " +" + level * 10 + "%" : " standar");
}
export const multiplier = (s, id) => 1 + rank(s, id) * 0.1;
const offsets = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
];
// The central tile was already validated and worked. Only touch eligible neighbours.
export function spread(s, id, index) {
  const touched = [];
  if (id !== "water" && id !== "hoe") return touched;
  const [x, y] = position(index);
  for (const [a, b] of offsets.slice(0, rank(s, id) * 2)) {
    const i = fieldIndex(x + tile * a, y + tile * b),
      p = s.plots[i];
    if (!p || p.fixture || p.block) continue;
    if (id === "hoe") {
      if (p.tilled || p.crop) continue;
      p.tilled = true;
    } else {
      if (!p.crop || p.planted != null || p.wet || !(p.age < p.days)) continue;
      p.wet = true;
    }
    touched.push(i);
  }
  return touched;
}
