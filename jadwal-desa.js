import { residents, capacity } from "./kampung.js";
import { byId } from "./barang.js";
import { put, make } from "./ekonomi.js";

const workNames = [
  "Bengkel Rafi",
  "Toko Benih",
  "Toko Ternak",
  "Klinik Lila",
  "Pandai Besi",
  "Kedai Sari",
];
const homes = [
  [-204, -157],
  [193, -169],
  [671, -147],
  [263, 555],
  [-194, 552],
  [718, 548],
];
export const emblems = [
  "hammer",
  "seed",
  "hen",
  "heart",
  "beliung",
  "sup-labu",
];
export const buildings = residents.flatMap(({ x, y, name }, owner) => [
  {
    id: "work" + owner,
    owner,
    x,
    y,
    name: workNames[owner],
    icon: emblems[owner],
  },
  {
    id: "home" + owner,
    owner,
    x: homes[owner][0],
    y: homes[owner][1],
    name: "Rumah " + name,
    home: true,
    icon: "house",
  },
]);
export const places = Object.fromEntries(buildings.map((b) => [b.id, b]));
export const porch = (b) => ({ x: b.x - 19, y: b.y + 16 });
export { timeText as hourLabel } from "./cuaca.js";
const morning = [
  [115, 205],
  [181, 166],
  [370, 201],
  [313, 245],
  [154, 241],
  [278, 187],
];
const breakTime = [
  [162, 301],
  [200, 330],
  [320, 301],
  [290, 335],
  [205, 239],
  [323, 248],
];
const evening = [
  [110, 244],
  [266, 338],
  [610, 301],
  [364, 325],
  [170, 249],
  [790, 281],
];
const jobs = [
  "Merakit perabot",
  "Menata benih",
  "Menyiapkan pakan",
  "Memeriksa pasien",
  "Menempa besi",
  "Memasak sup",
];
const tasks = [
  "Mengukur papan",
  "Menyiram bibit",
  "Memeriksa telur",
  "Meracik obat",
  "Melebur bijih",
  "Menyeduh teh",
];
const stroll = [
  "Memperbaiki bangku",
  "Memetik bunga",
  "Memeriksa padang",
  "Jalan sore",
  "Beristirahat",
  "Belanja bahan",
];
export function schedule(s, i) {
  const home = "home" + i,
    work = "work" + i;
  const row = (from, room, action, point, place) => ({
    from,
    room,
    action,
    place: room ? places[room].name : place,
    x: point?.[0],
    y: point?.[1],
  });
  const household = (from, action) =>
    s.bond?.married && s.bond.i === i
      ? { from, room: "farmhouse", place: "Rumah kebun", action }
      : row(from, home, action);
  const shift = [8, 8, 8, 8, 8.5, 8.5][i],
    lunch = [12, 12, 12.5, 12.5, 12, 14][i],
    end = [17, 17.5, 16, 18, 17, 19][i];
  const picnic = (s.day - 1) % 7 === 6;
  return [
    household(0, "Tidur"),
    household(6, "Sarapan"),
    s.rain
      ? row(7, work, "Menyiapkan tempat kerja")
      : row(
          7,
          null,
          [
            "Mengantar pesanan",
            "Menata lapak",
            "Mengantar susu",
            "Senam pagi",
            "Memeriksa lampu",
            "Membagikan roti",
          ][i],
          morning[i],
          "Alun-alun",
        ),
    row(shift, work, jobs[i]),
    s.rain
      ? row(lunch, home, "Makan siang")
      : row(
          lunch,
          null,
          picnic ? "Piknik hari libur" : "Makan siang",
          breakTime[i],
          "Air mancur",
        ),
    row(lunch + 1, work, tasks[i]),
    s.rain
      ? row(end, home, "Berteduh")
      : row(
          end,
          null,
          stroll[i],
          evening[i],
          [
            "Taman",
            "Air mancur",
            "Padang timur",
            "Taman",
            "Alun-alun",
            "Jalan timur",
          ][i],
        ),
    household(i === 5 ? 20 : 19, "Makan malam"),
    household(21, "Tidur"),
  ];
}
export const currentTask = (s, i) =>
  schedule(s, i).findLast((t) => s.hour >= t.from);
export const onDuty = (s, i) => currentTask(s, i).room === "work" + i;
export function roomBlocked(id, x, y) {
  if (x < 42 || x > 378 || y < 108 || y > 239) return true;
  if ((x <= 83 || x >= 337) && y >= 200) return true;
  if (places[id].home)
    return (
      (x < 114 && y < 171) ||
      (x > 306 && y < 158) ||
      (x >= 160 && x <= 260 && y >= 136 && y < 177)
    );
  if (["work4", "work1"].includes(id) && y <= 184 && (x < 108 || x > 312))
    return true;
  return (
    (y < 158 && (x < 108 || x > 312)) ||
    (x >= 123 && x <= 297 && y >= 127 && y <= 158)
  );
}
export function clinic(s) {
  if (s.energy >= capacity(s)) return "Tenaga sudah penuh";
  if (s.gold < 15) return "Perlu 15 koin";
  s.gold -= 15;
  s.energy = capacity(s);
  s.hour += 0.5;
  return "Tenaga pulih sepenuhnya";
}
export function smelt(s, id) {
  const item = byId[id];
  if (item?.station !== "Tungku" || item.cat !== "Leburan")
    return "Pilih bahan leburan";
  if (s.gold < 5) return "Perlu 5 koin";
  // Jati lends his furnace for this recipe only.
  const result = make(s, item, undefined, "Tungku");
  if (result.startsWith("+")) s.gold -= 5;
  return result;
}
export function meal(s, id) {
  const dish = byId[id];
  if (!["sup-labu", "teh-madu", "telur-rebus"].includes(id))
    return "Pilih menu kedai";
  if (s.gold < dish.sell + 5) return "Koin belum cukup";
  s.gold -= dish.sell + 5;
  put(s, dish);
  return "+1 " + dish.name + " di tas";
}
