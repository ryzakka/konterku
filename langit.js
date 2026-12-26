import { lightning, phase } from "./cuaca.js";
const limit = (x) => Math.min(1, Math.max(0, x));
const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
// A tiny animated landscape readable even on portrait displays.
export function sky(canvas, hour, weather, t, day) {
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  const night = hour >= 19 || hour < 5;
  const gold = hour < 7 || hour >= 16.5;
  const storm = weather.startsWith("Badai");
  const gray =
    ["Mendung", "Gerimis", "Hujan", "Salju"].includes(weather) || storm;
  const fog = weather === "Kabut";
  const colors = storm
    ? ["#272342", "#786e99"]
    : night
      ? ["#191835", "#605497"]
      : fog
        ? ["#8899b0", "#ffe6bc"]
        : gray
          ? ["#425279", "#a7ced4"]
          : gold
            ? ["#795a98", "#ff9566", "#ffda83"]
            : ["#4a9ad0", "#c3f5e6"];
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  colors.forEach((c, i) => bg.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const dot = (x, y, width, height, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  };
  if (night && !gray)
    for (let i = 0; i < 17; i++)
      dot(
        (i * 17) % w,
        (i * 7) % 10,
        1,
        1,
        Math.sin(t * 3 + i) > 0.2 ? "#fffaba" : "#bcb2d0",
      );
  const progress = night
    ? limit(((hour + 5) % 24) / 10)
    : limit((hour - 5) / 14);
  const sunX = 8 + (w - 16) * progress,
    sunY = h - 6 - 9 * Math.sin(progress * Math.PI);
  if (!storm) {
    const c = night ? "#f4fdff" : "#fff6ba";
    dot(sunX - 4, sunY - 2, 9, 5, c);
    dot(sunX - 2, sunY - 4, 5, 9, c);
    dot(sunX - 3, sunY - 3, 7, 7, c);
    if (night) dot(sunX, sunY - 4, 4, 6, "#64538e");
  }
  for (let i = 0; i < (gray ? 9 : weather === "Berawan" || fog ? 5 : 2); i++) {
    const x = ((t * (storm ? 9 : 2) + i * 37) % (w + 27)) - 27,
      y = (i * 7) % 11;
    const c = gray
      ? i % 2
        ? "#617093"
        : "#8496a7"
      : night
        ? "#78619c"
        : "#fff3d2";
    dot(x, y, 18, 3, c);
    dot(x + 4, y - 2, 8, 3, c);
    dot(x + 12, y + 1, 11, 2, c);
  }
  for (let x = 0; x < w; x++) {
    dot(
      x,
      h - 6 + 3 * Math.sin(0.13 * x) + Math.cos(0.28 * x),
      1,
      11,
      night ? "#3d3754" : gold ? "#9e6572" : "#617f8b",
    );
    dot(
      x,
      h - 3 + 2 * Math.sin(0.17 * x + 2),
      1,
      8,
      night ? "#181a37" : gold ? "#513857" : "#2e5355",
    );
  }
  if (gray && weather !== "Mendung")
    for (let j = 0; j < (storm ? 53 : 18); j++) {
      const snow = weather.includes("salju") || weather === "Salju";
      dot(
        (j * 7 + t * 8) % w,
        (j * 11 + t * (snow ? 9 : 37)) % h,
        1,
        snow ? 1 : 3,
        "#d1efff",
      );
    }
  if (
    weather === "Badai" &&
    lightning(day, t).flash > 0.12 &&
    !reduced?.matches
  ) {
    for (let i = 0; i < 15; i++)
      dot(26 - i * 0.5 + (i > 6 ? 5 : 0), i, 2, 1, "#ffffdc");
  }
  if (fog)
    for (let i = 0; i < 7; i++)
      dot(((i * 23 + t * 3) % (w + 35)) - 35, 6 + i * 2, 35, 2, "#fff8e587");
}
export function skyLabel(hour, weather) {
  return phase(hour) + " · " + weather;
}
