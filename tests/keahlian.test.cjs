const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  progress,
  gain,
  quality,
  counts,
  transferUnits,
  valueOfStack,
} = require("../keahlian.js");
const {
  upgrade,
  quote,
  spread,
  toolNames,
  multiplier,
} = require("../perkakas.js");
const { byId, named } = require("../barang.js");
const {
  price,
  sell,
  put,
  finishMining,
  finishFishing,
} = require("../ekonomi.js");
const { feed, stroke, takeProduce, graze } = require("../ternak.js");
const {
  serve,
  requests,
  deliver,
  sellUnits,
  technique,
} = require("../hasil.js");
function fresh() {
  return {
    day: 1,
    hour: 7,
    bag: {},
    materials: { Kayu: 0, Batu: 0 },
    gold: 120,
    owned: {},
    energy: 20,
  };
}
test("Simpanan lama dimulai dari Lv. 1, sisa EXP terbawa dan batas level 10", () => {
  const s = fresh();
  assert.equal(progress(s).level, 1);
  assert.equal(quality(s, "farm"), 0);
  gain(s, "farm", 26);
  gain(s, "ranch", 6);
  assert.deepEqual(progress(s), {
    level: 2,
    total: 32,
    xp: 2,
    goal: 45,
    percent: 200 / 45,
  });
  assert.equal(progress(s, "farm").level, 1);
  for (const [xp, grade] of [
    [30, 1],
    [210, 2],
    [525, 3],
  ]) {
    s.skills.farm = xp;
    assert.equal(quality(s, "farm"), grade - 1);
    assert.equal(quality(s, "farm", true), grade);
  }
  gain(s, "farm", 10000);
  assert.equal(progress(s).level, 10);
  assert.equal(progress(s).percent, 100);
  assert.equal(quality(s, "farm"), 3);
});
test("Peti mempertahankan bintang per unit, produksi memakai mutu rendah dulu", () => {
  const s = fresh(),
    chest = {};
  s.bag.Jagung = { price: 32, n: 2 };
  for (let grade = 1; grade < 4; grade++) put(s, byId.corn, 2, grade);
  const total = valueOfStack(s.bag.Jagung, 32);
  transferUnits(s.bag, "Jagung", chest, "corn", 3);
  assert.deepEqual(counts(chest.corn), [0, 0, 1, 2]);
  assert.deepEqual(counts(s.bag.Jagung), [2, 2, 1, 0]);
  transferUnits(chest, "corn", s.bag, "Jagung", 3);
  assert.equal(valueOfStack(s.bag.Jagung, 32), total);
  assert.deepEqual(chest, {});
  serve(s, byId["jagung-bakar"], false);
  assert.deepEqual(counts(s.bag.Jagung), [1, 2, 2, 2]);
  assert.equal(sellUnits(s, "corn", 3).base, 64 * 2 + 48);
  assert.deepEqual(counts(s.bag.Jagung), [1, 2, 1, 0]);
  const before = s.gold;
  sell(s, byId.corn, true);
  assert.equal(s.gold, before + 32 + 40 * 2 + 48);
  assert.ok(!s.bag.Jagung);
});
test("Bonus musim, mutu dan pesanan dihitung per buah dan hanya dibayar sekali", () => {
  const s = fresh();
  put(s, byId.carrot, 2);
  put(s, byId.carrot, 1, 3);
  put(s, byId.carrot, 1, 2);
  const offer = requests(s)[0];
  const base = price(s, byId.carrot);
  assert.equal(offer.base, base * 2 + Math.round(base * 1.5));
  deliver(s, offer.id);
  deliver(s, offer.id);
  assert.equal(s.gold, 120 + Math.ceil(offer.base * 1.5));
  assert.deepEqual(s.bag.Wortel, { n: 2, price: byId.carrot.sell });
});
test("EXP tidak berulang untuk perawatan hewan, kegagalan, atau lokasi selesai", () => {
  const s = {
    ...fresh(),
    floor: 1,
    depth: 1,
    samples: {},
    owned: { beliung: 1 },
    herd: [{ kind: "cow" }],
    hay: 2,
  };
  feed(s, 0);
  feed(s, 0);
  graze(s, true);
  stroke(s, 0);
  stroke(s, 0);
  takeProduce(s, 0);
  takeProduce(s, 0);
  assert.equal(s.skills.ranch, 23);
  finishFishing(s, byId.fish, "miss");
  assert.equal(progress(s, "fish").total, 0);
  finishFishing(s, byId.fish, "caught", true);
  finishFishing(s, byId.fish, "caught", true);
  assert.equal(s.skills.fish, 23);
  const g = { phase: "broken", floor: 1, required: 1, perfect: 1, misses: 0 };
  gain(s, "mine", 20);
  finishMining(s, byId["batu-bara"], "A", g);
  finishMining(s, byId["batu-bara"], "A", g);
  assert.equal(s.skills.mine, 37);
  assert.deepEqual(counts(s.bag["Batu bara"]), [0, 2, 0, 0]);
  put(s, byId.corn, 2);
  serve(s, byId["jagung-bakar"], true);
  serve(s, byId["jagung-bakar"], true);
  serve(s, byId["jagung-bakar"], true);
  assert.equal(s.skills.cook, 36);
  assert.deepEqual(counts(s.bag["Jagung bakar"]), [2, 2, 0, 0]);
});
test("Enam alat naik satu tingkat per transaksi tanpa mendebit ulang", () => {
  for (const id of Object.keys(toolNames)) {
    const s = fresh();
    s.gold = 2000;
    for (let lv = 0; lv < 4; lv++) {
      const q = quote(s, id),
        before = structuredClone(s);
      assert.ok(!upgrade(s, id, lv));
      assert.deepEqual(s, before);
      for (const { name, n } of q.parts) {
        if (name in s.materials) s.materials[name] = n;
        else put(s, named[name], n);
      }
      assert.ok(upgrade(s, id, lv));
      assert.ok(!upgrade(s, id, lv));
      assert.equal(s.gold, before.gold - q.fee);
      assert.deepEqual(s.bag, {});
    }
    assert.equal(quote(s, id), undefined);
    assert.equal(multiplier(s, id), 1.4);
  }
  assert.ok(technique("cut", 0.74, 1.4).low < technique("cut", 0.74).low);
});
test("Jangkauan 1, 3, 5, 7, 9 dan hanya mengubah petak yang memenuhi syarat", () => {
  for (let lv = 0; lv <= 4; lv++) {
    const s = {
      plots: Array.from({ length: 15 }, () => ({})),
      ranks: { hoe: lv },
    };
    assert.equal(spread(s, "hoe", 7).length, 2 * lv);
  }
  const s = {
    plots: Array.from({ length: 15 }, () => ({
      crop: "corn",
      age: 1,
      days: 3,
    })),
    ranks: { water: 4 },
  };
  s.plots[1] = { block: "r" };
  s.plots[2] = { fixture: "fence" };
  s.plots[3].age = 3;
  s.plots[8].wet = true;
  s.plots[6].planted = 1;
  assert.deepEqual(
    spread(s, "water", 7).sort((a, b) => a - b),
    [11, 12, 13],
  );
  assert.equal(spread(s, "water", 7).length, 0);
});
