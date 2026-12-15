// Urutan dalam lembar potret mengikuti gambar asli. 0 di kiri, 1 di kanan.
// Sepasang teks dalam satu langkah mengikuti pilihan pemain di titik cabang.
const streetMoments = {
  bayu: {
    label: "Bayu, selang di depan kost itu bocor, ya?",
    askAt: 1,
    answers: ["Kerannya biar kututup!", "Arahkan ke pot bunga dulu!"],
    beats: [
      ["bayu1", 0, "Iya. Saya cuma mau nyiram satu pot sambil nunggu teman lari. Sambungannya malah copot."],
      ["bayu1", 1, "Waduh! Yang kesiram malah saya. Tolong sebentar, bisa?"],
      ["bayu2", 0, ["Sudah berhenti. Terima kasih. Kaus sama kemeja saya sampai bisa diperas begini.",
        "Potnya sudah penuh! Nah, kerannya sudah saya tutup. Untung jemuran sebelah selamat."]],
      ["bayu2", 1, "Biasanya orang panggil saya kalau ada yang bocor. Kali ini tolong rahasiakan siapa pelakunya, ya."],
    ],
    recall: ["Kerannya sudah saya cek dua kali. Tadi kamu sigap sekali menutupnya.",
      "Saya masih kepikiran pot yang kita siram. Untung ada lubang di bawahnya."],
  },
  rangga: {
    label: "Rangga, awas gelas di ujung meja!",
    askAt: 0,
    answers: ["Ini tisu. Kopinya panas, nggak?", "Wah, motif kaus baru dari kafe?"],
    beats: [
      ["rangga1", 0, "Aduh! Baru kulepas celemek sebentar… kopi satu gelas pindah semua ke kaus."],
      ["rangga1", 1, ["Makasih. Untung es kopi. Es batunya malah masuk saku.",
        "Edisi terbatas. Satu-satunya kaus yang aromanya bisa kamu pesan juga."]],
      ["rangga2", 0, "Eh, jangan injak yang itu. Masih ada es batu di dekat sepatumu."],
      ["rangga2", 1, ["Nodanya mirip pulau kecil, ya? Makasih sudah nanyain aku duluan. Gelasnya bisa menunggu.",
        "Kalau kucuci, motifnya hilang. Tapi namanya kusimpan buat menu baru. Kopi Ujung Meja."]],
    ],
    recall: ["Tisu yang waktu itu kamu kasih masih kusimpan satu di saku. Buat jaga-jaga.",
      "Kopi Ujung Meja… makin dipikir, makin cocok buat nama menu, ya?"],
  },
};

function streetMomentFor(id, visit) {
  const story = streetMoments[id];
  if (!story || !visit.moment || visit.social || visit.counterStop || loveRecord(id).issue) return {};
  if (id === "bayu" && (!canCourt(id) || romanceLevel(id) < 3)) return {};
  const record = giftProgress.residents[id];
  if (record.momentDay === gameClock.day) return { recall: story.recall[record.momentChoice] };
  return { moment: story };
}

function finishStreetMoment(id, choice, line) {
  const record = giftProgress.residents[id];
  record.momentDay = gameClock.day;
  record.momentChoice = choice;
  // Berbagi batas keakraban harian dengan obrolan biasa.
  const result = answerSmallTalk(id, line);
  if (!result.effect) saveShift();
  return result;
}

// Undangan malam terpisah dari jadwal jalan dan ingatan obrolan di luar.
const eveningStories = {
  bayu: {
    invitation: "Baru selesai lari. Boleh mampir ke kost? Saya bawa lagu yang dulu kita dengar di warung.",
    greeting: "Tadi saya hampir bilang mau cek lampu. Padahal saya cuma kangen. Masih mau dengar lagunya?",
    label: "Mau. Duduk dekat aku, ya.",
    askAt: 0,
    music: "assets/cerita/bayu/sebelah.mp3",
    answers: ["Boleh aku bersandar di bahumu?", "Ceritakan kenapa kamu suka lagu ini."],
    beats: [
      ["bayu3", 0, "Nah, ini lagunya. Ingat petikan gitar yang dulu kamu tirukan pakai sendok di warung?"],
      ["bayu3", 1, ["Sini. Eh, dingin juga anginnya. Sebentar, saya pakai kemeja dulu. Jangan jauh-jauh, ya.",
        "Waktu di warung, kamu ikut nyanyi pelan sekali. Sekarang kalau lagunya diputar, yang saya tunggu malah suaramu."]],
    ],
    // Jalur bersandar saja yang berlanjut. Pemain bisa memilih berhenti di tiap langkah.
    encore: [
      {
        art:"lagu", line:"Tadinya saya mau pasangin earphone ini. Tapi dari tadi mata saya malah ke bibirmu. Boleh saya cium kamu?",
        yes:"Boleh. Pelan-pelan, ya.", no:"Aku mau dipeluk saja.",
        reply:"Sini, bersandar lagi. Kalau saya ikut nyanyi, jangan ketawa, ya.",
      },
      {
        art:"kecup", line:"Tanganmu dingin… Sini. Kalau kamu usap pipi saya begitu, saya ingin lebih dekat lagi.",
        yes:"Cium aku lagi. Matikan lampunya, ya.", no:"Sampai di sini dulu, ya.",
        reply:"Iya. Sini, bahu saya masih kosong. Kita dengar lagunya sampai habis.",
      },
      {
        art:"tatap", lightsOff:true,
        line:"Tunggu… Rambut saya basah, jatuh terus ke mata. Padahal saya mau lihat senyummu.",
        yes:"Sini, biar aku usap rambutmu.", no:"Genggam tanganku saja.",
        outcome:4, alternate:"genggam", alternateOutcome:3,
      },
      {
        art:"usap", line:"Mm… Sebentar lagi, ya. Saya suka waktu jarimu menyusuri rambut saya begini.",
        next:"Genggam tangannya",
      },
      {
        art:"genggam", line:"Seharian pegang kabel sekecil apa pun, tangan saya tenang. Sekarang malah gemetar. Kerasa, ya?",
        next:"Bersandar lebih dekat",
      },
      {
        art:"temaram", line:"Lagunya sudah habis dari tadi. Yang kamu dengar itu… jantung saya. Masih berdebar begini gara-gara kamu.",
      },
    ],
    recall: ["Bahu saya masih kosong kalau nanti kamu ingin mendengarkan lagu lagi.",
      "Pagi ini lagunya diputar di warung. Saya ikut nyanyi bagianmu.",
      "Tadi di warung, sendok saya ikut mengetuk meja lagi. Begitu gitarnya masuk, saya ingat bisikanmu waktu lampunya padam.",
      "Pagi ini tangan saya sudah nggak gemetar. Tapi kalau kamu genggam lagi, saya nggak janji.",
      "Baru pakai helm, rambut saya sudah berantakan lagi. Jadi kangen tanganmu yang merapikannya semalam."],
  },
  yusuf: {
    invitation: "Boleh ke kost malam ini? Ada sesuatu yang dari tadi kusimpan di saku seragam.",
    greeting: "Aku sudah latihan ngomong sepanjang jalan. Sekarang malah lupa kalimat pertama. Boleh aku duduk di sini?",
    label: "Sini, aku mau dengar.",
    askAt: 1,
    answers: ["Bacakan pelan-pelan, ya.", "Boleh kusimpan dan kubaca besok pagi?"],
    beats: [
      ["yusuf1", 0, "Aku tulis di belakang struk belanja. Jangan ketawa kalau ada harga sabun di baliknya."],
      ["yusuf1", 1, "Isinya daftar hal kecil yang bikin aku jatuh hati sama kamu. Mau tahu yang pertama?"],
      ["yusuf2", 0, ["Sebentar, aku gugup sampai meremas ujung kaus. Yang pertama… kamu selalu menunggu aku selesai bicara.",
        "Boleh. Aku selipkan di dekat bantalmu. Rasanya besok aku yang bakal bangun duluan, nunggu balasanmu."]],
      ["yusuf2", 1, ["Tuh, kamu melakukannya lagi. Rasanya aku bisa cerita apa saja kalau kita berdua begini.",
        "Satu bocoran saja. Yang terakhir kutulis tadi, waktu kamu bilang mau menemuiku."]],
    ],
    recall: ["Nomor dua di daftar itu caramu tersenyum waktu aku mulai salah tingkah.",
      "Sudah baca surat kecilku? Aku baru sadar ada satu hal lagi yang ingin kutambahkan."],
  },
  gilang: {
    invitation: "Hari ini aku sudah ketemu banyak orang. Sekarang aku cuma pengin ketemu kamu. Boleh mampir ke kost?",
    greeting: "Di lapangan aku bisa ngomong di depan semua orang. Giliran berdua begini malah deg-degan. Mau temani aku sebentar?",
    label: "Iya. Malam ini kita santai saja.",
    askAt: 2,
    answers: ["Sini, peluk aku sebentar.", "Pegang tanganku saja, ya."],
    fadeAt: 6,
    beats: [
      ["gilang1-mulainakalmelepas", 0, "Kemejaku basah kena gerimis. Boleh kutaruh di sandaran kursi?"],
      ["gilang1-mulainakalmelepas", 1, "Tahu nggak, biasanya aku sengaja lewat depan konter sehabis latihan. Padahal jalan pulangku lebih dekat lewat pos."],
      ["gilang2", 0, "Aku selalu berharap kamu masih di sana. Sekarang aku di sini… boleh lebih dekat?"],
      ["gilang2", 1, ["Sini. Kalau kamu dengar jantungku, pura-pura nggak dengar, ya.",
        "Boleh. Aku senang kamu bilang apa yang bikin kamu nyaman."]],
      ["gilang3", 0, "Eh, tunggu dulu. Ada sesuatu di bawah meja. Foto kita waktu di taman!"],
      ["gilang3", 1, ["Lihat, di foto ini aku masih kaku banget. Sekarang malah nggak mau lepas dari pelukanmu.",
        "Di sini tangan kita juga hampir bersentuhan. Waktu itu aku nggak berani bilang pengin menggenggamnya."]],
      ["gilang1-selesailegamemakai", 1, "Kemejaku sudah kering. Kok bisa, ya, tahu-tahu sudah waktunya pulang?"],
      ["gilang1-selesailegamemakai", 0, ["Besok kalau aku lewat konter, aku boleh mampir minta satu pelukan lagi?",
        "Makasih sudah genggam tanganku. Besok jalan berdua ke taman lagi, yuk."]],
    ],
    recall: ["Tadi aku lewat pos. Rasanya pengin putar balik ke konter buat menagih pelukan.",
      "Aku lewat taman tadi. Bangku tempat kita foto masih kosong. Jadi ingat tanganmu di tanganku."],
  },
};

const eveningStart = 19 * 60 + 30;

function eveningInvitation(id) {
  const { partner, date, visit } = giftProgress.social;
  if (!eveningStories[id] || partner !== id || !canCourt(id) || romanceLevel(id) !== 5) return null;
  if (gameClock.minutes < eveningStart || gameClock.minutes >= latestHour ||
      date?.day === gameClock.day || visit?.day === gameClock.day ||
      loveRecord(id).evening?.day === gameClock.day) return null;
  return eveningStories[id];
}

function eveningMemory(id) {
  const last = loveRecord(id).evening;
  if (!last || !eveningStories[id] || giftProgress.social.partner !== id || !canCourt(id)) return "";
  if (last.choice === null) return last.day === gameClock.day ? "Oke, istirahat dulu, ya. Kita cari waktu lain." : "";
  if (last.day === gameClock.day) return "Sudah sampai rumah. Makasih untuk waktu kita malam ini.";
  if (last.day === gameClock.day - 1) return eveningStories[id].recall[last.choice];
  return "";
}

function recordEvening(id, choice) {
  if (!eveningInvitation(id)) return;
  const p = loveRecord(id);
  giftProgress.social.guest = null;
  p.evening = { day: gameClock.day, choice };
  if (choice !== null) p.contact = gameClock.day;
  saveShift();
}
