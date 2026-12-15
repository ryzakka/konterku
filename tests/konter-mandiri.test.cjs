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
  for (const file of ["warga-data.js", "rutinitas.js", "katalog-rak.js", "pelanggan.js", "giliran-konter.js", "konter-mandiri.js", "rafi.js", "janji.js", "layanan.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context, { filename: file });
  }
  vm.runInContext(`
    this.products = shelfStock;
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

test("Giliran 4–7 mengenalkan delapan pengunjung, ID misi dan save lama tetap berlaku", () => {
  const sim = simulation();
  const { week } = sim.counterRun;
  assert.equal(sim.guidedOrders(week),sim.tutorial);
  for (let start=4; start<=17; start++) {
    week.startedOn = start;
    week.seed = start*50;
    week.guides = sim.planGuides(week);
    const queue = sim.counterRun.queue = sim.guidedOrders(week);
    assert.equal(new Set(queue.map(o=>o.who)).size,8);
    assert.deepEqual(sim.guidedOrders(JSON.parse(JSON.stringify(week))),queue);
    for (const [i,order] of queue.entries()) {
      const target = sim.tutorial[i];
      sim.gameClock.day = start+Math.floor(i/2);
      assert.equal(order.id,target.id);
      assert.equal(order.agentPhone ?? order.product,target.agentPhone ?? target.product);
      assert.ok(sim.shoppingCalendar(sim.gameClock.day)(order.who,order.from,order.until));
      assert.equal(sim.activeBusinessShift().orders[i%2],order);
    }
  }
});

test("Kunjungan tanpa belanja punya waktu tersendiri dan keluhan selalu merujuk struk kemarin", () => {
  const sim = simulation();
  const { week,receipts } = sim.counterRun;
  week.seed = 4321;
  const seen = new Set();
  for (let day=8; day<78; day++) {
    sim.gameClock.day = day;
    sim.startIndependentDay();
    const shift = sim.activeBusinessShift();
    const free = sim.shoppingCalendar(day);
    const today = new Set();
    let end = sim.morning;
    for (const order of shift.orders) {
      assert.ok(order.from>=end && !sim.isDrizzling(day,order.from));
      end = order.until;
      for (const id of [order.who,order.companion].filter(Boolean)) {
        assert.ok(!today.has(id) && free(id,order.from,order.until),order.id);
        today.add(id);
      }
      if (order.companion) seen.add("companion");
      if (!order.encounter) {
        receipts.push({customer:order.id,price:order.tender,profit:1000});
        continue;
      }
      seen.add(order.encounter);
      if (order.encounter==="complaint") {
        const key = sim.readIndependentId(order.id).key;
        assert.ok(receipts.some(r=>{
          const prior = sim.readIndependentId(r.customer);
          return prior.day===day-1 && "keluhan-"+prior.key===key;
        }));
      }
      week.encounters[order.id]="helped";
      assert.equal(sim.waitingAtCounter(order.who,order.from),undefined);
    }
    assert.equal(sim.dailySales(shift,receipts).profit,shift.orders.filter(o=>!o.encounter).length*1000);
  }
  assert.deepEqual([...seen].sort(),["chat","companion","complaint","price"]);
});

test("Cuaca, tanggal, reputasi dan pengeluaran mengubah peluang belanja", () => {
  const sim = simulation();
  const { week } = sim.counterRun;
  assert.ok(sim.marketDay(12,week).rain);
  assert.ok(sim.marketDay(13,week).weekend);
  assert.ok(sim.marketDay(25,week).payday);
  assert.ok(sim.marketDay(29,week).festive);
  const visits = reputation=>sim.independentShift({...week,reputation},[],10).orders.length;
  assert.ok(visits(90)>visits(10));
  const limit = spent=>sim.spendingLimit(sim.roster.get("bayu"),25,sim.marketDay(25,week),spent);
  assert.ok(limit(30000)<limit(0));
  assert.equal(sim.shoppingCalendar(8)("dio",540,600),false);
});

test("Harga tawar khusus untuk satu pesanan dan titipan tidak ditawar lagi", () => {
  const sim = simulation();
  const run = sim.counterRun;
  const order = sim.independentOrder(12,640,"layar");
  const item = sim.products.find(p=>p.id===order.product);
  assert.ok(sim.needsReply(order));
  run.promises = {booking:{id:order.id,state:"held"}};
  assert.ok(!sim.needsReply(order));
  run.promises.booking = null;
  run.week.deals = {[order.id]:"cut"};
  assert.ok(!sim.needsReply(order));
  assert.equal(sim.saleOffer(order,item).price,16000);
  assert.equal(sim.saleOffer(sim.independentOrder(20,640,"layar"),item).price,18000);
});

test("Kedua barang dibayar bersama, tidak bisa mengambil unit terakhir titipan", () => {
  const sim = simulation();
  const run = sim.counterRun;
  const order = sim.independentOrder(12,740,"paket-foto");
  const item = sim.products.find(p=>p.id===order.product);
  run.pair = {slot:0,id:order.extra};
  run.picked = {slot:1,id:order.product};
  run.displays = [run.pair,run.picked].map(p=>({id:p.id,quantity:1}));
  run.stock = {[order.product]:1,[order.extra]:1};
  const basket = sim.saleOffer(order,item);
  assert.equal(basket.price,44000);
  assert.equal(basket.cost,26500);
  assert.ok(sim.basketReady(basket));
  run.promises = {booking:{id:sim.independentOrder(12,940,"layar").id,state:"held"}};
  assert.ok(!sim.basketReady(basket));
  assert.equal(run.stock[order.extra],1);
  run.promises.booking = null;
  sim.removeDisplayedUnit = slot=>run.displays[slot]=null;
  sim.consumeBasket();
  assert.deepEqual(Object.values(run.stock),[0,0]);
  assert.deepEqual(run.displays,[null,null]);
});
