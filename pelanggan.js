// Hanya pendatang di etalase. Mereka tidak mempunyai rumah atau kontak pribadi di desa.
const travelers = [
  { id:"laras", name:"Laras", guest:"left", visits:[] },
  { id:"rio", name:"Rio", guest:"right", visits:[] },
];

// Kunci ini juga dipakai pada struk. Setiap baris memasangkan kegiatan warga
// dengan benda yang dibutuhkan dan alasan untuk mengisi pulsa atau kuota.
const errands = {
  "bu-rina":["charger-usb-a","Pengecas lampu baca Ibu tertinggal di bus.","Ibu mau menelepon anak di rantau."],
  "pak-hendra":["power-bank","Kalau ronda sampai pagi, baterai saya suka habis.","Mau kirim foto lampu jalan yang padam."],
  "pak-harun":["micro-usb","Kabel radio kecil saya putus.","Anak saya minta dikabari kalau mangga di halaman sudah matang."],
  "bu-ratmi":["casing","Ponsel Ibu sering kena tanah di kebun.","Ada video cara menyetek melati yang ingin Ibu tonton."],
  dio:["voucher-gim","Kak, uang jajanku sudah cukup buat beli skin!","Aku mau unduh contoh gambar robot, Kak."],
  caca:["tempered-glass","Kak, layar HP Ibu mau kupakai menjiplak gambar.","Ada lomba gambar. Aku perlu kirim fotonya."],
  "mas-fikri":["adaptor-otg","Mau buka contoh warna dari flashdisk mandor.","Bisa bantu saya unduh denah ruangannya?"],
  dimas:["dudukan-hp","Saya perlu lihat peta saat keliling naik motor.","Saya perlu kirim laporan ke kantor."],
  bayu:["charger-usb-c","Pengecas saya tertukar waktu membetulkan sepeda.","Ada pelanggan yang menunggu kabar."],
  arman:["power-bank","Besok rute saya sampai ke luar kota.","Saya mau mengunduh peta rute paket."],
  nadya:["earphone-kabel","Di dekat gapura suara kendaraan keras sekali.","Saya perlu menghubungi koordinator penyeberangan."],
  "bang-doni":["charger-usb-a","Pengecas di kelontong dipakai bergantian terus.","Mau hubungi agen beras dulu."],
  "bang-jaka":["micro-usb","Kabel senter di pos sudah longgar.","Saya mau mengunduh lagu buat teman jaga."],
  "ustaz-ridwan":["adaptor-otg","Saya bawa flashdisk berisi bahan bacaan dari balai.","Saya perlu menghubungi orang tua peserta kelas."],
  "nenek-sari":["casing","Ponsel Nenek sering terselip di antara keranjang.","Mau telepon cucu supaya jemput di pasar."],
  "pak-seno":["dudukan-hp","Saya butuh tempat HP di motor pengantar sayur.","Saya mau kirim daftar harga ke pembeli."],
  "mas-iwan":["power-bank","Kalau keliling, susah cari colokan untuk HP.","Aku mau kabari pelanggan cilok di lapangan."],
  "bu-yuni":["usb-c","Kabel di dapur baru putus, Nak.","Ibu mau telepon tukang sayur."],
  salsa:["tempered-glass","Ponsel kasir toko roti sering kena ujung loyang.","Aku perlu unggah menu roti besok."],
  hana:["earphone-kabel","Aku suka dengar lagu sambil merangkai bunga.","Mau telepon pengantar buket."],
  rangga:["adaptor-otg","Resep kopi lomba ada di flashdisk, nih.","Aku mau telepon pemasok susu."],
  mira:["earbuds-tws","Kabel earphone suka tersangkut di celemek.","Aku mau kirim video seni latte."],
  yusuf:["charger-usb-c","Aku perlu pengecas cadangan di ruang stok.","Mau kirim video kondisi kiriman ke pusat."],
  vina:["tempered-glass","Pemindai kasirku sudah dua kali jatuh.","Aku harus konfirmasi jadwal giliran kerja."],
  ayu:["casing","Aku butuh pelindung HP waktu bagi brosur.","Aku mau kirim video promosi."],
  rania:["adaptor-otg","Contoh dekorasinya di flashdisk semua.","Mau telepon penyewa kursi."],
  maryam:["earphone-kabel","Aku ingin menyimak buku audio tanpa mengganggu pembaca lain.","Ada rekaman dongeng yang ingin kuunduh."],
  "pak-tono":["micro-usb","Kabel timbangan di kebun Bapak rusak.","Bapak ingin lihat video cara memasang ajir."],
  "pak-maman":["casing","HP saya hampir jatuh dari kotak pancing.","Saya mau telepon teman yang menunggu di pemancingan."],
  selina:["tempered-glass","HP panitia sering dipinjam anak-anak.","Aku perlu menghubungi pembawa acara."],
  leon:["earbuds-tws","Suka dengar musik di bus sehabis jaga loket.","Aku perlu unduh cuplikan film minggu depan."],
  wira:["dudukan-hp","Aku latihan di lapangan baru dan belum hafal jalannya.","Aku perlu hubungi teman satu tim."],
  alif:["casing","HP-ku sering terbentur di dalam tas bola.","Aku perlu kirim rekaman latihan ke pelatih."],
  riris:["usb-c","Kabel di kasir toko kado mulai terkelupas.","Mau menelepon pemasok kertas kado."],
  tania:["casing","Aku ingin ganti sarung HP sebelum nonton bareng.","Aku mau unduh tiket dan trailer film."],
  "pak-darto":["adaptor-otg","Saya perlu salin bahan rapat dari flashdisk.","Mau telepon sekretaris sebelum rapat dimulai."],
  farel:["earphone-kabel","Aku mau menyimak arahan pelatih di bus.","Aku perlu kirim rekaman futsal."],
  reza:["tempered-glass","HP-ku kena bola di dekat gawang.","Mau hubungi teman buat sewa lapangan."],
  dava:["earbuds-tws","Aku ingin dengar musik tanpa kabel saat berlari.","Aku perlu hubungi ketua kelompok lari."],
  gilang:["power-bank","Sesi latihan besok panjang sekali.","Mau telepon pemilik gedung olahraga."],
  ilham:["casing","HP-ku jatuh lagi di bangku cadangan.","Aku mau telepon teman yang bawa rompi."],
  bima:["charger-usb-a","Aku mau isi daya mesin penghitung skor.","Perlu telepon Wira soal raket pinjaman."],
  jovan:["usb-c","Kabel HP-ku ketinggalan di lapangan basket.","Aku perlu mengirim jadwal latihan."],
  fadli:["dudukan-hp","Besok harus cari gedung tempat demo olahraga.","Aku ingin unggah video demonstrasi."],
  nisa:["adaptor-otg","Catatan skor pertandingan di flashdisk, Kak.","Aku perlu menghubungi panitia."],
  dinda:["adaptor-otg","Kartu kamera sudah disalin ke flashdisk.","Mau telepon percetakan dekat balai."],
  tegar:["tempered-glass","HP-ku sering kutaruh di pinggir lapangan.","Kak, aku perlu melihat rekaman latihan."],
  galih:["micro-usb","Kabel pengeras suara kelas rusak.","Aku perlu mengirim poster lomba ke grup."],
  rian:["casing","Kak, HP pendataan tim perlu pelindung.","Mau telepon ketua kelas soal daftar pemain."],
  deni:["usb-c","Kak, aku cari kabel buat dibawa ke sekolah.","Aku mau unduh tugas kelompok."],
  hafiz:["micro-usb","Kabel jam latihan kami hilang.","Aku mau menghubungi peminjam peralatan."],
  sinta:["voucher-aplikasi","Kelas kami patungan hadiah buat wali kelas.","Aku mau kirim foto daftar hadir."],
  aisyah:["earphone-kabel","Aku mau merekam dongeng untuk adik-adik.","Perlu telepon Kak Maryam tentang kelas baca."],
  keira:["voucher-gim","Kak, ini untuk hadiah lomba kelas.","Aku perlu kirim foto bunga ke teman sekelas."],
  jodi:["tempered-glass","HP-ku terbentur tiang gawang kemarin.","Aku perlu menghubungi ketua tim."],
  laras:["charger-usb-c","Saya Laras, baru turun dari bus. Besok ada pameran batik.","Saya dari luar kota. Mau mengirim katalog kain ke pembeli."],
  rio:["adaptor-otg","Aku Rio, lagi keliling motret kampung. Mau pindah foto ke HP.","Baru sampai di Kenanga. Mau unduh peta dan cari penginapan."],
};

function expandNeeds(catalog) {
  const items = Object.fromEntries(shelfStock.map(item=>[item.id,item]));
  const sayMoney = value => "Rp" + value.toLocaleString("id-ID");
  for (const [who,[sku,reason,purpose]] of Object.entries(errands)) {
    const previous = Object.values(catalog).filter(n=>n.who===who && !n.byRequest);
    const person = counterResidents.get(who);
    const code = person.portrait ?? (who === "laras" ? 81 : 82);
    const phone = previous.find(n=>n.phone)?.phone ?? "08120000" + (8000+code);
    const number = phone.match(/.{4}/g).join(" ");
    const item = items[sku];
    const tender = [15000,20000,25000,30000,35000,50000,55000,100000].find(n=>n>=item.price);
    catalog["bekal-"+who] = {
      who, product:sku, tender, warranty:!!item.warrantyMonths, cooldown:sku.startsWith("voucher") ? 6 : 18,
      request:reason + " Ada " + item.name + "? Ini " + sayMoney(tender) + ".",
      thanks:item.warrantyMonths ? "Struk garansinya saya simpan. Terima kasih!" : "Pas, ini yang saya perlukan. Terima kasih!",
    };
    const call = /telepon|menelepon|hubungi/i.test(purpose);
    const nominal = code % 2 ? 5 : 10;
    catalog["kabar-"+who] = call ? {
      who, phone, agentPhone:"pulsa", product:"pulsa-"+nominal, cooldown:3, tender:(nominal+5)*1000,
      request:purpose+" Isi pulsa "+sayMoney(nominal*1000)+" ke "+number+", ya. Ini "+sayMoney((nominal+5)*1000)+".",
      thanks:"Sudah masuk. Saya telepon sekarang, ya.",
    } : {
      who, phone, agentPhone:"data", cooldown:6, tender:code%2 ? 25000 : 20000,
      needs:{use:purpose,quota:code%2 ? 5 : 3,days:code%2 ? 14 : 7,budget:code%2 ? 23000 : 15000},
      request:"Tolong carikan paket data buat "+number+". Saya bawa "+sayMoney(code%2 ? 25000 : 20000)+".",
      thanks:"Cukup sampai minggu depan. Makasih!",
    };
    if (!previous.length) {
      const wallet = code%2 ? "dana" : "ovo";
      catalog["ongkos-"+who] = {
        who, phone, wallet, agentPhone:"topup", product:"topup-10000", tender:15000, cooldown:4,
        request:"Buat ongkos pulang, isi "+wallet.toUpperCase()+" Rp10.000 ke "+number+", ya. Ini Rp15.000.",
        thanks:"Sudah masuk. Sekarang bisa pesan ojek.",
      };
    }
  }
  Object.assign(catalog,{
    "kabel-motor":{who:"rafi",product:"usb-c",tender:25000,cooldown:18,request:"Kabel di motor putus dekat setang. Tes kabel USB-C dulu, ya? Ini Rp25.000.",thanks:"Bisa pakai peta sambil isi daya lagi."},
    "paket-foto":{who:"dinda",product:"casing",extra:"tempered-glass",tender:50000,cooldown:24,request:"Mau melindungi depan dan belakang HP. Ambil casing dan tempered glass, ya. Ini Rp50.000.",thanks:"Sekarang lebih tenang waktu motret di lapangan."},
    "paket-musik":{who:"wira",product:"earphone-kabel",extra:"adaptor-otg",tender:55000,cooldown:25,request:"Aku perlu earphone kabel dan adaptor OTG buat salin lagu dari flashdisk. Ini Rp55.000.",thanks:"Lengkap! Tinggal susun daftar lagu."},
    "paket-tim":{who:"farel",product:"voucher-internet",extra:"voucher-gim",tender:40000,cooldown:7,request:"Voucher internet untuk panitia dan voucher gim buat hadiah, ya. Aku bawa Rp40.000.",thanks:"Besok tinggal bawa dua voucher ini ke lapangan."},
    "arah":{who:"bayu",product:"charger-usb-c",alternative:"charger-usb-a",bill:35000,tender:50000,cooldown:22,categoryHint:"Kepala charger",question:"Ujung kabel di sisi kepala charger bentuknya apa?",clue:"Kecil, oval dan bisa dibolak-balik.",request:"Aku bingung pilih kepala charger USB-A atau USB-C. Bawa Rp50.000.",thanks:"USB-C, pas sekali.",alternativeThanks:"Yang ini untuk kabel cadangan saja."},
    "bersama":{who:"dimas",companion:"rafi",product:"charger-usb-a",tender:35000,cooldown:20,request:"Rafi mengantar saya ke sini. Saya cari kepala charger USB-A untuk alat di bengkel. Ini Rp35.000.",thanks:"Pas. Untung Rafi tahu tempatnya!"},
  });
}

// Belanja tidak selalu berakhir dengan struk. Kunci khusus tidak masuk undian produk.
function addEncounters(catalog) {
  for (const [key,who,product,request] of [
    ["tanya-kaca","deni","tempered-glass","Kak, pelindung layar berapa? Aku mau hitung dulu uang jajanku."],
    ["tanya-suara","mira","earbuds-tws","TWS yang di etalase itu harganya berapa? Aku baru membandingkan harga."],
    ["tanya-daya","pak-maman","power-bank","Berapa harga power bank untuk dibawa mancing seharian?"],
    ["tanya-batik","laras","adaptor-otg","Kalau mau lihat katalog dari flashdisk, adaptor di sini berapa?"],
  ]) catalog[key] = {who,product,request,encounter:"price",byRequest:true,minutes:15};
  for (const [key,who,request,reply] of [
    ["rehat","rafi","Lagi sepi orderan. Boleh numpang duduk sebentar?","Lumayan bisa meluruskan kaki. Eh, sudah ada penumpang!"],
    ["sapa","bu-rina","Tadi lewat sini, kok kamu serius sekali. Sudah istirahat?","Nah, sesekali lihat keluar. Bunga di gang sedang bagus."],
    ["pulang","rio","Permisi, aku tersesat. Kalau mau memotret lapangan lewat mana?","Belok kanan di gang sempit, ya? Makasih, sudah kutandai di peta."],
    ["resep","rangga","Aku mampir mau cerita. Kopi kayu manisku akhirnya masuk menu kafe!","Besok mampir, ya. Aku sisihkan satu cangkir buatmu."],
  ]) catalog[key] = {who,request,reply,encounter:"chat",byRequest:true,minutes:15};
  for (const [key,need] of Object.entries(catalog)) {
    if (need.byRequest || need.extra || need.alternative) continue;
    if (["casing","tempered-glass","dudukan-hp","charger-usb-a","earphone-kabel","adaptor-otg"].includes(need.product)) {
      need.bargain = 2000;
    }
    const item = shelfStock.find(p=>p.id===need.product);
    if (!item || (!item.cable && !item.warrantyMonths && !need.bargain)) continue;
    catalog["keluhan-"+key] = {
      who:need.who,product:item.id,byRequest:true,minutes:20,encounter:"complaint",
      request:item.name+" yang kemarin kubeli kurang cocok. Boleh cek struknya dulu?",
      reply:item.warrantyMonths ? "Nomor serinya cocok. Terima kasih sudah bantu mengurus klaim garansinya." :
        "Terima kasih sudah mau mendengarkan. Lain kali kubawa HP-nya supaya bisa dicocokkan dulu.",
    };
  }
}

function marketDay(day, week) {
  const date = (day-1)%30+1;
  const rain = isDrizzling(day,day%2 ? 840 : 960);
  const weekend = (day-1)%7 >= 5;
  const payday = date >= 25 && date <= 27;
  const festive = date >= 28;
  const reputation = week.reputation ?? 50;
  const rival = (day-1)%7===2 && reputation<70;
  const label = [rival && "Promo pesaing",festive && "Raya Kenanga",payday && "Gajian",weekend && "Akhir pekan",rain && "Hujan sore"].filter(Boolean).join(" · ");
  const boost = Number(weekend) + Number(payday)*2 + Number(festive)*3 - Number(rain)*2 +
    Math.trunc((reputation-50)/20) - Number(rival) + Number(week.level===2);
  return {weekend,rain,payday,festive,boost,label:label || "Hari biasa"};
}

// Aliran acak per hari tidak berubah ketika pemain membuka ulang slot yang sama.
function marketRandom(day,seed=0) {
  let state = (day*2654435761 + seed) >>> 0;
  return n => {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  };
}

const schoolChildren = new Set(["dio","caca","tegar","galih","rian","deni","hafiz","sinta","keira","jodi"]);
function shoppingCalendar(day) {
  const weekday = (day-1)%7+1;
  const calendars = new Map();
  return (id,from,until) => {
    if (!visitorInTown(id,day)) return false;
    if (schoolChildren.has(id) && ((weekday<=5 && from<780) || until>1200)) return false;
    if (!calendars.has(id)) {
      const person = counterResidents.get(id);
      const fixed = person.visits.filter(v=>v.days.includes(weekday));
      const blocks = person.guest ? [] : [...fixed,...itinerary(person,day)]
        .filter(v=>!(id==="rafi" && v.where===gang));
      // Sisakan waktu untuk janji pribadi yang bisa dibuat setelah toko dibuka.
      const meeting = privateHours(fixed);
      if (meeting && !person.guest) blocks.push({from:meeting[0],until:meeting[1]});
      calendars.set(id,blocks);
    }
    if (id==="rafi" && weekday===7) return false;
    return !calendars.get(id).some(v=>from < v.until && until > v.from);
  };
}

function spendingLimit(person,day,market,spent) {
  if (person.guest) return 100000;
  const tight = ((day+person.portrait*7)%15)<4;
  const allowance = market.payday || market.festive ? 125000 : tight ? 25000 : 100000;
  return Math.max(12000, allowance - Math.min(40000,spent));
}

function planSales(week,day,lastSale,lastVisit,spent) {
  const rand = marketRandom(day,week.seed);
  const market = marketDay(day,week);
  const free = shoppingCalendar(day);
  const start = week.startedOn + businessWeek.length;
  const weekday = (day-1)%7+1;
  const visits = [];
  const used = new Set();
  const count = Math.max(4,Math.min(12,6+rand(4)+market.boost));
  // Satu jam khusus untuk cerita Rafi. Kunjungan lainnya bergeser tiap hari.
  const stop = weekday<=5 && day-start<3 ? 1020 : 970+rand(21)*5;
  const times = [isDrizzling(day,stop) ? 1010 : stop,1175+rand(8)*5,1275+rand(6)*5];
  const options = [];
  for (let from = 420; from <= 1320; from+=5) {
    if (!isDrizzling(day,from) && times.every(t=>Math.abs(t-from)>=65)) options.push(from);
  }
  while (options.length && times.length < count+2) {
    const t = options[rand(options.length)];
    times.push(t);
    for (let i=options.length-1;i>=0;i--) if (Math.abs(options[i]-t)<65) options.splice(i,1);
  }
  const limits = new Map([...counterResidents.values()].map(r=>[r.id,spendingLimit(r,day,market,spent.get(r.id)??0)]));
  for (const from of times) {
    if (visits.length===count) break;
    const choices = [];
    for (const key of needKeys) {
      const need = counterNeeds[key];
      const {who,companion,extra} = need;
      if (used.has(who) || used.has(companion) || (need.days && !need.days.includes(weekday))) continue;
      const order = independentOrder(day,from,key);
      if (order.until>latestHour || !free(who,from,order.until) || (companion && !free(companion,from,order.until))) continue;
      if (who==="rafi" && from!==1020 && weekday<=5 && day-start<3) continue;
      if (who==="dimas" && day===start+1) continue;
      if (companion && (weekday!==6 || day===start)) continue;
      const intro = who==="rafi" && from===1020 && weekday<=5 && day-start<3;
      const firstCatalog = day===start && key==="katalog";
      if (!intro && !firstCatalog && need.tender>limits.get(who)) continue;
      if ([need.product ?? need.agentPhone,extra].some(item=>item && day-(lastSale.get(who+":"+item)??-100)<need.cooldown)) continue;
      const kind = need.agentPhone ?? need.product;
      const repeated = visits.filter(other=>(other.agentPhone??other.product)===kind).length;
      let score = rand(1000) - repeated*190;
      if (lastVisit.has(who)) score -= Math.max(0,5-(day-lastVisit.get(who)))*90;
      if (["nara","rafi","bu-tatik"].includes(who)) score += 95;
      if (market.festive && (extra || kind.startsWith("voucher"))) score += 150;
      if (market.payday && need.tender>=50000) score += 120;
      if (need.extra || need.alternative) score += 100;
      if (companion) score += 380;
      if (intro || firstCatalog) score += 3000;
      choices.push({score,order});
    }
    choices.sort((a,b)=>b.score-a.score);
    const order = choices[0]?.order;
    if (!order) continue;
    visits.push(order);
    used.add(order.who);
    if (order.companion) used.add(order.companion);
  }
  return visits.sort((a,b)=>a.from-b.from);
}

function planEncounters(week,day,receipts,orders) {
  const free = shoppingCalendar(day);
  const rand = marketRandom(day+307,week.seed);
  const pool = ["rehat","sapa","pulang","resep","tanya-kaca","tanya-daya","tanya-suara","tanya-batik"];
  for (const receipt of receipts.slice(-16)) {
    const visit = readIndependentId(receipt.customer);
    if (visit?.day===day-1 && counterNeeds["keluhan-"+visit.key] && rand(4)===0) pool.unshift("keluhan-"+visit.key);
  }
  const max = 1 + rand(2);
  const before = orders.length;
  while (pool.length && orders.length < before+max) {
    const key = pool.splice(pool[0].startsWith("keluhan-") ? 0 : rand(pool.length),1)[0];
    const need = counterNeeds[key];
    if (orders.some(o=>o.who===need.who || o.companion===need.who)) continue;
    for (let attempt=0;attempt<50;attempt++) {
      const from = 440+rand(158)*5;
      const order = independentOrder(day,from,key);
      if (!isDrizzling(day,from) && free(order.who,from,order.until) &&
          !orders.some(o=>from<o.until+5 && order.until+5>o.from)) {
        orders.push(order);
        break;
      }
    }
  }
  orders.sort((a,b)=>a.from-b.from);
}
