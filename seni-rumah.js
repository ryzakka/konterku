import { homeFamily } from "./seni-ikatan.js";
import { weatherFor, lightning } from "./cuaca.js";
import { hearth, curledCat, garland, vignette } from "./hangat.js";
import { farmArt } from "./seni.js";
import { guest, sparkle, unit } from "./senja.js";
import { seasonIndex } from "./musim.js";

const ink = "#442238",
  dark = "#723229",
  wood = "#b95f37",
  gold = "#ffa954",
  cream = "#ffecad";

export function interior(ctx, s, t, hero, to, focus, dawn) {
  const art = farmArt(ctx),
    { box, oval, sprite, flower, farmer } = art;
  const night = s.intro === 4 || s.hour >= 18;
  const dusk = night ? 1 : 1 - unit(dawn);
  function frame(x, y, w, h, c, b = ink) {
    box(x, y, w, h, b);
    box(x + 2, y + 2, w - 4, h - 4, c);
  }
  function panel(x, y, w, h, c = wood) {
    frame(x, y, w, h, c);
    box(x + 2, y + 2, w - 4, 2, gold);
    box(x + 2, y + h - 6, w - 4, 4, dark);
    box(x + 2, y + 4, 2, h - 10, "#df8043");
  }
  function glow(x, y, r, c) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, "#ff9d3900");
    box(x - r, y - r, 2 * r, 2 * r, g);
  }
  function plant(x, y) {
    oval(x, y, 13, 4, "#48212d66");
    frame(x - 8, y - 15, 17, 15, "#da6241");
    frame(x - 11, y - 16, 23, 6, "#f98848");
    box(x - 5, y - 9, 3, 6, gold);
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 4,
        v = y - 27 + Math.abs(j) * 4;
      oval(u, v, 6, 6, "#184546");
      oval(u, v - 2, 5, 5, "#408951");
      oval(u - 1, v - 3, 3, 2, "#95c455");
      if (j % 2) flower(u, v - 3, "#ff7890");
    }
  }
  // Pine boards with staggered joins, knots and the shadow of the sill.
  box(0, 0, 432, 232, ink);
  for (let i = 0; i < 14; i++) {
    const y = 80 + i * 11;
    for (let j = -1; j < 8; j++) {
      const x = j * 58 + ((i * 23) % 58),
        q = (i * 23 + j * 11 + 17) % 9;
      box(x, y, 58, 11, "#984430");
      box(x, y, 57, 10, ["#df8246", "#d47844", "#e78e4e"][q % 3]);
      box(x + 1, y, 54, 1, "#ffb654");
      box(x + q * 4, y + 4, 15, 1, "#be6238");
      box(x + q * 3, y + 7, 9, 1, "#ffac58");
      box(x + 2, y + 5, 1, 2, dark);
    }
  }
  box(0, 80, 432, 26, "#6225396b");
  for (let i = 0; i < 27; i++) {
    const x = i * 16;
    box(x, 0, 16, 87, "#9a482e");
    box(x, 0, 15, 87, i % 2 ? "#d97b41" : "#e68c48");
    box(x, 0, 2, 83, "#ffb45b");
    box(x + 7, 10 + ((i * 7) % 38), 2, 16, "#cc6636");
    box(x + 10, 65 - (i % 6) * 3, 1, 7, wood);
  }
  panel(0, 73, 432, 16);
  panel(0, -2, 432, 17, dark);
  for (const x of [0, 130, 285, 416]) {
    panel(x, 0, 16, x === 0 || x === 416 ? 232 : 91);
    for (const y of [10, 79]) frame(x + 5, y, 6, 6, gold);
  }
  function windowPane(x) {
    panel(x, 19, 43, 51);
    frame(x + 4, 23, 35, 40, "#71cdf0");
    box(x + 6, 42, 31, 19, "#fff7b8");
    for (let j = 0; j < 6; j++) {
      box(
        x + 6 + j * 5,
        49 + (j % 3) * 3,
        6,
        12,
        ["#80c345", "#438856", "#ec7841", "#d4f7ff"][seasonIndex(s.day)],
      );
    }

    ctx.globalAlpha = dusk;
    box(x + 6, 25, 31, 36, "#383777");
    oval(x + 25, 33, 5, 5, cream);
    box(x + 14, 37, 2, 2, cream);
    box(x + 29, 51, 2, 2, cream);
    ctx.globalAlpha = 1;
    const type = weatherFor(s),
      snow = seasonIndex(s.day) === 3;
    if (type === "Kabut") box(x + 6, 25, 31, 36, "#d8e7fb8c");
    if (s.rain || snow) {
      const storm = type.startsWith("Badai");
      for (let j = 0; j < (storm ? 22 : type === "Gerimis" ? 5 : 12); j++)
        box(
          x + 7 + ((j * 7 + t * (storm ? 15 : 3)) % 28),
          26 + ((j * 13 + t * (snow ? 12 : 45)) % 30),
          snow ? 2 : 1,
          snow ? 2 : 4,
          "#e2faffaa",
        );
      if (
        type === "Badai" &&
        !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        ctx.globalAlpha = lightning(s.day, performance.now() / 1000).flash;
        box(x + 6, 25, 31, 36, "#fffedf");
        ctx.globalAlpha = 1;
      }
    }
    box(x + 20, 24, 3, 38, dark);
    box(x + 4, 41, 35, 3, dark);
    panel(x - 5, 62, 53, 10);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 20; j++) {
        const w = 6 + Math.abs(13 - j) * 0.7,
          u = d === -1 ? x - 3 : x + 46 - w;
        box(u, 21 + 2 * j, w, 3, "#932741");
        box(u + 2, 21 + 2 * j, w - 4, 2, "#ed5144");
        box(u + 3, 21 + 2 * j, 2, 2, "#ff8954");
      }
      box(x + 17 + d * 20, 46, 10, 4, gold);
    }
    panel(x - 6, 14, 55, 9);
  }
  windowPane(33);
  windowPane(235);
  // A stitched runner with a diamond medallion.
  const [base, mid, lit] = [
    ["#90293f", "#cc4340", "#ffb64f"],
    ["#125056", "#278379", "#99d77c"],
    ["#4b3977", "#885790", "#f6a385"],
  ][s.rug || 0];
  for (let x = 132; x < 301; x += 4) box(x, 125, 2, 63, cream);
  frame(128, 128, 176, 57, mid, base);
  frame(133, 132, 166, 49, base, lit);
  frame(138, 136, 156, 41, mid, base);
  for (let j = -6; j <= 6; j++) {
    const x = 215 + j * 12;
    for (let k = -2; k <= 2; k++)
      for (const y of [137, 175])
        box(x - 4 + 2 * Math.abs(k), y + k, 10 - 4 * Math.abs(k), 1, lit);
  }
  for (const x of [163, 215, 267])
    for (let k = -5; k <= 5; k++) {
      const w = (6 - Math.abs(k)) * (x === 215 ? 4 : 2);
      box(x - w, 156 + k * 2, w * 2, 2, lit);
      if (w > 4) box(x - w + 4, 156 + k * 2, w * 2 - 8, 2, base);
    }
  sprite("leaf", 209, 150);
  // Quilt, pillows and carved posts.
  oval(55, 150, 41, 9, "#51203655");
  panel(21, 66, 62, 87);
  panel(21, 58, 62, 32, dark);
  for (const x of [21, 74]) {
    panel(x, 51, 9, 45);
    oval(x + 4, 51, 6, 6, ink);
    oval(x + 4, 50, 4, 4, gold);
  }
  frame(27, 76, 50, 65, "#f5c482");
  frame(32, 79, 40, 18, "#fff5cf", "#bc754e");
  box(34, 91, 36, 4, "#ffda93");
  frame(26, 98, 52, 44, mid);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 4; k++)
      if ((j + k) % 2 === 0) box(28 + j * 12, 100 + 10 * k, 12, 10, base);
  box(28, 100, 48, 6, cream);
  box(28, 106, 48, 2, lit);
  panel(21, 134, 62, 16);
  plant(48, 199);
  // TV on a cabinet, with a live weather broadcast.
  panel(91, 75, 50, 27);
  panel(95, 81, 42, 16, dark);
  box(114, 85, 5, 3, gold);
  for (let j = 0; j < 12; j++)
    for (const d of [-1, 1]) box(114 + d * j, 50 - j, 2, 2, ink);
  frame(90, 47, 51, 36, "#894234");
  frame(94, 51, 35, 28, "#69c4d7");
  oval(105, 61, 5, 5, "#ffe156");
  oval(113 + Math.sin(t) * 7, 65, 7, 3, cream);
  box(96, 71, 31, 6, "#53a457");
  for (const y of [56, 66]) oval(134, y, 3, 3, gold);
  // Writing desk and a sealed letter.
  panel(158, 75, 66, 27);
  panel(155, 69, 72, 13);
  panel(162, 81, 28, 17);
  panel(191, 81, 28, 17);
  for (const x of [174, 203]) box(x, 87, 5, 3, cream);
  frame(175, 57, 24, 16, cream);
  for (let j = 0; j < 8; j++)
    for (const d of [-1, 1]) box(186 + d * j, 65 - j * 0.7, 2, 2, "#bb6538");
  oval(187, 65, 3, 3, "#d73635");
  if (s.letter !== "claimed") sparkle(art, 198, 56 + 2 * Math.sin(t * 4), t);
  panel(154, 23, 40, 27);
  frame(159, 27, 30, 17, "#6ec3cc");
  oval(179, 33, 4, 4, cream);
  box(161, 37, 26, 5, "#6ea233");
  function lamp(x, y) {
    box(x - 2, y - 19, 4, 19, ink);
    box(x - 7, y - 3, 14, 4, ink);
    for (let j = 0; j < 6; j++) {
      box(x - 6 - j, y - 22 + 2 * j, 13 + 2 * j, 3, dark);
      box(x - 4 - j, y - 22 + 2 * j, 9 + 2 * j, 2, j === 5 ? cream : "#ffc455");
    }
  }
  lamp(212, 68);
  // Kitchen shelves, range, steam and the pantry.
  panel(305, 38, 55, 10);
  for (let i = 0; i < 4; i++)
    sprite(["milk", "corn", "tomato", "egg"][i], 307 + i * 13, 26);
  panel(299, 72, 66, 31);
  panel(296, 65, 72, 14);
  for (let j = 0; j < 3; j++) oval(310 + 10 * j, 74, 3, 3, ink);
  frame(304, 80, 36, 19, "#412538", "#713341");
  if (s.owned.dapur)
    for (let j = 0; j < 7; j++)
      box(
        307 + 4 * j,
        89 + Math.sin(t * 7 + j) * 3,
        4,
        5,
        j % 2 ? gold : "#f64928",
      );
  frame(305, 53, 30, 15, "#517487");
  box(302, 53, 36, 4, ink);
  box(308, 51, 24, 3, "#84b6ab");
  box(316, 48, 8, 3, ink);
  if (s.owned.dapur)
    for (let j = 0; j < 3; j++) {
      const a = (j / 3 + t * 0.8) % 1;
      oval(317 + Math.sin(6 * a) * 4, 49 - a * 19, 2, 3, "#ffffff99");
    }
  sprite("carrot", 345, 55);
  panel(365, 46, 46, 90);
  panel(362, 42, 52, 14);
  panel(366, 112, 44, 19);
  for (const x of [369, 388]) {
    panel(x, 56, 19, 57);
    frame(x + 4, 61, 11, 30, wood, dark);
    oval(x === 369 ? 383 : 392, 98, 2, 2, cream);
  }
  plant(385, 173);
  plant(258, 96);
  if (s.home >= 1) {
    panel(84, 26, 44, 9);
    for (let i = 0; i < 5; i++)
      box(87 + i * 7, 17, 6, 11, [base, lit, "#419571"][i % 3]);
  }
  if (s.home >= 2) {
    panel(346, 176, 64, 29);
    for (let j = 0; j < 4; j++) panel(350 + 14 * j, 179, 15, 19, mid);
  }
  panel(0, 212, 187, 21, dark);
  panel(245, 212, 187, 21, dark);
  frame(186, 196, 60, 21, "#693437");
  for (let i = 0; i < 6; i++) box(190 + i * 9, 199, 7, 14, "#bc7842");
  for (let j = 0; j < 5; j++)
    box(207 + j * 2, 205 + j * 2, 18 - j * 4, 2, cream);
  for (const x of [96, 327]) plant(x, 218);
  curledCat(ctx, art, 279, 168, t);
  homeFamily(ctx, s, t, art);
  if (s.intro === 4) guest(ctx, s, 1, 250, 166, t);
  if (dawn < 0) {
    // The quilt covers the sleeper's body. Use the farmer's closed-eye frame.
    ctx.save();
    ctx.beginPath();
    ctx.rect(29, 55, 46, 45);
    ctx.clip();
    farmer({ x: 52, y: 112 + Math.sin(t * 5) }, null, 0);
    ctx.restore();
    ctx.fillStyle = cream;
    ctx.font = "11px Pixelify,monospace";
    for (let i = 0; i < 3; i++)
      ctx.fillText("z", 66 + i * 4, 77 - i * 8 - 2 * Math.sin(t * 5 - i));
  } else farmer(hero, to, t);
  box(0, 0, 432, 232, "rgba(49,28,85," + dusk * 0.38 + ")");
  if (!night) {
    ctx.globalAlpha = unit(dawn) * (s.rain ? 0.3 : 1);
    for (const x of [39, 241])
      for (let j = 0; j < 90; j++)
        box(x + j * 0.42, 63 + j, 31 + j * 0.15, 1, "#ffef9a23");
    for (let j = 0; j < 26; j++)
      box(
        38 + ((j * 17) % 54) + (j % 2) * 202 + Math.sin(t + j) * 4,
        65 + ((j * 23 + t * 6) % 96),
        1,
        1,
        cream,
      );
    ctx.globalAlpha = 1;
  }
  hearth(ctx, art, t, dusk);
  garland(ctx, art, 138, 4, 152, 7, t, night || s.rain);
  vignette(ctx, 0, 0, 432, 232, 0.23 + dusk * 0.21);
  glow(211, 54, 55 + Math.sin(t * 5) * 2, "#ffbd5080");
  glow(211, 54, 13, "#fff68eae");
  if (s.owned.dapur) glow(322, 91, 30, "#ff862973");
  if (focus) {
    const y = focus.y - 49 + Math.sin(t * 5) * 2;
    for (let j = 0; j < 5; j++)
      box(focus.x - 5 + j, y + j, 11 - 2 * j, 1, cream);
  }
}
