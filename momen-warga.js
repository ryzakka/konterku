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
      ["bayu3", 0, "Untung ada celana lari di tas. Sebentar, saya cek dulu… kunci kost masih di celana yang tadi."],
      ["bayu3", 1, ["Beres. Besok kalau saya menyiram lagi, kamu pegang kerannya, ya? Saya lebih percaya kamu.",
        "Tadi kamu cepat juga mikirnya. Cuma… kalau besok bunganya tumbuh setinggi genteng, kita berdua yang tanggung jawab."]],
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
  yusuf: {
    label: "Lagi cari apa di saku seragammu?",
    askAt: 1,
    answers: ["Coba cek bagian dalam seragammu.", "Tadi kamu peluk kardus label, kan?"],
    beats: [
      ["yusuf1", 0, "Ada satu label harga yang hilang. Kalau ketemu tulisan “Rp2.500”, bilang aku, ya."],
      ["yusuf1", 1, "Sudah kucek rak, troli, meja kasir… Kok tiap aku jalan ada bunyi kertas?"],
      ["yusuf2", 0, ["Kok kamu bisa kepikiran? Tuh, ada yang nempel di lipatan kaus.",
        "Iya! Aku ingat sekarang. Kardusnya kebuka, kutahan begini. Nah, ketemu!"]],
      ["yusuf2", 1, ["Pantas Vina tadi tanya aku lagi diskon apa. Besok aku cek seragam sebelum cek rak.",
        "Satu swalayan kuhafal isinya, tapi kamu yang hafal gerak-gerikku. Makasih, ya."]],
    ],
    recall: ["Aku sudah cek lipatan kaus. Hari ini aku bebas label harga.",
      "Tadi aku bawa kardus pakai troli. Jadi nggak ada lagi label yang ikut pulang."],
  },
  gilang: {
    label: "Boleh ikut sesi latihan singkat?",
    askAt: 2,
    answers: ["Aku hitung. Kamu yang kasih contoh.", "Kita coba bareng, pelan-pelan."],
    beats: [
      ["gilang1-mulainakalmelepas", 0, "Boleh. Tunggu, kemejaku kusampirkan dulu di bangku. Kamu sudah pemanasan?"],
      ["gilang1-mulainakalmelepas", 1, "Hari ini ada tantangan dua hitungan. Rekorku kemarin cuma satu."],
      ["gilang2", 0, "Soalnya aku harus bisa push-up sambil menahan tawa. Kamu mau bantu gimana?"],
      ["gilang2", 1, ["Oke, aku ikut hitunganmu. Jangan tiba-tiba bilang satu setengah, ya.",
        "Sepakat. Kalau capek, kita berhenti. Nggak ada yang disuruh muter lapangan."]],
      ["gilang3", 0, "Satu…"],
      ["gilang3", 1, ["Dua! Aku lihat bibirmu tadi sudah mau bilang “setengah”.",
        "Dua! Tadi tangan kita maju barengan. Kayak dua cicak balapan."]],
      ["gilang1-selesailegamemakai", 1, "Hahaha! Untung ketawanya setelah hitungan kedua. Sebentar, kupakai lagi kemejaku."],
      ["gilang1-selesailegamemakai", 0, ["Besok kamu jadi penghitung resmi, ya? Aku mau coba sampai tiga.",
        "Baru kali ini latihan sesingkat itu bikin aku pengin cepat-cepat ketemu lagi."]],
    ],
    recall: ["Nah, penghitung resmiku datang. Dua hitungan tadi sah, kan?",
      "Partner balapan cicakku! Aku masih ketawa kalau ingat gerakan kita."],
  },
};

function streetMomentFor(id, visit) {
  const story = streetMoments[id];
  if (!story || !visit.moment || visit.social || visit.counterStop || loveRecord(id).issue) return {};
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
