const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let axe, impact, world;
before(async () => {
  axe = await import("../tebang.js");
  ({ impact } = await import("../aksi.js"));
  world = await import("../wilayah.js");
});
function state() {
  return { energy: 20, hour: 7, materials: { Kayu: 1 } };
}
function strike(g, grade) {
  const target =
    g.center + (grade === "miss" ? -1.2 : grade === "hit" ? 0.7 : 0) * g.margin;
  axe.chopFrame(g, target * g.period);
  assert.equal(axe.grade(g), grade);
  axe.swingAxe(g);
  axe.chopFrame(g, impact - 0.01);
  axe.swingAxe(g);
  assert.equal(g.phase, "swing");
  axe.chopFrame(g, 0.02);
  if (g.phase === "recover") axe.chopFrame(g, 0.6);
}
test("Kayu dan kesulitan naik sesuai ukuran di lahan dan di hutan", () => {
  const { timber, treeSize, variant, fruitSize } = axe;
  assert.deepEqual(
    [26, 28, 30].map((i) => treeSize(variant(i))),
    [0, 1, 2],
  );
  assert.deepEqual(
    [1, 4, 8].map((day) => fruitSize(day, 1)),
    [0, 1, 2],
  );
  for (const i of [1, 2]) {
    for (const k of ["required", "wood", "scale"])
      assert.ok(timber[i][k] > timber[i - 1][k]);
    for (const k of ["margin", "period"])
      assert.ok(timber[i][k] < timber[i - 1][k]);
  }
  const m = world.makeRegion("forest", { day: 1 });
  const trees = m.nodes.filter((n) => n.kind === "tree");
  assert.deepEqual(new Set(trees.map((n) => n.size)), new Set([0, 1, 2]));
  const cell = trees[0].cell;
  assert.equal(m.open[cell], 0);
  const cleared = world.makeRegion("forest", {
    day: 1,
    takenSites: { ["forest-0-" + cell]: true },
  });
  assert.equal(cleared.open[cell], 1);
  assert.deepEqual(cleared.nodes, m.nodes);
});
test("Kayu masuk satu kali setelah pohon mendarat, biaya satu aksi berapa pun jumlah ayunan", () => {
  for (const [size, wood] of [3, 5, 9].entries()) {
    const s = state(),
      g = axe.chopping(size);
    let cleared = 0;
    const settle = () => axe.settleChop(s, g, () => cleared++);
    for (let j = 0; j < [1, 2, 4][size]; j++) {
      const center = g.center;
      strike(g, "hit");
      if (g.phase === "aim") assert.notEqual(g.center, center);
      settle();
      assert.deepEqual(s, state());
    }
    assert.equal(g.phase, "falling");
    axe.chopFrame(g, axe.fallTime);
    settle();
    settle();
    assert.equal(cleared, 1);
    assert.equal(s.materials.Kayu, wood + 1);
    assert.equal(s.energy, 19);
    assert.equal(s.hour, 7.5);
  }
});
test("Bonus satu kayu hanya untuk rangkaian sempurna tanpa meleset", () => {
  for (const miss of [true, false]) {
    const s = state(),
      g = axe.chopping(2);
    if (miss) strike(g, "miss");
    for (let i = 0; i < 4; i++) strike(g, "perfect");
    axe.chopFrame(g, 1);
    axe.settleChop(s, g, () => {});
    assert.equal(s.materials.Kayu, miss ? 10 : 11);
  }
});
test("Jarum berbalik arah. Waktu habis atau dua kali meleset tidak menghapus pohon", () => {
  for (const phase of ["timeout", "failed"]) {
    const s = state(),
      g = axe.chopping(1);
    if (phase === "timeout") {
      axe.chopFrame(g, 1.8 * g.period);
      assert.ok(Math.abs(g.marker - 0.2) < 0.001);
      axe.chopFrame(g, 1.21 * g.period);
    } else {
      strike(g, "miss");
      strike(g, "hit");
      strike(g, "miss");
    }
    assert.equal(g.phase, phase);
    axe.settleChop(s, g, () => assert.fail("Pohon hilang"));
    assert.equal(s.energy, 19);
    assert.equal(s.materials.Kayu, 1);
  }
});
