// World coordinates stay fixed while the farmer leans into the action.
// All timing is in seconds from the successful interaction.
import { stroke } from "./garis.js";
const clamp = (x) => Math.max(0, Math.min(1, x));
const between = (t, a, b) => clamp((t - a) / (b - a));
function ease(t, a, b) {
  const f = between(t, a, b);
  return f * f * (3 - 2 * f);
}
const mix = (a, b, f) => a + (b - a) * f;
const strikes = ["axe", "hoe", "beliung", "hammer", "cut"];
export const impact = 0.48;
export function beforeImpact(effect, time) {
  return effect && time - effect.start < impact;
}
export function actionDuration(tool) {
  if (tool === "cast") return Infinity;
  if (tool === "rod") return 1.1;
  if (["water", "pail", "shears", "brush", "heart"].includes(tool)) return 1.38;
  return 1.12;
}
// Bend the legs independently of the shoulders and keep both feet planted.
function body({ box, sprite, costume }, lean, bend) {
  for (const d of [-1, 1]) {
    const x = d * 5;
    box(x - 4, -9, 8, 9, "x");
    box(x - 2, -8, 5, 5, costume?.cloth ?? "u");
    box(x - 4, -4, 10, 5, "x");
    box(x - 2, -3, 6, 2, "b");
  }
  const y = -15 + bend;
  box(-9, y, 18, -y - 3, "x");
  box(-7, y, 14, -y - 5, costume?.cloth ?? "u");
  box(-6, y, 11, 5, costume?.light ?? "v");
  box(2, y + 1, 2, 2, "y");
  sprite("workingHead", lean - 18, y - 25, 2);
}
function arm({ box, costume }, x, y, u, v) {
  const skin = costume?.skin ?? "p";
  const elbow = (x + u) / 2 - 1,
    drop = (y + v) / 2 + 3;
  for (const [w, c] of [
    [8, "x"],
    [5, "w"],
  ]) {
    stroke(box, x, y, elbow, drop, w, c);
    stroke(box, elbow, drop, u, v, w, c === "w" ? skin : c);
  }
  box(u - 4, v - 3, 8, 7, "x");
  box(u - 3, v - 2, 6, 5, skin);
  box(u - 2, v - 2, 4, 1, "#ffe1b2");
}
function sparkle({ box }, x, y, r, c = "l") {
  box(x - r, y, 2 * r + 1, 1, c);
  box(x, y - r, 1, 2 * r + 1, c);
  box(x - 1, y - 1, 3, 3, "w");
}
function spray(art, x, y, t, colors, flash = false) {
  if (t < 0 || t > 0.56) return;
  const f = t / 0.56;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      u = x + Math.cos(a) * f * (18 + i),
      v = y + Math.sin(a) * f * 8 - (16 + (i % 4) * 10) * 4 * f * (1 - f);
    const size = Math.ceil((1 - f) * ((i % 3) + 2));
    if (flash && i % 4 === 0) sparkle(art, u, v, size);
    else art.box(u, v, size, size, colors[i % colors.length]);
  }
}
function strike(art, tool, t, x, y, handX, handY) {
  const { box } = art;
  const swing = ease(t, 0.28, impact),
    rebound = ease(t, 0.51, 0.72),
    lower = ease(t, 0.76, 1.05);
  const cut = tool === "cut",
    stone = tool === "beliung" || tool === "hammer";
  const angle = Math.atan2(y - handY, x - handX);
  const radius = Math.hypot(x - handX, y - handY);
  const theta =
    mix(
      (cut ? -0.37 : -1.02) - (cut ? 0.58 : 0.83) * ease(t, 0, 0.28),
      angle,
      swing,
    ) -
    0.56 * rebound +
    0.85 * lower;
  const r = mix(cut ? 13 : 23, radius, swing) + rebound * 3 - lower * 5;
  const u = handX + Math.cos(theta) * r,
    v = handY + Math.sin(theta) * r;
  if (t > 0.29 && t < 0.56) {
    for (let k = 1; k <= 16; k++) {
      const a = theta - k * 0.068;
      box(
        handX + Math.cos(a) * (r + 4),
        handY + Math.sin(a) * (r + 4),
        2,
        2,
        k < 7 ? "#fffdddce" : "#fff9d66e",
      );
    }
  }
  for (const [w, c] of [
    [5, "x"],
    [3, "t"],
    [1, "s"],
  ])
    stroke(
      box,
      handX - Math.cos(theta) * 5,
      handY - Math.sin(theta) * 5,
      u,
      v,
      w,
      c,
    );
  // Draw the blade perpendicular to its handle.
  const dx = Math.cos(theta),
    dy = Math.sin(theta);
  function edge(a, b, c, d, w, color) {
    stroke(
      box,
      u + a * dx - b * dy,
      v + a * dy + b * dx,
      u + c * dx - d * dy,
      v + c * dy + d * dx,
      w,
      color,
    );
  }
  for (const [pad, color] of [
    [3, "x"],
    [0, "k"],
  ]) {
    if (tool === "beliung" || cut) {
      for (let i = cut ? -1 : -10; i < 10; i++) {
        const a = cut ? 4 - Math.abs(i - 5) * 0.9 : 1 - i * i * 0.04;
        edge(
          a,
          i,
          a,
          i + 1,
          Math.max(1, 4 - Math.floor(Math.abs(i) / 3)) + pad,
          color,
        );
      }
    } else if (tool === "axe") {
      edge(-1, -3, 0, 4, 5 + pad, color);
      edge(-2, 3, 4, 3, 5 + pad, color);
      edge(-4, 6, 6, 6, 3 + pad, color);
    } else {
      edge(
        0,
        tool === "hoe" ? -2 : -6,
        0,
        6,
        (tool === "hoe" ? 4 : 8) + pad,
        color,
      );
      if (tool === "hoe") edge(-4, 6, 3, 6, 3 + pad, color);
    }
  }
  if (cut || tool === "beliung") edge(2, 0, 0, 6, 1, "w");
  else edge(-3, 7, 3, 7, 2, "w");
  box(u - 2, v - 2, 4, 4, "x");
  box(u - 1, v - 1, 2, 2, "y");
  spray(
    art,
    x,
    y,
    t - impact,
    stone
      ? ["k", "u", "l", "w"]
      : tool === "axe"
        ? ["s", "t", "y", "b"]
        : cut
          ? ["g", "i", "h"]
          : ["b", "t", "#efb46c"],
    stone,
  );
}
function water(art, t, x, y, hx, hy) {
  const { box, oval } = art;
  const tilt = ease(t, 0.07, 0.4) - ease(t, 0.99, 1.26);
  const u = hx + 5,
    v = hy + 2;
  oval(u, v - 4, 6, 7, "u");
  oval(u, v - 4, 4, 5, "c");
  const a = u + 11,
    b = v - 10 + 10 * tilt;
  stroke(box, u + 3, v + 1, a, b, 6, "x");
  stroke(box, u + 3, v + 1, a, b, 4, "v");
  box(a - 2, b - 3, 6, 7, "u");
  box(a, b - 2, 4, 5, "c");
  for (let i = -7; i <= 7; i++) {
    const j = v + Math.round(i * tilt * 0.4);
    box(u + i, j - 6, 1, 13, "x");
    if (Math.abs(i) < 7) {
      box(u + i, j - 4, 1, 9, i === -4 ? "c" : "v");
      box(u + i, j - 5, 1, 2, "c");
      box(u + i, j + 4, 1, 1, "u");
    }
  }
  for (let i = 0; i < 30; i++) {
    const f = (t - 0.24 - i * 0.023) / 0.24;
    if (f < 0 || f > 1) continue;
    const px =
        mix(a + 2, x + ((i * 7) % 17) - 8, f) + 4 * Math.sin(f * Math.PI),
      py = mix(b, y + ((i * 5) % 11) - 5, f * f);
    box(px, py, 2, 3, i % 3 ? "c" : "w");
    if (f > 0.8) oval(px, py + 2, 3, 1, "#a2edff99");
  }
}
function sow({ box, oval }, t, x, y, hx, hy) {
  box(hx - 4, hy - 6, 11, 13, "x");
  box(hx - 3, hy - 5, 9, 11, "s");
  box(hx - 3, hy - 3, 9, 2, "r");
  box(hx + 1, hy, 3, 4, "g");
  for (let k = 0; k < 7; k++) {
    const f = (t - 0.18 - k * 0.06) / 0.3;
    if (f < 0 || f > 1) continue;
    const u = mix(hx + 3, x + ((k * 11) % 17) - 8, f),
      v = mix(hy - 4, y + ((k * 7) % 9) - 4, f) - 10 * 4 * f * (1 - f);
    oval(u, v, 2, 2, "b");
    box(u - 1, v - 1, 3, 2, "l");
  }
}
function fishing(art, e, t, x, y, hx, hy) {
  const { box, oval, centeredSprite } = art;
  const pull = e.tool === "rod" ? t : -1;
  const cast = e.tool === "rod" ? 1 : ease(t, 0.15, 0.5);
  const bite = e.bite;
  const tension = bite ? 0.95 * Math.sin(t * 34) : Math.sin(t * 5) * 0.5;
  const angle =
    mix(-1.3 - 0.9 * ease(t, 0, 0.15), -1.22, cast) -
    ease(pull, 0, 0.3) * 0.49 +
    ease(pull, 0.33, 0.95) * 0.6 -
    (e.tug || 0) * 0.42;
  const tipX = hx + Math.cos(angle) * 32,
    tipY = hy + Math.sin(angle) * 32 + tension;
  const launch = e.tool === "rod" ? 1 : ease(t, 0.25, 0.64);
  const reel = ease(pull, 0.02, 0.58);
  const u = mix(mix(tipX, x, launch), 12, reel);
  const v =
    mix(mix(tipY + 7, y, launch) - Math.sin(launch * Math.PI) * 12, -49, reel) -
    Math.sin(reel * Math.PI) * 19 +
    tension * 2;
  for (const [w, c] of [
    [4, "x"],
    [2, "o"],
  ])
    stroke(box, hx, hy, tipX, tipY, w, c);
  oval(hx + 3, hy, 4, 4, "x");
  oval(hx + 3, hy, 2, 2, "k");
  const lineY = (q) => mix(tipY, v - 3, q) + Math.sin(q * Math.PI) * 3;
  for (let i = 1; i <= 16; i++) {
    const f = i / 16;
    stroke(
      box,
      mix(tipX, u, f - 1 / 16),
      lineY(f - 1 / 16),
      mix(tipX, u, f),
      lineY(f),
      1,
      "w",
    );
  }
  if (launch === 1 && reel < 0.25) {
    const r = Math.round(5 + ((t * 19) % 12));
    oval(x, y, r, 3, "#e1ffffaf");
    oval(x, y, r - 2, 2, "#338cbe");
  }
  if (reel > 0) {
    spray(art, x, y, pull, ["w", "c", "v"]);
    if (e.item) centeredSprite(e.item, u, v);
    else oval(u, v, 2, 2, "w");
    if (e.item && reel > 0.75) sparkle(art, u + 11, v - 7, 3);
  } else {
    oval(u, v - 2, 4, 4, "x");
    oval(u, v - 2, 3, 3, "w");
    box(u - 2, v - 7, 5, 5, "r");
    if (e.bite) {
      oval(x, y - 26, 9, 11, "x");
      oval(x, y - 27, 8, 10, "w");
      box(x - 1, y - 34, 3, 9, "r");
      box(x - 1, y - 23, 3, 3, "r");
    }
  }
}
function care(art, e, t, x, y, hx, hy) {
  const { box, oval, sprite } = art;
  const lift = ease(t, 0, 0.35) - ease(t, 0.93, 1.3);
  if (e.tool === "hay") {
    const f = ease(t, 0.16, 0.62);
    if (f < 1)
      sprite(
        "hay",
        mix(hx, x, f) - 11,
        mix(hy, y + 12, f) - 10 - Math.sin(f * Math.PI) * 8,
        2,
      );
    spray(art, x, y + 12, t - 0.61, ["l", "y", "o"]);
  } else if (e.tool === "heart") {
    for (let i = 0; i < 3; i++) {
      const f = (t - 0.18 - i * 0.17) / 0.68;
      if (f > 0 && f < 1)
        sprite(
          "heart",
          x - 9 + 9 * Math.sin(f * 3 + i * 2),
          y - 24 - f * 17,
          i === 1 ? 2 : 1,
        );
    }
  } else if (e.tool === "pail") {
    const u = x - 9,
      v = y + 12;
    sprite("pail", u - 11, v - 17, 2);
    for (let i = 0; i < 3; i++) {
      const f = (t - 0.21 - i * 0.27) / 0.25;
      if (f >= 0 && f <= 1) {
        stroke(box, hx + 3, hy, u, v - 7, 2, "w");
        box(u - 6 + 12 * f, v - 8 - 4 * Math.sin(f * Math.PI), 2, 2, "w");
      }
    }
    oval(u, v - 5 - 3 * ease(t, 0.2, 1), 7, 2, "w");
  } else if (e.tool === "brush") {
    box(hx + 1, hy - 6, 6, 13, "x");
    box(hx + 2, hy - 5, 4, 11, "t");
    for (let i = 0; i < 4; i++) box(hx + 7, hy + i * 3 - 5, 4, 2, "s");
    if (lift > 0.7) sparkle(art, hx + 10, hy - 7, 2);
  } else if (e.tool === "shears") {
    for (const d of [-1, 1]) {
      const b = hy + d * (3 + 3 * Math.cos(19 * t));
      stroke(box, hx, hy - d * 2, hx + 12, b, 4, "x");
      stroke(box, hx, hy - d * 2, hx + 12, b, 2, "w");
      oval(hx, hy - d * 3, 3, 3, "r");
      oval(hx, hy - d * 3, 1, 1, "x");
    }
    for (let i = 0; i < 3; i++)
      spray(art, hx + 9, hy, t - 0.2 - i * 0.33, ["w", "#ffedc3"]);
  } else if (t > 0.35 && t < 0.98) {
    sprite(e.tool, hx - 3, hy - 10);
    if (t > 0.61) sparkle(art, hx + 8, hy - 9, 2);
  }
}
export function drawAction(art, e, actor, time) {
  const t = Math.max(0, time - e.start),
    tool = e.tool,
    duration = actionDuration(tool);
  if (t >= duration) return false;
  // The renderer mirrors this local coordinate system for left-facing actions.
  const x = Math.abs(e.x - actor.x),
    y = e.y - actor.y;
  const lift = ease(t, 0, 0.3) - ease(t, duration - 0.35, duration);
  let bend = 4 * lift,
    lean = 3 * lift,
    hx = 9 + 5 * lift,
    hy = -10 - 3 * lift;
  const hit = strikes.includes(tool),
    rod = ["cast", "rod"].includes(tool);
  if (hit) {
    const wind = ease(t, 0, 0.28) - ease(t, 0.28, impact);
    const slam = ease(t, 0.28, impact) - ease(t, 0.53, 1.04);
    lean = -4 * wind + 6 * slam;
    bend = -2 * wind + 4 * slam;
    hx = 12 + 3 * slam + wind * 4;
    hy =
      -12 - (tool === "cut" ? 1 : 6) * wind + slam * (4 + Math.min(5, y / 3));
  } else if (rod) {
    const pull = tool === "rod" ? t : -1;
    const wind = tool === "rod" ? 0 : ease(t, 0, 0.15) - ease(t, 0.15, 0.5);
    const reel =
      ease(pull, 0, 0.24) - ease(pull, 0.3, 1.02) + (e.tug || 0) * 0.7;
    lean = 2 - 6 * wind - 6 * reel;
    bend = -3 * reel;
    hx = 15 - 2 * wind - 2 * reel;
    hy = -13 - 5 * wind - 3 * reel;
  } else if (tool === "water") {
    bend = lift;
    hy = -10 - 4 * lift;
  } else if (tool === "seed") {
    hx += Math.sin(t * 17) * 3 * lift;
    hy -= Math.sin(t * 17) * 2 * lift;
  } else if (e.care) {
    const beat = Math.sin(t * 18) * lift;
    lean = 6 * lift;
    hx = 9 + lift * Math.min(14, x - 19);
    if (tool === "heart" || tool === "brush") {
      hy = mix(-10, y - 13, lift) + beat * 3;
      hx += 3 * Math.cos(t * 18) * lift;
    } else if (tool === "pail" || tool === "shears") {
      hy = mix(-11, y - 4, lift) + beat * 3;
    } else if (tool !== "hay") {
      const reach = ease(t, 0, 0.4) - ease(t, 0.49, 0.86);
      hx += 4 * reach;
      hy = -10 + 8 * reach - 3 * lift;
      bend += 3 * reach;
    }
  } else {
    lean = 6 * lift;
    hy = -9 + 7 * lift;
  }
  body(art, Math.round(lean), Math.round(bend));
  if (hit)
    strike(
      art,
      tool,
      t,
      x,
      y - (tool === "beliung" ? 9 : tool === "axe" ? 5 : 1),
      hx,
      hy,
    );
  else if (tool === "seed") sow(art, t, x, y, hx, hy);
  else if (tool === "water") water(art, t, x, y, hx, hy);
  else if (rod) fishing(art, e, t, x, y, hx, hy);
  else if (e.care) care(art, e, t, x, y, hx, hy);
  else if (tool === "bubu") art.sprite(tool, hx, hy - 5);
  arm(art, lean * 0.5 - 2, -13 + bend, hx, hy);
  if (e.item && !rod && t >= impact) {
    const f = ease(t, impact, 0.93);
    const u = mix(x, 3, f) + Math.sin(Math.PI * f) * 17,
      v = mix(y - 8, -54, f) - Math.sin(Math.PI * f) * 12;
    art.centeredSprite(e.item, u, v);
    if (f > 0.7) sparkle(art, u + 11, v - 8, 3);
  }
  return true;
}
