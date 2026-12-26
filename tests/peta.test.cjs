const test = require("node:test");
const assert = require("node:assert/strict");

test("Jalur kebun melewati jembatan dan gerbang tanpa menembus rintangan", async () => {
  const { route, blocked, riverX, riverWidth, bridgeY } =
    await import("../peta.js");
  const { expand } = await import("../lahan.js");
  const state = { plots: Array.from({ length: 15 }, () => ({})) };
  expand(state);
  let start = { x: 218, y: 196 };
  let crossed = false;
  for (const [x, y] of [
    [-211, 183],
    [27, 158],
    [378, 300],
    [153, 287],
    [466, 166],
  ]) {
    const path = route(start, x, y, state.plots);
    assert.deepEqual(path?.at(-1), { x, y });
    for (const point of path) {
      const dx = point.x - start.x,
        dy = point.y - start.y;
      const steps = Math.ceil(Math.hypot(dx, dy));
      for (let i = 1; i <= steps; i++) {
        const a = start.x + (dx * i) / steps,
          b = start.y + (dy * i) / steps;
        assert.equal(
          blocked(a, b, false, state.plots),
          false,
          `Terhalang di ${a}, ${b}`,
        );
        if (Math.abs(a - riverX(b)) <= riverWidth(b)) {
          assert.ok(Math.abs(b - bridgeY) <= 14);
          crossed = true;
        }
      }
      start = point;
    }
  }
  assert.ok(crossed);
});

test("Posisi baru setiap petak liar tetap mengarah ke indeks simpanan asal", async () => {
  const { position, fieldIndex, plotCount } = await import("../lahan.js");
  for (let i = 0; i < plotCount; i++) {
    const [x, y] = position(i);
    assert.equal(fieldIndex(x + 13, y + 13), i);
  }
});

test("Seluruh tanah dapat digarap tanpa bertabrakan dengan air atau bangunan", async () => {
  const { expand, position, plotCount, blocks } = await import("../lahan.js");
  const { blocked, route } = await import("../peta.js");
  const farm = { plots: [] };
  expand(farm);
  assert.ok(plotCount > 1500);
  assert.ok(farm.plots.filter((p) => p.block).length > 800);
  assert.ok(
    farm.plots.every(
      (p) => !p.tilled && !p.crop && (!p.block || blocks[p.block]),
    ),
  );
  for (const [x, y] of [
    [772, 868],
    [1182, 1048],
    [582, 608],
  ]) {
    const path = route({ x: 218, y: 196 }, x, y, farm.plots);
    assert.deepEqual(path?.at(-1), { x, y });
  }
  for (const p of farm.plots) delete p.block;
  expand(farm);
  for (let i = 0; i < plotCount; i++) {
    const [x, y] = position(i);
    assert.equal(blocked(x + 13, y + 13, false, farm.plots), false);
  }
});
test("Perluasan menjaga petak bersih, tanaman, irigasi dan material simpanan 95 petak", async () => {
  const { expand, plotCount } = await import("../lahan.js");
  const old = {
    materials: { Kayu: 3, Batu: 0, Serat: 1 },
    irrigation: true,
    plots: Array.from({ length: 95 }, () => ({ wet: true })),
  };
  old.plots[29] = { crop: "tomato", age: 3, days: 4, wet: true, tilled: true };
  const farm = structuredClone(old);
  expand(farm);
  assert.equal(farm.plots.length, plotCount);
  assert.deepEqual(farm.plots.slice(0, 95), old.plots);
  assert.deepEqual(farm.materials, old.materials);
  assert.ok(farm.plots.every((p) => p.wet));
});
