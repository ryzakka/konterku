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

// Jenis latihan dan ID misi tetap sama. Simpan pilihan warga agar tidak diundi ulang.
function planGuides(week) {
  const rand = marketRandom(week.startedOn,week.seed);
  const used = new Set(["nara","rafi","bu-tatik"]);
  return weekOrders.map((target,index) => {
    const day = week.startedOn + Math.floor(index/2);
    const weekday = (day-1)%7+1;
    const free = shoppingCalendar(day);
    const matches = needKeys.filter(key => {
      const need = counterNeeds[key];
      // Reza bisa membeli voucher sebelum sekolah anak-anak selesai.
      if (need.who === "reza" && target.product !== "voucher-gim") return false;
      if (used.has(need.who) || need.extra || need.companion || need.alternative ||
          (need.days && !need.days.includes(weekday))) return false;
      return target.agentPhone ? need.agentPhone === target.agentPhone : need.product === target.product;
    });
    const start = index%2 ? 780 : 450;
    const offset = rand(24);
    for (let i=0; i<24; i++) {
      const from = start + (offset+i)%24*5;
      const choices = matches.filter(key => free(counterNeeds[key].who,from,from+120));
      if (!choices.length) continue;
      const key = choices[rand(choices.length)];
      used.add(counterNeeds[key].who);
      return independentOrder(day,from,key).id;
    }
    return null;
  });
}

function guidedOrders(week) {
  if (!week.guides) return weekOrders;
  return weekOrders.map((target,i) => {
    const visit = readIndependentId(week.guides[i]);
    if (!visit || visit.day !== week.startedOn+Math.floor(i/2) || counterNeeds[visit.key].byRequest) return target;
    return {...independentOrder(visit.day,visit.from,visit.key),id:target.id,until:visit.from+120,bargain:0};
  });
}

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
  const seed = Number.isSafeInteger(saved.seed) ? saved.seed : 0;
  const reputation = Number.isInteger(saved.reputation) ? Math.min(100,Math.max(0,saved.reputation)) : 50;
  const guides = Array.isArray(saved.guides) && saved.guides.length === weekOrders.length ? saved.guides : null;
  const level = [1,2].includes(saved.level) ? saved.level : 0;
  return { startedOn, startIndex, skipped, seed, reputation, level, guides, encounters:{}, deals:{} };
}

function activeBusinessShift() {
  const { week } = counterRun;
  if (!week || counterRun.freeShift) return counterRun.freeShift;
  const index = gameClock.day - week.startedOn;
  const shift = businessWeek[index];
  if (!shift || !week.guides) return shift;
  const first = week.startIndex + index*2;
  return {...shift,orders:counterRun.queue.slice(first,first+shift.orders.length)};
}

function nextBusinessCustomer() {
  return activeBusinessShift()?.orders.find(order => gameClock.minutes < order.until &&
    !counterRun.week.encounters?.[order.id] && !counterRun.week.skipped.includes(order.id) && !counterRun.receipts.some(receipt => receipt.customer === order.id));
}
