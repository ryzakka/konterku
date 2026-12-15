// Setiap halaman diajarkan sebelum diuji. Huruf ditampilkan terpisah agar tidak menyambung.
const hijaiyahPages = [
  [["ا","alif","satu garis tegak"],["ب","ba","satu titik di bawah"],["ت","ta","dua titik di atas"]],
  [["ث","tsa","tiga titik di atas"],["ج","jim","satu titik di dalam lengkungan"],["ح","ḥa","lengkungan tanpa titik"]],
  [["خ","kha","satu titik di atas lengkungan"],["د","dal","seperti sudut tanpa titik"],["ذ","dzal","seperti dal dengan satu titik di atas"]],
  [["ر","ra","garis melengkung turun tanpa titik"],["ز","zai","seperti ra dengan satu titik di atas"],["س","sin","bergigi tanpa titik"]],
  [["ش","syin","bergigi dengan tiga titik di atas"],["ص","sad","kepala lonjong tanpa titik"],["ض","dad","kepala lonjong dengan satu titik"]],
  [["ط","tha","garis tegak di atas lingkaran lonjong"],["ظ","zha","seperti tha dengan satu titik"],["ع","ain","dua lengkungan tanpa titik"]],
  [["غ","ghain","seperti ain dengan satu titik"],["ف","fa","satu titik di atas kepala bulat"],["ق","qaf","dua titik di atas kepala bulat"]],
  [["ك","kaf","tanda kecil di dalam bentuknya"],["ل","lam","garis tegak dengan ekor melengkung"],["م","mim","kepala kecil dengan ekor turun"]],
  [["ن","nun","satu titik di dalam mangkuk"],["و","wau","seperti koma berkepala bulat"],["ه","ha","bulatan kecil tanpa ekor"]],
  [["ء","hamzah","seperti kepala ain"],["ي","ya","dua titik di bawah"],["ا","alif","satu garis tegak"]],
  ...[["ب","b"],["ت","t"],["ج","j"]].map(([letter,sound]) => [
    [letter+"َ",sound+"a","fathah, garis miring di atas"],
    [letter+"ِ",sound+"i","kasrah, garis miring di bawah"],
    [letter+"ُ",sound+"u","damah, seperti wau kecil di atas"],
  ]),
];

function restoreStudy(data) {
  const pages = Number.isSafeInteger(data?.pages) && data.pages >= 0 ? data.pages : 0;
  return {
    // Simpan kegiatan yang ditawarkan oleh Ridwan saja.
    route: ["letters","library"].includes(data?.route) ? data.route : null,
    pages, step: [1,2].includes(data?.step) ? data.step : 0,
    last: Number.isSafeInteger(data?.last) && data.last > 0 && data.last <= gameClock.day ? data.last : 0,
  };
}

function studyPage(study) {
  const index = study.pages % hijaiyahPages.length;
  const review = study.pages >= hijaiyahPages.length;
  const cards = hijaiyahPages[index];
  const title = (review ? "Ulangan" : index < 10 ? "Hijaiyah" : "Harakat") + " · " +
    (index + 1) + " / " + hijaiyahPages.length;
  return { index, cards, title };
}

function ridwanQuestion() {
  return {
    line:"Saya Ridwan. Di balai ada kegiatan membaca dan belajar mengaji. Kalau berkenan cerita, kamu beragama apa?",
    choices:{
      islam:{ label:"Saya beragama Islam, Ustaz.", next:() => {
        village.study.route = "letters";
        saveShift();
        return ridwanConversation("Kalau mau, kita mulai dengan tiga huruf. Saya bawa kartunya.");
      } },
      other:{ label:"Saya beragama lain, Ustaz.", action:() => chooseLibrary("Terima kasih sudah bercerita.") },
      skip:{ label:"Saya lebih nyaman menyimpannya sendiri.", action:() => chooseLibrary("Tentu, tidak perlu menjawab.") },
    },
  };
}

function chooseLibrary(reply) {
  village.study.route = "library";
  saveShift();
  const a = village.actions;
  const activity = a.deliveredBooks ? "Terima kasih sudah mengantar buku ke balai." :
    a.bookParcel ? "Maryam di balai hari Rabu dan Sabtu sore." :
    "Saya punya buku titipan untuk Maryam di balai. Kabari saya kalau sempat, ya.";
  return { line:reply + " " + activity };
}

function ridwanConversation(intro) {
  const study = village.study;
  if (!study.route) return ridwanQuestion();
  const { title } = studyPage(study);
  const a = village.actions;
  const choices = {};
  const done = study.last === gameClock.day;
  if (study.route === "letters" && !done) {
    choices.learn = { label:(study.step ? "Lanjutkan latihan" : "Belajar bersama") + " · 10 menit", next:lessonPreview };
  }
  if (!a.bookParcel && !a.deliveredBooks) {
    choices.books = { label:"Boleh saya antar buku ke balai?", action:() => {
      a.bookParcel = gameClock.day;
      updateGiftBag();
      saveShift();
      return {line:"Terima kasih. Maryam di balai Jalan Melati tiap Rabu dan Sabtu, jam dua sampai lima sore. Tak perlu buru-buru."};
    }};
  }
  if (study.route === "library") {
    choices.revisit = { label:"Tentang pertanyaan Ustaz waktu itu…", next:ridwanQuestion };
  }
  choices.chat = {label:residentPersonalities["ustaz-ridwan"].question, action:() => {
    const person = residentPersonalities["ustaz-ridwan"];
    return answerSmallTalk("ustaz-ridwan", recipientAffinity("ustaz-ridwan") >= 2 ? person.familiar : person.reply);
  }};
  const books = a.bookParcel ? "Maryam menunggu di balai Jalan Melati hari Rabu dan Sabtu, pukul 14.00–17.00." :
    a.deliveredBooks ? "Maryam bilang buku titipan kita sudah dibaca bergantian. Terima kasih, ya." :
      "Ada buku cerita untuk dibawa ke balai. Anak-anak sudah menanyakan kelanjutannya.";
  const line = intro || (study.route === "library" ? books : done ?
    "Cukup untuk hari ini. Besok saya di dekat kost lagi, pukul 06.30 sampai 08.30." :
    (study.step ? "Saya tandai bagian terakhir kita. " : "Mari duduk sebentar. ") + "Kita lanjutkan " + title + ".");
  return {line, choices};
}

function lessonPreview() {
  const {cards,title,index} = studyPage(village.study);
  return {
    line:title + (index < 10 ? " · Perhatikan bentuk dan letak titiknya." : " · Perhatikan tanda di atas dan di bawah huruf."),
    examples:cards,
    choices:{ ready:{ label:"Saya siap, Ustaz.", next:() => lessonQuestion() } },
  };
}

function lessonQuestion(hint) {
  const study = village.study;
  const {cards,index} = studyPage(study);
  const target = (study.pages + study.step * 2) % cards.length;
  const [,name,clue] = cards[target];
  const ask = index < 10 ? "Mana huruf " + name + "?" : "Mana yang dibaca “" + name + "”?";
  const choices = {};
  const order = [0,1,2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [order[i],order[j]] = [order[j],order[i]];
  }
  for (const i of order) {
    choices["card"+i] = { label:cards[i][0], glyph:true, next:() => {
      if (i !== target) return lessonQuestion("Itu " + cards[i][1] + ". Cari yang " + clue + ".");
      study.step++;
      if (study.step < 3) {
        saveShift();
        return lessonQuestion("Betul, itu " + name + "!");
      }
      study.pages++;
      study.step = 0;
      study.last = gameClock.day;
      advanceGameTime(10);
      // Berbagi batas keakraban harian dengan obrolan biasa.
      answerSmallTalk("ustaz-ridwan","Bagus, kita sudah selesai satu halaman.");
      saveShift();
      const ending = index === 9 ? "Kita sudah mengenal 29 huruf. Besok kita coba harakat." :
        index === hijaiyahPages.length-1 ? "Semua halaman sudah selesai! Besok kita bisa mengulang dari awal." :
        "Besok kita lanjut. Saya di dekat kost dari pukul 06.30 sampai 08.30.";
      return { line:"Betul, itu " + name + ". " + ending,
        choices:{finish:{ label:"Terima kasih, Ustaz.", close:true }} };
    }};
  }
  choices.again = {label:"Lihat contoh lagi", next:lessonPreview};
  return { line:(hint ? hint + " " : "") + ask + " (" + (study.step+1) + "/3)", choices };
}
