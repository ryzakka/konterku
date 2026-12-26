export function glow(ctx, x, y, r, c) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, c);
  light.addColorStop(1, "#ffb43d00");
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// Light shafts, floating pollen and the soft falloff at the edge of the scene.
const tau = 2 * Math.PI;
export function vignette(ctx, x, y, w, h, strength) {
  ctx.save();
  ctx.translate(x + w / 2, y + h * 0.47);
  ctx.scale(w, h);
  const shade = ctx.createRadialGradient(0, 0, 0.24, 0, 0, 0.76);
  shade.addColorStop(0, "#26162e00");
  shade.addColorStop(1, "rgba(27,14,42," + strength + ")");
  ctx.fillStyle = shade;
  ctx.fillRect(-0.5, -0.47, 1, 1);
  ctx.restore();
}

export function sunlight(ctx, { left, top, w, h }, t, morning, sunset, night) {
  const intensity = Math.max(morning * 0.93, sunset, 0.23 * (1 - night));
  if (intensity > 0.01) {
    ctx.save();
    if (sunset > morning) {
      ctx.translate(2 * left + w, 0);
      ctx.scale(-1, 1);
    }
    const wash = ctx.createLinearGradient(
      left,
      top,
      left + w * 0.8,
      top + h * 0.65,
    );
    wash.addColorStop(0, "#ffdda7a8");
    wash.addColorStop(0.48, "#ffb65d23");
    wash.addColorStop(1, "#ef7e6200");
    ctx.globalAlpha = intensity;
    ctx.fillStyle = wash;
    ctx.fillRect(left, top, w, h);
    ctx.beginPath();
    ctx.rect(left, top, w, h);
    ctx.clip();
    ctx.translate(left, top);
    ctx.transform(1, 0, 0.45, 1, 0, 0);
    // Diffuse beams leave gaps like branches high above the path.
    const beam = ctx.createLinearGradient(0, 0, 0, h);
    beam.addColorStop(0, "#fffdd6");
    beam.addColorStop(1, "#fff5b500");
    ctx.fillStyle = beam;
    for (let i = 0; i < 9; i++) {
      const a =
        w * (((i * 0.217) % 1.18) - 0.19) + Math.sin(t * 0.45 + i * 7) * 5;
      const width = w * (i % 3 === 0 ? 0.11 : 0.036);
      ctx.globalAlpha = intensity * (0.092 + 0.033 * Math.cos(t * 0.61 + i));
      ctx.fillRect(a, 0, width, h);
      ctx.fillRect(a + width + 3, 0, 3, h * 0.89);
    }
    ctx.restore();
  }
  vignette(ctx, left, top, w, h, 0.16 + intensity * 0.12 + night * 0.21);
}

// String bulbs follow a slack wire and pulse very slightly with the light.
export function garland(ctx, { box, oval }, x, y, length, drop, time, lit) {
  const count = Math.floor(length / 14);
  for (let k = 0; k <= length; k++) {
    const v = k / length;
    const b = y + Math.round(4 * drop * v * (1 - v));
    box(x + k, b, 1, 2, "#532c36");
  }
  for (let i = 0; i < count; i++) {
    const v = (i + 0.5) / count,
      a = Math.round(x + v * length),
      b = y + Math.round(4 * drop * v * (1 - v));
    box(a - 1, b, 3, 5, "#54323c");
    oval(a, b + 5, 2, 3, "#803944");
    oval(a, b + 5, 2, 2, i % 3 ? "#ffab42" : "#ff7351");
    if (lit) {
      glow(
        ctx,
        a,
        b + 5,
        13 + Math.sin(time * 2 + i) * 1.6,
        i % 3 ? "#ffb73dbb" : "#ff632679",
      );
      box(a - 1, b + 4, 3, 3, "#fff5ad");
      box(a, b + 4, 1, 2, "#ffffff");
    } else box(a, b + 4, 1, 2, "#ffefd9");
  }
}

export function curledCat(ctx, { box, oval }, x, y, t) {
  const ink = "#522838",
    rust = "#b84e2b",
    fur = "#f29142",
    cream = "#fff2c1";
  ctx.save();
  ctx.translate(x, y);
  oval(0, 0, 17, 4, "#56234366");
  // Bent tail, sleeping face and a slow breath.
  const rise = Math.round(0.72 * Math.sin(t * 2.3));
  oval(3, -6, 13, 8, ink);
  oval(3, -6 - rise, 12, 7, rust);
  oval(3, -8 - rise, 11, 5, fur);
  for (let i = 0; i < 3; i++) box(i * 4, -13 - rise, 2, 4, rust);
  for (const d of [-1, 1]) {
    const a = -8 + d * 5;
    for (let k = 0; k < 6; k++) {
      box(a - Math.floor(k / 2), -17 + k, 2 + Math.floor(k / 2) * 2, 2, ink);
      if (k > 1)
        box(
          a - Math.floor(k / 2) + 1,
          -17 + k,
          Math.floor(k / 2) * 2,
          1,
          "#ff9271",
        );
    }
  }
  oval(-8, -7, 9, 7, ink);
  oval(-8, -7, 8, 6, fur);
  oval(-8, -5, 6, 3, cream);
  for (const u of [-13, -6]) {
    box(u, -7, 3, 1, ink);
    box(u + 2, -8, 1, 1, ink);
  }
  box(-9, -5, 2, 1, rust);
  const curl = Math.max(0, Math.cos(t * 1.5)) ** 8;
  for (let j = 0; j < 14; j++) {
    const b = -5 + Math.sin(j * 0.18) * 6 - Math.max(0, j - 10) * curl;
    box(12 - j, b, 4, 4, ink);
    box(12 - j, b, 3, 3, j > 10 ? cream : j % 5 === 0 ? rust : fur);
  }
  ctx.restore();
}
export function hearth(ctx, art, t, dusk) {
  const { box, oval } = art;
  // A cup on a low stool beside the bed.
  for (const x of [65, 80]) box(x, 169, 4, 13, "#612f31");
  oval(74, 169, 13, 5, "#542539");
  oval(74, 167, 12, 5, "#ec8d42");
  oval(74, 166, 8, 3, "#ffe1a2");
  box(77, 159, 5, 5, "#fff1b5");
  box(78, 160, 3, 3, "#bb5733");
  box(69, 158, 9, 8, "#ffe5b0");
  box(69, 158, 9, 2, "#aa4727");
  box(70, 160, 1, 4, "#fff9de");
  for (let j = 0; j < 6; j++) {
    const u = (t * 0.54 + j / 6) % 1;
    ctx.globalAlpha = (1 - u) * 0.8;
    oval(
      73 + Math.sin(u * tau + t) * 2,
      155 - u * 16,
      1 + Math.round(u),
      1,
      "#fff9d7",
    );
  }
  ctx.globalAlpha = 1;
  if (dusk > 0) {
    ctx.save();
    ctx.globalAlpha = dusk;
    glow(ctx, 92, 138, 96, "#ff9c3247");
    glow(ctx, 216, 80, 101, "#ff943760");
    glow(ctx, 299, 140, 89, "#ffbc482c");
    for (const x of [39, 241]) {
      for (let j = 0; j < 60; j++) {
        box(x + j * 0.42, 63 + j, 32, 1, "#adbcff10");
      }
    }
    ctx.restore();
  }
}
