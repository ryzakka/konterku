const test = require("node:test");
const assert = require("node:assert/strict");

test("Pucuk mengikuti angin tanpa memindahkan akar atau memotong baris piksel", async () => {
  const { foliage, wind } = await import("../udara.js");
  const image = { width: 58, height: 80 },
    shifts = new Set();
  for (let frame = 0; frame < 240; frame++) {
    const strips = [];
    const ctx = { drawImage: (_, ...args) => strips.push(args) };
    const amount = wind(-83, 74, frame / 24, true) * 3;
    foliage(ctx, image, 16, 8, 4, 62, amount);
    if (strips.length === 1) {
      assert.deepEqual(strips[0], [16, 8]);
      continue;
    }
    shifts.add(strips[0][4]);
    let row = 0;
    for (const [sx, sy, w, h, x, y, dw, dh] of strips) {
      assert.equal(sx, 0);
      assert.equal(sy, row);
      assert.equal(y, row + 8);
      assert.equal(w, image.width);
      assert.equal(w, dw);
      assert.equal(h, dh);
      assert.ok(Number.isInteger(x) && h > 0);
      row += h;
    }
    assert.equal(row, image.height);
    assert.equal(strips.at(-1)[4], 16);
    assert.ok(strips.at(-1)[1] < 62);
  }
  assert.ok(shifts.size >= 4);
});

test("Hujan dan salju tetap di koordinat dunia saat kamera bergeser", async () => {
  const { atmosphere } = await import("../udara.js");
  const render = (left, t, day) => {
    const marks = [];
    const ctx = {
      canvas: { width: 320, height: 220 },
      translate() {},
      scale() {},
      createRadialGradient: () => ({ addColorStop() {} }),
      getTransform: () => ({ a: 1, d: 1, e: -left, f: 90 }),
      save() {},
      restore() {},
      fillRect() {},
    };
    const art = {
      box: (x, y, w, h, c) => {
        if (x >= -40 && x < 150 && y >= -65 && y < 100)
          marks.push([x, y, w, h, c, ctx.globalAlpha]);
      },
    };
    atmosphere(
      ctx,
      art,
      Object.freeze({ hour: 11, day, rain: true }),
      t,
      "farm",
    );
    return marks;
  };
  for (const day of [4, 22]) {
    const first = render(-115, 3.14, day);
    assert.ok(first.length > 10);
    assert.deepEqual(first, render(-51, 3.14, day));
    assert.notDeepEqual(first, render(-115, 3.35, day));
  }
});

test("Warna senja memudar bertahap dan malam tidak menghapus cahaya pagi", async () => {
  const { daylight } = await import("../udara.js");
  assert.ok(daylight(7).morning > daylight(9).morning);
  assert.equal(daylight(12).night, 0);
  assert.ok(daylight(17).sunset > daylight(15).sunset);
  assert.ok(daylight(17).night < daylight(18).night);
  assert.equal(daylight(19).night, 1);
  for (let i = 0; i < 48; i++)
    for (const alpha of Object.values(daylight(i / 2)))
      assert.ok(alpha >= 0 && alpha <= 1);
});

test("Buih pantai tetap di sisi air dan tidak menyeberangi jembatan", async () => {
  const { regionWater } = await import("../riak.js");
  const { cols, rows } = await import("../wilayah.js");
  const map = {
    id: "shore",
    terrain: Array.from({ length: cols * rows }, () => ({ kind: "bridge" })),
  };
  const ctx = {
    canvas: { width: 200, height: 200 },
    getTransform: () => ({ a: 1, d: 1, e: 0, f: 0 }),
  };
  // Four shores around a square of water. Everything beyond the edges is dry.
  const edges = [
    [48, 60, -1, 0, 1],
    [71, 60, 1, 0, 2],
    [60, 48, 0, -1, 0],
    [60, 71, 0, 1, 3],
  ];
  const frames = new Set();
  for (let i = 0; i < 80; i++) {
    const marks = [];
    const art = {
      box: (x, y, w, h) => {
        assert.ok(x >= 48 && y >= 48 && x + w <= 72 && y + h <= 72);
        marks.push([x, y, w, h]);
      },
    };
    regionWater(ctx, art, map, edges, i / 20, false);
    frames.add(JSON.stringify(marks));
  }
  assert.ok(frames.size > 15);
});
