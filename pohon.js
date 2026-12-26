import { farmArt } from "./seni.js";
import { randomSource } from "./wilayah.js";
import { impact } from "./aksi.js";
import { stroke } from "./garis.js";
import { grade, fallTime } from "./tebang.js";

const ink = "#352332",
  bark = ["#542e2b", "#8f452b", "#c06d36", "#f6ae55"];
const seasons = [
  ["#163c3b", "#24634a", "#388949", "#6ab638", "#adde46", "#ecfb8a"],
  ["#183e3c", "#1b644d", "#308d43", "#65ae31", "#97d93d", "#f5f680"],
  ["#5d3034", "#913434", "#c84a2b", "#ee8025", "#ffb630", "#fff084"],
  ["#203e55", "#34607a", "#498e9c", "#7ac7cb", "#b4ebec", "#f8ffff"],
];
function foliage({ box, oval }, rand, x, y, r, p) {
  oval(x, y, r, Math.floor(0.82 * r), p[0]);
  oval(x, y - 2, r - 1, Math.floor(0.79 * r), p[1]);
  oval(x - 1, y - r * 0.2, r - 2, Math.floor(0.68 * r), p[2]);
  oval(x - 2, y - r * 0.4, r - 4, Math.floor(0.46 * r), p[3]);
  for (let i = 0; i < r * 3; i++) {
    const u = rand(2 * r) - r,
      v = rand(r + Math.floor(r / 2)) - 0.8 * r;
    if (u * u + v * v * 1.42 > r * r) continue;
    const c = Math.max(
      0,
      Math.min(4, Math.floor(2.6 - ((v + 0.22 * u) * 2.5) / r) + rand(2) - 1),
    );
    box(x + u, y + v, 4, 3, p[c]);
    box(x + u + 2, y + v - 1, 2, 2, p[c + 1]);
  }
}
function clearing(ctx, season) {
  const art = farmArt(ctx),
    { box, oval } = art,
    rand = randomSource(737);
  const winter = season === 3,
    p = seasons[season];
  const sky = ctx.createLinearGradient(0, 0, 0, 96);
  sky.addColorStop(0, "#58b4d2");
  sky.addColorStop(0.66, "#fff1b7");
  sky.addColorStop(1, "#fff6d0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 320, 150);
  oval(246, 30, 21, 21, "#ffffcb80");
  oval(246, 30, 15, 15, "#ffffd4");
  for (let i = 0; i < 38; i++) {
    const x = rand(320),
      y = 12 + rand(40);
    box(x, y, 6 + rand(48), 1 + rand(4), "#ffffeb95");
  }
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < 320; x += 2) {
      const y =
        61 +
        j * 14 +
        14 * Math.sin(x * 0.05 + j * 5) +
        6 * Math.cos(x * 0.13 - 2 * j) +
        rand(4);
      box(x, y, 2, 80, ["#84afb3", "#548c90", "#377878"][j]);
    }
  for (let i = 0; i < 55; i++) {
    const x = rand(320),
      y = rand(34) + 45;
    for (let k = 0; k < 12; k++)
      box(x - k, y + k * 4, 2 * k + 1, 6, i % 3 ? "#2c6560" : "#2f7264");
  }
  for (const [x, w] of [
    [5, 17],
    [37, 8],
    [156, 8],
    [289, 10],
    [316, 16],
  ]) {
    box(x - w, 0, 2 * w, 115, "#213e3e");
    box(x - w + 2, 0, w + 1, 106, "#5c4233");
    for (let j = 0; j < 23; j++)
      box(
        x + rand(w * 2) - w,
        rand(95),
        2,
        rand(18) + 3,
        j % 3 ? "#31273866" : "#f69a453e",
      );
    for (let j = 0; j < 3; j++)
      foliage(art, rand, x + rand(47) - 24, rand(16) - 5, 22, p);
  }
  for (let i = 0; i < 22; i++)
    foliage(art, rand, i * 16, 93 + rand(14), 13 + rand(8), p);
  box(0, 106, 320, 44, winter ? "#c2e7e6" : "#80b443");
  for (let i = 0; i < 630; i++) {
    const x = rand(320),
      y = 104 + rand(46);
    box(
      x,
      y,
      rand(9) + 2,
      2,
      winter ? "#fffffd70" : i % 2 ? "#d0e65988" : "#26704057",
    );
    if (i % 14 === 0) {
      box(x, y - 4, 2, 5, "#367142");
      box(x - 1, y - 5, 4, 3, i % 3 ? "#ffdf4a" : "#fffdda");
    }
  }
  for (const x of [80, 96, 178, 202]) {
    for (let y = 0; y < 145; y++)
      box(x - y * 0.52, y, 7 + (x % 17), 1, "#fff7a41c");
  }
  for (const x of [5, 16, 317, 300])
    foliage(art, rand, x, 150, 13 + rand(8), p);
}
const trunkX = 130,
  pivot = 111;
function crown(ctx, size, season, fruit) {
  const art = farmArt(ctx),
    { box, oval, sprite } = art,
    rand = randomSource(97 + size);
  const w = 8 + 4 * size,
    h = 44 + 18 * size,
    r = 12 + size * 5;
  const p = seasons[season];
  ctx.translate(60, 110);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 25; j++) {
      const x = d * (w - 5 + j),
        y = -h * 0.46 - j;
      box(x - 4, y - 5, 10, 10, ink);
      box(x - 3, y - 4, 8, 7, bark[1]);
      box(x - 3, y - 4, 6, 3, bark[2]);
    }
  }
  box(-w, -h, 2 * w + 1, h, ink);
  box(-w + 2, -h, 2 * w - 3, h, bark[0]);
  box(-w + 2, -h, w + 3, h, bark[1]);
  box(-w + 2, -h, 4, h, bark[2]);
  for (let i = 0; i < 34; i++) {
    const x = rand(2 * w - 5) - w + 2,
      y = rand(h - 10) - h;
    box(x, y, 2, 3 + rand(8), bark[rand(3)]);
  }
  oval(1, -13, 4, 6, bark[0]);
  oval(0, -13, 3, 4, bark[2]);
  oval(1, -13, 2, 3, bark[0]);
  for (const [u, v, k] of [
    [0, 0.64, 1],
    [-1.12, 0.68, 0.84],
    [1.18, 0.7, 0.86],
    [0.48, 0.81, 1.06],
    [-0.69, 0.85, 1],
    [0, 1, 1],
    [-1.45, 0.89, 0.6],
    [1.38, 0.95, 0.62],
    [0.08, 0.69, 0.76],
  ]) {
    foliage(art, rand, u * r, -h * v, Math.round(r * k), p);
  }
  if (fruit) for (const d of [-1, 1]) sprite(fruit, d * r - 6, -h * 0.7 - 6, 1);
}
const pivotX = 243,
  pivotY = 105;
function point(v, r) {
  const angle = (v - 0.5) * 2.35;
  return [pivotX + Math.sin(angle) * r, pivotY - Math.cos(angle) * r];
}
function dial({ box, oval }, g) {
  for (const [width, c] of [
    [22, ink],
    [18, "#ffbf5a"],
    [14, "#582e36"],
    [10, "#a04c33"],
  ]) {
    for (let j = 0; j <= 160; j++) {
      const [a, b] = point(j / 160, 57);
      oval(a, b, width / 2, width / 2, c);
    }
  }
  // Radial edges line up with the exact range used to score the swing.
  for (let i = 0; i <= 140; i++) {
    const v = g.center + (i / 70 - 1) * g.margin;
    stroke(
      box,
      ...point(v, 51),
      ...point(v, 63),
      1,
      Math.abs(i - 70) <= 21 ? "#e2ff80" : "#6bdd46",
    );
  }
  for (let j = 0; j <= 10; j++)
    stroke(box, ...point(j / 10, 64), ...point(j / 10, 66), 2, "#fff3b0");
}
function needle({ box, oval }, g) {
  const x = pivotX,
    y = pivotY;
  const good = grade(g) !== "miss";
  for (const [w, c] of [
    [8, ink],
    [5, "#f48b29"],
    [2, "#fff9b2"],
  ])
    stroke(box, x, y, ...point(g.marker, 61), w, c);
  oval(x, y, 9, 9, ink);
  oval(x, y, 7, 7, "#da7930");
  oval(x, y - 1, 5, 5, good ? "#a8ff59" : "#ffe194");
  const tip = point(g.marker, 57);
  oval(...tip, 5, 5, ink);
  oval(...tip, 3, 3, good ? "#c5ff70" : "#ffdb48");
  oval(...tip, 1, 1, "w");
}
export function treeScene(canvas, size, season, fruit) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  function layer(w, h, paint) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d"));
    return c;
  }
  const bg = layer(320, 150, (c) => clearing(c, season));
  const tree = layer(120, 110, (c) => crown(c, size, season, fruit));
  const w = 8 + size * 4;
  let arc, center;
  return (g) => {
    // The dial only changes between swings. Cache it for lower-powered devices.
    if (g.center !== center) {
      center = g.center;
      arc = layer(320, 150, (c) => dial(farmArt(c), g));
    }
    const art = farmArt(ctx),
      { box, oval, farmer, centeredSprite } = art,
      t = g.time;
    ctx.drawImage(bg, 0, 0);
    for (let i = 0; i < 22; i++)
      box(
        (i * 61 + t * 11) % 320,
        (i * 31 + 6 * t + Math.sin(i + t) * 5) % 110,
        2,
        2,
        "#fffbb7cb",
      );
    const age = t - g.start,
      elapsed = age - impact;
    const falling = g.phase === "falling" || g.phase === "felled";
    const f = falling ? Math.min(1, elapsed / fallTime) : 0;
    const landed = falling ? Math.max(0, elapsed - fallTime) : 0;
    const recoil =
      g.phase === "recover" && g.grade !== "miss"
        ? Math.sin(elapsed * 17) * Math.exp(-5 * elapsed) * 0.07
        : 0;
    const angle =
      f * f * (1.49 - 0.12 * size) +
      recoil -
      0.09 * Math.sin(Math.min(1, landed * 4) * Math.PI);
    oval(trunkX, 132, 31, 7, "#18442b79");
    oval(trunkX + Math.sin(angle) * 57, 133, 29 + f * 42, 6, "#18442b66");
    for (let j = 0; j < 21; j++) {
      const a = w + Math.max(0, j - 13);
      box(trunkX - a, pivot + j, a * 2 + 1, 1, ink);
      box(trunkX - a + 2, pivot + j, a * 2 - 3, 1, bark[0]);
      box(trunkX - a + 2, pivot + j, a + 4, 1, bark[1]);
      box(trunkX - a + 2, pivot + j, 4, 1, bark[2]);
    }
    ctx.save();
    ctx.translate(trunkX, pivot);
    ctx.rotate(angle);
    ctx.drawImage(tree, -60, -110);
    ctx.restore();
    if (f > 0.3) {
      oval(trunkX, pivot, w, 4, ink);
      oval(trunkX, pivot, w - 1, 3, bark[3]);
      oval(trunkX, pivot, w - 5, 2, bark[2]);
    } else if (g.hits) {
      const depth = Math.round((2 * w * g.hits) / g.required);
      for (let i = -4; i <= 4; i++) {
        const len = Math.round(depth * (1 - Math.abs(i) / 5));
        box(trunkX - w - 1, pivot + i, len + 3, 1, ink);
        box(trunkX - w, pivot + i, len, 1, i > 0 ? bark[3] : bark[2]);
      }
    }
    const moving = g.phase !== "aim" && g.phase !== "timeout" && age < 1.04;
    const start = moving ? g.start : t - 0.05 - 0.03 * Math.sin(t * 4);
    ctx.save();
    ctx.translate(56, 132);
    ctx.scale(2, 2);
    const reach =
      (trunkX - w - 56) / 2 - (g.grade === "miss" && moving ? 8 : 0);
    farmer(
      { x: 0, y: 0, effect: { tool: "axe", x: reach, y: -6, start } },
      null,
      t,
    );
    ctx.restore();
    if ((falling || g.phase === "recover") && g.grade !== "miss") {
      for (let i = 0; i < (falling ? 38 : 9); i++) {
        const k = elapsed - (i % 9) * 0.035;
        if (k < 0) continue;
        const x = trunkX + Math.cos(i * 7) * 41 + Math.sin(angle) * 65 + k * 22;
        const y = 78 - size * 15 + Math.sin(i * 23) * 24 + 48 * k * k;
        if (y > 135) continue;
        box(x, y, 5, 3, seasons[season][1]);
        box(x + 1, y - 1, 3, 3, seasons[season][4]);
      }
    }
    if (g.phase === "aim") {
      ctx.drawImage(arc, 0, 0);
      needle(art, g);
    }
    if (g.phase === "felled") {
      for (let i = 0; i < 22; i++) {
        const k = Math.min(1, landed * 1.65);
        oval(
          180 + i * 5 + Math.sin(i) * k * 21,
          130 - Math.sin(Math.PI * k) * (10 + (i % 6) * 5),
          Math.round(6 * (1 - k)),
          Math.round(4 * (1 - k)),
          "#ffe6a9ad",
        );
      }
      const y = 99 - 49 * Math.min(1, landed * 3) + 3 * Math.cos(t * 6);
      oval(223, y, 26, 24, "#fff4a659");
      oval(223, y, 21, 20, "#fff9bb8a");
      ctx.save();
      ctx.translate(223, Math.round(y));
      ctx.scale(3, 3);
      centeredSprite("log", 0, 0);
      ctx.restore();
      for (let i = 0; i < 7; i++) {
        const x = 223 + Math.cos(t + i * 7) * 32,
          b = y + Math.sin(t + i * 7) * 24;
        box(x - 3, b, 7, 1, "w");
        box(x, b - 3, 1, 7, "l");
      }
    }
  };
}
