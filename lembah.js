import { farmArt } from "./seni.js";
import { randomSource } from "./wilayah.js";

import { glow, vignette } from "./hangat.js";

// View across the reservoir, painted from the far ridges to the near meadow.
export function valley(ctx, t, progress, night) {
  const { box, oval, lodge } = farmArt(ctx, 53),
    rand = randomSource(835);
  const colors = night
    ? ["#17163f", "#454285", "#965784", "#f29a83"]
    : ["#8079b5", "#ef8d86", "#ffb477", "#ffecac"];
  const sun = 245 - progress * 4,
    height = night ? 48 : 78 - progress * 13;
  const gradient = (y, h, stops) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    box(0, y, 384, h, g);
  };
  gradient(0, 130, colors);
  for (let j = 0; j < 107; j++) {
    const x = rand(384),
      y = rand(85);
    if (!night) continue;
    const a = (1 + Math.sin(t * 2 + j)) * 0.3 + 0.21;
    ctx.globalAlpha = a;
    box(x, y, 1, 1, "#ffecd5");
    if (j % 14 === 0) {
      box(x - 1, y, 3, 1, "#c7e3ff");
      box(x, y - 1, 1, 3, "#c7e3ff");
    }
  }
  ctx.globalAlpha = 1;
  glow(ctx, sun, height, night ? 52 : 108, night ? "#c2b8ff9c" : "#fff3a4e0");
  oval(
    sun,
    height,
    night ? 13 : 20,
    night ? 13 : 20,
    night ? "#fff6df" : "#fffdd7",
  );
  if (night) {
    oval(sun - 5, height - 3, 3, 3, "#ebdfd6");
    oval(sun + 4, height + 6, 2, 2, "#ebdfd6");
  }
  for (let j = 0; j < 13; j++) {
    const x = ((j * 83 + t * (0.9 + (j % 3) * 0.35)) % 490) - 76;
    let y = 20 + ((j * 59) % 75);
    if (night && y >= 30 && y <= 71) y += 44;
    const base = night ? "#715488" : "#f69b82",
      rim = night ? "#b1799f" : "#ffce94";
    for (let i = 0; i < 7; i++) {
      const h = rand(7) + 2;
      oval(x + i * 7, y - h / 2, rand(8) + 7, h, rim);
      oval(x + i * 7, y - h / 2 + 2, 10, h, base);
    }
    box(x - 25, y + 6, 89, 2, rim);
    box(x + 12, y + 11, 49, 1, rim);
  }
  function pine(x, y, h, c, accent) {
    const r = Math.round(h * 0.21);
    box(x - 1, y - h, 3, h, c);
    for (let k = 0; k < h * 0.86; k += 2) {
      const w = Math.floor(((r * k) / h) * (0.85 + (k % 9) / 15));
      box(x - w, y - h + k, 2 * w + 1, 3, c);
      if (accent && k % 4 === 0) box(x + w - 2, y - h + k, 3, 2, accent);
    }
  }
  const hills = night
    ? ["#75507d", "#493c70", "#302e60", "#22234f"]
    : ["#df8376", "#b86369", "#844865", "#513955"];
  for (let j = 0; j < 4; j++) {
    const offset = Math.floor(progress * (2 + j * 3));
    for (let x = -2; x < 388; x += 2) {
      const u = x + offset;
      const y =
        84 +
        j * 12 +
        Math.sin(u * 0.024 + j * 2) * 11 +
        Math.sin(u * 0.083 + j) * 4 +
        Math.sin(u * 0.31) * 1.6 -
        Math.abs(u - 223) * (0.13 - j * 0.016) +
        rand(3);
      box(x, y, 2, 140 - y, hills[j]);
      if (j > 1 && x % 4 === 0) pine(x, y + 3, 3 + rand(4 + j), hills[j]);
      if (j === 0) box(x, y, 2, rand(4) + 1, night ? "#b27795" : "#ffbe87");
    }
  }
  gradient(
    119,
    97,
    night
      ? ["#a56697", "#544985", "#252554"]
      : ["#ffb67b", "#cc7573", "#6c4c78"],
  );
  for (let j = 0; j < 282; j++) {
    const y = 120 + rand(78),
      x = rand(384);
    const w = rand(19) + 2;
    box(
      x + Math.sin(t * 1.6 + j) * 2,
      y,
      w,
      1,
      j % 2 ? "#fff6c829" : "#30193e22",
    );
  }
  for (let j = 0; j < 56; j++) {
    const y = 120 + j,
      w = 7 + Math.cos(t * 1.5 + j) * 5 + rand(13);
    box(
      sun - w * 0.5 + Math.sin(t * 2 + j * 3) * 7,
      y,
      w,
      1,
      night ? "#ffeece97" : "#fff1aac9",
    );
  }
  for (let j = 0; j < 2; j++)
    for (let x = -8; x < 400; x += 2) {
      const u = x + Math.round(progress * (7 + 5 * j));
      const y =
        126 + Math.sin(u * 0.033 + j) * 6 + Math.cos(u * 0.09) * 2 + 14 * j;
      if (x > 126 - j * 30 && x < 300 + j * 19) continue;
      const shade = night ? "#26264d" : "#493250";
      box(x, y - 4, 2, 9, shade);
      if (x % 6 === 0) pine(x, y, 8 + rand(15), shade);
      if (x % 22 === 0) {
        box(x - 6, y - 6, 13, 8, night ? "#6c4662" : "#d98059");
        for (let k = 0; k < 5; k++)
          box(x - 4 - k, y - 11 + k, 9 + k * 2, 2, "#382642");
        box(x - 3, y - 4, 3, 3, "#ffd36c");
        box(x + 2, y - 4, 3, 3, "#ffeda3");
      }
    }
  if (!night)
    for (let j = 0; j < 6; j++) {
      const x = 105 + t * 12 + j * 10,
        y = 46 + Math.sin(t + j) * 3 + Math.abs(3 - j) * 5;
      for (const d of [-1, 1])
        for (let i = 0; i < 4; i++)
          box(x + i * d, y + i * Math.sin(t * 6 + j) * 0.65, 1, 2, "#61314f");
    }
  ctx.save();
  ctx.translate(-Math.round(progress * 17), 0);
  const hill = (x) =>
    Math.min(
      166 - 16 * Math.cos(x * 0.018) + Math.sin(x * 0.042) * 4,
      153 + Math.max(0, Math.abs(x - 100) - 54) * 0.92,
    );
  for (let x = 0; x < 417; x += 2) {
    const y = hill(x);
    box(x, y, 2, 220 - y, night ? "#202544" : "#3e5150");
    box(x, y, 2, 7, night ? "#413657" : "#85824c");
    if (x < 72 || x > 292)
      pine(x, y + rand(8), rand(53) + 19, night ? "#191b3d" : "#403553");
  }
  for (let x = 0; x < 7; x++) {
    box(130 + x * 15, 153 + x * 4, 4, 15, "#35263f");
    if (x < 6) box(130 + x * 15, 156 + x * 4, 17, 3, "#6c4450");
  }
  ctx.save();
  ctx.translate(100, 161);
  ctx.scale(0.72, 0.72);
  lodge(0, 0, "home", 0);
  oval(0, 3, 76, 8, night ? "#202544" : "#3e5150");
  box(-62, -44, 124, 41, night ? "#24194870" : "#f9773825");
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 2; k++) box(21 + 9 * j, -32 + 9 * k, 6, 6, "#ffeb94");
  glow(ctx, 28, -24, 46, "#ffad47bf");
  glow(ctx, -20, -19, 35, "#ffb63b9c");
  ctx.restore();
  for (let i = 0; i < 53; i++) {
    const x = 86 + Math.sin(i / 16) * i;
    box(
      x - 11 - i * 0.25,
      162 + i,
      23 + i * 0.5,
      1,
      night ? "#6c4551" : "#c08355",
    );
  }
  for (let i = 0; i < 8; i++) {
    const f = (t * 0.2 + i / 8) % 1;
    ctx.globalAlpha = 0.52 * (1 - f);
    oval(
      128 + 19 * f + Math.sin(t + f * 10) * 4,
      85 - f * 40,
      2 + Math.round(f * 6),
      3,
      "#ffe3c9",
    );
  }
  ctx.globalAlpha = 1;
  for (let j = 0; j < 281; j++) {
    const x = rand(417),
      y = hill(x) + rand(44) + 8;
    box(x, y, rand(5) + 2, 2, night ? "#3b3653" : "#696744");
  }
  ctx.restore();
  ctx.save();
  ctx.translate(-Math.round(progress * 31), 0);
  const near = night ? "#10152e" : "#28263e";
  for (const x of [14, 38, 380, 414, 424])
    pine(x, 221, 88 + rand(74), near, night ? "#493557" : "#aa6353");
  for (let x = 0; x < 428; x += 2) {
    const y = 193 + Math.sin(x * 0.031) * 8 + Math.cos(x * 0.047) * 5;
    box(x, y, 2, 223 - y, near);
    const lean = Math.sin(t * 1.8 - x * 0.038);
    const h = 6 + rand(15);
    for (let j = 0; j < h; j += 2) box(x + j * lean * 0.26, y - j, 2, 3, near);
    if (rand(6) === 0) {
      const a = x + h * lean * 0.26;
      oval(a, y - h, 3, 2, night ? "#99607e" : "#eb8765");
      box(a, y - h - 1, 2, 2, "#ffd877");
    }
  }
  for (let j = 0; j < 21; j++) {
    const a = rand(411) + Math.sin(t + j) * 6,
      b = 130 + rand(75) + Math.sin(t * 1.6 + j) * 5;
    ctx.globalAlpha = 0.55 + 0.44 * Math.cos(t * 2 + j);
    glow(ctx, a, b, 9, "#ffb442a3");
    box(a, b, 2, 2, "#fff9a8");
  }
  ctx.restore();
  vignette(ctx, 0, 0, 384, 216, 0.32);
}
