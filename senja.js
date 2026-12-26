// Pemandangan di sepanjang jalan pulang ke Kenanga.
import { farmArt } from "./seni.js";
import { drawCrowd } from "./warna-desa.js";

const ink = "#3f2840";
export const unit = (n) => Math.max(0, Math.min(1, n));
export function sparkle({ box }, x, y, t) {
  const d = 1 + Math.round((1 + Math.sin(t * 5)) * 1.5);
  box(x - d, y, d * 2 + 1, 1, "#ffe24e");
  box(x, y - d, 1, d * 2 + 1, "#fffaba");
  box(x - 1, y - 1, 3, 3, "#ffffda");
}
export function guest(ctx, s, i, x, y, t) {
  drawCrowd(ctx, farmArt(ctx), s, [{ i, x, y, nearby: true }], t);
}

function bus({ box, oval }, x, t) {
  const teal = "#20666c",
    aqua = "#3fa292",
    ivory = "#fff0be";
  const b = (a, y, w, h, c) => box(x + a, 143 + y, w, h, c);
  oval(x + 72, 152, 79, 6, "#37213660");
  b(0, -56, 144, 57, ink);
  b(5, -61, 133, 64, ink);
  b(2, -54, 140, 49, ivory);
  b(6, -59, 130, 52, ivory);
  b(7, -59, 128, 4, "#ffb14b");
  b(2, -22, 140, 20, teal);
  b(3, -20, 137, 12, aqua);
  b(3, -14, 137, 3, "#f8d174");
  b(-2, -6, 149, 6, ink);
  b(0, -5, 145, 3, "#ceaa8b");
  for (let j = 0; j < 6; j++) {
    const u = 6 + j * 23;
    b(u, -50, 21, 27, ink);
    b(u + 2, -48, 17, 23, "#325471");
    b(u + 2, -48, 17, 12, "#6db8c5");
    for (let k = 0; k < 7; k++) b(u + 12 - k, -47 + k * 2, 4, 2, "#b9e5de");
    b(u + 1, -32, 19, 2, teal);
  }
  b(96, -50, 24, 51, ink);
  b(98, -46, 20, 35, "#60434a");
  b(98, -11, 20, 8, "#997262");
  b(98, -8, 20, 2, ivory);
  for (const u of [23, 83]) {
    oval(x + u, 143, 11, 11, ink);
    oval(x + u, 143, 6, 6, "#bd8671");
    oval(x + u, 143, 4, 4, ivory);
    const r = Math.min(1.35, t) * 15;
    b(u - 1 + 3 * Math.cos(r), -1 + 3 * Math.sin(r), 3, 3, teal);
  }
  b(134, -17, 9, 8, ink);
  b(136, -15, 6, 4, "#ffec78");
  b(1, -15, 5, 5, "#eb5940");
  for (let j = 0; j < 3; j++) {
    b(16 + j * 26, -69, 24, 9, ink);
    b(18 + j * 26, -67, 20, 6, j === 0 ? teal : "#ba5940");
    b(21 + j * 26, -67, 3, 6, "#ffbb62");
  }
}
export function arrival(ctx, s, t, page) {
  const art = farmArt(ctx, 9),
    { box, oval, woodland, bush, fence, lodge, flower, farmer, sprite } = art;
  const farm = page >= 2;
  const sky = ctx.createLinearGradient(0, 0, 0, 100);
  sky.addColorStop(0, farm ? "#875689" : "#50b4ca");
  sky.addColorStop(0.72, farm ? "#ffa36b" : "#ffe699");
  sky.addColorStop(1, "#ffefaa");
  box(0, 0, 432, 232, sky);
  oval(112, 49, 23, 23, "#fff6b6");
  for (let j = 0; j < 9; j++) {
    const x = ((j * 83 + t * 3) % 490) - 35,
      y = 15 + ((j * 37) % 50);
    for (let k = 0; k < 4; k++)
      oval(
        x + k * 10,
        y - (k === 2 ? 5 : 0),
        12,
        3 + (k % 3) * 2,
        farm ? "#ffc08a" : "#ffffe0",
      );
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 432; i += 2) {
      const h =
        72 +
        k * 16 +
        Math.sin(i / 33 + k * 4) * 14 +
        Math.cos(i / 11) * 4 +
        Math.sin(i) * 1.5;
      box(
        i,
        h,
        2,
        60,
        (farm ? ["#bb6f77", "#76517a"] : ["#6596a0", "#437785"])[k],
      );
    }
  for (let j = 0; j < 3; j++) {
    const x = 310 - j * 17 - t * 12,
      y = 35 + j * 6 + Math.sin(t + j) * 4;
    for (const d of [-1, 1])
      box(x + d * 2, y + Math.sin(t * 6 + j) * 2, 4, 2, ink);
    box(x, y + 1, 3, 2, ink);
  }
  box(0, 112, 432, 120, "#77b34d");
  for (let x = -4; x < 450; x += 19) bush(x, 114 + 4 * Math.sin(x));
  fence(0, 123, 27);
  if (!farm) {
    box(0, 128, 432, 65, "#ac694c");
    box(0, 131, 432, 58, "#e8ad66");
    box(0, 164, 432, 22, "#f5ca7e");
    for (let i = 0; i < 12; i++) box(i * 40, 158, 22, 3, "#ffeaab");
  } else {
    for (let i = 0; i < 100; i += 2)
      box(
        288 - i * 0.7 + Math.sin(i / 18) * 14,
        i + 132,
        42 + i * 0.42,
        3,
        "#e6ad63",
      );
    lodge(322, 133, "home", 0);
    for (let j = 0; j < 4; j++) {
      const u = (t * 0.66 + j / 4) % 1;
      oval(364 + u * 20, 45 - u * 34, 3 + j, 3, "#fff9cc88");
    }
  }
  for (let j = 0; j < 540; j++) {
    const x = (j * 163) % 432,
      y = 115 + ((j * j * 7) % 117);
    if ((!farm && y < 193) || (farm && x > 200 && x < 380 && y < 190)) continue;
    box(x, y, (j % 5) + 1, 2, j % 2 ? "#95c755" : "#619941");
    if (j % 10 === 0) flower(x, y, j % 3 ? "#fff7ad" : "#f89999");
  }
  for (const x of [17, 38, 409, 432]) woodland(x, 127, x % 2);
  if (!farm) {
    for (const x of [292, 380]) {
      box(x, 63, 8, 67, ink);
      box(x + 2, 65, 4, 62, "#9b5335");
    }
    box(285, 59, 109, 31, ink);
    box(288, 62, 103, 25, "#9b4430");
    box(288, 62, 103, 2, "#ffc761");
    ctx.font = "bold 13px Pixelify, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9ac";
    ctx.fillText("KENANGA", 340, 80);
    bus(art, 37 - 206 * (1 - unit(t / 1.35)) ** 2, t);
    const p = unit((t - 1.35) / 1.3);
    if (t >= 1.35)
      farmer(
        { x: 145 + 74 * p, y: 151 + 24 * p },
        p < 1 ? { x: 219, y: 175 } : null,
        t,
      );
    guest(ctx, s, 1, 265, 176, t);
  } else {
    for (const [x, y, kind] of [
      [75, 138, 0],
      [142, 147, 1],
      [19, 157, 1],
      [104, 159, 0],
      [53, 182, 0],
      [113, 193, 1],
    ])
      woodland(x, y, kind);
    for (const [x, y, id] of [
      [25, 171, "rock"],
      [70, 188, "log"],
      [88, 155, "grass"],
      [142, 173, "rock"],
      [149, 149, "log"],
      [179, 201, "grass"],
      [128, 202, "log"],
      [339, 176, "grass"],
      [373, 179, "rock"],
    ])
      sprite(id, x, y, 2);
    const enter = page === 3 ? unit(t - 4) : 0;
    const walk = unit(t / 1.4);
    guest(ctx, s, 0, 273, 174, t);
    const x = 165 + 61 * walk + 77 * enter,
      y = 201 - 26 * walk - 38 * enter;
    farmer(
      { x, y, back: enter > 0 },
      walk < 1 || enter > 0 ? { x: 303, y: 137 } : null,
      t,
    );
    if (t > 1.4 && !enter) {
      const k = 266 - 24 * unit(t - 1.5),
        h = 133 - 12 * Math.sin(unit(t - 1.5) * Math.PI);
      oval(k, h, 5, 5, ink);
      oval(k, h, 4, 4, "#ffdd59");
      oval(k, h, 2, 2, ink);
      box(k - 13, h, 10, 3, "#ffcf45");
      box(k - 12, h + 2, 3, 4, "#ffcf45");
      sparkle(art, k + 4, h - 3, t);
    }
    box(0, 0, 432, 232, "#ca37432e");
  }
  for (let j = 0; j < 22; j++) {
    const x = j * 23 - 9;
    if (x < 180 || x > 326) bush(x, 235 - (j % 4) * 4);
    flower(x + 6, 225 - (j % 4) * 5, j % 3 ? "#ffd940" : "#fff7cb");
  }
  for (let j = 0; j < 16; j++) {
    const x = ((j * 71 + t * 16) % 453) - 10,
      y = ((j * 53 + t * 13) % 244) - 6;
    box(x + Math.sin(t + j) * 8, y, 3, 2, farm ? "#ffcb58" : "#fff8c2");
  }
}
