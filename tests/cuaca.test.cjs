const test = require("node:test");
const assert = require("node:assert/strict");
const {
  forecast,
  weatherAt,
  worldClock,
  phase,
  timeText,
  updateWeather,
  lightning,
} = require("../cuaca.js");
const { soundscape } = require("../suara.js");
const { season, seasonIndex } = require("../musim.js");
const { nearbyAction, plotAction } = require("../aksi-dekat.js");
const { fieldIndex } = require("../lahan.js");
const { daylight } = require("../udara.js");

test("Prakiraan dua tahun mengikuti kalender dan waktu aktual, tanpa petir saat bersalju", () => {
  for (let day = 1; day <= 56; day++) {
    const schedule = forecast(day);
    assert.equal(schedule[0][0], 0);
    assert.deepEqual(schedule, forecast(day));
    const wet = day % season(day).rain === 0;
    for (const [i, [start, label]] of schedule.entries()) {
      if (i) assert.ok(start > schedule[i - 1][0] && start < 24);
      assert.equal(weatherAt(day, start), label);
      if (seasonIndex(day) === 3)
        assert.ok(!["Gerimis", "Hujan", "Badai"].includes(label));
    }
    const s = { day, hour: 6, plots: [{}] };
    updateWeather(s);
    assert.equal(s.rain, wet);
  }
});

test("Gerimis dan badai membasahi petak, kabut tidak menghapus hasil penyiraman", () => {
  const s = { day: 4, hour: 7, plots: [{ tilled: true }, {}] };
  for (const [h, kind, rain] of [
    [7, "Gerimis", true],
    [9, "Hujan", true],
    [10, "Mendung", false],
    [12, "Badai", true],
    [17, "Kabut", false],
    [19, "Cerah", false],
  ]) {
    s.hour = h;
    updateWeather(s);
    assert.equal(weatherAt(s.day, s.hour), kind);
    assert.equal(s.rain, rain);
    assert.ok(s.plots.every((p) => p.wet));
  }
});

test("Jam berjalan per sepuluh menit, berhenti saat jeda dan tidak mengejar waktu tab tersembunyi", () => {
  const tick = worldClock(),
    s = { day: 4, hour: 11.333333333333334, plots: [] };
  for (let i = 0; i < 10; i++) assert.equal(tick(s, 1000 * i, false), false);
  for (let i = 10; i <= 90; i++) tick(s, i * 1000, true);
  assert.equal(timeText(s.hour), "11:20");
  assert.equal(tick(s, 91000, false), true);
  assert.equal(timeText(s.hour), "11:30");
  assert.equal(s.rain, true);
  tick(s, 300000, false);
  assert.equal(timeText(s.hour), "11:30");
  s.hour = 25;
  updateWeather(s);
  assert.equal(timeText(s.hour), "23:50");
  s.day++;
  s.hour = 6;
  assert.equal(tick(s, 301000, false), false);
  assert.equal(phase(s.hour), "Fajar");
  assert.ok(daylight(6).night > daylight(7).night);
  assert.equal(phase(19), "Malam");
});

test("Kilat meredup sebelum guruh, angin badai hanya terdengar di atas tanah", () => {
  const s = { day: 4, hour: 12, rain: true };
  const strike = lightning(4, 2.4);
  assert.ok(strike.flash > 0.5 && strike.delay > 0.3);
  assert.equal(lightning(4, 2.2).flash, 0);
  assert.ok(lightning(4, 2.4 + strike.delay).flash < 0.2);
  assert.equal(soundscape(s, "farm").gust, "badai");
  assert.equal(soundscape(s, "mine").gust, null);
  assert.equal(soundscape({ ...s, hour: 7 }, "farm").nature, "gerimis");
  assert.equal(
    soundscape({ ...s, hour: 17, rain: false }, "farm").background,
    "kabut",
  );
});

test("E memprioritaskan sasaran yang didekati dan mengikuti tahap pengolahan petak", () => {
  const tree = fieldIndex(75, 287),
    rock = fieldIndex(101, 287);
  const s = { plots: [] },
    p = { x: 94, y: 266 };
  s.plots[tree] = { block: "t" };
  s.plots[rock] = { block: "r" };
  assert.equal(nearbyAction(s, p, "hammer", tree).tool, "axe");
  assert.equal(nearbyAction(s, p, "axe", rock).tool, "hammer");
  assert.equal(nearbyAction(s, { x: 378, y: 300 }, "cut").tool, "rod");
  assert.equal(nearbyAction(s, { x: 772, y: 868 }, "cut").tool, "rod");
  for (const [plot, tool] of [
    [{}, "hoe"],
    [{ tilled: true }, "seed"],
    [{ tilled: true, crop: "carrot", age: 0, days: 2 }, "water"],
    [{ tilled: true, crop: "carrot", age: 2, days: 2 }, "cut"],
    [{ fixture: "barn" }, undefined],
  ]) {
    s.plots[tree] = plot;
    assert.equal(plotAction(s, tree)?.tool, tool);
  }
});
