// Keys form part of saved receipt IDs. A need can recur after its cooldown in game days.
const counterNeeds = {
  titipan: { who: "rafi", byRequest: true, product: "usb-c", tender: 25000,
    request: "Aku ambil kabel USB-C yang kutitip, ya. Tolong tes dulu. Ini Rp25.000.",
    thanks: "Pas! Makasih sudah menyimpannya buatku." },
  rujukan: { who: "dimas", byRequest: true, minutes: 25, agentPhone: "pulsa", phone: "085300002204", product: "pulsa-10", tender: 15000,
    request: "Rafi bilang kamu bisa diandalkan. Isi pulsa Rp10.000 ke 0853 0000 2204, ya. Ini Rp15.000.",
    thanks: "Sudah masuk, terima kasih. Nanti saya mampir lagi." },
  "peta": { who: "rafi", cooldown: 7, agentPhone: "data", phone: "085300007312", tender: 50000,
    needs: { quota: 6, days: 14, budget: 25000 },
    request: "Peta makan banyak kuota minggu ini. Bantu pilih paket buat 0853 0000 7312, ya. Ini Rp50.000.",
    thanks: "Sip, bisa ambil rute jauh lagi!" },
  "bensin": { who: "rafi", cooldown: 3, agentPhone: "topup", phone: "085300007312", wallet: "gopay", product: "topup-20000", tender: 25000,
    request: "Mau isi bensin dulu. Tolong isi GoPay Rp20.000 ke 0853 0000 7312. Ini Rp25.000.",
    thanks: "Beres. Aku lanjut narik dulu, ya!" },
  "kemudi": { who: "rafi", cooldown: 30, product: "dudukan-hp", tender: 50000,
    request: "Dudukan HP di motorku sudah longgar. Ada gantinya? Ini Rp50.000.",
    thanks: "Nah, sekarang petanya kelihatan meski jalan bergelombang." },
  "pemasok": { who: "nara", cooldown: 4, agentPhone: "pulsa", phone: "081200002416", product: "pulsa-10", tender: 20000,
    request: "Mau telepon pemasok melati. Isi pulsa Rp10.000 ke 0812 0000 2416, ya. Ini Rp20.000.",
    thanks: "Makasih! Semoga melatinya masih kebagian." },
  "katalog": { who: "nara", cooldown: 5, product: "voucher-internet", tender: 20000,
    request: "Ada voucher internet Rp15.000? Aku mau kirim foto buket ke pelanggan. Ini Rp20.000.",
    thanks: "Nanti aku tunjukkan rangkaian baruku, ya." },
  "warung": { who: "bu-tatik", cooldown: 18, product: "usb-c", tender: 25000,
    request: "Kabel di warung putus dekat ujungnya. Tolong tes kabel USB-C baru, ya. Ibu bawa Rp25.000.",
    thanks: "Pas. Ibu simpan di dekat laci saja biar nggak ketarik lagi." },
  "belanja": { who: "bu-tatik", cooldown: 3, agentPhone: "topup", phone: "081200007501", wallet: "dana", product: "topup-50000", tender: 55000,
    request: "Ibu mau bayar pemasok. Tolong isi DANA Rp50.000 ke 0812 0000 7501. Ini Rp55.000.",
    thanks: "Terima kasih. Tinggal tunggu kiriman telurnya." },
  "pasar": { who: "bu-tatik", cooldown: 30, product: "power-bank", tender: 100000, warranty: true,
    request: "Ibu mau titip power bank bergaransi buat adik di pasar. Tes dulu, ya. Ini Rp100.000.",
    thanks: "Ibu selipkan struknya di dalam kotak." },
  "ronda": { who: "pak-hendra", cooldown: 4, agentPhone: "pulsa", phone: "081200007302", product: "pulsa-20", tender: 25000,
    request: "Untuk telepon warga waktu ronda. Pulsa Rp20.000 ke 0812 0000 7302. Ini Rp25.000.",
    thanks: "Sudah masuk. Terima kasih, ya." },
  "bibit": { who: "bu-ratmi", cooldown: 3, agentPhone: "pulsa", phone: "081200001402", product: "pulsa-5", tender: 10000,
    request: "Ibu mau tanya stok bibit. Isi pulsa Rp5.000 ke 0812 0000 1402, ya. Ini Rp10.000.",
    thanks: "Besok kalau lewat, tengok bunga Ibu, ya." },
  "antar": { who: "salsa", cooldown: 3, agentPhone: "topup", phone: "085300002512", wallet: "ovo", product: "topup-10000", tender: 15000,
    request: "Tolong isi OVO Rp10.000 ke 0853 0000 2512 buat ongkir roti. Ini Rp15.000.",
    thanks: "Makasih! Rotinya bisa langsung dikirim." },
  "film": { who: "tania", cooldown: 4, agentPhone: "topup", phone: "081200005413", wallet: "dana", product: "topup-20000", tender: 25000,
    request: "Mau patungan tiket. Isi DANA Rp20.000 ke 0812 0000 5413, ya. Aku bayar Rp25.000.",
    thanks: "Makasih, tinggal pilih kursi!" },
  "buket": { who: "hana", cooldown: 3, product: "voucher-internet", tender: 20000,
    request: "Perlu voucher internet Rp15.000 buat unggah video merangkai bunga. Ini Rp20.000.",
    thanks: "Kalau videonya sudah jadi, kukirim ke kamu juga." },
  "turnamen": { who: "reza", cooldown: 4, product: "voucher-gim", tender: 25000,
    request: "Ada voucher gim Rp20.000 buat hadiah turnamen? Ini Rp25.000.",
    thanks: "Anak-anak tim pasti senang." },
  "latihan": { who: "bima", cooldown: 3, product: "voucher-internet", tender: 20000,
    request: "Aku mau kirim rekaman latihan. Ada voucher internet Rp15.000? Ini Rp20.000.",
    thanks: "Mudah-mudahan kali ini kelihatan salah langkahku." },
  "kopi": { who: "mira", cooldown: 3, agentPhone: "pulsa", phone: "081200003923", product: "pulsa-10", tender: 15000,
    request: "Mau pesan biji kopi. Pulsa Rp10.000 ke 0812 0000 3923, ya. Ini Rp15.000.",
    thanks: "Terima kasih. Mampir ke kafe kalau sempat!" },
  "proyek": { who: "mas-fikri", cooldown: 4, agentPhone: "pulsa", phone: "085300000913", product: "pulsa-20", tender: 25000,
    request: "Saya perlu hubungi mandor. Isi pulsa Rp20.000 ke 0853 0000 0913. Ini Rp25.000.",
    thanks: "Sudah masuk. Semoga catnya bisa datang besok." },
  "musik": { who: "wira", cooldown: 21, product: "earphone-kabel", tender: 50000,
    request: "Earphone lamaku mati sebelah. Aku cari earphone kabel. Ini Rp50.000.",
    thanks: "Bisa dengar musik di perjalanan lagi." },
  "layar": { who: "bayu", cooldown: 21, product: "tempered-glass", tender: 20000,
    request: "HP saya jatuh waktu cek instalasi. Ada tempered glass? Ini Rp20.000.",
    thanks: "Syukurlah, cuma pelindungnya yang pecah." },
  "foto": { who: "dinda", cooldown: 4, product: "voucher-internet", tender: 20000,
    request: "Butuh voucher internet Rp15.000 buat kirim dokumentasi ke balai. Ini Rp20.000.",
    thanks: "Makasih! Foto-fotonya bisa dibagikan malam ini." },
  "ekspedisi": { who: "arman", cooldown: 2, agentPhone: "pulsa", phone: "085300003315", product: "pulsa-10", tender: 15000,
    request: "Saya perlu hubungi penerima paket. Pulsa Rp10.000 ke 0853 0000 3315. Ini Rp15.000.",
    thanks: "Terima kasih, saya langsung telepon." },
  "gudang": { who: "yusuf", cooldown: 3, agentPhone: "pulsa", phone: "085300002720", product: "pulsa-5", tender: 10000,
    request: "Aku perlu telepon gudang. Pulsa Rp5.000 ke 0853 0000 2720. Ini Rp10.000.",
    thanks: "Pas, bisa cek kiriman barang." },
  "buku": { who: "maryam", cooldown: 3, product: "voucher-internet", tender: 20000,
    request: "Mau unduh buku bacaan. Ada voucher internet Rp15.000? Ini Rp20.000.",
    thanks: "Anak-anak sudah menunggu cerita baru." },
  "dekor": { who: "rania", cooldown: 3, agentPhone: "topup", phone: "081200003622", wallet: "shopeepay", product: "topup-20000", tender: 25000,
    request: "Aku pesan pita buat dekorasi. Isi ShopeePay Rp20.000 ke 0812 0000 3622, ya. Ini Rp25.000.",
    thanks: "Makasih! Tinggal pilih warna pita." },
  "hadiah": { who: "selina", cooldown: 6, product: "voucher-aplikasi", tender: 55000,
    request: "Mau beli voucher aplikasi Rp50.000 buat hadiah. Ini uangnya Rp55.000.",
    thanks: "Pas sekali buat diselipkan di kartu ucapan." },
  "lapangan": { who: "farel", cooldown: 3, agentPhone: "topup", phone: "081200001134", wallet: "dana", product: "topup-10000", tender: 15000,
    request: "Buat iuran futsal, tolong isi DANA Rp10.000 ke 0812 0000 1134. Ini Rp15.000.",
    thanks: "Sip, tinggal tunggu jadwal main." },
  "lari": { who: "dava", cooldown: 3, product: "voucher-internet", tender: 20000,
    request: "Mau bagikan rute lari ke grup. Ada voucher internet Rp15.000? Ini Rp20.000.",
    thanks: "Besok kami coba jalur yang lewat pasar." },
  "demo": { who: "fadli", cooldown: 3, agentPhone: "pulsa", phone: "081200006921", product: "pulsa-5", tender: 10000,
    request: "Aku harus telepon panitia. Pulsa Rp5.000 ke 0812 0000 6921. Ini Rp10.000.",
    thanks: "Makasih, tinggal memastikan jam kumpul." },
  "skor": { who: "nisa", cooldown: 3, product: "voucher-internet", tender: 20000,
    request: "Aku kebagian kirim hasil pertandingan. Voucher internet Rp15.000, ya. Ini Rp20.000.",
    thanks: "Makasih! Yang di rumah juga bisa ikuti skornya." },
  "sayur": { who: "pak-tono", cooldown: 2, agentPhone: "pulsa", phone: "085300007208", product: "pulsa-10", tender: 15000,
    request: "Bapak perlu telepon pembeli sayur. Isi pulsa Rp10.000 ke 0853 0000 7208, ya. Ini Rp15.000.",
    thanks: "Terima kasih. Mau Bapak kabari soal panen besok." },
  "kelas": { who: "galih", cooldown: 4, product: "voucher-gim", tender: 25000,
    request: "Kak, mau voucher gim Rp20.000 dari uang tabunganku. Ini Rp25.000.",
    thanks: "Makasih, Kak! Sudah lama aku nabung." },
};

const counterResidents = new Map(residents.map(resident => [resident.id, resident]));
const needKeys = Object.keys(counterNeeds).filter(key => !counterNeeds[key].byRequest);

function independentOrder(day, from, key) {
  const need = counterNeeds[key];
  const resident = counterResidents.get(need.who);
  const minutes = need.minutes ?? (resident.id === "rafi" ? 30 : resident.id === "bu-tatik" ? 60 : 45);
  return { ...need, id: `mandiri:${day}:${from}:${key}`, portrait: resident.id, name: resident.name,
    from, until: from + minutes };
}

function readIndependentId(id) {
  if (typeof id !== "string" || !id.startsWith("mandiri:")) return null;
  const match = /^mandiri:([1-9]\d*):([1-9]\d*):([a-z-]+)$/.exec(id);
  if (!match || !Object.hasOwn(counterNeeds, match[3])) return null;
  const day = Number(match[1]), from = Number(match[2]);
  if (!Number.isSafeInteger(day) || from < morning || from > latestHour - 60) return null;
  return { day, from, key: match[3] };
}

// Keep today's appointments intact if a later release adjusts the scheduling rules.
function restoreIndependentShift(week, save) {
  if (!week || save.day < week.startedOn + businessWeek.length) return null;
  const plan = save.week.plan;
  if (!Array.isArray(plan) || !plan.length) return independentShift(week, save.receipts, save.day);
  const visits = [];
  for (const id of plan) {
    const visit = readIndependentId(id);
    if (!visit || visit.day !== save.day || visit.from < (visits.at(-1)?.until ?? morning) ||
        visits.some(order => order.portrait === counterNeeds[visit.key].who)) {
      return independentShift(week, save.receipts, save.day);
    }
    visits.push(independentOrder(visit.day, visit.from, visit.key));
  }
  return { title: "Konter mandiri", orders: visits };
}

// Only sales before this morning affect today's visits.

function independentShift(week, receipts, day) {
  if (!week || day < week.startedOn + businessWeek.length) return null;
  const lastSale = new Map();
  const lastVisit = new Map();
  function remember(who, product, soldOn) {
    const item = `${who}:${product}`;
    if (!lastSale.has(item)) lastSale.set(item, soldOn);
    if (!lastVisit.has(who)) lastVisit.set(who, soldOn);
  }
  for (let i = receipts.length - 1; i >= week.startIndex; i--) {
    const id = receipts[i].customer;
    const visit = readIndependentId(id);
    if (visit) {
      if (visit.day >= day) continue;
      if (visit.day < day - 30) break;
      const need = counterNeeds[visit.key];
      remember(need.who, need.product ?? need.agentPhone, visit.day);
    } else {
      const index = businessWeek.findIndex(shift => shift.orders.some(order => order.id === id));
      const order = weekOrders.find(order => order.id === id);
      if (order) remember(order.portrait, order.product ?? order.agentPhone, week.startedOn + index);
    }
  }

  const visits = [];
  const weekday = (day - 1) % 7 + 1;
  const used = new Set();
  // The short gap between routes is Rafi's chance to stop on weekends.
  const periods = [7 * 60 + 20, 9 * 60 + 25, 12 * 60 + 10, 13 * 60 + 30,
    15 * 60 + 10, 17 * 60, 19 * 60 + 30, 21 * 60 + 20];
  for (const [index, base] of periods.entries()) {
    const from = base + (index === 5 ? 0 : (day * 7 + index * 3) % 4 * 5);
    const candidates = [];
    for (const [i, key] of needKeys.entries()) {
      const need = counterNeeds[key];
      const who = need.who;
      if (used.has(who)) continue;
      if (who === "rafi" && index !== (weekday <= 5 ? 5 : 4)) continue;
      if (who === "bu-tatik" && index !== 2) continue;
      if (who === "nara" && index !== day % 2) continue;
      const sale = lastSale.get(`${who}:${need.product ?? need.agentPhone}`);
      if (sale && day - sale < need.cooldown) continue;
      const order = independentOrder(day, from, key);
      const busy = counterResidents.get(who).visits.some(visit =>
        visit.days.includes(weekday) && !(who === "rafi" && visit.where === gang) &&
        from < visit.until + 5 && order.until + 5 > visit.from);
      if (busy) continue;
      const regular = ["rafi", "bu-tatik", "nara"].includes(who);
      const recentlyServed = lastVisit.get(who) === day - 1;
      // A stable tie-breaker varies the mix without rerolling on every visit to the counter.
      const variety = ((day * 73 + i * 37 + index * 17) * (i + 13)) % 101;
      const firstWeekday = weekday <= 5 && day - week.startedOn - businessWeek.length < 3;
      const score = variety + (regular ? 105 : 0) - (recentlyServed ? 120 : 0) +
        (who === "rafi" && firstWeekday ? 125 : 0);
      candidates.push({ score, order });
    }
    candidates.sort((a, b) => b.score - a.score);
    if (!candidates.length) continue;
    const order = candidates[0].order;
    visits.push(order);
    used.add(order.portrait);
  }
  return { title: "Konter mandiri", orders: visits };
}

function dailySales(shift, receipts) {
  const ids = new Set(shift.orders.map(order => order.id));
  const sales = receipts.filter(receipt => ids.has(receipt.customer));
  return { sales, profit: sales.reduce((sum, receipt) => sum + receipt.profit, 0) };
}

// Keep only today's queue in memory. Older receipts carry their own stable need key.
function startIndependentDay() {
  const { week, receipts } = counterRun;
  const shift = independentShift(week, receipts, gameClock.day);
  if (!shift) return;
  week.skipped = week.skipped.filter(id => !readIndependentId(id));
  counterRun.freeShift = shift;
  counterRun.queue.length = week.startIndex + weekOrders.length;
  counterRun.queue.push(...shift.orders);
  if (missionProgress.tracked === "pekan-konter") missionProgress.tracked = "mandiri";
}

function independentItem(order) {
  if (order.agentPhone === "data") return "Paket data";
  if (order.wallet) return `${walletNames[order.wallet]} ${rupiah(products.find(p => p.id === order.product).nominal)}`;
  return products.find(p => p.id === order.product).name;
}

function independentArrival(order) {
  const window = `${formatGameTime(order.from)}–${formatGameTime(order.until)}`;
  const product = products.find(p => p.id === order.product);
  let hint = "";
  if (product?.stock !== undefined) {
    if (!counterRun.stock[product.id]) hint = " · Stok habis";
    else if (!counterRun.displays.some(stack => stack?.id === product.id)) hint = " · Belum dipajang";
  } else if (product && counterRun.float < product.cost) hint = " · Cek saldo agen";
  return `${window} · ${order.name} · ${independentItem(order)}${hint}`;
}

function processIndependentVisits(before, after) {
  const { freeShift, week, closedOn } = counterRun;
  if (!freeShift) return false;
  let changed = false;
  for (const order of freeShift.orders) {
    if (before < order.from && order.from <= after) {
      if (closedOn === gameClock.day && !week.skipped.includes(order.id)) week.skipped.push(order.id);
      changed = true;
    }
    if (before < order.until && order.until <= after) changed = true;
  }
  return changed;
}

// A customer waiting at the shutter must not also appear at their normal destination.
function waitingAtCounter(id, time) {
  const shift = counterRun.freeShift;
  if (!shift || counterRun.closedOn === gameClock.day) return;
  const order = shift.orders.find(item => item.from <= time && time < item.until && item.portrait === id);
  if (!order || counterRun.week.skipped.includes(order.id) || hasServed(order.id)) return;
  return { where: gang, x: 1665, from: order.from, until: order.until, counterStop: true,
    line: `Masih sempat buka konter? Bisa kutunggu sampai pukul ${formatGameTime(order.until)}.`,
    reply: ["Mau cari apa?", order.request] };
}
