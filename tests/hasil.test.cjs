const { test } = require("node:test");
const assert = require("node:assert/strict");
const { byId, catalog } = require("../barang.js");
const {
  price,
  put,
  ingredients,
  available,
  advance,
} = require("../ekonomi.js");
const { yieldCount, resetCare } = require("../mutu.js");
const {
  technique,
  serve,
  sellUnits,
  requests,
  deliver,
} = require("../hasil.js");
const fresh = () => ({
  day: 1,
  hour: 7,
  owned: {},
  bag: {},
  gold: 5,
  materials: {},
});
test("Setiap aksi punya jendela tepat dan hasil biasa", () => {
  for (const [kind, t] of Object.entries({
    seed: 0.9,
    water: 1.7,
    cut: 0.9,
    cook: 1.4,
  })) {
    assert.equal(technique(kind, 0).hit, false);
    assert.equal(technique(kind, t).hit, true);
  }
  assert.equal(technique("water", 4).value, 1);
});
test("Perawatan dihitung sekali, lalu dihapus saat panen ulang atau ganti musim", () => {
  const p = { crop: "pakcoy", sownWell: true };
  assert.equal(yieldCount(p), 1);
  assert.equal(yieldCount(p, true), 2);
  p.wateredWell = true;
  assert.equal(yieldCount(p, true), 3);
  assert.equal(yieldCount(p), 2);
  const copy = structuredClone(p);
  resetCare(p);
  assert.equal(yieldCount(p), 1);
  advance({ ...fresh(), day: 8, plots: [copy] });
  assert.equal(copy.crop, undefined);
  assert.equal(yieldCount(copy), 1);
});
test("Semua resep memakai satu set bahan, dua porsi jika tepat, sewa hanya sekali", () => {
  const recipes = catalog.filter((x) => x.station === "Dapur");
  assert.ok(recipes.length);
  for (const x of recipes) {
    const s = fresh();
    for (const [item, n] of ingredients(x)) put(s, item, n);
    assert.match(serve(s, x, true), /^\+2 /, x.name);
    assert.equal(s.hour, 7.5);
    assert.equal(s.gold, 0);
    assert.deepEqual(s.bag, { [x.name]: { n: 2, price: x.sell } });
  }
});
test("Masak tanpa cukup koin atau bahan aman, dapur milik sendiri bebas sewa", () => {
  const s = fresh(),
    x = byId["jagung-bakar"];
  assert.match(serve(s, x, true), /Kurang/);
  assert.deepEqual(s, fresh());
  put(s, byId.corn);
  s.gold = 4;
  const before = structuredClone(s);
  assert.match(serve(s, x, true), /Sewa/);
  assert.deepEqual(s, before);
  s.owned.dapur = 1;
  assert.match(serve(s, x, false), /^\+1 /);
  assert.equal(s.gold, 4);
  assert.equal(s.bag.Jagung, undefined);
});
test("Pesanan berganti mengikuti musim, bonus dan status terkirim bertahan saat muat ulang", () => {
  let s = fresh();
  for (let day = 1; day <= 56; day++) {
    s.day = day;
    const orders = requests(s);
    assert.equal(new Set(orders.map((x) => x.id)).size, 3);
    assert.equal(new Set(orders.map((x) => x.person)).size, 3);
    for (const r of orders) {
      assert.ok(!r.done && available(s, r.item));
      assert.equal(deliver(s, r.id), undefined);
      put(s, r.item, r.n * 2);
      const gold = s.gold;
      const res = deliver(s, r.id);
      assert.equal(res.base, price(s, r.item) * r.n);
      assert.equal(res.bonus, Math.ceil(res.base / 2));
      assert.equal(s.gold, gold + res.base + res.bonus);
      s = JSON.parse(JSON.stringify(s));
      assert.equal(deliver(s, r.id), undefined);
      assert.equal(s.bag[r.item.name].n, r.n);
      sellUnits(s, r.id, r.n);
    }
    assert.ok(requests(s).every((r) => r.done));
    assert.equal(Object.keys(s.deliveries).length, 3);
  }
});
test("Jual sebagian sesuai harga musim dan tolak jumlah di luar stok", () => {
  const s = fresh();
  put(s, byId.carrot, 4);
  const before = structuredClone(s);
  for (const n of [0, -1, 5, NaN, 1.5, "2"])
    assert.equal(sellUnits(s, "carrot", n), undefined);
  assert.deepEqual(s, before);
  assert.equal(
    sellUnits(s, "carrot", 3).base,
    Math.round(byId.carrot.sell * 1.25) * 3,
  );
  assert.equal(s.bag.Wortel.n, 1);
  sellUnits(s, "carrot", 1);
  assert.deepEqual(s.bag, {});
});
