const shiftSaveKey = "konterku.shift.v1";

function slotKey(slot) {
  if (slot !== 1 && slot !== 2) throw new RangeError("Slot tidak tersedia");
  return `${shiftSaveKey}.${slot}`;
}

function slotValue(slot) {
  // Versi sebelum ada dua slot hanya menyimpan satu permainan.
  return localStorage.getItem(slotKey(slot)) ?? (slot === 1 ? localStorage.getItem(shiftSaveKey) : null);
}

function writeSlot(slot, expected, value) {
  // Jangan hidupkan lagi slot yang telah dihapus di tab lain.
  if (slotValue(slot) !== expected) return false;
  localStorage.setItem(slotKey(slot), value);
  return true;
}

function eraseSlot(slot, expected) {
  if (expected == null || slotValue(slot) !== expected) return false;
  // Hapus cadangan lama lebih dulu agar tidak muncul kembali setelah reset.
  if (slot === 1) localStorage.removeItem(shiftSaveKey);
  localStorage.removeItem(slotKey(slot));
  return true;
}
