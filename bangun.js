import { barnSize } from "./ternak.js";
import { tile, position, fieldIndex, solidFixture } from "./lahan.js";
import { plans, order } from "./kampung.js";
import { route } from "./peta.js";

// Costs use the same coin, wood, stone and fibre order as Rafi's workshop.
export const catalog = {
  barn: {
    name: "Kandang",
    ...barnSize,
    cost: plans.barn[0].slice(1, 5),
    building: true,
  },
  shed: { name: "Gudang", w: 4, h: 3, cost: [35, 5, 2, 0], building: true },
  fence: { name: "Pagar", cost: [0, 1, 0, 0] },
  gate: { name: "Gerbang", cost: [0, 2, 0, 0] },
  path: { name: "Setapak", cost: [0, 0, 1, 0] },
  lamp: { name: "Lampu", cost: [5, 1, 0, 1] },
  remove: { name: "Bongkar", cost: [0, 0, 0, 0] },
};
export const spawn = { x: 218, y: 196 };
export const moving = (s, kind) => kind === "shed" && s.sites?.shed != null;
export const cost = (s, kind) =>
  moving(s, kind) ? [0, 0, 0, 0] : catalog[kind].cost;
export function doorway(kind, i, state) {
  const [x, y] = position(i);
  const { w, h } =
    kind === "barn" && state?.compactBarn ? { w: 5, h: 4 } : catalog[kind];
  return { x: x + Math.floor(w / 2) * tile + 13, y: y + h * tile + 13 };
}
function funds(s, [coins, wood, rock, fiber]) {
  return (
    s.gold >= coins &&
    s.materials.Kayu >= wood &&
    s.materials.Batu >= rock &&
    s.materials.Serat >= fiber
  );
}
function pay(s, [coins, wood, rock, fiber], factor = 1) {
  s.gold -= coins * factor;
  s.materials.Kayu -= wood * factor;
  s.materials.Batu -= rock * factor;
  s.materials.Serat -= fiber * factor;
}
export function inspectSite(s, player, kind, x, y) {
  const { w = 1, h = 1, building } = catalog[kind];
  const cells = [];
  const plan = { kind, x, y, w, h, cells, error: "" };
  const reject = (message) => {
    plan.error ||= message;
  };
  if (kind === "barn" && (s.barn || s.sites?.barn != null))
    reject("Kandang permanen · Tidak bisa dipindah");
  if (kind === "barn" && s.project) reject("Tunggu proyek selesai besok");
  const occupied = fieldIndex(player.x, player.y);
  const entry = fieldIndex(spawn.x, spawn.y);
  for (let dy = 0; dy < h; dy++)
    for (let dx = 0; dx < w; dx++) {
      const i = fieldIndex(x + dx * tile, y + dy * tile);
      const p = s.plots[i];
      cells.push(i);
      if (!p) reject("Pilih tanah di dalam lahan");
      else if (kind === "remove") {
        if (!p.fixture) reject("Pilih perlengkapan yang sudah dipasang");
        else if (p.fixture === "barn")
          reject("Kandang permanen · Tidak bisa dibongkar");
        else if (catalog[p.fixture].building)
          reject("Pilih jenis bangunan untuk memindahkannya");
      } else if (p.block) reject("Bersihkan rintangan dulu");
      else if (p.crop) reject("Masih ada tanaman");
      else if (p.fixture && !(building && p.fixture === kind))
        reject("Petak sudah dipakai");
      else if (solidFixture(kind) && (i === occupied || i === entry))
        reject("Sisakan tempat untuk petani");
    }
  if (!plan.error && building) {
    const d = doorway(kind, cells[0]);
    const door = s.plots[fieldIndex(d.x, d.y)];
    if (
      !door ||
      door.block ||
      door.crop ||
      (solidFixture(door.fixture) && door.fixture !== kind)
    )
      reject("Sisakan satu petak kosong di depan pintu");
    if (s.sites?.[kind] === cells[0]) reject("Pilih lokasi baru");
  }
  if (solidFixture(kind))
    for (const [id, index] of Object.entries(s.sites || {})) {
      if (id === kind) continue;
      const d = doorway(id, index, s);
      if (cells.includes(fieldIndex(d.x, d.y)))
        reject("Jangan tutup pintu bangunan");
    }
  plan.short = !funds(s, cost(s, kind));
  return plan;
}

// Validate paths against a temporary layout. No payment or removal on failure.
export function place(s, player, kind, x, y) {
  const plan = inspectSite(s, player, kind, x, y);
  if (plan.error) return plan.error;
  if (plan.short) return "Koin atau bahan belum cukup";
  const { cells } = plan,
    first = cells[0];
  if (kind === "remove") {
    const p = s.plots[first];
    pay(s, catalog[p.fixture].cost, -1);
    delete p.fixture;
    return "";
  }
  const building = catalog[kind].building;
  const plots = s.plots.map((p) =>
    building && p.fixture === kind ? { ...p, fixture: undefined } : p,
  );
  for (const i of cells) plots[i] = { ...plots[i], fixture: kind };
  const sites = { ...s.sites };
  if (building) sites[kind] = first;
  if (solidFixture(kind)) {
    const canReach = ({ x, y }) =>
      route(spawn, x, y, plots)?.some((p) => p.x === x && p.y === y);
    if (!canReach(player)) return "Sisakan jalan pulang untuk petani";
    for (const [id, i] of Object.entries(sites)) {
      if (!canReach(doorway(id, i, s)))
        return "Sisakan jalan ke pintu " + catalog[id].name;
    }
  }
  if (kind === "barn" && !s.barn) {
    if (!order(s, "barn")) return "Proyek belum bisa dimulai";
  } else pay(s, cost(s, kind));
  s.plots = plots;
  s.sites = sites;
  return "";
}
