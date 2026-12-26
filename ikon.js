// Pixel motifs share a 20 x 20 grid. Four shades per material, lit from top left.
import { catalog, byId, named } from "./barang.js";
const ink = "#402339",
  white = "#fff7cf";
const colors = {
  red: "882340 d53543 fa5d42 ffb267",
  rose: "a2375d e75d84 ff91a3 ffe4ba",
  orange: "9d3825 e76625 ffa435 ffdf6f",
  gold: "985023 db8827 fbc343 fff19a",
  green: "235142 438640 82c941 d3f472",
  lime: "478639 89bc42 cfe557 fffbc1",
  pine: "133d40 227053 39ac72 a4ee83",
  mint: "176357 21a57d 66d79a d5ffb2",
  blue: "313679 3958ad 558bed 9aeaff",
  sky: "30556f 528bad 84d4e2 e2fff5",
  lilac: "58295f 8140a1 c175d4 fbb3ec",
  purple: "412556 64379a 9762d4 f4b8ff",
  beet: "741943 b82560 f14d87 ffb9bf",
  snow: "646081 a0b1c9 e3eee1 ffffea",
  cream: "9f5a3e d49757 fcd68a fff5c3",
  brown: "632d30 a24e2c d9843f fdc97a",
  grey: "35293b 554957 847589 c1b4bf",
  teal: "153962 196884 2eabb3 7fead7",
};
const pal = Object.fromEntries(
  Object.entries(colors).map(([k, v]) => [k, v.split(" ").map((x) => "#" + x)]),
);
const {
  green: G,
  pine: P,
  cream: C,
  brown: B,
  gold: Y,
  red: R,
  snow: W,
  grey: K,
  sky: S,
  orange: O,
} = pal;
const cache = new Map();
const fishes = catalog.filter((x) => x.cat === "Ikan");
const fishColors =
  "sky grey gold mint lime cream sky brown orange teal blue red pine blue grey sky purple rose mint lilac teal cream sky snow".split(
    " ",
  );
const plants = {
  pakcoy: "green",
  lobak: "snow",
  kentang: "cream",
  "kacang-polong": "lime",
  stroberi: "red",
  "kembang-kol": "snow",
  tulip: "rose",
  "cabai-merah": "red",
  mentimun: "green",
  terung: "purple",
  semangka: "green",
  melon: "lime",
  padi: "gold",
  "bunga-matahari": "gold",
  "labu-kuning": "orange",
  "ubi-jalar": "beet",
  "bawang-merah": "lilac",
  bayam: "pine",
  anggur: "purple",
  kedelai: "cream",
  krisan: "lilac",
  "lobak-salju": "sky",
  kubis: "green",
  "wortel-ungu": "purple",
  "daun-bawang": "lime",
  bit: "beet",
  brokoli: "pine",
  "sawi-putih": "lime",
  "bunga-salju": "sky",
  persik: "rose",
  ceri: "red",
  "jambu-biji": "lime",
  mangga: "orange",
  pisang: "gold",
  kelapa: "brown",
  "apel-merah": "red",
  pir: "lime",
  kesemek: "orange",
  jeruk: "orange",
  lemon: "gold",
  delima: "beet",
  "bunga-liar": "snow",
};
const minerals = {
  "batu-bara": "grey",
  "tanah-liat": "brown",
  "pasir-kuarsa": "cream",
  tembaga: "orange",
  besi: "grey",
  perak: "snow",
  emas: "gold",
  kuarsa: "sky",
  belerang: "gold",
  giok: "mint",
  kecubung: "purple",
  topas: "gold",
  rubi: "red",
  safir: "blue",
  zamrud: "pine",
  berlian: "sky",
  kaca: "teal",
};
function design(id) {
  const item = byId[id],
    cv = document.createElement("canvas");
  cv.width = cv.height = 20;
  const ctx = cv.getContext("2d");
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function oval(x, y, w, h, c) {
    for (let i = -h; i <= h; i++) {
      const a = Math.round(w * Math.sqrt(1 - (i * i) / (h + 0.28) ** 2));
      box(x - a, y + i, a * 2 + 1, 1, c);
    }
  }
  function ball(x, y, w, h, p) {
    oval(x, y, w, h, p[0]);
    oval(x, y - 1, w - 1, h - 1, p[1]);
    if (h > 1 && w > 1) {
      oval(x - 1, y - 1, w - 2, h - 2, p[2]);
      box(
        x - Math.floor(w / 2),
        y - Math.floor(h / 2) - 1,
        w > 3 ? 2 : 1,
        1,
        p[3],
      );
    }
  }
  function line(a, b, x, y, c, r = 1) {
    const n = Math.max(1, Math.abs(x - a), Math.abs(y - b));
    for (let i = 0; i <= n; i++)
      box(a + (i * (x - a)) / n, b + (i * (y - b)) / n, r, r, c);
  }
  function slab(x, y, w, h, p) {
    box(x, y, w, h, ink);
    box(x + 1, y + 1, w - 2, h - 2, p[1]);
    box(x + 1, y + 1, w - 3, h - 3, p[2]);
    box(x + 1, y + 1, w - 3, 1, p[3]);
  }
  function leaf(x, y, d, p = G) {
    line(x, y, x + 3 * d, y - 3, p[0], 2);
    box(x + 2 * d, y - 3, 3, 2, p[2]);
    box(x + 3 * d, y - 4, 2, 1, p[3]);
  }
  function bloom(x, y, p, r = 2) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      ball(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45, r, r, p);
    }
    ball(x, y, r, r, p === Y ? B : Y);
  }
  function cap(p) {
    box(9, 2, 2, 5, B[0]);
    leaf(10, 6, 1, p);
  }
  function gem(x, y, p, r = 5) {
    for (let j = -r; j <= r; j++) {
      const w = r - Math.max(0, Math.abs(j) - 1);
      box(x - w, y + j, 2 * w + 1, 1, p[0]);
      box(x - w, y + j, w + 1, 1, p[j > 0 ? 1 : 2]);
      box(x, y + j, w, 1, p[j > 0 ? 2 : 3]);
    }
    box(x - 2, y - 2, 2, 2, white);
    box(x - 3, y, 1, 1, white);
  }
  const p = pal[plants[id]] || G;
  if (id.startsWith("seed-") || id.startsWith("bibit-")) {
    const sub = named[item.name.slice(6)].id;
    if (id.startsWith("seed-")) {
      slab(3, 2, 14, 16, B);
      box(4, 5, 12, 10, white);
      box(5, 3, 9, 1, Y[2]);
      box(5, 15, 10, 1, Y[2]);
    } else {
      slab(5, 13, 10, 5, B);
      box(4, 12, 12, 2, O[1]);
      box(9, 6, 2, 7, B[0]);
      leaf(8, 9, -1);
      leaf(11, 11, 1);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pixel(sub), 4, id.startsWith("seed-") ? 4 : 0, 12, 12);
  } else if (item?.cat === "Ikan") {
    const i = fishes.indexOf(item),
      t = pal[fishColors[i]],
      h = 3 + (i % 3);
    if (id === "belut" || id === "sidat") {
      for (let a = 16; a > 2; a--) {
        const b = 10 + Math.sin(a * 0.58) * 4;
        ball(a, b, a < 7 ? 2 : 1, 2, t);
      }
      box(4, 10 + Math.sin(4 * 0.58) * 4, 1, 1, ink);
    } else {
      for (let k = 0; k < 5; k++)
        box(14 + k, 10 - ~~(k * 0.7), 1, 1 + 2 * ~~(k * 0.7), t[(k % 2) + 1]);
      line(6, 8 - h, 12, 11 - h, t[0], 2);
      box(9, 12, 3, h, t[1]);
      ball(8, 10, 6, h, t);
      line(5, 10 + h - 1, 11, 10 + h - 1, t[3]);
      for (let j = 0; j < 1 + (i % 4); j++)
        line(8 + j * 2, 11 - h, 7 + j * 2, 10, t[(i % 2) * 3]);
      box(4, 8, 3, 3, white);
      box(4, 9, 2, 2, ink);
      line(8, 11, 10, 12, t[0], 2);
      if (["lele", "patin"].includes(id)) line(2, 11, 1, 14, ink);
      if (id === "koi-emas") {
        box(6, 7, 3, 2, R[2]);
        box(11, 10, 2, 3, W[3]);
      }
    }
  } else if (item?.cat === "Hasil bubu") {
    if (id === "cumi-cumi") {
      for (let j = 0; j < 4; j++)
        line(6 + j * 2, 10, 4 + j * 3, 16 - (j % 2), pal.lilac[1], 2);
      ball(10, 7, 5, 6, pal.rose);
      box(7, 9, 2, 2, ink);
      box(12, 9, 2, 2, ink);
    }
    if (id === "kerang-pasir") {
      for (let j = 0; j < 5; j++)
        line(9, 15, 2 + j * 3, j === 0 || j === 4 ? 7 : 3, pal.rose[j % 3], 4);
      for (let j = 0; j < 5; j++) line(10, 15, 3 + j * 3, 7, white);
      slab(7, 15, 7, 3, C);
    }
    if (id === "kepiting-bakau") {
      for (let d of [-1, 1]) {
        for (let j = 0; j < 3; j++)
          line(9, 10, 9 + d * (7 - j), 12 + j * 2, R[1], 2);
        ball(10 + 6 * d, 6, 2, 3, R);
      }
      ball(10, 11, 5, 4, O);
      for (let x of [7, 11]) box(x, 8, 2, 2, ink);
    }
    if (id === "udang-galah") {
      line(3, 4, 11, 3, O[0]);
      for (let j = 0; j < 7; j++)
        ball(7 + Math.sin(j * 0.55) * 7, 6 + j * 1.5, 3, 2, pal.rose);
      ball(6, 7, 4, 3, O);
      box(4, 6, 2, 2, ink);
      box(3, 14, 4, 3, R[2]);
    }
  } else if (item?.cat === "Bunga" || id === "bunga-liar") {
    box(9, 7, 2, 11, P[0]);
    leaf(8, 16, -1);
    leaf(11, 14, 1);
    if (id === "tulip") {
      ball(10, 8, 5, 4, p);
      for (let x of [5, 9, 13]) line(x, 3, x, 7, p[2], 2);
    } else {
      bloom(10, 7, p, id === "bunga-liar" ? 1 : 2);
      if (id === "bunga-matahari") ball(10, 7, 3, 3, B);
    }
  } else if (id in plants) {
    if (
      ["lobak", "lobak-salju", "bit", "bawang-merah", "wortel-ungu"].includes(
        id,
      )
    ) {
      leaf(9, 6, -1);
      leaf(10, 6, 1);
      box(9, 2, 2, 5, P[1]);
      const long = id === "wortel-ungu" || id === "lobak-salju";
      line(10, 11, 8, 17, p[1], 2);
      ball(10, 10, long ? 3 : 5, long ? 5 : 4, p);
      if (id === "lobak") oval(10, 8, 4, 2, pal.rose[2]);
      if (long) box(8, 10, 3, 1, p[3]);
    } else if (
      ["pakcoy", "bayam", "sawi-putih", "daun-bawang", "kubis"].includes(id)
    ) {
      const t = id === "daun-bawang" ? 1 : id === "kubis" ? 5 : 3;
      for (let d of [-1, 1, 0]) {
        ball(10 + d * 4, 8 + Math.abs(d) * 2, t, 6, p);
        line(9, 16, 9 + d * 4, 7, p === P ? G[2] : white, 2);
      }
      if (id === "kubis") ball(10, 12, 6, 5, G);
    } else if (["kembang-kol", "brokoli"].includes(id)) {
      box(8, 9, 4, 8, G[2]);
      leaf(8, 15, -1);
      leaf(11, 16, 1);
      for (let [x, y] of [
        [6, 8],
        [14, 8],
        [10, 6],
      ])
        ball(x, y, 4, 4, p);
    } else if (id === "anggur" || id === "kedelai") {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i <= j; i++)
          ball(10 - j * 3 + i * 6, 15 - j * 4, 2, 2, p);
      cap();
    } else if (id === "padi" || id === "kacang-polong") {
      line(3, 16, 15, 3, G[0], 2);
      for (let j = 0; j < 4; j++) {
        ball(5 + 3 * j, 14 - 3 * j, 2, 2, p);
        if (id === "padi") {
          ball(4 + j * 3, 11 - j * 3, 1, 2, p);
          line(5 + j * 3, 13 - j * 3, 7 + j * 3, 12 - j * 3, Y[3]);
        }
      }
    } else if (
      ["mentimun", "terung", "cabai-merah", "ubi-jalar", "pisang"].includes(id)
    ) {
      if (id === "cabai-merah") {
        for (let i = 0; i < 12; i++) {
          const h = 14 - Math.round((i / 11) ** 2 * 9);
          oval(i + 3, h, 1 + (i % 2), Math.min(3, Math.floor(i / 3)), p[0]);
        }
        line(5, 14, 11, 11, p[2], 2);
        line(11, 11, 14, 6, p[2], 2);
        box(12, 8, 1, 2, white);
        leaf(13, 7, 1);
      } else if (id === "terung" || id === "ubi-jalar") {
        line(5, 14, 13, 6, p[0], 3);
        ball(8, 12, 5, 4, p);
        ball(11, 9, 4, 4, p);
        box(8, 8, 4, 5, p[2]);
        if (id === "terung") {
          leaf(12, 7, 1);
          box(10, 5, 5, 2, G[1]);
        }
      } else if (id === "pisang") {
        for (let i of [0, 3]) {
          for (let j = 0; j < 11; j++) {
            const h = 11 + i - Math.floor(j * j * 0.08);
            oval(4 + j, h, 2, 2, p[0]);
            box(j + 3, h - 1, 2, 2, p[2]);
          }
          box(14, 2, 2, 2, G[0]);
        }
      } else {
        line(4, 12, 12, 4, G[0], 5);
        line(5, 12, 13, 4, G[1], 3);
        line(5, 12, 12, 5, G[3]);
        box(8, 12, 1, 1, G[2]);
      }
    } else if (id === "ceri") {
      line(12, 3, 6, 12, P[0]);
      line(12, 3, 14, 12, P[0]);
      leaf(11, 6, -1);
      ball(6, 12, 4, 4, p);
      ball(14, 13, 3, 3, p);
    } else if (id === "labu-kuning") {
      for (let dx of [-4, 4, 0]) ball(10 + dx, 11, 4, 5, O);
      cap();
    } else {
      const h = ["semangka", "melon", "kelapa"].includes(id) ? 7 : 5;
      if (id === "pir") ball(10, 8, 3, 5, p);
      ball(
        10,
        id === "pir" ? 13 : 11,
        id === "mangga" ? 5 : 6,
        id === "mangga" ? 6 : h,
        p,
      );
      if (["semangka", "melon"].includes(id))
        for (let i of [6, 10, 14]) line(i, 6, i - 1, 15, p[1]);
      else if (
        ["kelapa", "kentang", "stroberi", "jeruk", "delima"].includes(id)
      ) {
        for (let [x, y] of [
          [7, 11],
          [9, 14],
          [12, 10],
          [13, 13],
        ])
          box(
            x,
            y,
            id === "kelapa" ? 2 : 1,
            1,
            id === "stroberi" ? Y[3] : p[0],
          );
      }
      if (!["kentang", "kelapa", "melon"].includes(id)) cap();
      if (["stroberi", "kesemek", "delima"].includes(id))
        leaf(8, 8, -1, id === "delima" ? R : G);
      if (id === "stroberi") box(9, 16, 3, 2, p[1]);
      if (id === "persik") line(10, 8, 11, 14, p[1]);
    }
  } else if (
    item?.low ||
    item?.cat === "Leburan" ||
    item?.cat === "Perhiasan"
  ) {
    const k = minerals[id] ? id : id.split("-").pop(),
      t = pal[minerals[k]];
    if (id.startsWith("batangan-") || id === "kaca") {
      for (let j = 0; j < 7; j++)
        box(6 - Math.floor(j / 2), 5 + j, 11, 4, t[j > 4 ? 0 : 2]);
      box(5, 10, 10, 3, t[1]);
      line(6, 5, 3, 11, t[3]);
      line(5, 9, 14, 9, t[3]);
      box(11, 6, 3, 1, t[3]);
    } else if (item.cat === "Perhiasan") {
      const metal =
        id.includes("kecubung") || id.includes("giok") || id.includes("topas")
          ? W
          : Y;
      if (id.startsWith("cincin")) {
        oval(10, 12, 6, 5, metal[1]);
        oval(10, 12, 4, 3, ink);
        oval(10, 12, 3, 2, white);
        gem(10, 6, t, 4);
      } else if (id.startsWith("liontin")) {
        for (let d of [-1, 1]) line(9 + 7 * d, 2, 9, 12, metal[1], 2);
        gem(10, 12, t, 5);
      } else if (id.startsWith("bros")) {
        bloom(10, 10, metal, 3);
        gem(10, 10, t, 4);
      } else {
        for (let d = 0; d < 3; d++) line(4 + d * 5, 4, 6 + d * 3, 13, Y[2], 3);
        slab(3, 12, 15, 5, Y);
        gem(10, 9, t, 3);
      }
    } else if (item.cat === "Batu mulia" || id === "kuarsa")
      gem(10, 10, t, k === "berlian" ? 8 : 7);
    else {
      const ore = id.startsWith("bijih-");
      ball(10, 11, 7, 6, ore ? K : t);
      for (let [x, y] of [
        [6, 10],
        [11, 6],
        [13, 12],
      ])
        ball(x, y, 2, 2, t);
      if (ore) box(7, 14, 2, 1, t[3]);
    }
  } else misc(id, item, { box, oval, ball, line, leaf, slab, bloom, gem });
  // Give the complete silhouette a single dark pixel of outline.
  const buf = ctx.getImageData(0, 0, 20, 20).data;
  ctx.globalCompositeOperation = "destination-over";
  for (let i = 0; i < 400; i++)
    if (buf[4 * i + 3]) {
      const x = i % 20,
        y = (i / 20) | 0;
      box(x - 1, y, 3, 1, ink);
      box(x, y - 1, 1, 3, ink);
    }
  return cv;
}
function pixel(id) {
  if (!cache.has(id)) cache.set(id, design(id));
  return cache.get(id);
}
export function customArt(canvas, id) {
  const c = pixel(id);
  canvas.width = canvas.height = 20;
  canvas.getContext("2d").drawImage(c, 0, 0);
}
export function stamp(ctx, id, x, y, size) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pixel(id), Math.round(x), Math.round(y), size, size);
}
function misc(id, x, { box, oval, ball, line, leaf, slab, bloom, gem }) {
  const L = pal.lilac,
    V = pal.purple,
    M = pal.mint,
    F = pal.rose;
  if (id === "journal") {
    slab(3, 3, 14, 15, B);
    box(4, 14, 12, 2, white);
    box(5, 3, 2, 11, B[0]);
    leaf(10, 11, 1);
    box(12, 14, 2, 5, R[1]);
    return;
  }
  if (id === "apple") {
    ball(10, 11, 6, 6, R);
    leaf(8, 5, -1);
    return;
  }
  if (["meadow", "daun-teh", "mint", "rumput-laut"].includes(id)) {
    const t = { meadow: G, "daun-teh": P, mint: M, "rumput-laut": pal.teal }[
      id
    ];
    for (let k of [-1, 0, 1]) {
      line(9, 16, 9 + k * 4, 6, t[1], 2);
      leaf(9 + 4 * k, 9, k || 1, t);
      leaf(9 + 2 * k, 14, k || -1, t);
    }
    return;
  }
  if (
    [
      "renovasi-rumah",
      "bangun-lantai-atas",
      "ranch",
      "perluas-kandang",
    ].includes(id)
  ) {
    const t = id.includes("rumah") || id.includes("atas") ? C : R;
    const y = ["ranch", "renovasi-rumah"].includes(id) ? 8 : 5;
    slab(3, y, 14, 18 - y, t);
    for (let i = 0; i < 6; i++)
      box(8 - i, y + i - 4, 4 + i * 2, 2, t === C ? R[(i % 2) + 1] : K[1]);
    slab(8, 12, 5, 6, B);
    box(5, 12, 2, 2, S[3]);
    box(14, 12, 2, 2, S[3]);
    if (y === 5) box(9, 5, 2, 3, Y[3]);
    return;
  }
  if (id === "irigasi") {
    line(3, 16, 15, 16, K[1], 2);
    box(9, 9, 2, 7, B[1]);
    for (let i of [-1, 1])
      for (let j = 0; j < 8; j++)
        box(9 + i * j, 6 + Math.round((j - 4) ** 2 * 0.3), 2, 2, S[2]);
    return;
  }
  if (x.gear) {
    switch (id) {
      case "perahu":
        line(9, 2, 9, 15, B[0], 2);
        for (let j = 0; j < 9; j++)
          box(11, 3 + j, 1 + Math.floor(j * 0.7), 1, W[3]);
        for (let j = 0; j < 5; j++) box(2 + j, 12 + j, 16 - 2 * j, 1, B[j % 3]);
        box(2, 17, 15, 1, S[2]);
        break;
      case "beliung":
        line(3, 16, 14, 3, B[0], 2);
        line(4, 15, 14, 4, B[2]);
        line(5, 3, 16, 11, K[1], 3);
        line(5, 3, 16, 11, W[2]);
        box(4, 3, 3, 2, K[1]);
        box(17, 11, 1, 4, K[1]);
        break;
      case "bubu":
        slab(4, 6, 13, 11, B);
        oval(10, 6, 6, 3, Y[1]);
        oval(10, 6, 4, 2, ink);
        for (let j = 5; j < 16; j += 3) box(j, 9, 1, 7, B[0]);
        box(5, 12, 11, 1, Y[1]);
        break;
      case "tungku":
        slab(5, 3, 10, 8, K);
        slab(3, 8, 14, 10, K);
        ball(10, 13, 4, 4, R);
        ball(10, 14, 2, 2, Y);
        break;
      case "meja-perhiasan":
        slab(2, 10, 16, 4, B);
        for (let j of [3, 14]) box(j, 14, 3, 4, B[0]);
        gem(7, 7, M, 3);
        gem(14, 8, L, 2);
        break;
      case "dapur":
        slab(3, 9, 14, 9, B);
        slab(6, 12, 8, 5, K);
        box(7, 14, 6, 1, O[2]);
        slab(5, 4, 10, 6, S);
        box(7, 3, 6, 2, K[1]);
        box(9, 2, 2, 1, ink);
        break;
      case "gentong":
        ball(10, 11, 6, 7, B);
        slab(4, 3, 13, 4, C);
        box(6, 7, 9, 2, R[1]);
        break;
      case "alat-peras":
        slab(3, 3, 14, 3, B);
        box(9, 6, 2, 5, K[1]);
        slab(4, 10, 12, 7, B);
        box(6, 10, 8, 2, V[2]);
        box(15, 14, 3, 1, K[2]);
        box(16, 16, 2, 2, L[2]);
        break;
      case "alat-keju":
        slab(3, 6, 14, 12, O);
        oval(10, 6, 7, 3, Y[2]);
        oval(10, 6, 5, 2, C[3]);
        box(4, 13, 12, 2, K[1]);
        box(10, 9, 3, 3, Y[1]);
        break;
      case "pemintal":
        ball(8, 10, 6, 6, B);
        for (let j = 0; j < 8; j++)
          line(
            8,
            10,
            8 + 5 * Math.cos(j * 0.79),
            10 + 5 * Math.sin(j * 0.79),
            B[0],
          );
        slab(15, 6, 3, 9, C);
        box(3, 16, 15, 2, B[0]);
        break;
      case "pengasap":
        slab(4, 6, 12, 12, K);
        slab(6, 11, 8, 6, B);
        box(6, 3, 3, 4, K[0]);
        for (let i = 0; i < 3; i++) box(6, 9 + 3 * i, 8, 1, O[1]);
        break;
      case "kotak-lebah":
        for (let j = 0; j < 3; j++) slab(4, 5 + j * 4, 12, 5, Y);
        box(2, 4, 16, 2, B[0]);
        box(5, 2, 10, 2, O[2]);
        box(7, 14, 6, 2, ink);
        break;
      case "lampu-kristal":
        slab(8, 9, 4, 9, B);
        gem(10, 7, S, 5);
        box(9, 6, 2, 3, white);
        box(4, 16, 12, 2, B[0]);
        break;
      case "kolam-hias":
        oval(10, 11, 8, 6, K[2]);
        oval(10, 10, 7, 5, S[1]);
        oval(10, 9, 6, 4, S[2]);
        ball(7, 8, 3, 2, O);
        box(12, 11, 4, 1, white);
        leaf(13, 8, 1);
        break;
    }
    return;
  }
  if (
    (id.startsWith("telur-") && id !== "telur-rebus") ||
    id === "bulu-anggora" ||
    id === "wol-alpaka"
  ) {
    if (id.startsWith("telur-") && id !== "telur-rebus") {
      const q = id === "telur-puyuh";
      ball(10, 10, q ? 4 : 6, q ? 6 : 7, q ? C : id === "telur-asin" ? W : M);
      if (q)
        for (let i = 0; i < 5; i++)
          box(7 + ((i * 7) % 5), 6 + i * 2, 2, 1, B[0]);
      if (id === "telur-asin") ball(10, 11, 3, 3, O);
    } else
      for (let [a, b] of [
        [6, 10],
        [10, 7],
        [14, 11],
        [9, 13],
      ])
        ball(a, b, 4, 4, id === "wol-alpaka" ? C : W);
    return;
  }
  if (id.startsWith("jamur-")) {
    let t = id === "jamur-salju" ? S : id === "jamur-tiram" ? C : B;
    for (let [a, b] of [
      [6, 10],
      [13, 7],
    ]) {
      box(a - 1, b, 3, 7, C[3]);
      oval(a, b, 4, 3, t[0]);
      oval(a, b - 1, 4, 2, t[2]);
      box(a - 2, b - 2, 2, 1, white);
    }
    return;
  }
  if (id === "rebung") {
    for (let j = 0; j < 14; j++)
      box(9 - (j >> 1), j + 3, 2 + (j >> 1) * 2, 1, j % 4 ? Y[2] : G[1]);
    return;
  }
  if (id === "jahe") {
    for (let [a, b] of [
      [5, 13],
      [8, 10],
      [8, 6],
      [12, 11],
      [15, 8],
    ])
      ball(a, b, 3, 3, C);
    return;
  }
  if (id === "kastanya" || id === "kastanya-panggang") {
    ball(10, 11, 6, 6, B);
    oval(10, 15, 5, 2, C[2]);
    box(9, 3, 2, 3, B[0]);
    if (id.includes("panggang")) line(6, 8, 12, 12, Y[3], 2);
    return;
  }
  if (id === "getah-pinus") {
    ball(10, 12, 6, 5, O);
    for (let j = 0; j < 8; j++)
      box(9 - (j >> 1), 2 + j, 2 + (j >> 1) * 2, 1, Y[2]);
    return;
  }
  if (id === "buah-beri-liar") {
    leaf(8, 6, -1);
    for (const [a, b] of [
      [6, 11],
      [13, 8],
      [12, 14],
    ])
      ball(a, b, 3, 3, V);
    return;
  }
  if (id === "lilin-lebah") {
    for (let [a, b] of [
      [6, 7],
      [14, 7],
      [10, 14],
    ])
      ball(a, b, 4, 4, Y);
    return;
  }
  if (id.startsWith("buket")) {
    const t = {
      "buket-musim": F,
      "buket-bunga-matahari": Y,
      "buket-krisan": L,
      "buket-bunga-salju": S,
      "buket-bunga-liar": W,
    }[id];
    for (let i of [-1, 0, 1]) {
      line(10, 16, 9 + 5 * i, 6, G[1], 2);
      bloom(10 + 5 * i, 5 + Math.abs(i) * 4, t, 1);
    }
    box(7, 13, 6, 2, R[1]);
    return;
  }
  if (id.startsWith("benang")) {
    const t = id === "benang-wol" ? F : id === "benang-halus" ? W : C;
    ball(10, 10, 7, 7, t);
    for (let i = 4; i < 11; i += 3) line(i, 6, i + 6, 14, t[1]);
    return;
  }
  if (id.startsWith("syal")) {
    const t = id === "syal-wol" ? R : pal.blue;
    slab(9, 5, 6, 13, t);
    slab(3, 3, 14, 7, t);
    box(5, 6, 10, 2, white);
    box(10, 14, 4, 2, white);
    return;
  }
  if (id === "sarung-tangan") {
    ball(10, 9, 5, 7, F);
    ball(5, 10, 2, 3, F);
    slab(5, 14, 11, 4, W);
    return;
  }
  if (id === "lilin-tambang") {
    slab(7, 7, 7, 11, W);
    ball(10, 5, 2, 3, O);
    return;
  }
  if (id === "pupuk-mineral") {
    ball(10, 12, 6, 6, C);
    slab(6, 3, 8, 4, B);
    leaf(9, 15, 1);
    return;
  }
  if (["keju", "keju-kerbau", "tempe"].includes(id)) {
    const t = id === "tempe" ? C : id === "keju" ? Y : O;
    slab(3, 8, 14, 8, t);
    for (let j = 0; j < 5; j++) box(4 + j, 8 - j, 12 - j * 2, 1, t[3]);
    for (let [a, b] of [
      [6, 11],
      [12, 10],
      [10, 13],
    ])
      box(a, b, 2, 2, t[1]);
    return;
  }
  const drinks = {
    "susu-kerbau": K,
    "yoghurt-kambing": G,
    "minyak-trufel": B,
    "saus-tomat": R,
    sambal: O,
    acar: G,
    "sawi-asin": M,
    "selai-stroberi": R,
    "selai-persik": F,
    "selai-beri": V,
    "jus-jambu": F,
    "sari-apel": O,
    "jus-jeruk": Y,
    "teh-madu": C,
    "sari-delima": R,
    "jus-anggur": V,
    "jus-bit": pal.beet,
    "wedang-jahe": O,
    "susu-beri": L,
    madu: Y,
  };
  if (drinks[id]) {
    const t = drinks[id],
      jar = x.station === "Gentong" || id === "madu" || id === "sambal";
    const top = jar ? 6 : 8;
    slab(6, 3, 8, 7, W);
    slab(4, top, 12, 18 - top, W);
    box(
      5,
      top + 1,
      10,
      16 - top,
      id === "susu-kerbau" || id === "yoghurt-kambing" ? W[3] : t[2],
    );
    slab(
      jar ? 4 : 6,
      2,
      jar ? 12 : 8,
      4,
      id.startsWith("selai") ? R : id === "madu" ? B : t,
    );
    box(6, top + 1, 1, 6, white);
    box(8, 11, 6, 4, t[0]);
    box(9, 12, 3, 2, t[3]);
    if (id === "wedang-jahe") box(8, 12, 3, 2, B[2]);
    if (id.startsWith("selai")) box(4, 6, 12, 1, white);
    if (id === "sambal" || id === "acar" || id.startsWith("sari"))
      leaf(11, 7, 1);
    return;
  }
  const food = catalog.filter((y) => y.station).indexOf(x);
  const t =
      {
        "sup-labu": O,
        "sup-akar": Y,
        "sup-ikan": C,
        "sup-kerang": W,
        "sup-kepiting": R,
        "tumis-jamur": B,
        "tumis-udang": O,
        "sup-jamur-salju": W,
        "sup-kod": S,
      }[id] || [R, O, Y, C, B, P, F, M][food % 8],
    dish = [W, S, B, M, V][food % 5];
  if (
    id.includes("asap") ||
    id.includes("bakar") ||
    id.includes("panggang") ||
    id.includes("goreng")
  ) {
    const fish =
      x.materials &&
      Object.keys(x.materials).some((a) => named[a].cat === "Ikan");
    oval(10, 13, 8, 4, dish[1]);
    oval(10, 12, 8, 3, W[3]);
    if (fish) box(14, 7, 4, 7, O[1]);
    ball(9, 10, 6, 4, id === "pisang-bakar" || id === "jagung-bakar" ? Y : B);
    for (let j = 0; j < 3; j++) line(7 + 3 * j, 7, 5 + 3 * j, 11, O[0]);
    if (fish) box(4, 9, 2, 2, ink);
    leaf(12, 8, 1);
    box(6, 14, 4, 2, t[2]);
    if (id.includes("asap")) {
      line(7, 2, 6, 5, W[2]);
      box(10, 3, 1, 2, white);
    }
    if (id === "sidat-panggang") line(4, 9, 10, 6, Y[2]);
    if (id === "cumi-bakar") oval(8, 9, 2, 2, W[2]);
  } else {
    oval(10, 12, 7, 5, dish[0]);
    oval(10, 11, 7, 5, dish[2]);
    box(7, 16, 6, 2, dish[0]);
    oval(10, 10, 8, 4, ink);
    oval(10, 9, 8, 4, W[3]);
    oval(10, 9, 7, 3, t[1]);
    for (let i = 0; i < 6; i++) {
      const a = 4 + ((food * 7 + i * 9) % 11),
        b = 7 + ((food + 3 * i) % 5);
      box(a, b, 2, 2, [G[2], O[2], t[3], white][i % 4]);
    }
    if (id.includes("rebus")) ball(10, 9, 3, 3, W);
    if (id.startsWith("nasi")) {
      ball(9, 7, 4, 3, W);
      box(7, 6, 3, 1, t[0]);
    }
    if (id === "sup-labu") {
      ball(8, 8, 3, 2, Y);
      leaf(12, 9, 1);
    }
    if (id === "sup-kepiting") {
      ball(7, 6, 3, 2, O);
      ball(13, 6, 2, 2, R);
    }
    if (id === "tumis-udang") {
      ball(6, 7, 3, 2, F);
      ball(10, 9, 2, 2, F);
    }
    if (id === "tumis-jamur") {
      box(6, 6, 3, 4, C[3]);
      oval(7, 5, 3, 1, B[1]);
    }
    if (id.startsWith("sup")) {
      box(6, 2, 1, 3, W[3]);
      box(11, 2, 1, 2, W[3]);
    } else line(12, 9, 16, 2, B[1], 2);
  }
}
export function scenery(c, tab, x, s, drawItem) {
  c.width = 280;
  c.height = 64;
  const ctx = c.getContext("2d"),
    mine = tab === "Tambang",
    fish = tab === "Pancing";
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const sky = s.hour >= 18 ? "#535279" : "#84d6df";
  box(0, 0, 280, 64, mine ? (s.lit ? "#90544a" : "#372543") : sky);
  for (let i = 0; i < 280; i += 2) {
    const y = mine
      ? 6 + 5 * Math.cos(i * 0.17) + Math.abs(6 * Math.sin(i * 0.45))
      : 24 + 5 * Math.sin(i * 0.1) + 5 * Math.cos(i * 0.036);
    box(i, mine ? 0 : y, 2, mine ? y : 36, mine ? "#211d34" : "#4a8580");
    if (!mine) box(i, y + 6, 2, 26, "#28574b");
  }
  const ground = fish ? "#3187ae" : mine ? "#684459" : "#80bb48";
  box(0, 36, 280, 28, ground);
  for (let i = 0; i < 95; i++)
    box(
      (71 * i) % 279,
      37 + ((19 * i) % 26),
      (i % 7) + 1,
      1,
      fish ? "#8cdeeb" : mine ? "#ab6860" : "#cee777",
    );
  if (mine) {
    for (let j of [4, 208]) {
      let w = j === 4 ? 54 : 62;
      for (let k of [j, j + w]) {
        box(k, 1, 6, 48, B[0]);
        box(k, 1, 3, 48, B[2]);
      }
      box(j, 3, w, 6, B[1]);
      box(j, 3, w, 2, B[2]);
      box(j + 13, 8, 1, 9, ink);
      box(j + 10, 16, 7, 8, Y[1]);
      box(j + 11, 17, 5, 5, Y[3]);
    }
  } else {
    for (let j of [11, 44, 75, 194, 223, 258]) {
      box(j, 19, 4, 21, B[0]);
      for (let k = 0; k < 4; k++) {
        const a = j - 12 + k * 7;
        box(a, 16 - (k % 3) * 4, 13, 17, P[0]);
        box(a + 1, 14 - (k % 3) * 4, 11, 14, P[1]);
        box(a, 13 - (k % 3) * 4, 9, 5, G[2]);
      }
    }
    if (fish) {
      box(0, 40, 73, 8, B[1]);
      box(0, 40, 73, 2, C[2]);
      box(5, 46, 5, 14, B[0]);
      box(62, 46, 5, 14, B[0]);
    }
  }
  if (x) {
    const cv = document.createElement("canvas");
    drawItem(cv, x.id);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, 120, 17, 38, 38);
  }
}
