import { stroke } from "./garis.js";
// All offsets are in world pixels. Keep small tools on the same grid as the sprites.
const outline = "#402332";
const tau = Math.PI * 2;
const wave = (t) => (1 - Math.cos(t * tau)) * 0.5;
function steam(art, x, y, t) {
  for (let k = 0; k < 5; k++) {
    const f = (t * 0.68 + k * 0.2) % 1;
    const r = 1 + Math.floor(f * 3);
    art.oval(x + Math.sin(t * 4 + k) * 4, y - 25 * f, r, r, "#fff3d655");
  }
}
function motes(art, x, y, t, colors) {
  for (let k = 0; k < 10; k++) {
    const life = 0.3 + (k % 4) * 0.08;
    if (t >= life) continue;
    const f = t / life;
    const a = x + (((k * 13) % 25) - 12) * 3 * f,
      b = y - 4 * (12 + (k % 5) * 3) * f * (1 - f) + 5 * f;
    art.box(a, b, f < 0.6 ? 3 : 2, 2, colors[k % colors.length]);
  }
}
function hand(art, p, skin, x, y) {
  const { box, oval } = art;
  const elbowX = p.x + 12,
    elbowY = p.y - 7;
  stroke(box, p.x + 7, p.y - 13, elbowX, elbowY, 7, outline);
  stroke(box, elbowX, elbowY, x, y, 6, outline);
  stroke(box, elbowX, elbowY, x, y, 3, skin);
  oval(x, y, 3, 3, outline);
  oval(x, y, 2, 2, skin);
}

export function workPose(i, t) {
  const smith = i === 4;
  const phase = (t / (smith ? 1.28 : 1.65)) % 1;
  // Slow lift, short downstroke and a small rebound after contact.
  const hit =
    phase < 0.52
      ? wave((phase / 0.52) * 0.5)
      : phase < 0.7
        ? 1 - wave(((phase - 0.52) / 0.18) * 0.5)
        : 0.14 * Math.sin(((phase - 0.7) / 0.3) * Math.PI);
  return {
    phase,
    hit,
    bend:
      i === 0 || smith
        ? Math.round(3 - 5 * hit)
        : Math.round(2 * wave(t * 0.6 + i)),
  };
}

export function workstation(art, p, t, skin) {
  const { box, oval } = art;
  const { i } = p,
    x = 219,
    y = 121;
  const grip = (x, y) => hand(art, p, skin, x, y);
  if (i === 0 || i === 4) {
    const smith = i === 4,
      { hit, phase } = workPose(i, t),
      contact = phase - 0.7;
    if (smith) {
      box(x - 11, y - 7, 22, 9, outline);
      box(x - 8, y - 6, 16, 6, "#7e8290");
      for (let j = 0; j < 6; j++)
        box(x - 19 + j, y - 13 + j, 36 - j * 2, 2, outline);
      box(x - 16, y - 12, 30, 3, "#95a7b5");
      box(x - 15, y - 12, 29, 1, "w");
      box(x - 9, y - 17, 19, 5, "r");
      box(x - 9, y - 17, 19, 3, "o");
      box(x - 6, y - 17, 13, 2, "l");
    } else {
      for (let j = 0; j < 2; j++) {
        box(x - 18, y - 6 - j * 7, 38, 8, outline);
        box(x - 17, y - 5 - j * 7, 36, 5, "t");
        box(x - 17, y - 5 - j * 7, 36, 2, "s");
        box(x - 12 + j * 11, y - 2 - j * 7, 10, 1, "b");
      }
      box(x - 1, y - 18, 3, 6, outline);
      box(x - 3, y - 19, 7, 3, "k");
    }
    const angle = 0.34 - 2 * hit;
    const gx = x - 16 - hit * 4,
      gy = y - 26 - hit * 5;
    const hx = gx + Math.cos(angle) * 17,
      hy = gy + Math.sin(angle) * 17;
    stroke(box, gx, gy, hx, hy, 5, outline);
    stroke(box, gx, gy, hx, hy, 3, "t");
    const ax = Math.sin(angle) * 6,
      ay = Math.cos(angle) * 6;
    stroke(box, hx - ax, hy + ay, hx + ax, hy - ay, 9, outline);
    stroke(box, hx - ax, hy + ay, hx + ax, hy - ay, 6, "k");
    stroke(box, hx - ax - 1, hy + ay, hx + ax - 1, hy - ay, 2, "w");
    grip(gx, gy);
    if (contact >= 0) {
      motes(
        art,
        x,
        y - 19,
        contact * (smith ? 1.28 : 1.65),
        smith ? ["l", "o", "w"] : ["s", "t", "y"],
      );
      if (smith && contact < 0.09) oval(x, y - 18, 11, 3, "#fff6a5");
    }
  } else if (i === 1) {
    const f = wave(t / 3.2);
    for (let a = 0; a < 3; a++) {
      const b = x + a * 11;
      box(b - 5, y - 5, 11, 8, outline);
      box(b - 4, y - 4, 9, 6, "t");
      box(b - 1, y - 14, 3, 10, "d");
      oval(b - 3, y - 9, 3, 2, "g");
      oval(b + 3, y - 11, 3, 2, "h");
      art.flower(b, y - 10 + [1, 0, 2][a], ["a", "y", "w"][a]);
    }
    const cx = x - 13 + f * 6,
      cy = y - 23 - f * 9;
    stroke(box, cx + 3, cy, cx + 16, cy - 10 + f * 12, 5, outline);
    stroke(box, cx + 3, cy, cx + 16, cy - 10 + f * 12, 3, "c");
    box(cx - 8, cy - 6, 17, 15, outline);
    box(cx - 6, cy - 4, 13, 11, "v");
    box(cx - 5, cy - 3, 10, 3, "c");
    oval(cx - 9, cy, 4, 5, outline);
    oval(cx - 9, cy, 2, 3, "c");
    grip(cx - 10, cy + 2);
    if (f > 0.32)
      for (let k = 0; k < 12; k++) {
        const u = (t * 2.2 + k / 12) % 1;
        const a = cx + 16 + u * (6 + (k % 4) * 4),
          b = cy - 10 + f * 12 + u * u * 24;
        if (b < y - 6) box(a, b, 2, 3, k % 2 ? "c" : "w");
      }
  } else if (i === 2) {
    const f = wave(t / 2);
    grip(x - 16 + f * 9, y - 19 - f * 5);
    for (let k = 0; k < 8; k++) {
      const a = (t * 1.6 + k / 8) % 1;
      box(x - 12 + a * (20 + k), y - 21 + 18 * a * a, 2, 2, "y");
    }
    for (let j = 0; j < 2; j++) {
      const a = x + j * 16 + Math.sin(t * 4 + j) * 3,
        b = y - 6 + wave(t * 2 + j) * 2;
      oval(a, b, 7, 6, outline);
      oval(a, b, 6, 5, j ? "w" : "y");
      const z = b - 4 + wave(t * 1.7 + j) * 6;
      oval(a - 4, z, 5, 5, outline);
      oval(a - 4, z, 4, 4, "l");
      box(a - 10, z, 4, 2, "o");
      box(a - 7, z - 2, 2, 2, "x");
    }
  } else if (i === 3) {
    for (let a = 0; a < 3; a++) {
      const u = x - 3 + a * 12;
      const color = ["#70dec3", "#fa6e68", "#94c8fc"][a];
      box(u - 2, y - 18, 6, 9, outline);
      oval(u, y - 5, 6, 7, outline);
      oval(u, y - 5, 5, 6, "w");
      oval(u, y - 4, 4, 4, color);
      box(u - 3, y - 17, 7, 2, "t");
      box(u - 3, y - 7, 2, 3, "w");
      const rise = (t * 1.2 + a * 0.35) % 1;
      oval(u + 2 * Math.sin(t * 4), y - 18 - rise * 12, 2, 2, color);
    }
    const tilt = wave(t * 0.48);
    const a = x - 15 + tilt * 12,
      b = y - 23 - tilt * 10;
    stroke(box, a, b, a + 6, b - 9, 7, outline);
    stroke(box, a, b, a + 6, b - 9, 4, "w");
    stroke(box, a, b, a + 3, b - 5, 4, "g");
    grip(a - 2, b + 3);
  } else {
    oval(x, y - 3, 17, 6, outline);
    box(x - 17, y - 15, 35, 13, outline);
    box(x - 15, y - 13, 31, 10, "k");
    box(x - 13, y - 9, 3, 5, "w");
    oval(x, y - 15, 18, 6, outline);
    oval(x, y - 15, 16, 4, "o");
    const a = Math.sin(t * 4),
      b = Math.cos(t * 4);
    for (let j = 0; j < 5; j++)
      oval(
        x + Math.sin(t * 3 + j) * 11,
        y - 15 + Math.cos(t * 3 + j) * 2,
        2,
        1,
        j % 2 ? "g" : "y",
      );
    stroke(
      box,
      x - 16 + a * 6,
      y - 30 + b * 2,
      x + a * 10,
      y - 14 + b * 2,
      4,
      outline,
    );
    stroke(
      box,
      x - 16 + a * 6,
      y - 30 + b * 2,
      x + a * 10,
      y - 14 + b * 2,
      2,
      "s",
    );
    grip(x - 16 + a * 6, y - 30 + b * 2);
    steam(art, x + 6, y - 17, t);
  }
}

function light(ctx, x, y, r, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function fountain({ box, oval }, x, y, t) {
  for (let d of [-1, 1])
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 15; k++) {
        const f = (t * 1.18 + k / 15 + j * 0.4) % 1;
        const a = x + d * (5 + (j ? 22 : 11) * f);
        const b = y - 34 + (j ? 23 : 32) * f * f - 34 * f * (1 - f);
        box(a, b, 2, 3, k % 2 ? "#88e9ff" : "#edffff");
      }
      const f = (t * 1.7 + j * 0.5) % 1;
      const a = x + d * (j ? 27 : 16),
        b = y - (j ? 11 : 2);
      oval(a, b, 2 + Math.floor(f * 4), 1, "#aff6ff");
      box(a - 2, b, 5, 1, "v");
      box(a + d * 5 * f, b - 4 * Math.sin(Math.PI * f), 2, 2, "w");
    }
}
export function townAir(ctx, art, s, time, season) {
  const { box, oval } = art;
  const { width: w, height: h } = ctx.canvas;
  const { e, f } = ctx.getTransform(),
    left = -e,
    top = -f;
  const visible = (x, y) =>
    x > left - 50 && y > top - 50 && x < left + w + 50 && y < top + h + 50;
  if (s.hour >= 17) {
    for (const x of [-355, 82, 388, 550, 777, 982])
      for (const y of [183, 241]) {
        if (!visible(x, y)) continue;
        light(ctx, x, y - 34, 42 + Math.sin(time * 4 + x) * 3, "#ffaf357d");
        box(x - 3, y - 38, 6, 8, "l");
        box(x - 1, y - 36, 3, 5, "w");
        oval(x, y + 2, 23, 8, "#ffce503b");
      }
    if (!s.rain && season !== 3)
      for (let j = 0; j < 96; j++) {
        const x = ((j * 289) % 1370) - 365 + 15 * Math.sin(time + j),
          y = ((j * 149) % 1000) - 285 + 8 * Math.cos(time * 0.7 + j);
        if (!visible(x, y) || Math.cos(time * 2 + j) < -0.25) continue;
        light(ctx, x, y, 11, "#effd6880");
        box(x, y, 2, 2, "#fbff8a");
      }
    return;
  }
  if (s.rain || season === 3) return;
  // Small groups circle the flower beds. The shadows stay on the ground.
  for (let j = 0; j < 56; j++) {
    const a = ((j * 353) % 1330) - 335,
      b = ((j * 263) % 950) - 264;
    const x = a + Math.cos(time * 1.1 + j) * 22,
      y = b + Math.sin(time * 1.7 + j * 8) * 11;
    if (!visible(x, y)) continue;
    const flap = Math.round(2 + 1.7 * Math.sin(time * 13 + j));
    oval(x, y + 10, 3, 1, "#31204438");
    box(x, y - 1, 2, 5, "x");
    for (let d of [-1, 1]) {
      const edge = x + (d === 1 ? 2 : -flap);
      box(edge, y - 2, flap, 4, ["w", "y", "#fc8497"][j % 3]);
      box(edge, y + 2, flap, 2, "#ffc147");
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = ((time * 59 + 150 + j * 37) % 1560) - 472,
      y = 148 + j * 23 + Math.sin(time * 2 + j) * 14;
    if (!visible(x, y)) continue;
    const flap = Math.round(5 * Math.sin(time * 12 + j));
    oval(x, y + 44, 8, 2, "#3a205638");
    oval(x, y, 7, 4, "#204667");
    oval(x, y, 6, 3, "#42aaf4");
    box(x - 10, y - 2, 5, 3, "u");
    box(x + 4, y - 4, 4, 5, "w");
    box(x + 5, y - 3, 2, 2, "x");
    box(x + 8, y - 1, 3, 2, "y");
    for (let k = 0; k < 6; k++)
      box(x - k, y - 2 + (flap * k) / 5, 3, 4, k < 4 ? "c" : "u");
  }
}

export function weatherDetail({ box, oval }, s, t, w, h, season) {
  if (s.rain && season !== 3) {
    for (let j = 0; j < 30; j++) {
      const f = (t * 2.3 + j * 0.73) % 1;
      if (f > 0.52) continue;
      const x = (j * 127 + Math.floor(t * 2.3 + j * 0.73) * 113) % w,
        y = (j * 63 + Math.floor(t * 2.3 + j * 0.73) * 23) % h;
      oval(x, y, Math.floor(2 + f * 8), 1, "#cdf2ff75");
      for (let d of [-1, 1])
        box(x + 7 * f * d, y - 6 * Math.sin(f * 6), 1, 2, "#e6faff");
    }
  } else if (season === 0 && s.hour < 18) {
    for (let j = 0; j < 25; j++) {
      const x = ((j * 193 + t * 14 + Math.sin(t * 2 + j) * 12) % (w + 28)) - 14;
      const y = ((j * 91 + t * 19 + Math.cos(t * 2 + j) * 5) % (h + 30)) - 15;
      box(x, y, 3, 2, "#ffadc6");
      box(x + Math.sin(t * 6 + j) * 2, y - 1, 2, 2, "#fff2da");
    }
  }
}

// Reveal a new room from the doorway without delaying the movement controls.
export function reveal(ctx, age) {
  if (age < 0 || age >= 0.24) return;
  const { width: w, height: h } = ctx.canvas;
  const reach = (1 - (1 - age / 0.24) ** 2) * (w * 0.5 + h * 0.65);
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = "#26172b";
  for (let y = 0; y < h; y += 8) {
    const inset = Math.min(
      Math.ceil(w / 2),
      Math.ceil((w * 0.5 + Math.abs(y - h * 0.6) - reach) / 8) * 8,
    );
    if (inset > 0) {
      ctx.fillRect(0, y, inset, 8);
      ctx.fillRect(w - inset, y, inset, 8);
    }
  }
  ctx.restore();
}
export function affection({ sprite, box }, x, y, age) {
  if (age < 0 || age > 1.35) return;
  for (let j = 0; j < 3; j++) {
    const f = age - 0.14 * j;
    if (f < 0 || f > 1) continue;
    const dx = x - 7 + (j === 0 ? 0 : j === 1 ? -15 : 15) * Math.sin(f * 1.95);
    const dy = y - 43 - f * 32;
    if (f < 0.82) sprite("heart", dx, dy, j === 0 ? 2 : 1);
    else {
      box(dx, dy, 7, 1, "l");
      box(dx + 3, dy - 3, 1, 7, "w");
    }
  }
}
