const { test } = require("node:test");
const assert = require("node:assert/strict");
const { residents, initFarm, socialize, morning } = require("../kampung.js");
const { currentTask } = require("../jadwal-desa.js");
const { named, byId } = require("../barang.js");
const { put, flowerGift } = require("../ekonomi.js");
const { chapters } = require("../cerita-hati.js");
const {
  allowed,
  commitBond,
  status,
  birthdays,
  birthday,
  atHome,
  grown,
  familyDay,
  rings,
} = require("../hubungan.js");
const load = (s) => JSON.parse(JSON.stringify(s));
function create() {
  const s = {
    day: 1,
    hour: 7,
    bag: {},
    stock: { tomato: 2 },
    plots: [],
    energy: 20,
  };
  initFarm(s);
  return s;
}
test("Tanggal lahir mengikuti tahun 28 hari, hadiah dan ucapan dibatasi per hari", () => {
  assert.equal(new Set(birthdays).size, residents.length);
  for (const [i, r] of residents.entries()) {
    const s = create();
    s.day = birthdays[i];
    assert.ok(birthday(s.day, i));
    assert.ok(birthday(s.day + 28, i));
    assert.ok(!birthday(s.day + 1, i));
    put(s, named[r.gift], 2, 2);
    const f = s.friends[i];
    assert.ok(socialize(s, i, "gift"));
    assert.equal(f.points, 4);
    assert.equal(socialize(s, i, "gift"), false);
    assert.deepEqual(s.bag[r.gift].stars, [0, 1, 0]);
    put(s, byId.tulip);
    flowerGift(s, byId.tulip, i);
    assert.equal(s.bag.Tulip.n, 1);
    assert.ok(commitBond(s, i, "birthday"));
    assert.equal(f.points, 5);
    assert.equal(s.stock.tomato, 5);
    assert.ok(!commitBond(load(s), i, "birthday"));
    s.day += 28;
    flowerGift(s, byId.tulip, i);
    assert.equal(f.points, 8);
    assert.equal(s.stock.tomato, 5);
    assert.ok(commitBond(s, i, "birthday"));
  }
});
test("Pertemanan lama tidak otomatis menjadi romansa dan tidak bisa mendua", () => {
  const s = create();
  for (const i of [0, 1]) {
    const f = s.friends[i];
    f.points = 10;
    assert.ok(!commitBond(s, i, "court"));
    assert.ok(!commitBond(s, i, "memory", 2));
    assert.ok(commitBond(s, i, "memory", 0));
    assert.ok(!commitBond(s, i, "memory", 1));
    assert.ok(commitBond(s, i, "promise"));
    assert.equal(status(s, i), "Sahabat");
  }
  assert.ok(commitBond(s, 0, "court"));
  assert.ok(!commitBond(s, 1, "court"));
  assert.ok(commitBond(s, 0, "date", 1));
  assert.ok(commitBond(s, 0, "part"));
  assert.equal(status(s, 0), "Sahabat");
  assert.ok(commitBond(s, 0, "court"));
  assert.ok(!commitBond(s, 0, "date", 2));
  assert.ok(commitBond(s, 0, "part"));
  assert.ok(commitBond(s, 1, "court"));
  assert.equal(s.friends[0].points, 10);
});
test("Keenam alur dari cerita hingga pernikahan bertahan saat memuat ulang", () => {
  for (let i = 0; i < residents.length; i++) {
    let s = create();
    const doIt = (kind, v) => commitBond(s, i, kind, v);
    const ring = rings[i % 2];
    assert.ok(!doIt("memory", 0));
    s.friends[i].points = 3;
    assert.ok(doIt("memory", i % 2));
    assert.ok(chapters[i].echoes[s.friends[i].memory]);
    assert.ok(!doIt("court"));
    s.friends[i].points = 6;
    assert.ok(doIt("court"));
    assert.ok(!doIt("date", 3));
    assert.ok(doIt("date", 0));
    assert.equal(s.hour, 8);
    assert.equal(s.friends[i].points, 8);
    assert.ok(!doIt("date", 1));
    assert.ok(!allowed(s, i, "propose"));
    morning(s);
    s = load(s);
    assert.equal(s.friends[i].memory, i % 2);
    assert.ok(doIt("date", 2));
    assert.equal(s.bond.dates, 2);
    assert.equal(s.friends[i].points, 10);
    assert.ok(!doIt("propose", ring));
    assert.ok(doIt("promise"));
    assert.ok(!doIt("propose", ring));
    put(s, named[ring], 2);
    assert.ok(doIt("propose", ring));
    assert.ok(!doIt("propose", ring));
    assert.equal(s.bag[ring].n, 1);
    assert.ok(!doIt("wedding"));
    assert.ok(!doIt("part"));
    morning(s);
    s = load(s);
    assert.ok(doIt("wedding"));
    assert.equal(status(s, i), "Menikah");
    assert.ok(!doIt("wedding"));
    assert.ok(!doIt("part"));
    assert.ok(!doIt("propose", ring));
    for (let hour = 6; hour < 24; hour++) {
      s.hour = hour;
      assert.equal(currentTask(s, i).room === "farmhouse", atHome(s, i));
      if (hour === 10) assert.equal(currentTask(s, i).room, "work" + i);
    }
  }
});
test("Anak, waktu pulang, makan, pengasuhan dan perayaan keluarga", () => {
  let s = create();
  s.bond = { i: 5, married: 1 };
  s.atHome = true;
  const act = (k, v) => commitBond(s, 5, k, v);
  assert.ok(!act("adopt", "Kirana"));
  morning(s);
  morning(s);
  s.hour = 19;
  assert.ok(!act("adopt", "Kirana"));
  s.hour = 20;
  assert.ok(!act("meal"));
  s.energy = 19;
  assert.ok(act("meal"));
  assert.equal(s.energy, 20);
  s.energy = 1;
  assert.ok(!act("meal"));
  for (const name of ["", "   ", "<em>", null, "01234567890123456"])
    assert.ok(!act("adopt", name));
  assert.ok(act("adopt", " Kirana "));
  assert.ok(!act("adopt", "Luna"));
  assert.ok(!grown(s));
  assert.ok(act("play"));
  assert.ok(!act("play"));
  s = load(s);
  assert.equal(s.bond.child.name, "Kirana");
  for (let d = 0; d < 3; d++) {
    morning(s);
    assert.ok(act("play"));
  }
  assert.ok(grown(s));
  assert.equal(s.bond.child.care, 4);
  s.day = 29;
  assert.equal(familyDay(s), "Hari jadi pernikahan");
  s.day = 31;
  assert.equal(familyDay(s), "Ulang tahun Kirana");
});
