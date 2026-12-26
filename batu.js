import { farmArt } from "./seni.js";
import { stroke } from "./garis.js";
import { impact } from "./aksi.js";
import { accuracy } from "./tambang.js";
import { randomSource } from "./wilayah.js";

const ink = "#211629";
const tints = {
  "batu-bara": "#929bbf",
  "tanah-liat": "#ff9257",
  "pasir-kuarsa": "#fae1af",
  "bijih-tembaga": "#ff9054",
  kuarsa: "#fbc6ff",
  "bijih-besi": "#d1d1da",
  belerang: "#ffda42",
  "batu-giok": "#4af6b7",
  "bijih-perak": "#d9eeff",
  kecubung: "#c589ff",
  topas: "#ffac38",
  "bijih-emas": "#ffcf44",
  rubi: "#ff5366",
  safir: "#609aff",
  zamrud: "#39e68b",
  berlian: "#77faff",
};
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function shard({ box }, x, y, h, c) {
  const w = Math.ceil(h * 0.28);
  for (let i = 0; i < h; i++) {
    const u = Math.min(w, Math.floor(i * 0.7));
    box(x - u - 1, y - h + i, 2 * u + 3, 1, ink);
    box(x - u, y - h + i, 2 * u + 1, 1, c);
    box(x, y - h + i, u, 1, "#3c184e88");
    if (i < h * 0.6) box(x - u, y - h + i, 1, 1, "#fffbde");
  }
}
function cavern(ctx, floor) {
  const { box, oval } = farmArt(ctx),
    rand = randomSource(floor + 164);
  const stone =
    floor < 6
      ? ["#332035", "#4d3040", "#75474c", "#b86a49"]
      : floor < 13
        ? ["#161d36", "#233052", "#384875", "#52668e"]
        : ["#211837", "#362256", "#52316e", "#815497"];
  const gems = floor < 6 ? "#ffb65b" : floor < 13 ? "#54e3ed" : "#cc86ff";
  box(0, 0, 320, 150, stone[0]);
  for (let i = 0; i < 170; i++) {
    const x = rand(320),
      y = rand(98),
      w = rand(14) + 8,
      h = rand(24) + 7;
    box(x, y, w, h, "#21162e");
    box(x + 1, y, w - 2, h - 2, stone[rand(2)]);
    box(x + 3, y, w - 6, 2, stone[2]);
  }
  for (let i = 0; i < 37; i++) {
    const x = i * 9,
      h = rand(38) + 8;
    for (let j = 0; j < h; j++) {
      const w = Math.ceil((h - j) / 4);
      box(x - w, j, 2 * w + 2, 1, ink);
      box(x - w + 1, j, w, 1, stone[1]);
    }
  }
  for (let i = 0; i < 4; i++) {
    const k = i * 5;
    box(26 + k, 38 + k, 65 - 2 * k, 75 - k, stone[3 - i]);
  }
  box(46, 58, 25, 49, ink);
  box(0, 101, 320, 49, stone[1]);
  for (let i = 0; i < 260; i++)
    box(rand(320), 101 + rand(49), rand(8) + 1, rand(2) + 1, stone[rand(3)]);
  for (let i = 0; i < 14; i++) {
    const w = 6 + i * 2;
    box(59 - w, 99 + i * 4, w * 2, 2, ink);
    for (const d of [-1, 1]) box(58 + d * (w - 3), 97 + i * 4, 3, 4, "#827186");
  }
  for (const x of [23, 86, 280]) {
    box(x - 7, 6, 14, 103, ink);
    box(x - 5, 8, 10, 99, "#713834");
    box(x - 4, 8, 3, 98, "#b5603b");
    for (let j = 0; j < 17; j++)
      box(x + rand(8) - 4, 12 + rand(86), 1, rand(7) + 1, "#542333");
    for (const y of [24, 91]) {
      box(x - 8, y, 16, 8, ink);
      box(x - 7, y + 1, 14, 5, "#7d6883");
      box(x - 5, y + 2, 2, 2, "#f7d790");
    }
  }
  for (const x of [23, 280]) {
    const d = x < 100 ? 1 : -1;
    stroke(box, x, 43, x + 32 * d, 13, 10, ink);
    stroke(box, x, 43, x + 32 * d, 13, 6, "#a45236");
  }
  box(0, 7, 320, 12, ink);
  box(0, 8, 320, 7, "#763633");
  box(0, 8, 320, 2, "#cf794d");
  for (let i = 0; i < 35; i++)
    box(rand(320), 10 + rand(4), rand(15) + 2, 1, "#552334");
  for (const x of [10, 86, 158, 256, 303]) {
    const y = x === 158 ? 97 : 115;
    glow(ctx, x, y - 10, 38, gems + "47");
    for (let i = 0; i < 7; i++)
      shard(farmArt(ctx), x + rand(25) - 12, y + rand(5), 9 + rand(20), gems);
  }
  for (let j = 0; j < 36; j++) {
    const x = rand(320),
      y = j < 13 ? 143 + rand(10) : 106 + rand(10),
      w = rand(10) + 4;
    oval(x, y, w, 5, ink);
    oval(x, y - 2, w - 2, 4, stone[2]);
    box(x - 3, y - 5, 5, 2, stone[3]);
  }
  for (const x of [39, 265]) {
    box(x - 1, 16, 2, 24, ink);
    box(x - 7, 36, 15, 21, ink);
    box(x - 5, 39, 11, 15, "#ac472c");
    box(x - 4, 40, 9, 11, "#ffb337");
    box(x - 2, 41, 5, 9, "#fffcc4");
    box(x - 6, 51, 13, 2, "#632126");
    box(x - 2, 34, 5, 3, "#d88236");
  }
}
function boulder(art, item, hits) {
  const { box, oval } = art,
    c = tints[item.id];
  const palette = ["#281729", "#483a56", "#63566e", "#90768a", "#ddb49d"];
  // Stepped facets, a weathered top edge and exposed mineral seams.
  for (let j = 0; j < 74; j++) {
    const a = Math.floor(
      Math.max(0, 20 - j) * 0.85 +
        Math.max(0, 41 - j) * 0.3 +
        Math.max(0, j - 61) * 0.74,
    );
    const b = Math.floor(
      Math.max(0, 32 - j) * 0.86 +
        Math.max(0, 48 - j) * 0.28 +
        Math.max(0, j - 54) * 0.87,
    );
    const x = 157 + a,
      y = 50 + j,
      w = 99 - a - b;
    const seam = Math.floor(211 + 0.42 * j);
    box(x - 2, y, w + 4, 1, ink);
    box(x, y, w, 1, palette[j > 65 ? 1 : 2]);
    box(seam, y, Math.max(0, x + w - seam), 1, palette[j > 57 ? 0 : 1]);
    if (j < 64)
      box(x, y, Math.max(0, 187 + Math.floor(j * 0.12) - x), 1, palette[3]);
    if (j < 14) box(x, y, w, 1, palette[j < 4 ? 4 : 3]);
    box(x, y, 3, 1, palette[j > 51 ? 2 : 4]);
  }
  const rand = randomSource(277);
  for (let i = 0; i < 96; i++) {
    const x = 168 + rand(68),
      y = 64 + rand(46);
    box(x, y, 1 + rand(5), 1 + rand(3), "#24183144");
  }
  for (const [x, y, h] of [
    [183, 67, 13],
    [179, 75, 9],
    [218, 94, 18],
    [228, 90, 12],
    [232, 98, 7],
    [197, 112, 10],
    [189, 114, 7],
  ]) {
    shard(art, x, y, h, c);
  }
  oval(168, 119, 16, 7, ink);
  oval(167, 116, 14, 7, palette[2]);
  oval(164, 113, 8, 3, palette[3]);
  oval(242, 119, 18, 7, ink);
  oval(244, 116, 13, 6, palette[1]);
  oval(242, 112, 8, 3, palette[2]);
  for (let j = 0; j < hits * 2; j++) {
    let x = 192,
      y = 86;
    for (let k = 0; k < 6; k++) {
      const a = j * 2.43 + Math.sin(k * 4 + j) * 0.63,
        u = x + Math.cos(a) * 7,
        v = y + Math.sin(a) * 6;
      stroke(box, x, y, u, v, 4, ink);
      stroke(box, x, y, u, v, 1, c);
      x = u;
      y = v;
    }
  }
}
function ring(box, x, y, r, w, c) {
  for (let j = -Math.floor(r); j <= r; j++) {
    const a = Math.floor(Math.sqrt(r * r - j * j)),
      b = Math.ceil(Math.sqrt(Math.max(0, (r - w) * (r - w) - j * j)));
    if (a < b) continue;
    box(x - a, y + j, a - b + 1, 1, c);
    box(x + b, y + j, a - b + 1, 1, c);
  }
}
function sight(art, g) {
  const { box } = art,
    x = 192,
    y = 86;
  const outer = Math.round(g.center + g.margin),
    inner = Math.round(g.center - g.margin);
  ring(box, x, y, outer + 1, outer - inner + 2, "#101b31b0");
  ring(box, x, y, outer, outer - inner, "#47dc74af");
  ring(box, x, y, outer, 1.2, "#afff81");
  ring(box, x, y, inner, 1, "#91f57b");
  ring(box, x, y, Math.round(g.center), 0.8, "#eaff9f");
  const r = Math.round(g.radius);
  ring(box, x, y, r + 2, 4, ink);
  ring(box, x, y, r + 1, 2, "#ffce4a");
  for (const d of [-1, 1]) {
    box(x + d * r - 2, y - 2, 5, 5, "#fffab2");
    box(x - 2, y + d * r - 2, 5, 5, "#fffab2");
  }
  const good = accuracy(g) !== "miss";
  box(x - 5, y - 1, 11, 3, ink);
  box(x - 1, y - 5, 3, 11, ink);
  box(x - 4, y, 9, 1, good ? "#adff68" : "w");
  box(x, y - 4, 1, 9, good ? "#adff68" : "w");
}
export function mineScene(canvas, floor, item) {
  const ctx = canvas.getContext("2d");
  const bg = document.createElement("canvas");
  bg.width = canvas.width;
  bg.height = canvas.height;
  cavern(bg.getContext("2d"), floor);
  return (g) => {
    const t = g.time,
      age = t - g.start;
    ctx.drawImage(bg, 0, 0);
    const art = farmArt(ctx),
      { box, oval, farmer, centeredSprite } = art;
    for (const x of [39, 265])
      glow(ctx, x, 46, 50 + 3 * Math.sin(t * 9 + x), "#ff962999");
    for (let i = 0; i < 25; i++)
      box(
        (i * 47 + t * 6) % 320,
        112 - ((t * 9 + i * 15) % 96),
        1,
        1,
        "#ffe09896",
      );
    const striking = g.phase !== "aim" && g.phase !== "timeout";
    const elapsed = age - impact;
    oval(206, 123, 64, 9, "#1e1429aa");
    if (g.phase !== "broken") {
      ctx.save();
      if (striking && elapsed > 0 && elapsed < 0.18)
        ctx.translate(Math.round(3 * Math.cos(elapsed * 78)), 0);
      boulder(art, item, g.hits);
      ctx.restore();
    } else {
      const f = Math.min(1, elapsed / 0.62);
      for (let i = 0; i < 38; i++) {
        const x = 200 + Math.cos(i * 2.4) * (i + 16) * (f + 0.36),
          y = 119 - (1 - f) * 26 - 4 * f * (1 - f) * (i + 19);
        oval(x, y, 3 + (i % 6), 3, "#2d1d3d");
        oval(x - 1, y - 2, 2 + (i % 4), 2, i % 4 ? "#786482" : tints[item.id]);
      }
      const y = 86 - 26 * Math.min(1, elapsed * 3) + Math.sin(elapsed * 7) * 3;
      glow(ctx, 202, y, 52, tints[item.id] + "dd");
      ctx.save();
      ctx.translate(202, Math.round(y));
      ctx.scale(2, 2);
      centeredSprite(item.id, 0, 0);
      ctx.restore();
      for (let j = 0; j < 6; j++) {
        const x = 202 + Math.cos(j * 3 + t) * 32,
          v = y + Math.sin(j * 3 + t) * 27;
        box(x - 3, v, 7, 1, "l");
        box(x, v - 3, 1, 7, "w");
      }
    }
    ctx.save();
    ctx.translate(119, 120);
    ctx.scale(2, 2);
    // Hold the wind-up pose while the player lines up a strike.
    const start =
      striking && age < 1.06 ? g.start : t - 0.04 - 0.03 * Math.sin(t * 4);
    farmer(
      { x: 0, y: 0, effect: { x: 36.5, y: -8, tool: "beliung", start } },
      null,
      t,
    );
    ctx.restore();
    if (g.phase === "aim") sight(art, g);
  };
}
