const test = require("node:test");
const assert = require("node:assert/strict");

test("Ayunan palu terangkat sebelum bertemu landasan dan memantul sesudahnya", async () => {
  const { workPose } = await import("../gerak-desa.js");
  for (const [i, duration] of [
    [0, 1.65],
    [4, 1.28],
  ]) {
    const pose = (f) => workPose(i, duration * f);
    assert.ok(pose(0.52).hit > 0.99);
    assert.ok(pose(0.7).hit < 0.01);
    assert.ok(pose(0.82).hit > 0);
    assert.equal(pose(1).hit, pose(0).hit);
  }
});

test("Setiap warga memiliki gerakan kerja yang berbeda dan tetap di sekitar mejanya", async () => {
  const { workstation } = await import("../gerak-desa.js");
  const { residents } = await import("../kampung.js");
  const poses = new Set();
  for (const i of residents.keys()) {
    const frames = new Set();
    for (let j = 0; j < 48; j++) {
      const marks = [];
      const mark = (x, y, w, h, color) => {
        assert.ok(x >= 120 && x <= 292 && y >= 45 && y <= 140);
        assert.ok(w > 0 && h > 0 && color);
        marks.push([Math.round(x), Math.round(y), w, h, color]);
      };
      const art = {
        box: mark,
        oval: mark,
        flower: (x, y, c) => mark(x, y, 1, 1, c),
      };
      workstation(art, { i, x: 184, y: 114 }, j / 24, "#ffdba7");
      frames.add(JSON.stringify(marks));
    }
    assert.ok(frames.size > 12, residents[i].name);
    poses.add(frames.values().next().value);
  }
  assert.equal(poses.size, residents.length);
});
