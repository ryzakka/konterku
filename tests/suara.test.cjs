const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const assets = path.join(__dirname, "../assets/suara");

test("Musik berganti setiap tujuh hari, termasuk awal tahun", async () => {
  const { soundscape } = await import("../suara.js");
  const tracks = [1, 7, 8, 14, 15, 21, 22, 28, 29].map(
    (day) => soundscape({ day, hour: 8 }, "farm").music,
  );
  assert.deepEqual(tracks, [
    "semi",
    "semi",
    "panas",
    "panas",
    "gugur",
    "gugur",
    "dingin",
    "dingin",
    "semi",
  ]);
  for (const name of new Set(tracks))
    assert.ok(fs.statSync(path.join(assets, name + ".mp3")).size > 0);
});

test("Cuaca, malam dan lokasi mengikuti pemain tanpa mengubah simpanan", async () => {
  const { soundscape } = await import("../suara.js");
  const state = Object.freeze({ day: 1, hour: 10, rain: false });
  for (const [place, nature] of Object.entries({
    farm: "burung",
    village: "burung",
    home: "perapian",
    mine: "gua",
    shore: "ombak",
    ocean: "ombak",
    river: "sungai",
    marsh: "sungai",
    lake: "angin",
  })) {
    const sounds = soundscape(state, place);
    assert.equal(sounds.nature, nature);
    assert.ok(sounds.nature !== sounds.background);
  }
  assert.equal(soundscape({ ...state, hour: 19 }, "farm").nature, "malam");
  const wet = { ...state, rain: true };
  assert.equal(soundscape(wet, "farm").nature, "hujan");
  assert.equal(soundscape(wet, "home").background, "hujan");
  assert.equal(soundscape(wet, "mine").background, null);
  assert.equal(soundscape({ ...wet, day: 23 }, "farm").nature, "angin");
  for (const day of [1, 8, 15, 22])
    for (const hour of [7, 18])
      for (const rain of [true, false])
        for (const place of [
          "farm",
          "room",
          "mine",
          "home",
          "river",
          "shore",
          "barn",
        ]) {
          const { nature, background } = soundscape({ day, hour, rain }, place);
          for (const name of [nature, background].filter(Boolean))
            assert.ok(fs.existsSync(path.join(assets, name + ".mp3")));
        }
});

test("Setiap bunyi aksi memiliki rentang PCM sendiri di berkas mono 24 kHz", () => {
  const index = require("../assets/suara/aksi.json");
  const wav = fs.readFileSync(path.join(assets, "aksi.wav"));
  assert.equal(wav.readUInt32LE(24), 24000);
  assert.equal(wav.readUInt16LE(22), 1);
  let prev = 0;
  for (const [key, [at, n]] of Object.entries(index)) {
    assert.ok(at >= prev && n > 0, key);
    prev = at + n;
    assert.ok(prev * 2 + 44 <= wav.length, key);
    assert.ok(
      wav.subarray(at * 2 + 44, prev * 2 + 44).some((x) => x !== 0),
      key,
    );
  }
});

test("Kamera meredam gerakan kecil dan langsung berpindah saat ganti lokasi", async () => {
  const { trackingCamera } = await import("../kamera.js");
  const follow = trackingCamera();
  assert.deepEqual(follow(10, 12, 0, "farm"), [10, 12]);
  const [x, y] = follow(20, 24, 16, "farm");
  assert.ok(x > 10 && x < 20 && y > 12 && y < 24);
  for (let t = 32; t < 600; t += 16) follow(20, 24, t, "farm");
  assert.deepEqual(follow(20, 24, 600, "farm"), [20, 24]);
  assert.deepEqual(follow(26, 27, 616, "village"), [26, 27]);
  assert.deepEqual(follow(430, 800, 632, "village"), [430, 800]);
  assert.deepEqual(follow(423, 801, 648, false), [423, 801]);
});
