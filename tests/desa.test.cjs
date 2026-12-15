const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

function neighborhood() {
  const c = vm.createContext({ morning:390, latestHour:1380 });
  for (const file of ["warga-data", "rutinitas"]) {
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", file + ".js"), "utf8"), c);
  }
  vm.runInContext("this.list = residents; this.find = (id, day, minute) => villageVisit(residents.find(r=>r.id===id),day,minute)", c);
  return c;
}

test("Rute seminggu, semua warga bergiliran tanpa tumpang tindih dan tidak melampaui batas hari", () => {
  const c = neighborhood();
  const locations = require("../assets/lingkungan/modular/adegan.json").adegan;
  for (const resident of c.list) {
    let journeys = 0;
    for (let day = 1; day <= 7; day++) {
      const all = c.itinerary(resident,day).sort((a,b) => a.from-b.from);
      let cursor = c.morning;
      for (const step of all) {
        const hint = [resident.id, day, step.where, step.from, step.until].join(" ");
        assert.ok(step.from + 1e-6 >= cursor && step.until > step.from && step.until <= c.latestHour+1e-6, hint);
        const location = locations.find(s => s.id === step.where);
        assert.ok(location && step.x > 0 && step.x < (location.lebar ?? 1440), hint);
        assert.equal(c.find(resident.id,day,(step.until+step.from)/2).where,step.where, hint);
        cursor = step.until;
        if (step.travel) journeys++;
      }
    }
    assert.ok(journeys, resident.id);
  }
});

test("Titipan di balai mengikuti Bu Tatik, kios berganti penjaga dan toko roti tutup sore", () => {
  const c = neighborhood();
  assert.equal(c.find("bu-tatik",1,450).where,"warung-bu-tatik");
  assert.equal(c.find("bu-tatik",1,855).where,"jalan-melati");
  assert.equal(c.find("bu-tatik",1,926).where,"lapangan");
  assert.equal(c.find("hana",1,640).job,"Kios Bunga");
  assert.equal(c.find("nara",1,720).job,"Kios Bunga");
  assert.equal(c.find("nara",7,950).job,"Kios Bunga");
  assert.equal(c.find("nara",1,1070).where,"lapangan");
  assert.equal(c.find("salsa",1,955).job,"Roti Kenanga");
  assert.equal(c.find("salsa",1,1270)?.job,undefined);
  const doors = require("../assets/lingkungan/modular/adegan.json").adegan.flatMap(s=>s.pintu || []);
  assert.ok(!doors.some(d=>d.action === "beri-hadiah" || d.resident));
});

test("Kotak pesan tidak memajukan jam atau memindahkan pemain", () => {
  const inbox = fs.readFileSync(path.resolve(__dirname, "..", "pesan.js"), "utf8");
  assert.doesNotMatch(inbox,/showScene\(|advanceGameTime\(|meetFromInbox|Temui .* sekarang|nextContactVisit/);
});

test("Ketiga pertemuan sore mempertemukan dua warga berdekatan sepanjang siklus 21 hari", () => {
  const c = neighborhood();
  for (let day = 1; day <= 21; day++) {
    const meet = c.neighborhoodGathering(day);
    const pair = meet.people.map(id => c.find(id, day, meet.from + 10));
    const hint = [day, meet.key].join(" ");
    for (const visit of pair) {
      assert.equal(visit?.meet, meet, hint);
      assert.equal(visit.where, meet.where, hint);
    }
    assert.ok(Math.abs(pair[0].x - pair[1].x) <= 150, hint);
  }
});

test("Ridwan bisa ditemui setiap pagi dan di balai hanya pada Jumat dan Minggu sore", () => {
  const c = neighborhood();
  for (let day = 1; day <= 7; day++) {
    const atKost = c.find("ustaz-ridwan",day,390);
    assert.equal(atKost.where,"depan-konter");
    assert.equal(c.find("ustaz-ridwan",day,509).x,atKost.x);
    assert.equal(c.list.filter(r=>c.find(r.id,day,425)?.x===atKost.x).length,1);
    const balai = c.find("ustaz-ridwan",day,975);
    assert.equal(balai?.where === "jalan-melati" && !balai.travel,[5,7].includes(day));
  }
});
