const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let world, items, economy;
before(async () => {
  world = await import("../wilayah.js");
  items = await import("../barang.js");
  economy = await import("../ekonomi.js");
});

function checkPaths(map) {
  const { tile, distance, cell, routeTo } = world;
  const reach = tile * 1.56;
  assert.ok(map.open[cell(map.spawn.x, map.spawn.y)]);
  assert.equal(new Set(map.nodes.map((n) => n.cell)).size, map.nodes.length);
  for (const n of map.nodes) {
    const path = routeTo(map, map.spawn, n, reach);
    let prev = map.spawn;
    for (const p of path) {
      assert.ok(map.open[cell(p.x, p.y)]);
      assert.equal(distance(prev, p), tile);
      prev = p;
    }
    assert.ok(distance(prev, n) <= reach, map.id + " " + JSON.stringify(n));
    if (n.kind === "water") {
      assert.equal(map.terrain[n.cell].kind, "water");
      assert.equal(map.terrain[n.cell].water, n.place);
    }
  }
}
test("Semua bahan liar dan perairan di buku dapat dicapai di musim yang sesuai", () => {
  for (const day of [1, 8, 15, 22]) {
    const state = { day, floor: 1 };
    const maps = {};
    for (const k of Object.keys(world.regions)) {
      if (k === "mine") continue;
      const m = (maps[k] = world.makeRegion(k, state));
      checkPaths(m);
      assert.ok(m.open.reduce((a, b) => a + b) > 400);
      for (const n of m.nodes) {
        if (n.kind === "gather")
          assert.ok(economy.available(state, items.byId[n.item]));
        if (n.kind === "gate")
          assert.ok(n.to === "farm" || world.regions[n.to]);
        if (n.kind === "supply") assert.equal(items.byId[n.item].cat, "Bahan");
      }
    }
    for (const item of items.catalog) {
      if (!(item.gather || item.place) || !economy.available(state, item))
        continue;
      const map = maps[world.regionFor(item)];
      assert.ok(
        map.nodes.some((n) =>
          item.place ? n.place === item.place : n.item === item.id,
        ),
        item.name,
      );
    }
  }
});
test("Dua puluh lantai tambang memiliki kedua tangga dan semua jenis bijih sesuai kedalaman", () => {
  for (let floor = 1; floor <= 20; floor++) {
    const m = world.makeRegion("mine", { day: 1, floor });
    checkPaths(m);
    const ore = m.nodes.filter((n) => n.kind === "ore");
    assert.equal(ore.length, 48);
    for (const kind of ["up", "down"])
      assert.ok(m.nodes.some((n) => n.kind === kind));
    const visible = items.catalog.filter(
      (x) => x.low <= floor && x.high >= floor,
    );
    assert.deepEqual(
      new Set(ore.map((n) => n.item)),
      new Set(visible.map((x) => x.id)),
    );
  }
});
test("Hasil bahan masuk persediaan, tidur memulihkan lokasi tanpa menghapus kemajuan", () => {
  const s = {
    day: 2,
    energy: 12,
    hour: 7,
    hay: 0,
    materials: { Kayu: 0, Serat: 0, Batu: 0 },
    plots: [],
    owned: {},
    trip: { id: "forest" },
    takenSites: { "forest-0-88": true },
    depth: 4,
  };
  for (const id of ["log", "grass", "rock"])
    economy.expedition(s, items.byId[id]);
  assert.deepEqual(s.materials, { Kayu: 1, Serat: 1, Batu: 1 });
  assert.equal(s.hay, 1);
  assert.equal(s.energy, 9);
  economy.advance(s);
  assert.deepEqual(s.takenSites, {});
  assert.equal(s.depth, 4);
  assert.equal(s.trip, undefined);
});
