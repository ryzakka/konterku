import { seasonIndex } from "./musim.js";
// Interpolate in fractional world pixels, then snap only the rendered camera.
// Large jumps (travel, resizing, layout editor) should never pan across the map.
export function trackingCamera() {
  const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  let x, y, last, scene;
  return (a, b, ms, place) => {
    const dt = ms - last;
    if (
      reduced?.matches ||
      !place ||
      scene !== place ||
      !(dt > 0) ||
      dt > 180 ||
      Math.hypot(a - x, b - y) > 90
    ) {
      x = a;
      y = b;
    } else {
      const ease = 1 - Math.exp(-dt / 81);
      x += (a - x) * ease;
      y += (b - y) * ease;
      if (Math.abs(a - x) < 0.15) x = a;
      if (Math.abs(b - y) < 0.15) y = b;
    }
    scene = place;
    last = ms;
    return [Math.round(x), Math.round(y)];
  };
}

// Remember footprints in world space, independent of camera motion.
const trails = new WeakMap();
export function footprints(ctx, player, time, moving, state) {
  const snow = seasonIndex(state.day) === 3;
  let trail = trails.get(player);
  if (!trail || trail.village !== player.village || trail.day !== state.day) {
    trail = { marks: [], village: player.village, day: state.day };
    trails.set(player, trail);
  }
  const { marks } = trail,
    last = marks.at(-1);
  if (
    moving &&
    (!last || Math.hypot(player.x - last.x, player.y - last.y) > 19)
  ) {
    marks.push({
      x: player.x,
      y: player.y,
      t: time,
      side: last?.side === 1 ? -1 : 1,
    });
  }
  const duration = snow ? 3.8 : 0.46;
  while (marks.length && time - marks[0].t > duration) marks.shift();
  if (!marks.length) return;
  ctx.save();
  for (const m of marks) {
    const f = (time - m.t) / duration,
      x = Math.round(m.x + 3 * m.side),
      y = Math.round(m.y);
    if (snow) {
      ctx.globalAlpha = 0.42 * (1 - f);
      ctx.fillStyle = "#475688";
      ctx.fillRect(x - 2, y - 1, 4, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x - 2, y + 2, 4, 1);
    } else if (state.rain) {
      ctx.globalAlpha = 0.67 * (1 - f);
      ctx.fillStyle = "#bdeaff";
      for (const d of [-1, 1])
        ctx.fillRect(
          x + d * Math.round(f * 9),
          y - Math.round(Math.sin(f * Math.PI) * 6),
          2,
          2,
        );
    } else {
      ctx.globalAlpha = 0.56 * (1 - f);
      ctx.fillStyle = "#ffe3a0";
      for (let j = 0; j < 3; j++)
        ctx.fillRect(
          x + Math.round((j - 1) * f * 8),
          y - Math.round(f * (4 + j * 3)),
          3 - j,
          3 - j,
        );
    }
  }
  ctx.restore();
}
