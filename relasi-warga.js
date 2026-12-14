const romanceRoutes = {
  "mas-fikri": {
    start: "Mas, kapan-kapan minum teh berdua? Aku ingin kenal Mas lebih dekat.",
    welcome: "Mau. Saya biasanya duduk sebentar di warung habis kerja. Senang kalau kamu ikut.",
    followUp: "Aku masih kepikiran obrolan kita waktu itu, Mas.",
    answer: "Saya juga. Sampai tehnya dingin pun rasanya belum mau pulang.",
  },
  arman: {
    start: "Kalau sudah senggang, mau jalan bareng? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Sore dekat lapangan biasanya adem. Kita bisa muter sekali kalau kamu sempat.",
    followUp: "Aku suka ngobrol sama kamu kalau sudah santai begini.",
    answer: "Saya juga. Biasanya saya langsung pulang. Belakangan saya suka berharap ketemu kamu dulu.",
  },
  dimas: {
    start: "Dimas, aku ingin kenal kamu lebih dekat. Kamu mau?",
    welcome: "Mau. Selama ini saya lebih sering cerita soal sambungan daripada soal diri sendiri. Boleh mulai pelan-pelan?",
    followUp: "Aku masih penasaran soal Dimas di luar jam kerja.",
    answer: "Kalau pulang sore, saya suka jalan memutar lewat gang. Lain kali temani saya, ya?",
  },
  bayu: {
    start: "Bayu, boleh aku mampir suatu saat cuma buat ketemu kamu?",
    welcome: "Boleh. Saya juga beberapa kali mau mampir ke konter. Bingung cari alasan kalau lampunya baik-baik saja.",
    followUp: "Bayu, aku senang kamu sudah berani mampir tanpa alasan.",
    answer: "Saya masih suka gugup. Tapi begitu kamu sapa, rasanya lega.",
  },
  rangga: {
    start: "Rangga, kapan-kapan ngopi berdua? Aku mau lebih kenal kamu.",
    welcome: "Mau. Pas aku libur, ya. Aku ingin bisa duduk sampai kopinya habis.",
    followUp: "Aku suka kalau kamu ikut duduk dan cerita soal harimu.",
    answer: "Aku juga. Sudah seharian dengar orang pesan kopi, tapi ceritamu yang paling aku tunggu.",
  },
  yusuf: {
    start: "Yusuf, aku ingin kenal kamu lebih dekat. Mau ngobrol berdua nanti?",
    welcome: "Boleh. Aku sering buru-buru habis belanja. Kali ini aku bisa sisakan waktu buat kamu.",
    followUp: "Aku senang setiap kali kita ketemu di luar kesibukan.",
    answer: "Aku juga. Tadi sudah beli dua minuman. Yang satu buat kamu kalau mau.",
  },
  "pak-tono": {
    start: "Pak Tono, kalau ada waktu, saya ingin kenal Bapak lebih dekat. Boleh?",
    welcome: "Boleh. Biasanya saya minum teh setelah barang di pasar habis. Kalau mau, kita bisa duduk berdua.",
    followUp: "Pak, saya betah dengar cerita Bapak soal kebun.",
    answer: "Nanti saya ajak lihat sendiri, kalau kamu mau. Ada pohon yang saya tanam waktu pertama pindah ke sini.",
  },
  wira: {
    start: "Wira, kapan-kapan mau duduk berdua? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Kita cari pagi yang longgar. Biasanya kopi pagiku habis di jalan.",
    followUp: "Kalau sama kamu, aku jadi mau berangkat lebih pagi.",
    answer: "Aku juga. Besok aku bisa sengaja datang sedikit lebih awal kalau kamu ada waktu.",
  },
  farel: {
    start: "Farel, aku senang lihat kamu main. Aku juga ingin kenal kamu lebih dekat.",
    welcome: "Aku mau. Habis pertandingan biasanya aku duduk di dekat pagar. Kalau kamu masih di sana, temani aku, ya.",
    followUp: "Aku suka ngobrol sama kamu setelah lapangannya mulai sepi.",
    answer: "Aku juga. Pas peluit akhir bunyi, aku suka langsung cari kamu di dekat pagar.",
  },
  reza: {
    start: "Reza, mau jajan roti bareng suatu saat? Aku ingin ngobrol berdua sama kamu.",
    welcome: "Mau. Aku pernah lihat roti menteganya tinggal satu dan kepikiran enaknya dibagi denganmu.",
    followUp: "Lain kali rotinya bagi dua lagi, ya.",
    answer: "Boleh. Tapi kamu yang pilih kali ini. Aku ingin tahu mana yang paling kamu suka.",
  },
  dava: {
    start: "Dava, mau temani aku jalan santai? Aku ingin kenal kamu lebih dekat.",
    welcome: "Mau. Lewat rute putaranku juga bisa. Kalau bareng kamu, aku bisa jalan pelan.",
    followUp: "Aku masih ingin lihat bagian gang yang pernah kamu ceritakan.",
    answer: "Ayo nanti. Ada bagian yang paling bagus kena matahari pagi. Aku mau lihat itu bareng kamu.",
  },
  gilang: {
    start: "Setelah selesai urus acara, mau ngobrol berdua? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Kalau tugasku sudah beres, aku cari kamu dulu sebelum pulang.",
    followUp: "Aku senang waktu kamu sempat menyisihkan waktu buat aku.",
    answer: "Aku juga. Kemarin sudah siap pulang, tapi malah senang waktu kamu bilang masih mau ngobrol.",
  },
  ilham: {
    start: "Ilham, kapan-kapan mau jalan berdua? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Biasanya aku pulang bareng Farel, tapi aku bisa bilang dulu kalau kita mau jalan.",
    followUp: "Aku suka kalau kamu cerita soal mainmu hari ini.",
    answer: "Serius? Aku sempat mau cerita dari tadi, cuma takut kamu bosan dengar soal pertandingan lagi.",
  },
  bima: {
    start: "Bima, mau ketemu berdua di luar latihan? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Kalau di luar latihan, aku bisa dengar ceritamu tanpa disela orang minta pinjam raket.",
    followUp: "Aku masih ingat kamu nawarin raket bergagang biru waktu itu.",
    answer: "Aku masih simpan. Kalau kamu mau main, nanti kita bisa latihan berdua.",
  },
  jovan: {
    start: "Jovan, aku ingin lebih kenal kamu. Mau ngobrol berdua kapan-kapan?",
    welcome: "Mau. Biasanya sehabis latihan aku masih duduk di bangku pinggir lapangan. Kamu boleh duduk sebelahku.",
    followUp: "Aku suka duduk di pinggir lapangan sama kamu setelah semuanya pulang.",
    answer: "Aku juga. Sekarang kalau dapat bangku kosong, aku suka sisakan tempat di sebelahku.",
  },
  fadli: {
    start: "Fadli, kalau semua sudah beres, aku ingin ngobrol berdua. Mau?",
    welcome: "Mau. Aku bisa titip meja ke Gilang. Rasanya sudah lama aku ingin ajak kamu ngobrol lebih lama.",
    followUp: "Aku senang kita bisa ngobrol santai begini, Fadli.",
    answer: "Aku juga. Kalau bareng kamu, aku bisa duduk sebentar tanpa langsung mikirin apa yang harus diberesin.",
  },
  tania: {
    start: "Tania, mau nonton berdua kapan-kapan? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Aku penasaran film apa yang bakal kamu pilih kalau kita cuma perlu cocokkan jadwal berdua.",
    followUp: "Kalau nonton bareng, aku mau dengar komentarmu setelah filmnya habis.",
    answer: "Boleh. Tapi kasih aku waktu lihat kreditnya sampai akhir. Aku suka duduk sebentar sebelum lampunya nyala.",
  },
  riris: {
    start: "Riris, mau temani aku keliling plaza suatu saat? Aku ingin kenal kamu lebih dekat.",
    welcome: "Mau. Ada bangku di ujung koridor yang biasanya sepi. Kita bisa duduk di situ kalau capek jalan.",
    followUp: "Aku suka caramu ingat barang-barang kecil yang pernah aku tunjuk.",
    answer: "Aku jadi sering ingat kamu kalau lewat toko kado. Kemarin ada gantungan lucu, kupikir kamu bakal berhenti buat lihat.",
  },
  selina: {
    start: "Selina, kapan-kapan mau jalan berdua? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Kali ini aku pengin keliling tanpa daftar belanja. Biar kita bisa berhenti sesuka hati.",
    followUp: "Aku penasaran, kalau pilih hadiah buat diri sendiri, kamu mau apa?",
    answer: "Mungkin buku catatan kecil. Aku suka tulis hal-hal baik yang terjadi hari itu. Hari ini aku sudah tahu mau tulis apa.",
  },
  maryam: {
    start: "Maryam, mau ngobrol berdua setelah acara baca? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Nanti setelah bukunya dibereskan, kita bisa duduk sebentar. Aku ingin dengar kamu lagi suka baca apa.",
    followUp: "Aku masih ingat buku yang kamu ceritakan waktu itu.",
    answer: "Aku senang kamu ingat. Kalau mau pinjam, aku masih simpan di rumah. Ada halaman yang pengin kubahas sama kamu.",
  },
  rania: {
    start: "Rania, aku mau kenal kamu lebih dekat. Kapan-kapan jalan berdua, yuk?",
    welcome: "Mau. Aku ingin mampir lihat bunga tanpa harus mikirin dekorasi. Seru kayaknya kalau kamu ikut.",
    followUp: "Kalau buat dirimu sendiri, kamu masih pilih bunga ungu muda?",
    answer: "Mungkin kuning kali ini. Warnanya bikin aku ingat sore waktu kita ngobrol lama.",
  },
  vina: {
    start: "Vina, mau ketemu setelah giliranmu selesai? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Kalau sudah selesai hitung kas, aku biasanya beli minum dulu. Kamu mau ikut?",
    followUp: "Aku senang kita bisa ngobrol tanpa buru-buru di kasir.",
    answer: "Aku juga. Tadi antreannya panjang dan aku malah menghitung berapa lama lagi sampai bisa ketemu kamu.",
  },
  mira: {
    start: "Mira, kapan-kapan mau duduk di meja dekat jendela sama aku? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Kalau mejanya kosong, aku pilih kursi yang menghadap kamu. Jalanannya sudah sering aku lihat.",
    followUp: "Kalau ada waktu, aku mau duduk berdua di dekat jendela lagi.",
    answer: "Aku juga. Kemarin hujan turun dan aku baru sadar kita sudah ngobrol sampai jalanannya basah.",
  },
  hana: {
    start: "Hana, kalau sudah selesai jaga kios, mau jalan berdua? Aku ingin lebih kenal kamu.",
    welcome: "Mau. Kalau lagi banyak rangkaian aku suka pulang agak siang. Aku kabari kalau sudah selesai, ya.",
    followUp: "Aku masih ingat rangkaian anyelir yang kamu buat waktu itu.",
    answer: "Serius? Sebelum tadi buka kios, aku sempat pilih satu tangkai yang kupikir bakal kamu suka.",
  },
  salsa: {
    start: "Salsa, setelah toko tutup, mau ngobrol berdua? Aku ingin lebih dekat sama kamu.",
    welcome: "Mau. Kita bisa duduk di luar kalau udaranya enak. Aku sisakan sepotong roti buat dibagi.",
    followUp: "Aku suka aroma roti hangat tiap lewat sini. Jadi ingat kamu.",
    answer: "Tadi pas angkat loyang terakhir, aku juga langsung lihat ke pintu. Kupikir mungkin kamu lewat.",
  },
  nara: {
    start: "Kalau kamu mau, aku ingin kita lebih dekat.",
    welcome: "Aku juga mau. Nanti cari waktu jalan berdua, ya.",
    followUp: "Aku senang tiap kali kita sempat ngobrol berdua.",
    answer: "Aku juga. Sejak kenal kamu, aku jadi punya alasan lain buat mampir ke lapangan.",
  },
};

function romanceLevel(id) {
  return Object.hasOwn(romanceRoutes, id) ? giftProgress.residents[id].romanceUnits / 2 : 0;
}

function relationshipScore(value) {
  return `${value.toLocaleString("id-ID")} / 5`;
}

function describeRelationship(id) {
  const friendship = `Keakraban ${relationshipScore(recipientAffinity(id))}`;
  return Object.hasOwn(romanceRoutes, id)
    ? `${friendship} · Romansa ${relationshipScore(romanceLevel(id))}` : friendship;
}

function relationshipEffect(metric, delta) {
  const amount = delta ? `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")}` : "tetap";
  return { metric, delta, amount };
}

function changeFriendship(id, delta) {
  const before = recipientAffinity(id);
  const fromStory = id === "nara" ? naraStoryAffinity() : 0;
  const next = Math.max(fromStory, Math.min(5, before + delta));
  if (next !== before) giftProgress.residents[id].affinityUnits = (next - fromStory) * 2;
  return relationshipEffect("Keakraban", next - before);
}

function changeRomance(id, delta) {
  const before = romanceLevel(id);
  const next = Math.max(0, Math.min(5, before + delta));
  giftProgress.residents[id].romanceUnits = next * 2;
  return relationshipEffect("Romansa", next - before);
}

function answerSmallTalk(id, line) {
  const relationship = giftProgress.residents[id];
  const response = { line, expression: "bright" };
  if (relationship.chatDay === gameClock.day) return response;
  relationship.chatDay = gameClock.day;
  const effect = changeFriendship(id, .5);
  saveShift();
  return { ...response, effect };
}

function romanceChoice(id) {
  const route = romanceRoutes[id];
  const progress = giftProgress.residents[id];
  const level = romanceLevel(id);
  if (!route || recipientAffinity(id) < 2 || level >= 5 || progress.romanceDay === gameClock.day) return null;
  return {
    label: level ? route.followUp : route.start,
    action: () => {
      progress.romanceDay = gameClock.day;
      const effect = changeRomance(id, level ? .5 : 1);
      saveShift();
      return { line: level ? route.answer : route.welcome, expression: "bright", effect };
    },
  };
}
