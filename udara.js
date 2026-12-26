import { weatherFor, lightning } from "./cuaca.js";
import { glow, sunlight, vignette } from "./hangat.js";
// Effects use world coordinates so that panning reveals the same gust or shower.
import { seasonIndex } from "./musim.js";

const clamp = (n) => Math.min(1, Math.max(0, n));
const cycle = (n) => n - Math.floor(n);
const tau = Math.PI * 2;

export function wind(x, y, t, rain = false) {
  const wave = t * 1.7 - x * 0.024 - y * 0.011;
  const gust = 0.55 + 0.42 * Math.sin(t * 0.83 - x * 0.008 + y * 0.005);
  return (
    gust *
      (0.68 * Math.sin(wave) + 0.32 * Math.sin(wave * 1.7 + 1)) *
      (rain ? 1.4 : 1) +
    (rain ? 0.5 : 0.16)
  );
}

// Bend the crown in narrow pixel steps, keeping the trunk and shadow anchored.
export function foliage(ctx, image, x, y, tip, root, bend) {
  const shift = Math.round(bend);
  if (!shift) {
    ctx.drawImage(image, x, y);
    return;
  }
  const { width: w, height: h } = image;
  let start = 0;
  for (let d = Math.abs(shift); d >= 0; d--) {
    const end =
      d === 0
        ? h
        : Math.round(root - ((root - tip) * (d - 0.5)) / Math.abs(shift));
    ctx.drawImage(
      image,
      0,
      start,
      w,
      end - start,
      x + Math.sign(shift) * d,
      y + start,
      w,
      end - start,
    );
    start = end;
  }
}

export function chimney(ctx, { oval }, x, y, time, rain) {
  const w = wind(x, y, time * 0.6, rain);
  for (let j = 0; j < 6; j++) {
    const u = cycle(time * 0.41 + j / 6 + x * 0.019);
    const a = x + u * (14 + 12 * w) + Math.sin(11 * u + time * 0.8) * u * 5,
      b = y - u * 40;
    const size = 2 + Math.round(6 * u);
    ctx.globalAlpha = (1 - u) * 0.65;
    oval(a, b, size, Math.max(2, size - 2), "#ffe6c6");
    oval(a - 1, b - 1, size - 1, Math.max(1, size - 3), "#fffdf0");
  }
  ctx.globalAlpha = 1;
}

export function daylight(hour) {
  return {
    sunset: clamp(1 - Math.abs(hour - 16.75) / 2),
    night: Math.max(clamp((hour - 16.75) / 2.25), clamp((6.9 - hour) / 1.65)),
    dawn: clamp(1 - Math.abs(hour - 6.55) / 1.35),
    morning: clamp((10 - hour) / 3),
  };
}
export function viewBounds(ctx) {
  const { a, d, e, f } = ctx.getTransform();
  return {
    left: -e / a,
    top: -f / d,
    w: ctx.canvas.width / a,
    h: ctx.canvas.height / d,
  };
}

// Hash integer cells, including negative coordinates west of the farm.
function sample(i, j, k) {
  let n =
    Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 145031);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function cells({ left, top, w, h }, size, pad, fn) {
  for (let j = Math.floor((top - pad) / size); j <= (top + h + pad) / size; j++)
    for (
      let i = Math.floor((left - pad) / size);
      i <= (left + w + pad) / size;
      i++
    )
      fn(
        i,
        j,
        (i + sample(i, j, 1)) * size,
        (j + sample(i, j, 2)) * size,
        sample(i, j, 3),
      );
}

function fireflies(ctx, art, bounds, t) {
  cells(bounds, 87, 24, (i, j, x, y, r) => {
    const pulse = clamp(Math.sin(t * 2.7 + r * tau) * 0.85 + 0.35);
    if (!pulse) return;
    x += Math.sin(t * 1.3 + r * 35) * 12;
    y += Math.sin(t * 1.7 + r * 17) * 7;
    ctx.globalAlpha = pulse;
    glow(ctx, x, y, 9 + pulse * 6, "#dbff508c");
    art.box(x, y, 2, 2, "#fffe9f");
    ctx.globalAlpha = 1;
  });
}

function butterflies({ box, oval }, bounds, t) {
  cells(bounds, 162, 45, (i, j, x, y, r) => {
    if (r < 0.32) return;
    const phase = t * 0.96 + r * 50;
    const lift = 0.5 + 0.5 * Math.sin(t * 1.6 + r * 30);
    x += Math.cos(phase) * 25;
    y += Math.sin(phase * 2) * 8;
    oval(x, y + 7, 3, 1, "#41223645");
    y -= lift * 10;
    const a = Math.round(2 + 1.7 * Math.sin(t * 17 + r * 70));
    for (const d of [-1, 1]) {
      const u = x + (d < 0 ? -a : 1);
      box(
        u,
        y - 2,
        a,
        4,
        r > 0.8 ? "#ff9160" : r > 0.55 ? "#fff6ae" : "#8defff",
      );
      box(
        u,
        y + 2,
        a,
        2,
        r > 0.8 ? "#cc5253" : r > 0.55 ? "#ffbb3a" : "#5889e5",
      );
      if (a > 2) box(u + 1, y - 1, 1, 1, "#fffdf1");
    }
    box(x, y, 1, 4, "#512334");
  });
}

function precipitation(ctx, { box }, bounds, t, snow, heavy, type) {
  const storm = type.startsWith("Badai"),
    mist = type === "Gerimis";
  const size = storm ? 22 : mist ? 46 : snow ? (heavy ? 32 : 59) : 31;
  cells(bounds, size, snow ? 56 : 94, (i, j, x, y, r) => {
    const rate =
      (snow ? 0.4 + r * 0.35 : 1.55 + r * 0.87) *
      (storm ? 1.35 : mist ? 0.82 : 1);
    const clock = t * rate + sample(i, j, 7) * 9,
      n = Math.floor(clock),
      u = cycle(clock);
    // A drop and the splash after it share a single landing point.
    x += size * (sample(i, j, n + 4) - 0.5);
    y += size * (sample(i, j, n + 255) - 0.5);
    if (snow) {
      ctx.globalAlpha = clamp(Math.min(u, 1 - u) * 6) * (0.45 + 0.55 * r);
      x += u * (storm ? 53 : 17) + Math.sin(t * 2 + j) * 6;
      y += u * 44 - 22;
      if (r > 0.89) {
        box(x - 1, y + 1, 5, 1, "#faffff");
        box(x + 1, y - 1, 1, 5, "#faffff");
      } else box(x, y, r > 0.45 ? 2 : 1, 2, "#ffffff");
      return;
    }
    if (u < 0.72) {
      const f = u / 0.72;
      ctx.globalAlpha = (mist ? 0.14 : 0.26) * (1 + r) * clamp(f * 6);
      x -= (storm ? 43 + 9 * Math.sin(t * 0.85) : mist ? 6 : 17) * (1 - f);
      y -= 72 * (1 - f);
      const h = storm ? 6 : mist ? 2 : r > 0.55 ? 4 : 3;
      for (let k = 0; k < h; k++)
        box(
          x + (k - h) * (storm ? 2 : 1),
          y + k * 3 - h * 3,
          storm ? 2 : 1,
          3,
          "#dbf7ff",
        );
    } else {
      const f = (u - 0.72) / 0.28;
      ctx.globalAlpha = (1 - f) * (mist ? 0.35 : 0.72);
      box(x - 2 - 3 * f, y, 4 + 6 * f, 1, "#c0e9ff");
      if (r > 0.38)
        for (const d of [-1, 1])
          box(
            x + d * (2 + 4 * f),
            y - 4 * Math.sin(f * Math.PI),
            2,
            1,
            "#f5ffff",
          );
    }
  });
  ctx.globalAlpha = 1;
}

function drift(ctx, { box }, bounds, t, fall) {
  // A new leaf replaces the last after it has faded into the grass.
  cells(bounds, 96, 56, (i, j, x, y, r) => {
    const clock = t * (0.21 + r * 0.09) + r * 23,
      u = cycle(clock);
    ctx.globalAlpha = clamp(Math.min(u, 1 - u) * 6) * 0.91;
    const spin = Math.sin(t * 5 + r * 54);
    x += (u - 0.5) * 87 + 10 * Math.sin(t * 2 + r * 27);
    y += (u - 0.5) * 85 + 6 * spin;
    const w = 1 + Math.round(Math.abs(spin) * (fall ? 4 : 2));
    box(x, y, w, 2, fall ? (r > 0.5 ? "#e75324" : "#ff9628") : "#fa93aa");
    box(x + w - 1, y + Math.sign(spin), 2, 2, fall ? "#ffcb49" : "#fff2cf");
  });
  ctx.globalAlpha = 1;
}

export function atmosphere(ctx, art, s, t, place) {
  const bounds = viewBounds(ctx),
    { left, top, w, h } = bounds;
  // The overview map uses a scaled context, with its own labels.
  if (ctx.getTransform().a !== 1) return;
  const season = seasonIndex(s.day),
    frozen = place === "lake",
    snow = frozen || season === 3;
  const land = place !== "shore" && place !== "ocean";
  const type = weatherFor(s);
  const light = exposure(ctx, s, t, type),
    { night, sunset, morning } = light;
  ctx.save();
  const tint = (c, alpha) => {
    if (!alpha) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = c;
    ctx.fillRect(left, top, w, h);
    ctx.globalAlpha = 1;
  };
  if (light.shade) tint(snow ? "#6573ad" : "#263664", light.shade);
  if (!s.rain && night < 0.9) {
    const gradient = ctx.createLinearGradient(
      left,
      top,
      left + w * 0.65,
      top + h,
    );
    gradient.addColorStop(0, "#ffe67c");
    gradient.addColorStop(1, "#ffb33c00");
    tint(gradient, 0.16 * morning + 0.09 * sunset);
    // Soft drifting patches of shade.
    cells(bounds, 412, 260, (i, j, x, y, r) => {
      const phase = t * 0.26 + r * 8;
      x += 115 * Math.sin(phase);
      y += 46 * Math.cos(phase * 0.7);
      const shade = ctx.createRadialGradient(x, y, 20, x, y, 138);
      shade.addColorStop(0, "#2a397419");
      shade.addColorStop(1, "#30427200");
      ctx.fillStyle = shade;
      ctx.fillRect(x - 138, y - 138, 276, 276);
    });
  }
  tint("#ef5b31", sunset * 0.22);
  tint("#17164b", night * 0.59);
  if (light.dawn && !s.rain) {
    tint("#cb5279", light.dawn * 0.17);
    const glow = ctx.createLinearGradient(
      left,
      top,
      left + w * 0.8,
      top + h * 0.42,
    );
    glow.addColorStop(0, "#ffdd86");
    glow.addColorStop(0.6, "#fa95604d");
    glow.addColorStop(1, "#f6767500");
    tint(glow, 0.58 * light.dawn);
  }
  haze(ctx, bounds, t, light, snow, s.rain);
  if (light.fog > 0.01) fogBanks(ctx, bounds, t, light.fog);
  if (type === "Badai" && !frozen)
    bolt(ctx, bounds, lightning(s.day, t), s.day);

  if (!s.rain) sunlight(ctx, bounds, t, morning, sunset, night);
  else vignette(ctx, left, top, w, h, 0.27 + night * 0.17);
  if (s.rain || snow)
    precipitation(ctx, art, bounds, t, snow, s.rain || frozen, type);
  else if (land) {
    if (season === 2 || (season === 0 && s.hour < 18))
      drift(ctx, art, bounds, t, season === 2);
    if (place !== "village") {
      if (s.hour >= 17) fireflies(ctx, art, bounds, t);
      else butterflies(art, bounds, t);
    }
  }
  ctx.restore();
}

// Two swallows share the garden fence. They brake before landing and push off in turn.
export function gardenBirds(ctx, { box, oval }, t) {
  for (let j = 0; j < 2; j++) {
    const age = (t + 2.3 - j * 0.65) % 13;
    const perched = age >= 2 && age < 6;
    let x = 191 + j * 32,
      y = 37;
    if (!perched) {
      const f = ((age + 7) % 13) / 9;
      x -= Math.sin(tau * f) * 154;
      y -= Math.sin(Math.PI * f) * (46 + Math.sin(tau * f * 2) * 17);
      y += Math.sin(11 * age) * 2;
    }
    const mirror = perched
      ? age > 4.6
        ? 1
        : -1
      : Math.cos(((age + 7) * tau) / 9) > 0
        ? -1
        : 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(mirror, 1);
    const hop = perched ? Math.max(0, Math.sin(age * 8)) * 2 : 0;
    const ink = "#29354f",
      wing = j ? "#d36438" : "#347dd1";
    if (perched) for (const d of [-2, 1]) box(d, -3 - hop, 1, 4, "b");
    ctx.translate(0, -Math.round(hop));
    box(-11, -8, 6, 3, ink);
    oval(-1, -6, 7, 4, ink);
    oval(0, -6, 5, 3, "#fff1bb");
    const nod = perched && Math.sin(t * 6 + j) > 0.8 ? 2 : 0;
    oval(4, -10 + nod, 5, 5, ink);
    oval(4, -10 + nod, 4, 4, wing);
    box(5, -11 + nod, 2, 2, "x");
    box(8, -9 + nod, 4, 2, "y");
    const lift = perched ? 0 : Math.sin(age * 19) * 7;
    for (let k = 0; k < 5; k++) {
      const b = -7 - (k * lift) / 4;
      box(-3 - k, b - 3, 5, 5, ink);
      box(-2 - k, b - 2, 4, 3, wing);
    }
    box(-5, -9 - lift / 2, 3, 1, "#c5e7fe");
    ctx.restore();
  }
}

// Ease clock jumps from work actions, but never carry dusk into the next day.
const exposures = new WeakMap();
function exposure(ctx, s, t, type) {
  const last = exposures.get(ctx);
  let hour = s.hour;
  let shade =
    {
      Gerimis: 0.14,
      Hujan: 0.27,
      Badai: 0.47,
      Mendung: 0.22,
      Berawan: 0.085,
      Kabut: 0.13,
      Salju: 0.15,
      "Badai salju": 0.34,
    }[type] || 0;
  let fog = type === "Kabut" ? 1 : type === "Badai salju" ? 0.65 : 0;
  if (last?.day === s.day && t >= last.t && t - last.t < 0.5) {
    const fade = Math.exp((last.t - t) * 1.8);
    hour += (last.hour - hour) * fade;
    shade += (last.shade - shade) * fade;
    fog += (last.fog - fog) * fade;
    if (Math.abs(hour - s.hour) < 0.005) hour = s.hour;
  }
  exposures.set(ctx, { day: s.day, t, hour, shade, fog });
  return { ...daylight(hour), shade, fog };
}

function haze(ctx, bounds, t, light, snow, rain) {
  const { morning, sunset, night } = light;
  const warmth = Math.max(morning, sunset);
  const mist = rain ? 0.85 : snow ? 0.63 : Math.max(warmth, 0.4 * night);
  ctx.save();
  if (mist > 0.04) {
    // Wisps at two scales drift over the ground. The middle stays legible.
    cells(bounds, 250, 185, (i, j, x, y, r) => {
      x += Math.sin(t * 0.21 + j * 2 + i) * 44;
      y += Math.sin(t * 0.17 + i) * 10;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.21 + r * 0.17);
      const veil = ctx.createRadialGradient(0, 0, 0, 0, 0, 145);
      veil.addColorStop(
        0,
        snow || rain || night > 0.5
          ? "#ccdfff"
          : sunset > morning
            ? "#ffc695"
            : "#fff3c8",
      );
      veil.addColorStop(1, "#fffafa00");
      ctx.fillStyle = veil;
      ctx.globalAlpha = mist * (0.09 + r * 0.12);
      ctx.fillRect(-145, -145, 290, 290);
      ctx.restore();
    });
  }
  if (!rain && !snow && night < 0.8) {
    // Tiny sparks catch the sun as they drift through a shaft of light.
    cells(bounds, 68, 27, (i, j, x, y, r) => {
      const pulse = clamp(
        Math.sin(t * (0.8 + r) + i * 32 + j * 7) * 1.3 - 0.32,
      );
      if (!pulse) return;
      x = Math.round(x + Math.sin(t * 0.55 + i * 5) * 19);
      y = Math.round(y + Math.cos(t * 0.61 + j * 3) * 13);
      ctx.globalAlpha = pulse * (0.38 + 0.62 * warmth) * (1 - night);
      glow(ctx, x, y, 5 + r * 5, "#ffdb6f91");
      ctx.fillStyle = "#fffaca";
      ctx.fillRect(x, y, 2, 2);
      if (r > 0.76 && pulse > 0.88) {
        ctx.fillRect(x - 2, y, 6, 1);
        ctx.fillRect(x, y - 2, 1, 6);
      }
    });
  }
  ctx.restore();
}

// Separate bands give the mist depth while the area around the farmer stays readable.
function fogBanks(ctx, { left, top, w, h }, time, alpha) {
  ctx.save();
  ctx.globalAlpha = 0.2 * alpha;
  ctx.fillStyle = "#d7e2ea";
  ctx.fillRect(left, top, w, h);
  for (let j = 0; j < 13; j++) {
    const span = w * 0.51;
    const x =
      left -
      span +
      cycle(j * 0.381 + time * (j % 2 ? 0.022 : 0.013)) * (w + 2 * span);
    const y = top + h * ((j * 0.711) % 1) + Math.sin(j + time * 0.4) * 9;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(span, 32 + (j % 4) * 12);
    const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    mist.addColorStop(0, "#f1faff");
    mist.addColorStop(1, "#e1eeff00");
    ctx.fillStyle = mist;
    ctx.globalAlpha = alpha * (j % 2 ? 0.37 : 0.25);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  ctx.restore();
}
const reduceFlash = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
function bolt(ctx, { left, top, w, h }, { cycle, age, flash }, day) {
  if (flash < 0.01 || reduceFlash?.matches) return;
  const seed = cycle + 17 * day;
  const x = left + w * (seed % 2 ? 0.78 : 0.22);
  ctx.save();
  ctx.globalAlpha = 0.34 * flash;
  ctx.fillStyle = "#d8ebff";
  ctx.fillRect(left, top, w, h);
  ctx.globalAlpha = 0.85 * flash;
  glow(ctx, x, top, h * 0.78, "#b6dcff");
  if (age < 0.36) {
    // Seeded stepped segments keep the forks still as the flash fades.
    function branch(a, b, steps, drift, main) {
      for (let i = 0; i < steps; i++) {
        const dx = Math.round(12 * sample(seed, i, steps) - 6 + drift);
        const dy = Math.max(3, Math.round(h * 0.013));
        if (main && (i === 6 || i === 16))
          branch(a, b, 11, i === 6 ? -5 : 5, false);
        for (let k = 0; k < dy; k++) {
          const px = Math.round(a + (dx * k) / dy),
            py = Math.round(b + k);
          ctx.fillStyle = "#aac6fe66";
          ctx.fillRect(px - 2, py, 6, 1);
          ctx.fillStyle = "#fffef8";
          ctx.fillRect(px, py, main ? 2 : 1, 1);
        }
        a += dx;
        b += dy;
      }
    }
    branch(x, top, 29, seed % 2 ? -1 : 1, true);
  }
  ctx.restore();
}
