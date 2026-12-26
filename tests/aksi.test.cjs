const test = require("node:test");
const assert = require("node:assert/strict");

function paint() {
  const marks = [];
  const box = (x, y, w, h, c) => {
    assert.ok([x, y, w, h].every(Number.isFinite));
    assert.ok(w > 0 && h > 0 && c);
    marks.push([x, y, w, h, c]);
  };
  return {
    marks,
    box,
    oval: box,
    sprite: (id, x, y) => box(x, y, 1, 1, id),
    centeredSprite: (id, x, y) => box(x, y, 1, 1, id),
  };
}
test("Petak lama tetap terlihat sampai ayunan mengenai sasaran", async () => {
  const { beforeImpact, impact } = await import("../aksi.js");
  const effect = { start: 2 };
  assert.ok(beforeImpact(effect, 2 + impact - 0.01));
  assert.ok(!beforeImpact(effect, 2 + impact + 0.01));
  assert.ok(!beforeImpact(null, 2));
});
test("Pose alat, hasil kebun, dan perawatan bergerak lalu berhenti tanpa mengubah pemain", async () => {
  const { drawAction, actionDuration } = await import("../aksi.js");
  const actor = Object.freeze({ x: 42, y: 38 });
  const actions = [
    "axe",
    "hoe",
    "cut",
    "beliung",
    "hammer",
    "seed",
    "water",
    "cast",
    "rod",
    "gather",
    "bubu",
  ];
  const care = ["heart", "hay", "pail", "shears", "brush", "egg"];
  const sequences = new Set();
  for (const tool of actions.concat(care)) {
    const e = Object.freeze({
      tool,
      start: 0,
      x: 6,
      y: 31,
      care: care.includes(tool),
    });
    const frames = [];
    for (let t = 0; t < Math.min(2, actionDuration(tool)); t += 1 / 24) {
      const art = paint();
      assert.ok(drawAction(art, e, actor, t));
      frames.push(JSON.stringify(art.marks));
    }
    assert.ok(new Set(frames).size > 8, tool);
    if (tool !== "cast")
      assert.equal(drawAction(paint(), e, actor, actionDuration(tool)), false);
    sequences.add(frames.join("|"));
  }
  assert.equal(sequences.size, actions.length + care.length);
});
test("Hasil hanya terangkat setelah panen atau tangkapan yang berhasil", async () => {
  const { drawAction, impact } = await import("../aksi.js");
  const actor = { x: 0, y: 0 };
  const items = (tool, item, t) => {
    const art = paint();
    drawAction(art, { x: 24, y: 0, tool, start: 0, item }, actor, t);
    return art.marks.map((m) => m[4]);
  };
  assert.ok(!items("cut", "carrot", impact - 0.1).includes("carrot"));
  assert.ok(items("cut", "carrot", impact + 0.3).includes("carrot"));
  assert.ok(!items("rod", null, 0.4).includes("fish"));
  assert.ok(items("rod", "fish", 0.4).includes("fish"));
  assert.ok(items("cast", "fish", 5).includes("workingHead"));
  assert.ok(!items("cast", "fish", 5).includes("fish"));
});
