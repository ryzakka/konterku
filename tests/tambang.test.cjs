const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let mine, world, byId, finishMining, impact;
before(async () => {
  mine = await import("../tambang.js");
  world = await import("../wilayah.js");
  ({ byId } = await import("../barang.js"));
  ({ finishMining } = await import("../ekonomi.js"));
  ({ impact } = await import("../aksi.js"));
});
function state(floor = 1) {
  return {
    floor,
    depth: floor,
    day: 1,
    hour: 7,
    energy: 20,
    owned: { beliung: 1 },
    samples: {},
    takenSites: {},
    bag: {},
  };
}
function blow(game, grade) {
  assert.equal(game.phase, "aim");
  const offset = { perfect: 0, hit: 0.65, miss: 1.6 }[grade] * game.margin;
  mine.advanceMining(game, ((60 - game.center - offset) * game.period) / 52);
  assert.equal(mine.accuracy(game), grade);
  mine.swing(game);
  mine.advanceMining(game, impact - 0.01);
  assert.equal(game.phase, "swing");
  mine.swing(game);
  mine.advanceMining(game, 0.02);
  if (game.phase === "recovery") mine.advanceMining(game, 0.6);
}
test("Setiap lantai lebih cepat, zona lebih sempit, dan nilai mineral rata-rata lebih tinggi", () => {
  let previous,
    value = 0,
    rare = 0;
  for (let floor = 1; floor <= 20; floor++) {
    const d = mine.difficulty(floor);
    if (previous)
      assert.ok(d.period < previous.period && d.margin < previous.margin);
    assert.equal(mine.difficulty(floor, true).margin, d.margin * 1.3);
    assert.equal(
      d.required,
      floor <= 5 ? 1 : floor <= 12 ? 2 : floor <= 19 ? 3 : 4,
    );
    const ores = world
      .makeRegion("mine", state(floor))
      .nodes.filter((n) => n.kind === "ore")
      .map((n) => byId[n.item]);
    assert.equal(ores.length, 48);
    const sum = ores.reduce((acc, o) => acc + o.sell, 0);
    assert.ok(sum > value, "Lantai " + floor);
    const count = ores.filter((o) =>
      ["Langka", "Istimewa"].includes(o.rarity),
    ).length;
    if (floor >= 6) assert.ok(count > rare);
    assert.equal(
      ores.filter((o) => o.id === "berlian").length,
      floor === 20 ? 3 : 0,
    );
    previous = d;
    value = sum;
    rare = count;
  }
});
test("Dua kali meleset atau lewat tiga putaran menghabiskan satu aksi. Batu bisa dicoba lagi", () => {
  const s = state(8),
    item = byId["batu-giok"];
  const g = mine.beginMining(8);
  blow(g, "miss");
  blow(g, "perfect");
  blow(g, "miss");
  assert.equal(g.phase, "failed");
  finishMining(s, item, "a", g);
  const slow = mine.beginMining(8);
  mine.advanceMining(slow, slow.period * 3 + 0.001);
  assert.equal(slow.phase, "timeout");
  finishMining(s, item, "a", slow);
  assert.deepEqual(s.samples, {});
  assert.deepEqual(s.takenSites, {});
  assert.deepEqual(s.bag, {});
  assert.equal(s.energy, 18);
  assert.equal(s.hour, 8);
  const retry = mine.beginMining(8);
  blow(retry, "miss");
  blow(retry, "perfect");
  blow(retry, "perfect");
  finishMining(s, item, "a", retry);
  assert.equal(s.bag[item.name].n, 1);
  assert.equal(s.samples[8], 1);
});
test("Dua lokasi berbeda membuka tangga, pengambilan ulang dan ayunan belum selesai diabaikan", () => {
  const s = state(),
    item = byId["tanah-liat"],
    g = mine.beginMining(1);
  finishMining(s, item, "a", g);
  assert.deepEqual(s, state());
  blow(g, "hit");
  finishMining(s, item, "a", g);
  finishMining(s, item, "a", g);
  assert.equal(s.depth, 1);
  assert.equal(s.bag[item.name].n, 1);
  finishMining(s, item, "b", g);
  assert.equal(s.depth, 2);
  assert.equal(s.energy, 18);
  assert.equal(s.samples[1], 2);
});
test("Empat pukulan sempurna memberi dua berlian, tanpa melewati lantai 20", () => {
  const s = state(20),
    g = mine.beginMining(20, true);
  for (let i = 0; i < 4; i++) {
    const center = g.center;
    blow(g, "perfect");
    if (i < 3) assert.notEqual(center, g.center);
  }
  assert.equal(g.phase, "broken");
  s.samples[20] = 1;
  finishMining(s, byId.berlian, "a", g);
  assert.equal(s.bag.Berlian.n, 2);
  assert.equal(s.energy, 19);
  assert.equal(s.depth, 20);
});
