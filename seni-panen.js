import { itemArt } from "./seni.js";
import { glow } from "./hangat.js";
const ink = "#432337",
  dark = "#753633",
  wood = "#ac5737",
  tan = "#e6964a",
  cream = "#ffe8a5",
  green = "#98db49";
const icons = new Map();
function icon(id) {
  if (!icons.has(id)) {
    const c = document.createElement("canvas");
    itemArt(c, id);
    icons.set(id, c);
  }
  return icons.get(id);
}
export function paintTask(canvas, g) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const { kind, item, age, level, done, score, parts, added, started } = g;
  const t = g.time;
  function box(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function edge(x, y, w, h, c, b = ink) {
    box(x, y, w, h, b);
    box(x + 2, y + 2, w - 4, h - 4, c);
  }
  function oval(x, y, w, h, c) {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(Math.sqrt(1 - (i * i) / (h * h)) * w);
      box(x - r, y + i, 2 * r + 1, 1, c);
    }
  }
  function sprite(id, x, y, size) {
    ctx.drawImage(
      icon(id),
      Math.round(x - size / 2),
      Math.round(y - size / 2),
      size,
      size,
    );
  }
  const a = done ? Math.min(1, age * 2.1) : 0;
  const rise = 1 - (1 - a) ** 3;
  const swing = Math.sin(t * 2.2);
  function leaf(x, y, d, c) {
    for (let j = 0; j < 6; j++) {
      box(x + j * d * 2 - 3, y - j, 7, 4, ink);
      box(x + j * d * 2 - 2, y - j, 5, 3, c);
    }
  }
  function sprout(x, y) {
    box(x - 2, y - 12, 5, 13, "#283e36");
    box(x - 1, y - 12, 2, 12, "#a8c53f");
    for (const d of [-1, 1]) {
      leaf(x, y - 7, d, "#4a973e");
      leaf(x + Math.round(swing), y - 13, d, "#8cc53a");
    }
  }
  if (kind !== "cook") {
    box(0, 0, 288, 128, "#74c9d8");
    for (let i = 0; i < 7; i++)
      box(
        0,
        5 + i * 6,
        288,
        6,
        [
          "#82d6de",
          "#98dbdb",
          "#a8e3d8",
          "#b2e6d1",
          "#ceebbd",
          "#f9d694",
          "#ffce74",
        ][i],
      );
    oval(225, 19, 13, 13, "#fff9bf");
    glow(ctx, 225, 21, 43, "#ffec7b91");
    for (let i = 0; i < 4; i++) {
      const x = ((i * 81 + t * 3) % 355) - 38,
        y = 8 + (i % 2) * 9;
      box(x, y, 36, 4, "#fff1cc");
      box(x + 9, y - 4, 17, 5, "#fff7da");
      box(x + 22, y - 2, 9, 3, "#fff7da");
    }
    for (let x = 0; x < 288; x += 3) {
      const h = 24 + Math.sin(x * 0.058) * 6 + Math.cos(x * 0.079) * 3;
      box(x, h, 3, 24, "#76a18a");
      box(x, h + 6, 3, 20, "#60917a");
    }
    for (let i = 0; i < 22; i++) {
      const x = i * 14,
        y = 39 + Math.cos(i * 9) * 4;
      oval(x, y, 12, 10, "#316451");
      oval(x - 2, y - 2, 9, 8, "#498845");
      oval(x - 3, y - 6, 7, 4, "#82b747");
    }
    box(0, 43, 288, 85, "#81b635");
    for (let j = 0; j < 2; j++) {
      box(0, 37 + j * 9, 288, 6, dark);
      box(0, 37 + j * 9, 288, 3, "#efa14c");
    }
    for (let x = 8; x < 288; x += 39) {
      edge(x, 31, 10, 24, wood);
      box(x + 2, 33, 6, 4, tan);
      box(x + 4, 39, 2, 2, ink);
    }
    for (let i = 0; i < 130; i++) {
      const x = (i * 89) % 288,
        y = 53 + ((i * 17) % 73);
      box(x, y, 4, 2, i % 2 ? "#56923d" : "#b6d944");
      if (i % 5 === 0) {
        box(x, y - 3, 1, 4, "#316451");
        box(x - 2, y - 6, 5, 4, i % 3 ? "#fff3c7" : "#fc9484");
        box(x, y - 5, 2, 2, "#ffb036");
      }
    }
    for (let j = 0; j < 64; j++) {
      const l = 42 - Math.floor(j * 0.45),
        w = 288 - l * 2;
      box(l - 3, 62 + j, w + 6, 1, "#6c3830");
      box(
        l,
        62 + j,
        w,
        1,
        j % 16 < 3 ? "#aa5434" : j % 16 < 6 ? "#e49153" : "#c97542",
      );
    }
    for (let i = 0; i < 94; i++) {
      const y = ((i * 19) % 59) + 63,
        x = 44 + ((i * 73) % 198);
      box(x, y, 3 + (i % 3), 2, i % 3 ? "#ab5439" : "#f8ad66");
    }
    for (const x of [66, 222]) {
      oval(x, 88, 19, 5, "#713532");
      sprout(x, 86);
    }
    oval(144, 89, 33, 10, "#e89555");
    oval(144, 87, 31, 9, dark);
    oval(144, 87, 21, 6, "#552637");
    if (kind === "seed") {
      const x = 43 + 202 * level.value;
      const px = done ? x + (144 - x) * a : x;
      sprite("seed-" + item.id, x, 29 + swing * 2, 32);
      if (a < 1) {
        const y = 48 + 38 * a;
        oval(px, y, 4, 5, ink);
        oval(px, y - 1, 3, 4, "#ffe070");
        box(px - 1, y - 3, 2, 2, cream);
        if (!done) for (let j = 0; j < 6; j++) box(x, 55 + j * 5, 1, 2, cream);
      } else sprout(144, 85);
    } else if (kind === "water") {
      oval(144, 87, Math.round(3 + 39 * level.value), 7, "#553637");
      sprout(144, 86);
      sprite("water", 194, 32 + 4 * swing, 54);
      if (started && !done) {
        for (let i = 0; i < 24; i++) {
          const f = (t * 1.65 + i / 24) % 1;
          box(
            172 - 32 * f + Math.sin(61 * i) * f * 12,
            37 + 49 * f * f,
            2,
            3,
            i % 3 ? "#a4f7ff" : "#ffffff",
          );
        }
      }
    } else {
      const y = 71 - rise * 26;
      if (!done) {
        for (let j = 0; j < 80; j++) {
          const b = (j * Math.PI) / 40,
            r = 46 - 23 * level.value;
          box(
            143 + Math.cos(b) * r,
            y + Math.sin(b) * r,
            3,
            3,
            level.hit ? green : cream,
          );
        }
      }
      sprout(144, 83);
      sprite(item.id, 144, y + 2 * swing, 42);
    }
    if (done)
      for (let j = 0; j < 14; j++)
        box(
          144 + Math.sin(j * 7) * 43 * a,
          83 - 28 * Math.sin(a * Math.PI) + (j % 4),
          3,
          3,
          j % 2 ? tan : dark,
        );
  } else {
    // Tiled backsplash, window, spice shelf, stove, stockpot and steam.
    box(0, 0, 288, 128, "#793935");
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 16; i++) {
        box(
          i * 19 - (j % 2) * 9,
          j * 10,
          18,
          9,
          (i + j) % 4 ? "#af5939" : "#c06b42",
        );
        box(i * 19 - (j % 2) * 9, j * 10, 18, 1, "#d58752");
      }
    for (let y = 0; y < 2; y++) {
      edge(5, 24 + y * 30, 83, 7, wood);
      for (let i = 0; i < 4; i++) {
        const x = 10 + 19 * i,
          h = 11 + (((i + y * 4) * 7) % 8);
        edge(
          x,
          25 + y * 30 - h,
          13,
          h,
          ["#bfc464", "#fbd584", "#ea8240", "#78b58e"][i],
        );
        box(x, 25 + y * 30 - h, 13, 4, ink);
        box(x + 3, 30 + y * 30 - h, 2, 4, cream);
      }
    }
    edge(204, 5, 75, 61, wood);
    edge(209, 10, 65, 51, "#76c4d4");
    oval(255, 25, 8, 8, "#fff0af");
    for (let i = 0; i < 11; i++)
      box(211 + i * 5, 34 + Math.sin(i) * 3, 6, 16, "#669876");
    box(211, 49, 61, 10, "#afc34f");
    box(239, 11, 5, 49, dark);
    box(210, 31, 62, 5, dark);
    edge(198, 61, 85, 8, tan);
    box(0, 72, 288, 56, ink);
    for (let i = 0; i < 5; i++) {
      box(0, 74 + 11 * i, 288, 10, wood);
      box(0, 74 + 11 * i, 288, 2, tan);
      for (let j = 0; j < 7; j++)
        box(j * 47 + i * 12, 77 + i * 11, 16, 2, dark);
    }
    for (let i = 0; i < parts.length; i++) {
      const x = parts.length === 1 ? 49 : 20 + (i % 2) * 43,
        y = parts.length === 1 ? 89 : 77 + Math.floor(i / 2) * 29;
      oval(x, y + 10, 18, 6, dark);
      oval(x, y + 8, 18, 5, cream);
      if (i >= added) sprite(parts[i].id, x, y, 25);
    }
    if (added && g.toss < 0.46) {
      const f = g.toss / 0.46;
      sprite(
        parts[added - 1].id,
        38 + 106 * f,
        75 - 47 * Math.sin(f * Math.PI) - 26 * f,
        22,
      );
    }
    edge(91, 90, 106, 29, "#575060");
    edge(98, 96, 92, 17, "#422835");
    if (started && !done) {
      glow(ctx, 144, 87, 61, "#ff892cba");
      for (let i = 0; i < 9; i++) {
        const h = Math.round(
          5 + level.value * 9 + 3 * Math.sin(i * 5 + t * 15),
        );
        oval(110 + i * 8, 98, 6, h, "#ec5a25");
        oval(110 + i * 8, 99, 4, h - 3, "#ffc32e");
      }
    }
    edge(92, 61, 104, 11, "#bb7650");
    edge(104, 54, 80, 37, "#486272");
    box(108, 58, 7, 27, "#88a499");
    box(177, 58, 4, 28, "#304657");
    edge(101, 50, 86, 10, "#c1d2b1");
    oval(144, 52, 39, 6, ink);
    oval(144, 52, 36, 4, "#f5a238");
    for (let i = 0; i < added * 5; i++)
      box(
        113 + ((i * 13) % 61),
        50 + (i % 4),
        4,
        2,
        i % 2 ? "#ffdc72" : "#87b44d",
      );
    if (started)
      for (let i = 0; i < 12; i++) {
        const f = (t * 0.65 + i / 12) % 1;
        ctx.globalAlpha = 0.63 * (1 - f);
        oval(
          120 + (i % 3) * 22 + Math.sin(i + t * 3) * 4,
          45 - f * 42,
          Math.round(2 + f * 4),
          4,
          cream,
        );
      }
    ctx.globalAlpha = 1;
    oval(239, 99, 31, 9, dark);
    oval(239, 96, 31, 9, cream);
    oval(239, 95, 21, 5, "#da994a");
    if (done)
      sprite(
        item.id,
        144 + 95 * rise,
        51 + 32 * rise - 24 * Math.sin(a * Math.PI),
        39,
      );
  }
  if (done && score)
    for (let i = 0; i < 15; i++) {
      const x = 144 + Math.sin(i * 9) * (26 + rise * 87),
        y = 67 + Math.cos(i * 9) * (26 + rise * 27);
      box(x - 3, y, 7, 2, "#fffc8c");
      box(x, y - 3, 2, 7, "#fffed2");
    }
}
