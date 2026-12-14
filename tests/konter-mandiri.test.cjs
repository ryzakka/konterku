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
  for (const file of ["warga-data.js", "giliran-konter.js", "konter-mandiri.js", "rafi.js", "janji.js"]) {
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
      if (order.days) assert.ok(order.days.includes((day - 1) % 7 + 1));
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
  assert.deepEqual([...last.keys()].sort(), Object.keys(sim.catalog).filter(k => !sim.catalog[k].byRequest).sort());
  assert.equal(visitors.size, new Set(Object.values(sim.catalog).filter(n => !n.byRequest).map(n => n.who)).size);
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

function bookingDay() {
  const sim = simulation();
  sim.shelfView = { hidden: true };
  sim.friendship = 0;
  sim.changeFriendship = (_, delta) => { sim.friendship += delta; };
  sim.startIndependentDay();
  sim.counterRun.promises = sim.restorePromises(null, 8);
  sim.counterRun.displays = [{ id: "usb-c", quantity: 1 }];
  sim.schedulePromises();
  return sim;
}

function nextMorning(sim) {
  sim.settlePromiseTime(sim.gameClock.minutes, 1380);
  sim.gameClock.day++;
  sim.gameClock.minutes = 420;
  sim.startIndependentDay();
  sim.schedulePromises();
}

test("Titipan hanya bisa diambil dari rak, satu unit ditahan sampai dibatalkan", () => {
  const sim = bookingDay();
  const run = sim.counterRun;
  run.displays = [];
  assert.equal(sim.acceptBooking(), false);
  run.displays = [null, { id: "usb-c", quantity: 1 }];
  assert.ok(sim.acceptBooking());
  assert.equal(sim.reservedSlot(), 1);
  assert.equal(sim.lastReservedUnit("usb-c"), true);
  run.displays.push({ id: "usb-c", quantity: 1 });
  assert.equal(sim.lastReservedUnit("usb-c"), false);
  sim.cancelBooking();
  assert.equal(sim.reservedSlot(), -1);
  nextMorning(sim);
  assert.equal(sim.friendship, 0);
  assert.equal(run.promises.story.outcome, "cancelled");
  assert.ok(!run.rafiMissedOn);
});

test("Janji besok tetap satu saat disimpan dan dipulihkan", () => {
  const sim = bookingDay();
  const run = sim.counterRun;
  sim.acceptBooking();
  sim.gameClock.minutes = 980;
  assert.ok(sim.postponeCable());
  assert.ok(!sim.postponeCable());
  assert.ok(!run.freeShift.orders.some(o => o.who === "rafi"));
  run.promises = sim.restorePromises(JSON.parse(JSON.stringify(run.promises)), 8);
  run.closedOn = 8;
  assert.equal(sim.recordRafiCounterVisit(980, 1380), undefined);
  nextMorning(sim);
  sim.schedulePromises();
  const visits = run.freeShift.orders.filter(o => o.who === "rafi");
  assert.equal(visits.length, 1);
  assert.equal(visits[0].from, 480);
  assert.equal(visits[0].id, run.promises.booking.id);
  assert.ok(run.freeShift.orders.every((o, i, list) => !i || list[i-1].until <= o.from));
  assert.equal(sim.reservedSlot(), 0);
  assert.ok(!run.rafiMissedOn);
});

test("Tepat waktu memicu kunjungan Dimas satu kali dan foto bersama Hana", () => {
  const sim = bookingDay();
  sim.acceptBooking();
  sim.finishBooking("done");
  sim.finishBooking("done");
  nextMorning(sim);
  sim.schedulePromises();
  const visits = sim.activeBusinessShift().orders.filter(o => o.who === "dimas");
  assert.equal(sim.friendship, .5);
  assert.equal(visits.length, 1);
  assert.equal(visits[0].from, 510);
  assert.equal(sim.counterRun.promises.story.photo, "hana");
  assert.equal(sim.reservedSlot(), -1);
});

test("Permintaan terlambat ditolak, janji terlewat cukup sekali dan Rafi ingat", () => {
  const sim = bookingDay();
  sim.acceptBooking();
  sim.gameClock.minutes = 1011;
  assert.equal(sim.postponeCable(), false);
  assert.equal(sim.counterRun.promises.story.late, true);
  sim.settlePromiseTime(1011, 1050);
  nextMorning(sim);
  assert.equal(sim.friendship, -.5);
  assert.equal(sim.reservedSlot(), -1);
  assert.equal(sim.counterRun.rafiMissedOn, 8);
  assert.match(sim.rafiClosingConversation("street").opening, /ambil kabel/);
  assert.equal(sim.counterRun.displays[0].quantity, 1);
  nextMorning(sim);
  assert.ok(sim.promisedOrder()?.state === "offer");
});

test("Dua pilihan audio, jumlah lembar yang diserahkan mengikuti harga jual", () => {
  const sim = simulation();
  for (const key of ["nirkabel", "dengar"]) {
    const order = sim.independentOrder(12, 995, key);
    assert.equal(sim.tenderFor(order, { price: 40000 }), 50000);
    assert.equal(sim.tenderFor(order, { price: 99000 }), 100000);
  }
  assert.equal(sim.tenderFor(sim.catalog.pasar, { price: 95000 }), 100000);
});

test("Produk alternatif tetap memenuhi kebutuhan tanpa memicu pembelian ulang besok", () => {
  const sim = simulation();
  const { week } = sim.counterRun;
  for (const key of ["pelindung", "nirkabel", "dengar"]) {
    const order = sim.independentOrder(10, 995, key);
    const receipts = [{customer:order.id, item:order.alternative}];
    for (let day = 11; day < 10 + order.cooldown; day++) {
      const shift = sim.independentShift(week, receipts, day);
      assert.ok(!shift.orders.some(o => o.id.endsWith(":" + key)));
    }
  }
});
