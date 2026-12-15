// Ucapan singkat di jalan dan lanjutan percakapan memakai ingatan yang sama.
const streetNews = {
  "nara-pulsa": ["Melatinya kebagian!", "Pulsanya pas sekali. Aku sempat telepon pemasok sebelum melatinya habis.",
    "Melatinya buat siapa?", "Buat Nenek. Aku sisihkan satu tangkai tiap kali ada kiriman. Nanti kutaruh di dekat radionya."],
  "rafi-data": ["Paketnya pas!", "Berkat paket yang kamu pilih, petaku jalan terus sampai pesanan terakhir.",
    "Dapat rute baru?", "Iya, lewat belakang pasar. Kalau sore ada penjual kue pancong di sana. Wangi kelapanya bikin salah belok!"],
  "bu-tatik-kabel": ["Kabelnya cocok!", "Kabel yang kita tes di konter sudah Ibu pakai di warung.",
    "Sekarang gampang ngecasnya, Bu?", "Iya. Ibu jepit ujung kabelnya di dekat laci. Nggak perlu merangkak ke bawah meja lagi."],
  pulsa: ["Pulsanya sudah masuk!", "Makasih sudah bantu isi pulsa. Akhirnya bisa menelepon lagi.",
    "Sempat tersambung?", "Iya, sekali panggil langsung diangkat. Untung tadi sempat ke konter."],
  data: ["Internetnya lancar!", "Paket yang kamu pilih lancar sekali.",
    "Kuotanya cukup?", "Masih banyak. Ternyata nggak perlu ambil yang paling mahal, ya."],
  topup: ["Saldonya sudah masuk!", "Tadi langsung bisa bayar pakai saldo dari kontermu.",
    "Pembayarannya lancar?", "Sekali pindai langsung beres. Padahal sudah siap bongkar tas cari uang kecil."],
  kabel: ["Kabelnya pas!", "Kabel dari kontermu sudah dicoba. Pas sekali.",
    "Sambungannya aman?", "Aman. Nggak perlu lagi diganjal buku supaya tetap ngecas."],
  "nara-voucher-gim": ["Kadonya sukses!", "Keponakanku langsung tahu isi amplopnya begitu lihat logo kontermu.",
    "Sempat baca kartunya?", "Baca, kok. Malah kartunya dipajang di meja. Katanya gambar bungaku mirip monster di gimnya."],
  "bu-tatik-charger": ["Nggak rebutan lagi!", "Sejak beli kepala charger itu, di warung ada dua tempat ngecas.",
    "Masih sering ada yang numpang, Bu?", "Sering. Ada yang HP-nya sudah penuh, tapi pura-pura nunggu biar bisa ikut ngobrol."],
  "voucher-gim": ["Kodenya masuk!", "Voucher gim dari kontermu sudah ditukar.",
    "Langsung dibelanjakan?", "Masih disimpan. Besok katanya ada kostum baru. Semoga bukan cuma beda warna."],
  "voucher-aplikasi": ["Vouchernya kepakai!", "Saldo dari voucher itu akhirnya kepakai buat beli aplikasi.",
    "Beli aplikasi apa?", "Buat belajar bahasa. Baru pelajaran pertama sudah disuruh pesan tiga cangkir kopi."],
  "voucher-internet": ["Sudah bisa online!", "Voucher internetnya langsung aktif. Sempat buat panggilan video juga.",
    "Gambarnya lancar?", "Jelas banget. Sampai ketahuan kalau belum beres-beres rumah."],
  charger: ["Ngecasnya lancar!", "Kepala charger dari kontermu cocok dengan kabel di rumah.",
    "Sudah dicoba?", "Sudah. Sekarang bisa berangkat pagi dengan baterai penuh."],
  "adaptor-otg": ["Fotonya selamat!", "Pakai adaptor dari kontermu, akhirnya foto lama bisa dipindah ke HP.",
    "Ada foto apa?", "Foto lomba tujuh belasan. Ternyata dulu ada yang ikut balap karung pakai helm!"],
  "tempered-glass": ["Mulus, lho!", "Pelindung layar dari kontermu akhirnya terpasang.",
    "Ada gelembungnya?", "Satu di pojok. Ternyata cuma titik di gambar latar HP."],
  casing: ["Casing-nya pas!", "Sejak pakai casing baru, HP-ku gampang dicari.",
    "Karena warnanya?", "Iya. Dari ujung gang pun kelihatan kalau ketinggalan di bangku."],
  audio: ["Suaranya jernih!", "Tadi coba dengar lagu lama pakai earphone dari kontermu.",
    "Lagunya masih enak?", "Iya. Baru sadar ada yang ketawa kecil di akhir rekaman."],
  "dudukan-hp": ["Dudukannya mantap!", "Dudukan HP dari kontermu berguna banget di dapur.",
    "Buat lihat resep?", "Iya, biasanya HP disandarkan ke stoples. Begitu butuh gula, videonya ikut tumbang."],
  "power-bank": ["Power bank-nya kepakai!", "Power bank yang kamu tes itu langsung kepakai.",
    "Struk garansinya masih ada?", "Masih. Nomor serinya juga sudah difoto, jadi aman kalau kertasnya pudar."],
  bunga: ["Bunganya sudah dipajang!", "Bunga darimu sekarang ada di meja dekat jendela.",
    "Sudah ketemu vas yang pas?", "Akhirnya pakai botol sirup bekas. Pas kena matahari, bayangannya cantik sekali."],
  roti: ["Rotinya enak!", "Roti pemberianmu jadi teman minum teh.",
    "Sempat dinikmati selagi hangat?", "Iya. Niatnya cuma satu gigitan, tahu-tahu tinggal bungkusnya."],
};

const newsCategories = {
  "usb-c": "kabel", "micro-usb": "kabel",
  "charger-usb-a": "charger", "charger-usb-c": "charger",
  "earphone-kabel": "audio", "earbuds-tws": "audio",
};

function rememberPurchase(order, product) {
  const id = order.portrait ?? order.id;
  const record = giftProgress.residents[id];
  if (!record) return;
  const kind = newsCategories[product.id] ?? (product.category === "aksesori" ? product.id : product.category);
  const key = Object.hasOwn(streetNews, id + "-" + kind) ? id + "-" + kind : kind;
  if (Object.hasOwn(streetNews, key)) record.news = { key, day: gameClock.day, readyAt: 0 };
}

function recentNews(id) {
  const news = giftProgress.residents[id].news;
  if (!news || news.day > gameClock.day || news.day < gameClock.day - 1) return null;
  if (news.day === gameClock.day && gameClock.minutes < news.readyAt) return null;
  if (isCandidate(id) && (loveRecord(id).issue || loveRecord(id).pauseUntil > gameClock.day)) return null;
  return streetNews[news.key];
}

function discussNews(id, reply) {
  const record = giftProgress.residents[id];
  record.news = null;
  const result = answerSmallTalk(id, reply);
  if (!result.effect) saveShift();
  return result;
}

function passingGreeting(id, visit) {
  const { day, minutes } = gameClock;
  const record = giftProgress.residents[id];
  const bond = isCandidate(id) && loveRecord(id);
  if (bond && bond.pauseUntil > day) return "";
  if (bond?.issue) return "Bisa bicara sebentar?";
  if (visit.social === "date") return "Aku di sini!";
  if (visit.social === "visit") return "Ada waktu sebentar?";
  if (id === "rafi" && counterRun.rafiMissedOn === day - 1) return "Kemarin kok tutup?";
  if (visit.counterStop) return id === "rafi" && counterRun.rafiMissedOn === day ? "Yah, sudah tutup…" : "Konternya buka?";
  if (bond && eveningMemory(id)) return bond.evening.day === day - 1 ? "Masih ingat semalam?" : "Sampai besok, ya!";
  const news = recentNews(id);
  if (news) return news[0];
  if (giftProgress.social.partner === id) return minutes < 660 ? "Sudah sarapan, sayang?" : "Hei, aku kangen!";
  if (record.chatDay === day) return "";
  if (record.counterMemory && record.counterDay === day - 1) return counterRecalls[record.counterMemory];
  const name = names[player.character];
  if (recipientAffinity(id) >= 2) return minutes < 660 ? `Pagi, ${name}!` :
    minutes < 960 ? `Sudah makan, ${name}?` : `Sini, ${name}!`;
  const local = {
    "pak-harun": "Masih sepi, ya?", "bu-ratmi": "Lihat, sudah mekar!",
    "pak-hendra": "Hati-hati di jalan!", "bu-tatik": "Mampir makan dulu?",
    "mas-iwan": "Cilok hangat!", salsa: "Roti baru matang!", rangga: "Mau ngopi?",
    yusuf: "Cari barang apa?", gilang: "Mau ikut latihan?", "pak-seno": "Sayur segar!",
  };
  if (local[id] && (day + counterResidents.get(id).portrait) % 3) return local[id];
  if (minutes < 660) return "Selamat pagi!";
  if (minutes < 900) return "Sudah makan siang?";
  if (minutes < 1080) return "Jalan sore, ya?";
  return "Selamat malam!";
}
