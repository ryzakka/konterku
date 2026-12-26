const test = require("node:test");
const assert = require("node:assert/strict");

async function yard() {
  const { place, spawn, doorway } = await import("../bangun.js");
  const { expand, fieldIndex } = await import("../lahan.js");
  const { initFarm, morning } = await import("../kampung.js");
  const { blocked } = await import("../peta.js");
  const s = {
    plots: [],
    day: 1,
    gold: 230,
    materials: { Batu: 20, Kayu: 30, Serat: 6 },
  };
  expand(s);
  initFarm(s);
  for (const p of s.plots) delete p.block;
  return {
    s,
    spawn,
    doorway,
    fieldIndex,
    blocked,
    morning,
    put: (kind, x, y) => place(s, spawn, kind, x, y),
  };
}

test("Rintangan, tanaman, perairan, petani, dan biaya divalidasi sebelum pemasangan", async () => {
  const { s, put, fieldIndex } = await yard();
  s.plots[fieldIndex(36, 274)].block = "r";
  s.plots[fieldIndex(244, 300)].crop = "corn";
  const old = structuredClone(s);
  assert.match(put("barn", 10, 248), /rintangan/);
  assert.match(put("shed", 192, 274), /tanaman/);
  assert.match(put("path", 450, 300), /lahan/);
  assert.match(put("fence", 218, 196), /petani/);
  assert.deepEqual(s, old);
  s.materials.Kayu = 0;
  assert.match(put("lamp", 36, 352), /cukup/);
  assert.equal(s.gold, 230);
});
test("Kandang menempati 63 petak permanen dan hanya bisa dipesan satu kali", async () => {
  const { s, put, morning, fieldIndex, blocked, doorway } = await yard();
  assert.equal(put("barn", 10, 248), "");
  assert.equal(s.project, "barn");
  assert.equal(s.gold, 170);
  assert.equal(s.plots.filter((p) => p.fixture === "barn").length, 63);
  assert.match(put("barn", 10, 508), /permanen/);
  assert.equal(morning(s), "barn");
  assert.equal(s.barn, 1);
  assert.ok(blocked(23, 261, false, s.plots));
  assert.match(put("barn", 10, 508), /permanen/);
  assert.equal(s.gold, 170);
  assert.equal(s.sites.barn, fieldIndex(10, 248));
  assert.deepEqual(doorway("barn", s.sites.barn, s), { x: 127, y: 443 });
  assert.match(put("remove", 10, 248), /permanen/);
});
test("Pintu gudang tetap bisa diakses. Gerbang dan jalan bisa dilewati, bongkar mengembalikan biaya", async () => {
  const { s, put, blocked, doorway } = await yard();
  assert.equal(put("shed", 192, 274), "");
  const d = doorway("shed", s.sites.shed);
  assert.deepEqual(d, { x: 257, y: 365 });
  assert.match(put("fence", 244, 352), /pintu/);
  assert.match(put("path", 192, 274), /dipakai/);
  const materials = { ...s.materials };
  for (const [kind, x, solid] of [
    ["gate", 244, false],
    ["path", 218, false],
    ["fence", 192, true],
    ["lamp", 166, true],
  ]) {
    assert.equal(put(kind, x, 352), "");
    assert.equal(blocked(x + 13, 365, false, s.plots), solid);
    assert.equal(put("remove", x, 352), "");
    assert.match(put("remove", x, 352), /perlengkapan/);
  }
  assert.deepEqual(s.materials, materials);
  assert.equal(s.gold, 195);
  assert.equal(put("fence", 218, 352), "");
  assert.equal(put("fence", 270, 352), "");
  assert.match(put("fence", 244, 378), /jalan/);
  assert.equal(put("gate", 244, 378), "");
});

test("Kandang lama tetap di tempat dan levelnya tidak berubah", async () => {
  const { s, put, morning } = await yard();
  s.barn = 2;
  assert.match(put("barn", 10, 248), /permanen/);
  assert.equal(s.project, undefined);
  morning(s);
  assert.equal(s.barn, 2);
  assert.equal(s.gold, 230);
});
