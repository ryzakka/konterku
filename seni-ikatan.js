import { farmArt } from "./seni.js";
import { drawCrowd } from "./warna-desa.js";
import { garland, glow, vignette } from "./hangat.js";
import { sparkle, unit } from "./senja.js";
import { atHome, grown } from "./hubungan.js";

const outline = "#49253b",
  cream = "#fff1cd",
  pink = "#f56a82",
  gold = "#ffd16d";
function child(art, x, y, t, walking) {
  const { box, oval } = art;
  oval(x, y, 13, 3, "#4c234967");
  if (!walking) {
    for (const d of [-1, 1]) {
      box(x + d * 10 - 2, y - 11, 5, 12, outline);
      box(x + d * 10 - 1, y - 9, 3, 8, "#ce824c");
    }
    box(x - 16, y - 19, 33, 16, outline);
    box(x - 14, y - 17, 29, 12, cream);
    oval(x - 5, y - 15 + Math.sin(t * 3), 6, 6, outline);
    oval(x - 5, y - 15 + Math.sin(t * 3), 5, 5, "#ffc298");
    box(x - 9, y - 15, 2, 1, outline);
    box(x - 4, y - 15, 2, 1, outline);
    box(x + 1, y - 16, 12, 10, "#64bbaa");
    box(x - 14, y - 10, 29, 6, "#9f5137");
    for (let j = -12; j <= 12; j += 6) box(x + j, y - 9, 3, 4, gold);
    return;
  }
  const step = Math.sin(t * 10);
  for (const d of [-1, 1]) {
    box(x + d * 3 - 2, y - 7, 5, 8 + Math.round(step * d), outline);
    box(x + d * 6 - 2, y - 11 + d * step, 5, 7, outline);
    box(x + d * 6 - 1, y - 10 + d * step, 3, 5, "#ffc899");
  }
  y -= Math.abs(step);
  box(x - 6, y - 14, 13, 11, outline);
  box(x - 5, y - 13, 11, 8, "#ff9f33");
  box(x - 1, y - 9, 3, 3, cream);
  oval(x, y - 18, 9, 8, outline);
  oval(x, y - 18, 8, 7, "#76332b");
  oval(x, y - 16, 7, 5, "#ffc899");
  for (const d of [-1, 1]) {
    box(x + 3 * d - 1, y - 18, 2, 3, outline);
    box(x + 5 * d - 1, y - 15, 2, 1, pink);
  }
  box(x - 1, y - 14, 2, 1, outline);
  box(x - 9, y - 24, 19, 4, outline);
  box(x - 8, y - 23, 17, 2, "#78dfc2");
  oval(x + 6, y - 25, 3, 3, "#77eab8");
}
export function homeFamily(ctx, s, t, art) {
  if (!s.bond?.married || s.intro != null) return;
  const { i, child: kid } = s.bond;
  if (atHome(s, i))
    drawCrowd(
      ctx,
      art,
      s,
      [{ i, x: 248, y: 139, scene: true, nearby: true }],
      t,
    );
  if (kid) {
    const big = grown(s);
    const cared = kid.played === s.day;
    child(
      art,
      155 + (big ? 10 * Math.sin(t * 1.75) : 0),
      151 + (!big && cared ? Math.cos(t * 4) : 0),
      t,
      big,
    );
    if (cared && big) {
      const x = 183 + 15 * Math.cos(t * 4),
        y = 153 - Math.abs(Math.sin(t * 4)) * 12;
      art.oval(x, y, 5, 5, outline);
      art.oval(x, y, 4, 4, pink);
      art.box(x - 2, y - 2, 3, 3, cream);
    }
    if (kid.played === s.day)
      art.sprite("heart", 149, 109 + Math.sin(t * 3) * 2);
  }
}
function blossomTree(art, x, y, t) {
  const { box, oval } = art;
  oval(x, y, 33, 7, "#45305048");
  box(x - 8, y - 63, 17, 63, outline);
  box(x - 6, y - 60, 12, 58, "#a55040");
  box(x - 4, y - 56, 3, 55, "#d88956");
  for (const d of [-1, 1])
    for (let j = 0; j < 16; j++) {
      box(x + d * j - 4, y - 27 - j, 8, 7, outline);
      box(x + d * j - 2, y - 26 - j, 5, 5, "#964938");
      box(x + d * j - 3, y - 6 + j / 4, 6, 5, "#72333a");
    }
  for (let j = 0; j < 14; j++) {
    const a = x + Math.cos(j * 2.4) * Math.sqrt(j) * 10 + Math.sin(t + j) * 1.2,
      b = y - 68 + Math.sin(j * 2.4) * Math.sqrt(j) * 7;
    oval(a, b, 21, 20, "#6e334a");
    oval(a, b - 2, 20, 17, "#ce5673");
    oval(a - 1, b - 6, 19, 15, "#ff95a3");
    oval(a - 2, b - 11, 15, 10, "#ffcbbe");
    for (let k = 0; k < 8; k++)
      box(
        a + ((k * 13 + j) % 24) - 12,
        b - 15 + ((k * 7 + j) % 19),
        3,
        2,
        k % 2 ? cream : "#f67892",
      );
  }
}
export function bondScene(ctx, s, i, kind, place, t, ring) {
  const art = farmArt(ctx, 27),
    { box, oval, flower, bush, fence, sprite, farmer } = art;
  const wedding = kind === "wedding",
    night = place === 2,
    sunset = place === 1;
  const sky = ctx.createLinearGradient(0, 0, 0, 90);
  const colors = night
    ? ["#272550", "#75497a", "#fa9986"]
    : sunset
      ? ["#945185", "#ff9379", "#ffe896"]
      : ["#59b9d6", "#9ee5e4", "#ffedb5"];
  colors.forEach((c, j) => sky.addColorStop(j / 2, c));
  box(0, 0, 384, 172, sky);
  const sun = sunset ? 252 : 264;
  glow(ctx, sun, 39, 52, "#ffea8877");
  oval(sun, 39, 15, 15, night ? "#fff6cf" : "#fffac7");
  for (let j = 0; j < 11; j++) {
    const x = ((j * 81 + t * 3) % 444) - 32,
      y = 10 + ((j * 23) % 44);
    if (night) {
      sparkle(art, x, y, t + j);
      continue;
    }
    for (let k = 0; k < 4; k++)
      oval(x + k * 10, y - 4 * (k % 2), 12, 4, sunset ? "#ffc596" : "#fffae7");
  }
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < 384; x += 2) {
      const y =
        55 +
        j * 10 +
        Math.sin(x / 27 + j * 4) * 8 +
        Math.sin(x / 11) * 3 +
        Math.sin(x * 1.4);
      box(
        x,
        y,
        2,
        46,
        (night
          ? ["#624477", "#413461", "#302b53"]
          : sunset
            ? ["#c5697a", "#944d70", "#59375d"]
            : ["#76b1a4", "#4b9181", "#39796e"])[j],
      );
    }
  box(0, 81, 384, 91, night ? "#423764" : sunset ? "#bd7080" : "#54b6c9");
  for (let j = 0; j < 110; j++) {
    const x = (j * 81 + 7 * Math.sin(t + j)) % 384,
      y = 82 + ((j * 37) % 89);
    box(
      x,
      y,
      3 + (j % 12),
      1,
      Math.abs(x - sun) < j % 38 ? "#fff0b8" : "#ffe6e144",
    );
  }
  if (!sunset) {
    box(0, 101, 384, 71, night ? "#395064" : "#90c858");
    for (let x = 0; x < 400; x += 20) bush(x, 103);
    fence(0, 109, 24);
    for (let j = 0; j < 96; j++) {
      const x = (j * 71 + Math.floor(j / 4) * 23) % 384,
        y = 114 + ((j * 13 + j * j * 7) % 57);
      if (Math.abs(x - 192) > 70)
        flower(x, y, [cream, pink, "#ffaf42", "#cf94ee"][j % 4]);
    }
    if (night) box(0, 81, 384, 91, "#3b205655");
  }
  if (sunset || night) {
    for (let j = 0; j < 8; j++) {
      const x = 82 - j * 5,
        y = 106 + j * 9;
      box(x, y, 384 - 2 * x, 9, outline);
      box(x + 2, y, 380 - 2 * x, 7, "#a95a45");
      box(x + 2, y, 380 - 2 * x, 2, "#de8852");
      for (let k = 0; k < 7; k++)
        box(x + ((j * 23 + k * 33) % 191), y + 4, 12, 1, "#79393f");
    }
    for (const x of [91, 293, 62, 322]) {
      const y = x === 91 || x === 293 ? 114 : 161;
      box(x - 6, y - 24, 13, 28, outline);
      box(x - 4, y - 23, 9, 26, "#904333");
      oval(x, y - 23, 6, 3, "#df9956");
    }
  } else {
    for (let j = 0; j < 60; j++) {
      const w = 43 + j * 0.65;
      box(192 - w, 113 + j, w * 2, 1, wedding ? "#e76c71" : "#f7be7b");
      if (wedding)
        for (const d of [-1, 1]) box(190 + w * d, 113 + j, 3, 1, cream);
    }
  }
  for (const x of [30, 354]) blossomTree(art, x, 119, t);
  if (night) {
    garland(ctx, art, 28, 6, 328, 24, t, true);
    for (let a = 0; a < 10; a++) {
      const x = 53 + a * 31,
        y = 26 + Math.sin(a * 0.37) * 17 + Math.cos(t * 2 + a) * 2;
      box(x, y - 21, 1, 16, outline);
      oval(x, y, 6, 8, outline);
      oval(x, y, 5, 7, pink);
      box(x - 2, y - 6, 4, 12, gold);
      box(x - 1, y + 8, 2, 5, gold);
      glow(ctx, x, y, 23, "#ffaf4399");
    }
  }
  if (wedding) {
    for (const x of [126, 258]) {
      box(x - 6, 47, 13, 83, outline);
      box(x - 4, 48, 9, 80, cream);
      box(x + 1, 48, 3, 80, "#dda482");
      for (let j = 0; j < 17; j++)
        oval(
          x + Math.sin(j * 0.5) * 6,
          48 + j * 5,
          4,
          4,
          j % 3 ? "#489365" : pink,
        );
    }
    for (let j = 0; j <= 44; j++) {
      const a = (Math.PI * j) / 44,
        x = 192 + 66 * Math.cos(a),
        y = 55 - 35 * Math.sin(a);
      oval(x, y, 10, 10, "#206348");
      oval(x, y - 3, 9, 8, "#50a551");
      oval(x, y - 4, 5, 5, j % 3 ? cream : pink);
      oval(x, y - 4, 2, 2, j % 3 ? gold : "#c03b63");
    }
    for (let j = 0; j <= 20; j++) {
      const a = (j * Math.PI) / 20,
        x = 192 + 66 * Math.cos(a),
        y = 51 - 35 * Math.sin(a);
      for (let k = 0; k < 5; k++)
        oval(
          x + Math.cos(k * 1.257) * 3,
          y + Math.sin(k * 1.257) * 3,
          3,
          3,
          j % 2 ? cream : "#ff93ab",
        );
      oval(x, y, 2, 2, gold);
    }
    for (const x of [131, 253]) {
      box(x - 7, 103, 15, 26, outline);
      box(x - 5, 105, 11, 22, cream);
      for (let k = -1; k <= 1; k++)
        flower(x + k * 5, 105 - Math.cos(k * 2) * 3, k === 0 ? cream : pink);
    }
    const guests = [0, 1, 2, 3, 4, 5].filter((k) => k !== i);
    drawCrowd(
      ctx,
      art,
      s,
      guests.map((n, j) => ({
        i: n,
        x: [58, 94, 291, 326, 39][j],
        y: [139, 148, 146, 137, 160][j],
        scene: true,
        nearby: true,
      })),
      t,
    );
  } else if (!place) {
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 11; k++)
        box(
          148 + k * 8,
          134 + j * 5,
          8,
          5,
          (j + k) % 2 ? "#e4675c" : "#ffe5c1",
        );
    sprite("bag", 120, 117, 2);
    sprite("stroberi", 232, 133);
    sprite("teh-madu", 222, 139);
  }
  const age = unit(t / 1.1),
    stride = 1 - (1 - age) ** 3,
    space = kind === "play" || kind === "adopt" ? 33 : 21;
  const gap = space + 32 * (1 - stride);
  const walk = age < 0.85;
  const actor = (x, fn) => {
    ctx.save();
    ctx.translate(Math.round(x), 134);
    ctx.scale(1.5, 1.5);
    fn();
    ctx.restore();
  };
  actor(192 - gap, () =>
    farmer({ x: 0, y: 0 }, walk ? { x: 50, y: 0 } : null, t),
  );
  actor(192 + gap, () =>
    drawCrowd(
      ctx,
      art,
      s,
      [{ i, x: 0, y: 0, scene: true, walking: walk, dx: -1, nearby: !wedding }],
      t,
    ),
  );
  if (wedding) {
    for (const x of [192 - gap, 192 + gap]) {
      box(x - 11, 109, 22, 10, "#fff4d9");
      box(x - 11, 113, 22, 3, "#f8bb53");
      box(x - 7, 108, 14, 4, "#a4355a");
      box(x - 2, 109, 4, 7, "#c84b6d");
      oval(x + 9, 109, 3, 3, pink);
      oval(x + 9, 109, 1, 1, cream);
    }
  }
  if (kind === "play" || kind === "adopt") {
    ctx.save();
    ctx.translate(192, 143);
    ctx.scale(1.5, 1.5);
    child(art, 0, 0, t, grown(s));
    ctx.restore();
  }
  if (kind === "birthday") {
    box(176, 124, 32, 14, outline);
    box(178, 124, 28, 11, pink);
    box(178, 123, 28, 5, cream);
    for (const x of [183, 192, 201]) {
      box(x, 113, 2, 10, cream);
      oval(x, 111 + Math.sin(x + 6 * t), 2, 3, gold);
    }
  }
  if (age === 1) {
    const y = 56 + Math.sin(3 * t) * 3;
    if (kind === "propose") sprite(ring, 179, y - 9, 2);
    else if (["memory", "promise"].includes(kind)) sparkle(art, 192, y, t);
    else sprite("heart", 180, y - 11, 2);
    for (const d of [-1, 1])
      sparkle(art, 192 + d * 19, y + 5 * Math.cos(t * 4), t + d);
  }
  for (let j = 0; j < (wedding ? 85 : 30); j++) {
    const x = (j * 47 + t * 15 + 11 * Math.sin(t + j)) % 392,
      y = (j * 93 + t * (8 + (j % 13))) % 175;
    if (night) {
      glow(ctx, x, y, 4, "#ffbe55ae");
      box(x, y, 1, 2, cream);
    } else
      box(
        x,
        y,
        2 + Math.round(Math.cos(j + 4 * t)),
        2,
        j % 3 === 0 ? cream : wedding ? gold : "#ff9cb0",
      );
  }
  vignette(ctx, 0, 0, 384, 172, 0.27);
}
