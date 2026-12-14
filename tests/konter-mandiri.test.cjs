// Run with node --test tests/konter-mandiri.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function simulation(startedOn = 4) {
  const context = vm.createContext({
    morning: 420, latestHour: 1380, formatGameTime: String,
    gameClock: { day: startedOn + 4, minutes: 420 },
    counterRun: { week: { startedOn, startIndex: 0, skipped: [] }, receipts: [], queue: [] },
    missionProgress: { tracked: "pekan-konter" },
  });
  for (const file of ["warga-data.js", "giliran-konter.js", "konter-mandiri.js", "rafi.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context, { filename: file });
  }
  vm.runInContext(`
    this.catalog = counterNeeds;
    this.roster = counterResidents;
    this.hasServed = id => counterRun.receipts.some(r => r.customer === id);
    this.tutorial = weekOrders;
  `, context);
  return context;
}

test("Giliran mengikuti akhir panduan meski hari pertama tertunda", () => {
  const sim = simulation(14);
  const { week, receipts } = sim.counterRun;
  assert.equal(sim.independentShift(week, receipts, 17), null);
  assert.ok(sim.independentShift(week, receipts, 18).orders.length);
  sim.startIndependentDay();
  assert.equal(sim.missionProgress.tracked, "mandiri");
});

test("Setahun berjualan, jam kunjungan tidak bertabrakan dan barang punya masa pakai", () => {
  const sim = simulation();
  const { week, receipts } = sim.counterRun;
  const last = new Map();
  const visitors = new Set();
  for (let day = 8; day < 373; day++) {
    const shift = sim.independentShift(week, receipts, day);
    assert.ok(shift.orders.length >= 3, `Hari ${day}`);
    const today = new Set();
    let end = sim.morning;
    for (const order of shift.orders) {
      const { who, from, until, id } = order;
      assert.ok(!today.has(who) && from >= end && until <= sim.latestHour);
      const visit = sim.readIndependentId(id);
      assert.equal(visit.day, day);
      assert.equal(visit.from, from);
      assert.equal(sim.catalog[visit.key].who, who);
      const busy = sim.roster.get(who).visits.some(v =>
        v.days.includes((day - 1) % 7 + 1) && !(who === "rafi" && v.where === "depan-konter") &&
        from < v.until && until > v.from);
      assert.equal(busy, false, id);
      assert.ok(day - (last.get(visit.key) ?? -100) >= order.cooldown);
      end = until;
      last.set(visit.key, day);
      today.add(who);
      visitors.add(who);
      receipts.push({ customer: id });
    }
    assert.deepEqual(sim.independentShift(week, receipts, day), shift);
    const snapshot = { day, week: { ...week, plan: shift.orders.map(o => o.id) }, receipts };
    assert.deepEqual(sim.restoreIndependentShift(week, JSON.parse(JSON.stringify(snapshot))), shift);
  }
  assert.equal(visitors.size, new Set(Object.values(sim.catalog).map(n => n.who)).size);
});

test("Penjualan panduan menunda pembelian ulang, melewati pesanan tidak memakai stok", () => {
  const sim = simulation();
  const { week, receipts } = sim.counterRun;
  const first = sim.independentShift(week, receipts, 8);
  assert.ok(first.orders.some(o => o.id.endsWith(":katalog")));
  receipts.push({ customer: "hari-tujuh-voucher" });
  sim.startIndependentDay();
  assert.ok(!sim.activeBusinessShift().orders.some(o => o.id.endsWith(":katalog")));
  const order = sim.nextBusinessCustomer();
  assert.ok(sim.waitingAtCounter(order.who, order.from));
  week.skipped.push(order.id);
  assert.equal(sim.waitingAtCounter(order.who, order.from), undefined);
  assert.notEqual(sim.nextBusinessCustomer().id, order.id);
  assert.equal(receipts.length, 1);
});

test("Tutup, tunggu, buka lagi, tidur dan muat ulang tidak menggandakan kunjungan", () => {
  const sim = simulation();
  const run = sim.counterRun;
  sim.startIndependentDay();
  const rafi = run.freeShift.orders.find(o => o.who === "rafi");
  run.closedOn = 8;
  assert.equal(sim.recordRafiCounterVisit(rafi.from - 1, rafi.from), true);
  sim.processIndependentVisits(rafi.from - 1, rafi.from);
  sim.processIndependentVisits(rafi.from - 1, rafi.from);
  assert.equal(run.week.skipped.filter(id => id === rafi.id).length, 1);
  assert.equal(sim.recordRafiCounterVisit(rafi.from, 1380), undefined);
  run.closedOn = null;
  sim.gameClock.minutes = rafi.from;
  assert.ok(sim.nextBusinessCustomer().from > rafi.from);
  sim.gameClock.day++;
  sim.startIndependentDay();
  assert.ok(sim.rafiClosingConversation("street").awaitingAnswer);
  assert.equal(run.week.skipped.length, 0);
  assert.equal(run.queue.length, sim.tutorial.length + run.freeShift.orders.length);
});
