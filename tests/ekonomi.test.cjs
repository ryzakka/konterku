const assert = require("node:assert/strict");
const { test, before } = require("node:test");
let e, all, by, named, c, k, t;
before(async () => {
  e = await import("../ekonomi.js");
  c = await import("../barang.js");
  all = c.catalog;
  by = c.byId;
  named = c.named;
  k = await import("../kampung.js");
  t = await import("../ternak.js");
});
function init() {
  const s = {
    day: 1,
    hour: 7,
    gold: 120,
    energy: 20,
    plots: [],
    materials: { Kayu: 0, Batu: 0, Serat: 0 },
    stock: { carrot: 6 },
    bag: {},
    herd: [],
  };
  k.initFarm(s);
  t.initLivestock(s);
  e.restore(s);
  return s;
}
test("290 entri unik, stok lama dan harga musiman", () => {
  const s = init();
  assert.equal(Object.keys(by).length, 290);
  assert.equal(Object.keys(named).length, 290);
  assert.equal(all.filter((x) => !x.legacy).length, 243);
  assert.equal(all.filter((x) => x.sell).length, 192);
  assert.equal(s.stock.carrot, 6);
  for (const [i, n] of [23, 63, 40, 28].entries()) {
    s.day = i * 7 + 1;
    assert.equal(e.price(s, named[k.season(s.day).bonus]), n);
    assert.equal(
      all.filter((x) => x.cat === "Benih" && e.available(s, x)).length,
      i === 3 ? 11 : 10,
    );
  }
});
test("Benih musiman, batas tanam, pohon lintas musim dan hadiah bunga", () => {
  const s = init();
  for (const x of c.plantables) {
    const a = c.seedFor(x);
    assert.ok(a.buy > 0 && x.sell > 0);
    s.gold = 500;
    s.day =
      1 +
      7 *
        Math.max(
          0,
          k.seasons.findIndex((t) => t.name === x.season),
        );
    const prev = e.quantity(s, a);
    assert.ok(!e.plantError(s, x));
    e.buy(s, a);
    assert.equal(e.quantity(s, a), prev + 1);
  }
  s.day = 7;
  assert.ok(e.plantError(s, by.lobak));
  assert.ok(!e.plantError(s, by.carrot));
  const p = { crop: "pisang", planted: 1 };
  s.plots = [p, { crop: "stroberi" }, { crop: "carrot" }];
  k.morning(s);
  assert.equal(s.plots[1].crop, undefined);
  assert.equal(s.plots[2].crop, "carrot");
  assert.ok(e.treeReady(s, p));
  p.picked = 8;
  assert.ok(!e.treeReady(s, p));
  s.day = 11;
  assert.ok(e.treeReady(s, p));
  const was = s.stock.tomato;
  const b = by["buket-musim"];
  s.friends[0].points = 3;
  e.put(s, b, 2);
  e.flowerGift(s, b, 0);
  e.flowerGift(s, b, 0);
  assert.equal(s.friends[0].points, 5);
  assert.equal(s.stock.tomato, was + 3);
  assert.equal(e.quantity(s, b), 1);
});
test("14 fasilitas dan 80 resep memakai biaya tepat tanpa menduplikasi hasil", () => {
  const s = init();
  s.gold = 1e5;
  const gear = all.filter((x) => x.gear);
  const recipes = all.filter((x) => x.station);
  assert.equal(gear.length, 14);
  assert.equal(recipes.length, 80);
  for (const x of [...gear, ...recipes]) {
    const before = structuredClone(s);
    e.make(s, x);
    assert.deepEqual(s, before);
    for (const [y, n] of e.ingredients(x)) e.put(s, y, n);
    e.make(s, x);
    assert.equal(e.quantity(s, x), 1, x.name);
    assert.equal(s.gold, before.gold - (x.buy || 0));
    for (const [y, n] of e.ingredients(x))
      assert.equal(e.quantity(s, y), e.quantity(before, y));
    if (x.gear) {
      const old = s.gold;
      e.make(s, x);
      assert.equal(s.gold, old);
    } else {
      const old = s.gold;
      const grade = (s.bag[x.name].stars?.findIndex(Boolean) ?? -1) + 1;
      e.sell(s, x);
      assert.equal(s.gold, old + Math.round(x.sell * [1, 1.25, 1.5, 2][grade]));
    }
  }
  e.put(s, by.salmon);
  e.put(s, by["ikan-asap"]);
  s.energy = 0;
  e.eat(s, by["ikan-asap"]);
  assert.equal(s.energy, 5);
  k.morning(s);
  k.morning(s);
  k.morning(s);
  assert.equal(s.bag.Madu.n, 1);
  assert.equal(s.bag["Lilin lebah"].n, 1);
});
test("Seluruh ikan, bubu, bahan alam dan tambang dapat diperoleh pada waktu yang benar", () => {
  for (const x of all.filter((x) => x.place || x.low || x.gather)) {
    const s = init();
    s.owned = { perahu: 1, bubu: 1, beliung: 1 };
    s.day =
      1 +
      7 *
        Math.max(
          0,
          k.seasons.findIndex((t) => t.name === x.season),
        );
    s.hour = { Siang: 11, Sore: 15, Malam: 18 }[x.time] || 7;
    s.rain = ["Salju", "Hujan"].includes(x.time);
    s.floor = x.low || 1;
    s.depth = s.floor;
    if (x.cat === "Hasil bubu") e.expedition(s, x);
    e.expedition(s, x, () => 0);
    assert.equal(e.quantity(s, x), 1, x.name);
    assert.equal(s.energy, 19);
    e.expedition(s, x, () => 0);
    if (!x.low) assert.equal(e.quantity(s, x), 1);
    else assert.equal(s.depth, Math.min(20, s.floor + 1));
  }
  const s = init();
  s.day = 8;
  assert.ok(e.catchError(s, by["tuna-sirip-biru"]));
  assert.ok(e.catchError(s, by.lele));
  e.expedition(s, by.berlian);
  assert.equal(s.energy, 20);
});
test("Sepuluh jenis ternak, aksi dan hasil per tingkat", () => {
  for (const [id, x] of Object.entries(t.livestock)) {
    const s = init();
    s.barn = 1;
    t.buyAnimal(s, id, 0);
    assert.equal(s.gold, 120 - x.price);
    assert.ok(t.harvestLabel[id]);
    t.feed(s, 0);
    assert.deepEqual(t.takeProduce(s, 0), [
      x.product,
      x.value,
      id === "hen" ? 2 : 1,
    ]);
    k.morning(s);
    s.barn = 2;
    t.graze(s, true);
    assert.deepEqual(t.takeProduce(s, 0), [x.product, x.value, 2]);
  }
});
test("Alat wajib, bahan pengganti, energi dan alat sekali pakai", () => {
  const s = init();
  e.put(s, by.sepat);
  e.put(s, by.padi);
  e.put(s, by["rumput-laut"]);
  const dish = by["nasi-ikan"];
  e.make(s, dish, "Sepat");
  assert.equal(e.quantity(s, dish), 0);
  s.owned.dapur = 1;
  e.make(s, dish, "Sepat");
  assert.equal(e.quantity(s, dish), 1);
  assert.equal(e.quantity(s, by.sepat), 0);
  const f = by["pupuk-mineral"];
  e.put(s, f);
  e.useGear(s, f);
  s.plots.push({ tilled: true });
  assert.ok(e.fertilize(s, s.plots[0]));
  assert.equal(e.quantity(s, f), 0);
  k.morning(s);
  assert.ok(s.plots[0].wet);
  k.morning(s);
  assert.ok(!s.plots[0].wet);
  const koi = by["koi-emas"];
  e.put(s, koi);
  e.useGear(s, koi);
  assert.equal(e.quantity(s, koi), 1);
  s.owned["kolam-hias"] = 1;
  e.useGear(s, koi);
  assert.equal(s.pondFish, koi.id);
  assert.equal(e.quantity(s, koi), 0);
  e.put(s, by.lele);
  e.useGear(s, by.lele);
  assert.equal(e.quantity(s, koi), 1);
});
