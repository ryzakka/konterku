import { season, seasonIndex } from "./musim.js";

// A forecast is deterministic for the whole day, including across reloads.
// Keep the existing seasonal rain calendar so crop and fish rules still agree.
export function forecast(day) {
  const winter = seasonIndex(day) === 3;
  const late = ((day * 7) % 3) * 0.5;
  if (day % season(day).rain === 0) {
    if (winter)
      return [
        [0, "Salju"],
        [9 + late, "Kabut"],
        [12, "Salju"],
        [16 + late, "Badai salju"],
        [19, "Salju"],
      ];
    return [
      [0, "Gerimis"],
      [8 + late, "Hujan"],
      [10, "Mendung"],
      [11 + late, "Badai"],
      [13.5 + late, "Hujan"],
      [15.5 + late, "Gerimis"],
      [17, "Kabut"],
      [18.5, "Cerah"],
    ];
  }
  return [
    [0, day % 3 === 2 || winter ? "Kabut" : "Cerah"],
    [7.5 + late, "Cerah"],
    [11 + late, "Berawan"],
    [14 + late, "Cerah"],
    [20, day % 3 === 0 ? "Kabut" : "Cerah"],
  ].filter(([_, name], i, all) => !i || name !== all[i - 1][1]);
}
const rainTypes = ["Gerimis", "Hujan", "Badai", "Salju", "Badai salju"];
let cachedDay, periods;
export function weatherAt(day, hour) {
  if (day !== cachedDay || !periods) {
    cachedDay = day;
    periods = forecast(day);
  }
  return periods.findLast(([h]) => h <= hour)?.[1] ?? "Cerah";
}
export function weatherFor(s) {
  const type = weatherAt(s.day, s.hour);
  // Scripted scenes may explicitly opt out of the regular day's weather.
  if (!s.rain && rainTypes.includes(type)) return "Cerah";
  if (s.rain && !rainTypes.includes(type))
    return seasonIndex(s.day) === 3 ? "Salju" : "Hujan";
  return type;
}
export function updateWeather(s) {
  s.hour = Math.max(0, Math.min(1430, Math.round(s.hour * 60))) / 60;
  const raining = rainTypes.includes(weatherAt(s.day, s.hour));
  if (raining && !s.rain) for (const p of s.plots) p.wet = true;
  s.rain = raining;
}
export function timeText(hour) {
  const minutes = Math.round(hour * 60);
  return (
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}
export function worldClock() {
  let elapsed = 0,
    last,
    day;
  return (s, ms, paused) => {
    const delta = ms - last;
    last = ms;
    if (s.day !== day) {
      day = s.day;
      elapsed = 0;
      return false;
    }
    if (paused || !(delta > 0) || delta > 1500 || s.hour >= 1430 / 60)
      return false;
    elapsed += delta;
    if (elapsed < 10000) return false;
    elapsed -= 10000;
    s.hour += 1 / 6;
    updateWeather(s);
    return true;
  };
}

// Shared phase for the bolt, reflected light and the delayed roll of thunder.
export function lightning(day, t) {
  const period = 11 + (day % 3);
  const cycle = Math.floor(t / period);
  const age = t - cycle * period - 2.4 - 1.1 * Math.sin(cycle * 43);
  const distance = 0.46 + 0.41 * Math.cos(day + cycle * 2.3);
  return {
    cycle,
    age,
    delay: 0.32 + distance * 1.36,
    flash: age < 0 ? 0 : Math.exp(-age * 5) * (1 - 0.46 * distance),
  };
}
export function phase(hour) {
  if (hour < 5 || hour >= 19) return "Malam";
  if (hour < 7) return "Fajar";
  if (hour < 11) return "Pagi";
  if (hour < 15) return "Siang";
  if (hour < 17) return "Sore";
  return "Senja";
}
