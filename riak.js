import { pond, inPond } from "./lahan.js";
import { riverX, bridgeY } from "./peta.js";
import { viewBounds } from "./udara.js";
import { tile, cols, rows } from "./wilayah.js";

const cycle = (n) => n - Math.floor(n);

export function ripple({ box }, x, y, age, size = 11) {
  const w = Math.round(3 + age * size),
    h = Math.ceil(w * 0.32);
  const c = age < 0.48 ? "#e6ffffc9" : age < 0.78 ? "#cbffff86" : "#c3ffff42";
  for (const d of [-1, 1]) {
    box(x - w * 0.44, y + d * h, Math.round(w * 0.88), 1, c);
    box(x + d * (w - 1), y - 1, 2, 3, c);
    for (const v of [-1, 1])
      box(x + d * (w * 0.72) - 1, y + v * (h - 1), Math.ceil(w * 0.3), 1, c);
  }
}
function shimmer({ box }, x, y, t) {
  const p = Math.cos(t);
  if (p < 0.12) return;
  const width = 2 + Math.round(6 * p);
  box(x - width / 2, y, width, 1, p > 0.87 ? "#dbffff" : "#b4f4ff91");
  if (p > 0.96) box(x, y - 2, 1, 5, "#eaffff");
}
function fish({ box, oval }, x, y, t, d) {
  oval(x, y, 6, 2, "#1446767c");
  box(x - d * 8 - 1, y - 2 + Math.sin(t * 9), 3, 4, "#15447170");
  box(x + d * 2, y - 1, 2, 1, "#adecfa99");
}
function ducks(ctx, art, t) {
  const { sprite, box, oval } = art;
  for (let j = 2; j >= 0; j--) {
    const phase = t * 0.42 - j * 0.57;
    const x = 485 + 46 * Math.sin(phase),
      y = 304 + 22 * Math.cos(phase);
    const d = Math.cos(phase) < 0 ? -1 : 1;
    const bob = Math.round(Math.sin(t * 4 + j) * 0.9);
    ripple(art, x, y, cycle(t * 1.1 - j * 0.35), j ? 5 : 11);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(d, 1);
    for (let k = 0; k < 3; k++) {
      const a = cycle(t * 1.5 + k / 3);
      box(-6 - a * 13, (k - 1) * (2 + a * 3), 5, 1, "#cafafa99");
    }
    oval(0, 1, j ? 6 : 10, 2, "#16649c8a");
    if (j) {
      oval(0, -2 + bob, 6, 4, "#95502c");
      oval(0, -3 + bob, 4, 2, "#ffcd3b");
      oval(3, -6 + bob, 4, 4, "#ae5a29");
      oval(3, -6 + bob, 3, 3, "#ffe558");
      box(6, -6 + bob, 3, 2, "#ff8928");
      box(4, -7 + bob, 2, 2, "x");
      box(-3, -4 + bob, 4, 2, "#fff7a6");
    } else sprite("duck", -12, -14 + bob, 2);
    ctx.restore();
  }
}
export function farmWater(ctx, art, t, rain) {
  const { left, top, w, h } = viewBounds(ctx);
  if (left < 0)
    for (let i = Math.floor(top / 19) - 2; i < (top + h) / 19 + 1; i++) {
      const y = i * 19 + cycle(t * 0.85) * 19;
      if (Math.abs(y - bridgeY) < 22) continue;
      const phase = t * 3 + y * 0.45,
        x = riverX(y) + Math.sin(y * 0.32) * 10;
      art.box(x, y, 6, 1, "#bcffff9e");
      shimmer(art, x + 5, y + 5, phase);
    }
  // Use only interiors of the overlapping ellipses. Keep the landing clear.
  for (const [cx, cy, rx, ry] of pond) {
    if (
      cx + rx < left ||
      cx - rx > left + w ||
      cy + ry < top ||
      cy - ry > top + h
    )
      continue;
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4 + cx,
        radius = Math.sqrt((j + 1) / 17);
      const x = cx + (rx - 14) * radius * Math.cos(a) + Math.sin(t + a) * 3;
      const y = cy + (ry - 12) * radius * Math.sin(a);
      if (x < 410 && Math.abs(y - 301) < 24) continue;
      if (j % 6 === 0) {
        const phase = cycle(t * (rain ? 1.45 : 0.38) + a);
        if (rain || phase < 0.25)
          ripple(art, x, y, rain ? phase : phase * 4, rain ? 6 : 9);
      } else shimmer(art, x, y, t * (1.9 + j * 0.09) + a);
    }
  }
  for (const [x, y] of [
    [461, 291],
    [796, 924],
  ]) {
    if (
      x + 100 < left ||
      x - 100 > left + w ||
      y + 120 < top ||
      y - 120 > top + h
    )
      continue;
    for (let j = 0; j < 3; j++) {
      const phase = t * 0.73 - j * 0.61;
      const u = x + 30 * Math.sin(phase),
        v = y + 12 * Math.cos(phase) + j * 4;
      if (inPond(u, v)) fish(art, u, v, t + j, Math.sign(Math.cos(phase)));
    }
    if (y === 291) ducks(ctx, art, t);
  }
}

// Shoreline points are generated with the terrain only once, alongside its random offsets.
export function regionWater(ctx, art, map, edges, t, rain) {
  const { left, top, w, h } = viewBounds(ctx),
    { box } = art;
  const sea = map.id === "ocean",
    shore = map.id === "shore";
  for (
    let row = Math.max(0, Math.floor(top / tile));
    row < Math.min(rows, (top + h) / tile);
    row++
  )
    for (
      let col = Math.max(0, Math.floor(left / tile));
      col < Math.min(cols, (left + w) / tile);
      col++
    ) {
      const index = row * cols + col;
      if (map.terrain[index].kind !== "water") continue;
      const x = col * tile + 12,
        y = row * tile + 12,
        a = index * 2.38;
      const u = x + 6 * Math.sin(a + t * 1.8),
        v = y + 6 * Math.cos(a * 3);
      shimmer(art, u, v, a + t * 2.8);
      if ((rain && index % 3 === 0) || index % 31 === 0)
        ripple(art, x, y, cycle(t * (rain ? 1.8 : 0.69) + a), 7);
      if (sea || shore) {
        const crest = Math.cos(y * 0.144 + t * 2 + Math.sin(x * 0.055));
        if (crest > 0.4) {
          box(u - 6, y, 12, 1, "#abfefa8f");
          box(u - 2, y + 2, 6, 1, "#d4ffffcc");
        }
      } else if (map.id === "river") {
        const off = cycle(t * 0.82 + Math.sin(x)) * 20;
        box(x + Math.sin(y) * 5, y + off - 10, 5, 1, "#c3faff85");
      }
    }
  for (const [x, y, dx, dy, z] of edges) {
    if (x < left - 14 || x > left + w + 14 || y < top - 14 || y > top + h + 14)
      continue;
    const phase = t * (rain ? 3 : 2.1) + x * 0.039 + y * 0.075;
    const drift = Math.sin(phase);
    if (!shore && drift < 0.24) continue;
    const depth = Math.round(z + 3 + (shore ? 3 : 1) * drift);
    const band = (offset, width, color) =>
      box(
        x - (depth + offset) * dx - (dx > 0 ? width - 1 : 0),
        y - (depth + offset) * dy - (dy > 0 ? width - 1 : 0),
        dx ? width : 3,
        dy ? width : 3,
        color,
      );
    if (shore) {
      band(1, 4, "#c7fff77a");
      band(0, drift < 0 ? 3 : 2, "#fffbe0");
      if (Math.sin(phase * 1.4 + z) > 0.3) band(6 + z, 1, "#f1ffffaa");
    } else band(0, 1, "#e8ffffad");
  }
}
export function oceanLife(ctx, art, t, actor, moving, sea) {
  const { box, oval } = art,
    { left, top, w, h } = viewBounds(ctx);
  if (sea) {
    for (let j = 0; j < 10; j++) {
      const x = ((j * 193 + t * 21) % 1610) - 36,
        y = 125 + j * 87 + Math.sin(t + j) * 16;
      fish(art, x, y, t + j, 1);
      fish(art, x - 17, y - 5, t + j + 0.3, 1);
    }
    const q = cycle(t * 1.35);
    ripple(art, actor.x, actor.y + 3, q, 23);
    if (moving)
      for (let j = 0; j < 9; j++) {
        const a = cycle(t * 2 + j / 9);
        const d = actor.left ? 1 : -1;
        box(
          actor.x + d * (14 + 30 * a),
          actor.y + (j % 2 ? 1 : -1) * (3 + a * 6),
          6,
          1,
          "#efffffad",
        );
      }
  }
  for (let i = 0; i < 6; i++) {
    const x = ((i * 299 + t * 41) % 1650) - 60,
      y = 380 + Math.sin(t * 1.2 + i) * 8 + i * 47;
    if (x < left - 20 || x > left + w + 20 || y < top - 30 || y > top + h + 16)
      continue;
    oval(x, y + 23, 7, 2, "#27435c3d");
    box(x - 3, y, 8, 3, "w");
    box(x + 4, y, 4, 2, "y");
    for (const d of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const z =
          y -
          Math.round(j * Math.sin(t * 5 + i) * 0.8 + Math.sin(j * 0.44) * 2);
        box(x + j * d, z, 2, 2, j < 6 ? "w" : "x");
      }
  }
}
