const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let p, e, items;
before(async () => {
  p = await import("../pancing.js");
  e = await import("../ekonomi.js");
  items = (await import("../barang.js")).byId;
});
const state = () => ({
  hour: 7,
  day: 1,
  energy: 20,
  bag: {},
  owned: { bubu: 1 },
  bait: {},
});
const middle = () => 0.5;
function aim(c) {
  const now = c.at + (c.hits % 2 ? 1 - c.center : c.center) / c.level.speed;
  p.advance(c, now);
  assert.ok(p.onTarget(c));
  return now;
}

test("24 jenis ikan memakai tingkat yang sesuai dan waktu untuk menarik makin singkat", () => {
  const fish = Object.values(items).filter((x) => x.cat === "Ikan");
  assert.equal(fish.length, 24);
  for (const item of fish) assert.ok(p.levels[item.rarity], item.name);
  const levels = ["Umum", "Sedang", "Langka"].map((k) => p.levels[k]);
  for (const [i, l] of levels.entries()) {
    assert.equal(l.hits, i + 1);
    if (i) {
      assert.ok(l.width < levels[i - 1].width);
      assert.ok(l.speed > levels[i - 1].speed);
    }
  }
});

test("Jarum memantul, kedua ujung zona dihitung dan penekanan sebelum sambaran diabaikan", () => {
  const c = p.castLine(items.fish, {}, 0, middle);
  p.pullLine(c, 0.4);
  assert.equal(c.phase, "waiting");
  for (const [pos, ok] of [
    [0, false],
    [c.center - c.level.width / 2, true],
    [c.center + c.level.width / 2, true],
    [1, false],
    [2 - c.center, true],
  ]) {
    p.advance(c, c.at + pos / c.level.speed);
    assert.equal(p.onTarget(c), ok);
  }
});

test("Satu, dua, dan tiga tarikan hanya memakai satu tenaga dan memberi tepat satu ikan", () => {
  for (const id of ["fish", "gurami", "koi-emas"]) {
    const x = items[id],
      s = state(),
      c = p.castLine(x, {}, 12, middle);
    for (let i = 1; i <= c.level.hits; i++) {
      const now = aim(c),
        old = c.center;
      p.pullLine(c, now, middle);
      p.pullLine(c, now + 0.02, middle);
      assert.equal(c.hits, i);
      if (i < c.level.hits) {
        assert.equal(c.phase, "hit");
        p.advance(c, c.at);
        assert.ok(Math.abs(old - c.center) > 0.18);
        assert.equal(c.pointer, i % 2);
      }
    }
    assert.equal(c.phase, "caught");
    assert.equal(c.perfect, c.level.hits);
    e.finishFishing(s, x, c.phase);
    assert.equal(e.quantity(s, x), 1);
    assert.equal(s.energy, 19);
    assert.equal(s.hour, 7.5);
    assert.equal(s.fish, s.day);
    assert.equal(e.finishFishing(s, items.fish, "caught"), "Kembali besok");
    assert.equal(s.energy, 19);
  }
});

test("Meleset atau terlambat setelah tarikan awal tidak mengunci kuota harian", () => {
  for (const phase of ["miss", "timeout"]) {
    const s = state(),
      x = items["koi-emas"],
      c = p.castLine(x, {}, 0, middle);
    p.pullLine(c, aim(c), middle);
    p.advance(c, c.at + (phase === "timeout" ? p.windowSeconds + 0.01 : 0));
    p.pullLine(c, c.at);
    assert.equal(c.phase, phase);
    e.finishFishing(s, x, phase);
    assert.equal(s.energy, 19);
    assert.equal(s.hour, 7.5);
    assert.equal(s.fish, undefined);
    assert.equal(e.quantity(s, x), 0);
    assert.equal(e.catchError(s, x), undefined);
    e.finishFishing(s, x, "caught");
    assert.equal(e.quantity(s, x), 1);
  }
});
test("Tarikan sukses mengabaikan undian, bubu tetap terpisah, syarat cuaca tetap berlaku", () => {
  const s = state();
  const rng = () => {
    throw Error("Undian untuk pancing");
  };
  assert.ok(e.expedition(s, items["koi-emas"], rng).startsWith("+"));
  const trap = items["kerang-pasir"];
  assert.ok(e.expedition(s, trap).startsWith("Bubu dipasang"));
  e.expedition(s, trap, () => 0);
  assert.equal(s.bait.day, s.day);
  assert.equal(e.quantity(s, trap), 1);
  const dry = state();
  e.finishFishing(dry, items.belut, "caught");
  e.finishFishing(dry, items.fish, "cancel");
  assert.deepEqual(dry, state());
});
