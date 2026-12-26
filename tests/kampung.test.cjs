const { test, before } = require("node:test");
const assert = require("node:assert/strict");
let v, k, m;
before(async () => {
  v = await import("../jadwal-desa.js");
  k = await import("../kampung.js");
  m = await import("../peta.js");
});
test("Pertemanan dari simpanan lama tetap ada saat warga baru pindah", () => {
  const s = {
    friends: [{ points: 6, talk: 3, gift: 2 }, { points: 9 }, { points: 8 }],
  };
  k.initFarm(s);
  k.initFarm(s);
  assert.deepEqual(
    s.friends.map((f) => f.points),
    [6, 9, 8, 0, 0, 0],
  );
  assert.deepEqual(s.friends[0], { points: 6, talk: 3, gift: 2 });
  assert.notEqual(s.friends[3], s.friends[4]);
});
test("Semua rumah dan tempat kerja dapat dimasuki dari alun-alun, lalu pemain dapat mendekati warga dan keluar", () => {
  assert.equal(v.buildings.length, k.residents.length * 2);
  for (const b of v.buildings) {
    const end = v.porch(b),
      p = { village: true, x: 240, y: 208 };
    assert.deepEqual(m.route(p, end.x, end.y, []).at(-1), end, b.name);
    assert.equal(m.blocked(end.x, end.y, true, []), false);
    assert.equal(m.blocked(b.x, b.y, true, []), true);
    Object.assign(p, { room: b.id, x: 210, y: 215 });
    const meet = b.home ? { x: 145, y: 186 } : { x: 210, y: 173 };
    assert.deepEqual(m.route(p, meet.x, meet.y, []).at(-1), meet);
    assert.ok(v.roomBlocked(b.id, 210, 140));
    assert.deepEqual(m.route({ ...p, ...meet }, 210, 235, []).at(-1), {
      x: 210,
      y: 235,
    });
  }
});
test("Lokasi dan jam kerja mencakup semua warga saat cerah, hujan, dan hari libur", () => {
  for (const day of [1, 7, 14, 23])
    for (const rain of [true, false])
      for (const i of k.residents.keys()) {
        const s = { day, rain };
        const rows = v.schedule(s, i);
        assert.equal(new Set(rows.map((t) => t.from)).size, rows.length);
        for (const [j, r] of rows.entries()) {
          if (j) assert.ok(rows[j - 1].from < r.from);
          if (r.room) assert.equal(v.places[r.room].owner, i);
          else {
            assert.ok(!rain);
            for (const dy of [0, 19])
              assert.equal(m.blocked(r.x, r.y + dy, true, []), false);
          }
        }
        for (let hour = 7; hour < 24; hour += 0.5) {
          const task = v.currentTask({ ...s, hour }, i);
          assert.equal(v.onDuty({ ...s, hour }, i), task.room === "work" + i);
          if (hour >= 20) assert.equal(task.room, "home" + i);
          if (hour === 10) assert.equal(task.room, "work" + i);
        }
      }
  assert.equal(v.currentTask({ day: 1, hour: 12 }, 1).place, "Air mancur");
  assert.equal(
    v.currentTask({ day: 7, hour: 12 }, 1).action,
    "Piknik hari libur",
  );
});
test("Klinik memulihkan tenaga sesuai rumah dan hanya menarik biaya jika berhasil", () => {
  const s = { home: 2, hour: 8, energy: 1, gold: 14 };
  v.clinic(s);
  assert.equal(s.energy, 1);
  assert.equal(s.gold, 14);
  s.gold = 80;
  v.clinic(s);
  v.clinic(s);
  assert.deepEqual(s, { home: 2, hour: 8.5, energy: 30, gold: 65 });
});
test("Jasa Jati memakai bahan di tas dan tidak memberikan tungku gratis", () => {
  const s = { owned: {}, gold: 20, bag: { "Bijih besi": { n: 3 } } };
  v.smelt(s, "batangan-besi");
  assert.equal(s.gold, 20);
  assert.equal(s.bag["Bijih besi"].n, 3);
  s.bag["Batu bara"] = { n: 1 };
  v.smelt(s, "batangan-besi");
  assert.equal(s.gold, 15);
  assert.deepEqual(s.owned, {});
  assert.equal(s.bag["Batangan besi"].n, 1);
  assert.ok(!s.bag["Bijih besi"] && !s.bag["Batu bara"]);
});
test("Kedai menambahkan makanan hanya jika koin cukup", () => {
  const s = { bag: {}, gold: 0 };
  v.meal(s, "sup-labu");
  assert.deepEqual(s.bag, {});
  s.gold = 147;
  v.meal(s, "sup-labu");
  assert.equal(s.gold, 0);
  assert.equal(s.bag["Sup labu"].n, 1);
});
