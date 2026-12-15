const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const legacy = "konterku.shift.v1";
const first = legacy + ".1";
const second = legacy + ".2";

function menu(initial) {
  const data = new Map(Object.entries(initial));
  const localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const ctx = vm.createContext({ localStorage, data });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "simpanan.js"), "utf8"), ctx);
  return ctx;
}

test("Reset slot 1 membersihkan simpanan lama tanpa menyentuh slot 2", () => {
  const m = menu({ [legacy]: "lama", [first]: "Alya", [second]: "Arga", suara: "aktif" });
  assert.equal(m.slotValue(1), "Alya");
  assert.equal(m.eraseSlot(1, "Alya"), true);
  assert.equal(m.slotValue(1), null);
  assert.deepEqual(Object.fromEntries(m.data), { [second]: "Arga", suara: "aktif" });
});

test("Slot 2 terpisah dari simpanan lama yang masih bisa dihapus melalui slot 1", () => {
  const m = menu({ [legacy]: "Arga", [second]: "Alya" });
  assert.equal(m.eraseSlot(2, "Alya"), true);
  assert.equal(m.slotValue(2), null);
  assert.equal(m.slotValue(1), "Arga");
  assert.equal(m.eraseSlot(1, "Arga"), true);
  assert.equal(m.data.size, 0);
});

test("Perubahan saat konfirmasi membatalkan penghapusan dan tab lama tidak bisa memulihkan slot", () => {
  const m = menu({ [legacy]: "hari 1" });
  assert.equal(m.writeSlot(1, "hari 1", "hari 2"), true);
  assert.equal(m.eraseSlot(1, "hari 1"), false);
  assert.equal(m.slotValue(1), "hari 2");
  assert.equal(m.eraseSlot(1, "hari 2"), true);
  assert.equal(m.writeSlot(1, "hari 2", "hari 3"), false);
  assert.equal(m.writeSlot(1, "hari 1", "hari 2"), false);
  assert.equal(m.slotValue(1), null);
  assert.equal(m.writeSlot(1, null, "baru"), true);
  assert.equal(m.slotValue(1), "baru");
});

test("Data rusak dapat direset secara eksplisit, slot kosong atau tidak dikenal ditolak", () => {
  const m = menu({ [second]: "{", [legacy + ".3"]: "lain" });
  assert.equal(m.eraseSlot(1, null), false);
  assert.throws(() => m.eraseSlot(3, "lain"), /Slot tidak tersedia/);
  assert.equal(m.eraseSlot(2, "{"), true);
  assert.equal(m.data.size, 1);
});
