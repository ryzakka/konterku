import { farmArt } from "./seni.js";
import { randomSource } from "./wilayah.js";
import { stroke } from "./garis.js";

const ink = "#492236";
const letters = {
  K: ["110011", "110110", "111100", "111100", "110110", "110011", "110011"],
  E: ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
  B: ["111110", "110011", "110011", "111110", "110011", "110011", "111110"],
  U: ["110011", "110011", "110011", "110011", "110011", "110011", "011110"],
  N: ["110011", "111011", "111011", "111111", "110111", "110111", "110011"],
  A: ["011110", "110011", "110011", "111111", "110011", "110011", "110011"],
  G: ["011111", "110000", "110000", "110111", "110011", "110011", "011110"],
};
export function logo(canvas) {
  const art = farmArt(canvas.getContext("2d")),
    { box, oval, sprite } = art;
  function word(text, size, y, colors) {
    const glyphs = [...text].map((c) => letters[c]);
    let start =
      (canvas.width -
        (glyphs.reduce((n, g) => n + g[0].length + 1, 0) - 1) * size) /
      2;
    for (const [outline, drop, c] of [
      [4, 4, ink],
      [4, 1, ink],
      [2, 4, "#a04e22"],
      [2, 1, "#773524"],
      [0, 0, null],
    ]) {
      let x = start;
      for (const glyph of glyphs) {
        glyph.forEach((line, j) =>
          [...line].forEach((v, i) => {
            if (v === "0") return;
            const u = x + i * size,
              b = y + j * size + drop;
            box(
              u - outline,
              b - outline,
              size + outline * 2,
              size + outline * 2,
              c || colors[j],
            );
            if (!outline && glyph[j - 1]?.[i] !== "1")
              box(u, b, size, 1, "#ffffd5");
            if (!outline && glyph[j + 1]?.[i] !== "1")
              box(u, b + size - 1, size, 1, "#db762f");
          }),
        );
        x += (glyph[0].length + 1) * size;
      }
    }
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 38; j++) {
      const x = 125 + d * (51 + j),
        y = 41 - 11 * Math.sin(j * 0.077);
      box(x - 1, y, 3, 4, ink);
      box(x, y, 2, 2, "#89bc32");
    }
    for (let i = 0; i < 3; i++) {
      const x = 125 + d * (60 + i * 10),
        y = 30 - i * 2;
      for (let k = 0; k < 11; k++) {
        const r = Math.min(k, 10 - k);
        box(x + d * k - r, y - k, r * 2 + 2, 3, "#32412c");
        box(x + d * k - r + 1, y - k, r * 2, 2, k < 5 ? "#69a72d" : "#b6db3f");
      }
    }
    for (const [dx, y] of [
      [63, 34],
      [88, 32],
      [114, 79],
    ]) {
      const x = 125 + d * dx;
      for (const [r, c] of [
        [4, ink],
        [3, "#fffbcb"],
      ])
        for (let j = 0; j < 5; j++)
          oval(
            x + Math.cos(j * 1.257) * 4,
            y + Math.sin(j * 1.257) * 4,
            r,
            r,
            c,
          );
      oval(x, y, 3, 3, "#e98221");
      oval(x, y - 1, 2, 2, "#ffe740");
    }
  }
  word("KEBUN", 3, 13, [
    "#ffffdc",
    "#fffede",
    "#fff1ba",
    "#ffe69a",
    "#ffd986",
    "#ffc25e",
    "#ffa847",
  ]);
  word("KENANGA", 5, 44, [
    "#fff599",
    "#ffe969",
    "#ffdf4f",
    "#ffcd35",
    "#ffba25",
    "#ffa425",
    "#ff9126",
  ]);
  for (const x of [35, 97, 179, 222]) {
    const y = x % 2 === 0 ? 42 : 46;
    box(x - 3, y, 7, 1, "w");
    box(x, y - 3, 1, 7, "w");
    box(x - 1, y - 1, 3, 3, "w");
  }
}
function landscape(canvas) {
  const ctx = canvas.getContext("2d"),
    art = farmArt(ctx);
  const { box, oval, lodge, woodland, bush, fence, flower, sprite } = art;
  const w = canvas.width,
    h = canvas.height,
    r = randomSource(1014),
    land = Math.round(h * 0.57);
  const small = w < 400,
    houseX = Math.round(w * 0.137),
    millX = Math.round(w * 0.85);
  const floor = Math.round(h * (small ? 0.765 : 0.7));
  const size = small ? 0.54 : Math.min(1.03, w / 650);
  const sky = ctx.createLinearGradient(0, 0, 0, land);
  sky.addColorStop(0, "#398ad5");
  sky.addColorStop(0.48, "#6bd5ed");
  sky.addColorStop(1, "#fff1bf");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const sun = w * 0.815;
  for (const [radius, color] of [
    [41, "#fff8c32b"],
    [32, "#fff9ad60"],
    [24, "#fff8a7"],
    [20, "#fffcd9"],
  ])
    oval(sun, h * 0.19, radius, radius, color);
  for (let i = 0; i < 21; i++) {
    const x = r(w),
      y = r(land * 0.68) + land * 0.18;
    const n = 2 + r(5);
    for (let j = 0; j < n; j++) {
      const a = x + 12 * j,
        b = 5 + r(8);
      oval(a, y, 16, b, "#c7ebe9");
      oval(a - 1, y - 3, 15, b, "#fffbea");
    }
    box(x - 18, y + 4, 12 * n + 21, 6, "#c7ebe9");
    box(x - 7, y + 11, 12 * n, 2, "#dffff6");
  }
  // Successive ridges with sunlit slopes and pine silhouettes.
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < w; x += 2) {
      const y =
        land -
        48 +
        j * 17 +
        Math.sin(x / 38 + j * 3) * 13 +
        Math.cos(x / 18 - j) * 8 +
        r(4);
      box(x, y, 2, land - y + 4, ["#849cc6", "#558eab", "#407e7a"][j]);
      if (j === 0) box(x, y, 2, 5 + Math.round(4 * Math.sin(x / 5)), "#bacde0");
      if (j === 2 && r(3) === 1)
        for (let k = 0; k < 7; k++)
          box(x - k / 2, y - 11 + k * 2, k + 1, 4, "#397772");
    }
  }
  for (let i = 0; i < w; i += 5)
    oval(i, land - 3, 8, r(8) + 5, i % 2 ? "#317c58" : "#4e9851");
  for (let y = land; y < h; y++) {
    const t = (y - land) / (h - land),
      x = w * (0.53 + 0.08 * Math.sin(t * 5));
    box(0, y, w, 1, t < 0.22 ? "#b9db58" : t < 0.47 ? "#98cf4e" : "#7dc648");
    const radius = (t * t * 0.13 + 0.016) * w;
    box(x - radius - 2, y, radius * 2 + 4, 1, "#bd8d39");
    box(x - radius, y, radius * 2, 1, "#edb853");
    for (let j = 0; j < w / 12; j++) {
      const a = r(w);
      box(
        a,
        y,
        2 + r(4),
        1,
        Math.abs(a - x) < radius ? "#ffd477" : r(2) ? "#c6e754" : "#47984665",
      );
    }
  }
  for (let j = 0; j < 6; j++) {
    const y = land + 4 + j * 5;
    box(0, y, w * 0.39, 3, j % 2 ? "#d9ad39" : "#ffdb5c");
    box(w * 0.59, y, w * 0.41, 4, j % 2 ? "#68ac3f" : "#d8df46");
  }
  // Windmill tower and loft.
  const hubY = floor - (small ? 59 : 77);
  const mx = millX;
  for (let i = 0; i < floor - hubY; i++) {
    const radius = Math.round(14 + i * 0.13);
    box(mx - radius, hubY + i, radius * 2, 1, ink);
    box(mx - radius + 2, hubY + i, radius * 2 - 4, 1, "#ffc183");
    box(mx - radius + 2, hubY + i, radius + 1, 1, "#fff0b6");
    if (i % 9 === 0) box(mx + 4, hubY + i, 7, 2, "#db8950");
  }
  for (let k = 0; k < 20; k++) {
    box(mx - k, hubY - 16 + k, k * 2 + 1, 3, ink);
    box(
      mx - k + 2,
      hubY - 16 + k,
      Math.max(0, k * 2 - 3),
      2,
      k % 4 ? "#bc392b" : "#fb7440",
    );
  }
  box(mx - 7, floor - 23, 14, 23, ink);
  box(mx - 5, floor - 21, 10, 21, "#874032");
  box(mx - 20, hubY + 28, 40, 5, ink);
  box(mx - 20, hubY + 28, 40, 2, "#b96935");
  for (const x of [0, w - 1])
    for (let j = 0; j < 3; j++)
      woodland(x + (x ? -j : j) * 17, floor - 25 - r(19), j % 2);
  ctx.save();
  ctx.translate(houseX, floor);
  ctx.scale(size, size);
  lodge(0, 0, "home");
  ctx.restore();
  for (const x of [houseX - 58 * size, houseX + 59 * size, mx - 27, mx + 25])
    bush(x, floor);
  fence(-4, floor + 13, Math.floor((w * 0.29) / 16));
  fence(w * 0.73, floor + 13, Math.ceil((w * 0.28) / 16));
  for (let i = 0; i < 100; i++) {
    const x = r(w),
      y = floor + 8 + r(h - floor);
    if (Math.abs(x - w * 0.49) > w * 0.23) flower(x, y, ["w", "a", "l"][r(3)]);
  }
  for (let i = 2; i >= 0; i--) {
    const y = h - 7 - i * 17;
    for (let j = 0; j < w * 0.26; j += 16) {
      const x = w - j - i * 5;
      box(x - 15, y, 17, 10, "#985431");
      box(x - 15, y, 17, 6, "#cb7830");
      box(x - 12, y + 1, 9, 2, "#884426");
      box(x - 3, y + 4, 3, 1, "#e99b44");
      sprite(i === 1 ? "corn" : "carrot", x - 14, y - 9, 1);
    }
  }
  for (let x = -5; x < w * 0.32; x += 13) {
    bush(x, h + 6 + r(10));
    if (r(3) === 0) flower(x, h - 5, "l");
  }
  return { floor, hubY, mx, size, houseX };
}
export function panorama(canvas) {
  const ctx = canvas.getContext("2d"),
    bg = document.createElement("canvas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let scene, handle;
  function animate(ms) {
    const t = reduced.matches ? 0 : ms / 1000,
      w = canvas.width,
      h = canvas.height;
    const { floor, hubY, mx, size, houseX } = scene;
    ctx.drawImage(bg, 0, 0);
    const art = farmArt(ctx),
      { box, oval, stockSprite } = art;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + t * 0.52;
      const point = (u, v) => [
        mx + Math.cos(a) * u - Math.sin(a) * v,
        hubY + Math.sin(a) * u + Math.cos(a) * v,
      ];
      stroke(box, mx, hubY, ...point(43, 0), 4, ink);
      for (let j = 0; j <= 9; j++) {
        stroke(
          box,
          ...point(12, j),
          ...point(43, j),
          2,
          j === 0 || j === 9 ? ink : j % 4 ? "#fff3c6" : "#d38a44",
        );
      }
      for (let j = 12; j <= 43; j += 6)
        stroke(box, ...point(j, 0), ...point(j, 9), 2, "#934631");
    }
    oval(mx, hubY, 6, 6, ink);
    oval(mx, hubY, 4, 4, "#e59044");
    oval(mx - 1, hubY - 1, 2, 2, "l");
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.32 + i * 0.25) % 1;
      oval(
        houseX + size * 38 + q * 14,
        floor - size * 101 - q * 32,
        Math.round(3 + q * 4),
        Math.round(3 + q * 3),
        "#ffffff70",
      );
    }
    for (let j = 0; j < 6; j++) {
      const x = ((w + t * 8 + j * 17) % (w + 80)) - 40,
        y = h * 0.23 + Math.sin(j * 4) * 5 + Math.sin(t * 3 + j);
      for (const d of [1, -1])
        stroke(
          box,
          x,
          y,
          x + d * 4,
          y - 2 + Math.sin(t * 4 + j) * 2,
          1,
          "#3a526f",
        );
    }
    stockSprite("hen", w * 0.12, h * 0.876, t, 1, true);
    stockSprite("hen", w * 0.22, h * 0.83, t, 3, false);
    if (w > 410) stockSprite("cow", w * 0.82, h * 0.797, t, 4, true);
    for (let i = 0; i < 27; i++) {
      const x = (i * 149 + 8 * t) % w,
        y = h * 0.72 + Math.sin(i * 11 + t * 0.7) * h * 0.22;
      if (Math.cos(t * 2 + i) > 0.12) box(x, y, 2, 2, "#fff8ac");
    }
    if (!reduced.matches) handle = requestAnimationFrame(animate);
  }
  function resize() {
    cancelAnimationFrame(handle);
    const scale = Math.min(
      innerWidth / 275,
      innerHeight / 280,
      Math.max(innerWidth / 640, innerHeight / 375),
    );
    canvas.width = bg.width = Math.round(innerWidth / scale);
    canvas.height = bg.height = Math.round(innerHeight / scale);
    scene = landscape(bg);
    animate(performance.now());
  }
  resize();
  window.addEventListener("resize", resize);
  return () => {
    cancelAnimationFrame(handle);
    window.removeEventListener("resize", resize);
  };
}
