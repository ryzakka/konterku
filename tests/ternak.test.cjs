const assert = require("node:assert/strict");
const test = require("node:test");
const farm = () => ({
  herd: [],
  gold: 500,
  hay: 12,
  barn: 0,
  day: 2,
  energy: 20,
  plots: [],
});

test("Pembelian peternakan permanen, biaya dan slot tervalidasi", async () => {
  const { purchaseRanch, buyAnimal, slots } = await import("../ternak.js");
  const s = farm();
  assert.ok(buyAnimal(s, "goat", 0));
  s.gold = 79;
  assert.ok(purchaseRanch(s));
  assert.equal(s.gold, 79);
  s.gold = 500;
  assert.equal(purchaseRanch(s), "");
  assert.equal(slots(s), 4);
  assert.ok(purchaseRanch(s));
  assert.equal(s.gold, 420);
  assert.equal(buyAnimal(s, "pig", 3), "");
  assert.equal(s.gold, 335);
  for (const i of [3, 4, -1, 0.5]) assert.ok(buyAnimal(s, "cow", i));
  assert.equal(s.gold, 335);
  s.gold = 12;
  assert.ok(buyAnimal(s, "goat", 2));
  assert.equal(s.gold, 12);
  assert.equal(s.herd[3].kind, "pig");
});
test("Setiap hewan punya hasil harian terpisah, termasuk setelah pemuatan ulang", async () => {
  const { purchaseRanch, buyAnimal, takeProduce, feed, graze, slots } =
    await import("../ternak.js");
  const { morning } = await import("../kampung.js");
  const s = farm();
  purchaseRanch(s);
  for (let i = 0; i < 4; i++) assert.equal(buyAnimal(s, "cow", i), "");
  assert.equal(takeProduce(s, 1), null);
  graze(s, true);
  assert.deepEqual(takeProduce(s, 1), ["Susu", 18, 1]);
  const saved = JSON.parse(JSON.stringify(s));
  assert.equal(takeProduce(saved, 1), null);
  assert.deepEqual(takeProduce(saved, 0), ["Susu", 18, 1]);
  saved.project = "barn";
  saved.home = 0;
  morning(saved);
  assert.equal(slots(saved), 8);
  assert.ok(saved.herd.every((a) => !a.outside));
  assert.equal(takeProduce(saved, 1), null);
  feed(saved, 1);
  assert.deepEqual(takeProduce(saved, 1), ["Susu", 18, 2]);
  assert.equal(buyAnimal(saved, "goat", 7), "");
  feed(saved, 7);
  assert.deepEqual(takeProduce(saved, 7), ["Susu kambing", 16, 2]);
});
test("Migrasi menyimpan hasil harian lama dan batas bangunan lama", async () => {
  const { initLivestock, takeProduce, feed } = await import("../ternak.js");
  const { doorway } = await import("../bangun.js");
  const { fieldIndex } = await import("../lahan.js");
  const s = {
    day: 2,
    Susu: 2,
    energy: 10,
    barn: 1,
    sites: { barn: fieldIndex(10, 248) },
  };
  initLivestock(s);
  assert.equal(s.hay, 12);
  feed(s, 0);
  feed(s, 1);
  assert.equal(takeProduce(s, 1), null);
  assert.deepEqual(takeProduce(s, 0), ["Telur", 10, 2]);
  assert.deepEqual(doorway("barn", s.sites.barn, s), { x: 75, y: 365 });
  initLivestock(s);
  assert.equal(takeProduce(s, 0), null);
});

test("Merumput sendiri atau bersama tidak memakai jerami", async () => {
  const { feed, graze, initLivestock, buyHay } = await import("../ternak.js");
  const s = farm();
  s.herd = [{ kind: "pig" }, null, { kind: "sheep" }];
  s.hay = 0;
  initLivestock(s);
  assert.equal(feed(s, 0), false);
  graze(s, true, 2);
  assert.ok(!s.herd[0].outside);
  assert.equal(s.herd[2].fed, s.day);
  graze(s, false, 2);
  s.gold = 4;
  assert.equal(buyHay(s), false);
  assert.equal(s.hay, 0);
  s.gold = 5;
  assert.equal(buyHay(s), true);
  assert.equal(s.gold, 0);
  assert.equal(feed(s, 2), false);
  assert.equal(feed(s, 1), false);
  assert.equal(feed(s, 0), true);
  assert.equal(feed(s, 0), false);
  graze(s, true);
  assert.equal(s.hay, 9);
  assert.ok(s.herd.every((a) => !a || a.outside));
});
test("Mengelus hanya sekali sehari, maksimum lima hati", async () => {
  const { stroke } = await import("../ternak.js");
  const s = farm();
  s.herd = [{ kind: "cow" }];
  assert.ok(!stroke(s, 1));
  for (let i = 1; i <= 6; i++) {
    assert.ok(stroke(s, 0));
    assert.ok(!stroke(JSON.parse(JSON.stringify(s)), 0));
    assert.equal(s.herd[0].bond, Math.min(i, 5));
    s.day++;
  }
});
