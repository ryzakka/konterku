import { removeUnits } from "./keahlian.js";
import { advance } from "./ekonomi.js";
import { season, capacity } from "./musim.js";
export { seasons, season, seasonIndex, capacity, date } from "./musim.js";
export const residents = [
  {
    name: "Rafi",
    job: "Tukang kayu",
    gift: "Jagung",
    x: -256,
    y: 123,
    color: "#29708d",
    hello:
      "Dengar suara ketukan? Aku lagi bikin kusen. Kalau ada kayu lebih, kita bisa mulai bangun kandang.",
    friend:
      "Masih ingat kusen pertamaku? Miring sedikit, tapi pintunya masih kuat sampai sekarang.",
  },
  {
    name: "Nara",
    job: "Pedagang benih",
    gift: "Tomat",
    x: 200,
    y: 113,
    color: "#b6325a",
    hello: "Pagi tadi aku menata lapak. Mau tahu hasil kebun yang lagi dicari?",
    friend:
      "Kusisihkan benih dari panen terbaik untukmu. Senang rasanya punya teman berkebun.",
  },
  {
    name: "Bima",
    job: "Peternak",
    gift: "Telur",
    x: 656,
    y: 125,
    color: "#42783b",
    hello:
      "Mau beternak? Aku menjual peternakan dan hewan. Pilih slot kosong untuk membeli ternak.",
    friend:
      "Anak sapi yang dulu pemalu itu sekarang langsung mengenali langkahmu!",
  },
  {
    name: "Lila",
    job: "Dokter desa",
    gift: "Wortel",
    x: 430,
    y: 125,
    color: "#398998",
    hello:
      "Kalau kepalamu mulai pusing setelah dari tambang, mampir ke klinik. Ada ranjang kosong di dekat jendela.",
    friend:
      "Sejak kamu rajin mampir, pot tanaman di klinik selalu ada yang memperhatikan. Terima kasih, ya.",
  },
  {
    name: "Jati",
    job: "Pandai besi",
    gift: "Ikan nila",
    x: -30,
    y: 125,
    color: "#994733",
    hello:
      "Bawa tiga bijih sejenis dan sepotong batu bara. Aku bisa melebur semuanya jadi satu batangan.",
    friend:
      "Dengar bunyi logamnya? Sekarang kamu juga bisa membedakan besi dari tembaga.",
  },
  {
    name: "Sari",
    job: "Pemilik kedai",
    gift: "Susu",
    x: 882,
    y: 123,
    color: "#cc6645",
    hello:
      "Supku paling enak kalau masih mengepul. Mau semangkuk sebelum kembali ke ladang?",
    friend:
      "Aku selalu menyisakan tempat di dekat jendela buatmu. Dari sana kebunmu kelihatan.",
  },
];
export const plans = {
  barn: [
    [
      "Bangun kandang",
      60,
      3,
      1,
      1,
      "4 slot ternak · Ayam menghasilkan 2 telur",
    ],
    [
      "Perluas kandang",
      120,
      5,
      3,
      2,
      "8 slot ternak · Hasil semua hewan dua kali lipat",
    ],
  ],
  home: [
    ["Renovasi rumah", 80, 4, 2, 0, "Tenaga maksimal naik menjadi 25"],
    ["Bangun lantai atas", 160, 6, 3, 2, "Tenaga maksimal naik menjadi 30"],
  ],
};
export function initFarm(s) {
  s.home ??= 0;
  s.barn ??= 0;
  s.friends ??= [];
  for (const i of residents.keys())
    s.friends[i] ??= { points: 0, talk: 0, gift: 0 };
}
export function order(s, id) {
  if (s.project) return false;
  const plan = plans[id][s[id]];
  if (!plan) return false;
  const [, gold, wood, rock, fiber] = plan,
    m = s.materials;
  if (s.gold < gold || m.Kayu < wood || m.Batu < rock || m.Serat < fiber)
    return false;
  s.gold -= gold;
  m.Kayu -= wood;
  m.Batu -= rock;
  m.Serat -= fiber;
  s.project = id;
  return true;
}
export function morning(s) {
  const built = s.project;
  if (built) {
    s[built]++;
    delete s.project;
  }
  for (const a of s.herd || []) if (a) a.outside = false;
  s.day++;
  s.hour = 6;
  s.energy = capacity(s);
  s.rain = s.day % season(s.day).rain === 0;
  for (const p of s.plots) {
    if (p.crop && p.wet) p.age++;
    p.wet = !!(s.rain || s.irrigation);
  }
  advance(s);
  return built;
}
export function socialize(s, i, kind) {
  const friend = s.friends[i],
    gift = residents[i].gift;
  if (friend[kind] === s.day) return false;
  if (kind === "gift") {
    if (!s.bag[gift]?.n) return false;
    removeUnits(s.bag, gift);
  }
  friend[kind] = s.day;
  const before = friend.points;
  friend.points = Math.min(10, before + (kind === "gift" ? 2 : 1));
  if (before < 5 && friend.points >= 5) {
    s.stock.tomato += 3;
    return "Teman dekat! +3 benih tomat";
  }
  return kind === "gift"
    ? "Terima kasih untuk hadiahnya!"
    : "Senang mengobrol denganmu!";
}
