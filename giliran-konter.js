function counterVisit(from, until, order) {
  return { ...order, from: from * 60, until: until * 60 };
}

const businessWeek = [
  {
    title: "Giliran Keempat",
    orders: [
      counterVisit(8, 12, {
        id: "hari-empat-kabel", portrait: "bu-tatik", name: "Bu Tatik",
        product: "usb-c", tender: 25000,
        request: "Ibu perlu kabel USB-C buat di rumah. Bisa dites dulu? Ini Rp25.000, ya.",
        thanks: "Pas. Yang satu bisa tetap di warung sekarang.",
      }),
      counterVisit(13, 18, {
        id: "hari-empat-pulsa", portrait: "nara", name: "Nara",
        agentPhone: "pulsa", phone: "081200002416", product: "pulsa-5", tender: 10000,
        request: "Isi pulsa Rp5.000 ke 0812 0000 2416, ya. Aku bayar Rp10.000.",
        thanks: "Terima kasih. Aku mau telepon pelanggan yang pesan rangkaian tadi.",
      }),
    ],
  },
  {
    title: "Giliran Kelima",
    orders: [
      counterVisit(9, 12, {
        id: "hari-lima-voucher", portrait: "nara", name: "Nara",
        product: "voucher-gim", tender: 25000,
        request: "Mau beli voucher gim Rp20.000 lagi. Ini Rp25.000, ya.",
        thanks: "Makasih. Kuantar vouchernya sekalian pulang.",
      }),
      counterVisit(13, 18, {
        id: "hari-lima-charger", portrait: "bu-tatik", name: "Bu Tatik",
        product: "charger-usb-c", tender: 50000,
        request: "Sekarang Ibu cari kepala charger USB-C. Uangnya Rp50.000, ya.",
        thanks: "Iya, port-nya cocok dengan kabel yang kemarin.",
      }),
    ],
  },
  {
    title: "Giliran Keenam",
    orders: [
      counterVisit(8, 12, {
        id: "hari-enam-topup", portrait: "rafi", name: "Rafi",
        agentPhone: "topup", phone: "085300007312", wallet: "gopay", product: "topup-10000", tender: 15000,
        request: "Isi GoPay Rp10.000 ke 0853 0000 7312, ya. Ini Rp15.000.",
        thanks: "Sip, cukup buat sarapan sebelum narik.",
      }),
      counterVisit(14, 18, {
        id: "hari-enam-power-bank", portrait: "bu-tatik", name: "Bu Tatik",
        product: "power-bank", tender: 100000, warranty: true,
        request: "Ada power bank bergaransi buat dibawa ke pasar? Bisa Ibu lihat tesnya? Ini Rp100.000.",
        thanks: "Terima kasih. Struk garansinya Ibu simpan di tas.",
      }),
    ],
  },
  {
    title: "Giliran Ketujuh",
    orders: [
      counterVisit(9, 12, {
        id: "hari-tujuh-data", portrait: "rafi", name: "Rafi",
        agentPhone: "data", phone: "085300007312", tender: 50000,
        needs: { quota: 6, days: 30, budget: 30000 },
        request: "Paket dataku tinggal sedikit setelah seminggu narik. Bantu pilih paket untuk 0853 0000 7312, ya. Ini Rp50.000.",
        thanks: "Makasih. Besok aku nggak perlu cari Wi-Fi gratis lagi.",
      }),
      counterVisit(13, 18, {
        id: "hari-tujuh-voucher", portrait: "nara", name: "Nara",
        product: "voucher-internet", tender: 20000,
        request: "Ada voucher internet Rp15.000? Aku bawa Rp20.000.",
        thanks: "Makasih, ini buat dipakai di kios besok pagi.",
      }),
    ],
  },
];
const weekOrders = businessWeek.flatMap(shift => shift.orders);

function thirdShiftComplete(receipts, thirdDay) {
  return Boolean(thirdDay && thirdDayOrders.every((order, index) =>
    receipts[thirdDay.startIndex + index]?.customer === order.id));
}

function restoreBusinessWeek(saved, receipts, day, thirdDay, queue) {
  if (!saved || !thirdShiftComplete(receipts, thirdDay)) return null;
  const { startedOn, startIndex } = saved;
  if (!Number.isSafeInteger(startedOn) || startedOn < 4 || startedOn > day ||
      !Number.isInteger(startIndex) || startIndex < thirdDay.startIndex + thirdDayOrders.length ||
      startIndex > receipts.length || startIndex > queue.length) return null;
  const skipped = Array.isArray(saved.skipped)
    ? weekOrders.filter(order => saved.skipped.includes(order.id) &&
        !receipts.some(receipt => receipt?.customer === order.id)).map(order => order.id)
    : [];
  return { startedOn, startIndex, skipped };
}

function activeBusinessShift() {
  const { week } = counterRun;
  return counterRun.freeShift ?? (week ? businessWeek[gameClock.day - week.startedOn] : undefined);
}

function nextBusinessCustomer() {
  return activeBusinessShift()?.orders.find(order => gameClock.minutes < order.until &&
    !counterRun.week.skipped.includes(order.id) && !counterRun.receipts.some(receipt => receipt.customer === order.id));
}
