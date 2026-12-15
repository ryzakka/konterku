// Barang titipan dan buku mengikuti tas pemain, bukan lokasi pemberi.
const neighborhoodBooks = [
  {title:"Jendela yang Menyala", text:"Setiap malam, satu jendela di ujung gang tetap terang. Rina kecil mengira ada orang yang takut tidur. Saat ayahnya pulang kehujanan, barulah ia melihat cahaya itu memantul di genangan dan menerangi jalan pulang.",
    question:"Kenapa lampu di jendela tetap menyala?", answer:"Supaya orang bisa melihat jalan pulang.", other:"Karena ada yang takut tidur.",
    response:"Dulu ibuku juga suka menyalakan lampu teras kalau aku pulang malam."},
  {title:"Setengah Roti", text:"Penjual roti menyimpan separuh roti terakhir. Begitu bunyi bel sepeda terdengar, ia berlari keluar. Tukang pos sudah menunggu dengan dua gelas teh dan selembar surat dari adiknya.",
    question:"Siapa yang membawa dua gelas teh?", answer:"Tukang pos.", other:"Adik penjual roti.",
    response:"Aku suka mereka selalu menyisihkan waktu buat sarapan bareng."},
  {title:"Layang-Layang Merah", text:"Angin membawa layang-layang Dito ke pohon mangga. Ia pulang membawa gulungan benang kosong. Besoknya ada ketukan di pintu. Tetangga barunya datang membawa layang-layang merah yang sudah ditambal kertas bermotif bunga.",
    question:"Apa yang dipakai menambal layang-layang Dito?", answer:"Kertas bermotif bunga.", other:"Daun mangga.",
    response:"Ternyata bisa dapat teman baru gara-gara layang-layang putus, ya."},
];
function borrowedBook() {
  return neighborhoodBooks[village.actions?.loan - 1];
}

function activityGoods() {
  const a = village.actions ?? {};
  const goods = [];
  if (a.bookParcel) goods.push("Titipan buku untuk Maryam · Balai, Rabu atau Sabtu pukul 14.00–17.00");
  if (borrowedBook()) goods.push("Buku Maryam · " + borrowedBook().title + (a.read ? " · sudah dibaca" : " · baca di meja kost"));
  if (a.spices) goods.push("Kunyit dan daun jeruk · antar ke Bu Tatik di warung sebelum tengah hari");
  if (village.garden?.stage === 1) goods.push("Bibit melati · tanam di kiri pintu kost");
  return goods;
}

function activityReply(id,line) {
  updateGiftBag();
  const result = answerSmallTalk(id,line);
  saveShift();
  return result;
}

function maryamBooks() {
  const a = village.actions;
  const book = borrowedBook();
  if (a.bookParcel) return {
    line:"Itu tumpukan buku dari Ustaz Ridwan? Aku sudah siapkan tempat di rak bawah.",
    choices:{deliver:{label:"Iya. Biar kubantu susun.", action:() => {
      delete a.bookParcel;
      a.deliveredBooks = gameClock.day;
      return activityReply("maryam","Pas sekali! Terima kasih. Kalau mau pinjam satu untuk dibaca di kost, bilang saja.");
    }}},
  };
  if (!book) {
    if (a.returned === gameClock.day) return;
    const index = (a.lastBook ?? 0) % neighborhoodBooks.length;
    const title = neighborhoodBooks[index].title;
    return {line:"Aku baru selesai membaca “" + title + "”. Mau bawa pulang?",
      choices:{loan:{label:"Boleh, aku pinjam dulu.", action:() => {
        a.loan = index+1;
        return activityReply("maryam","Baca di sisi kiri meja kost, ya. Nanti ceritakan bagian favoritmu. Aku di sini tiap Rabu dan Sabtu sore.");
      }}}};
  }
  if (!a.read) return { line:"Sudah sempat baca “" + book.title + "”?",
    choices:{later:{label:"Belum. Boleh kubawa dulu?",line:"Tentu. Coba duduk di sisi kiri meja kost kalau sudah senggang."}}};
  const yes = {label:book.answer,action:() => {
    a.lastBook = a.loan;
    a.returned = gameClock.day;
    delete a.loan;
    delete a.read;
    return activityReply("maryam","Iya! " + book.response + " Bukunya kutaruh di rak lagi, ya.");
  }};
  const no = {label:book.other,line:"Ingatanku agak berbeda. Coba baca lagi, bukunya boleh kamu pegang dulu."};
  return {line:"Tentang “" + book.title + "”… " + book.question,choices:a.loan % 2 ? {no,yes} : {yes,no}};
}

function neighborConversation(id) {
  const a = village.actions;
  let talk;
  if (id === "maryam" && scene.id === melati) talk = maryamBooks();
  if (id === "bu-ratmi") {
    const garden = village.garden;
    if (!garden.stage) talk = {
      line:"Melati Ibu sudah bisa distek. Ada tempat teduh di depan kostmu, kan?",
      choices:{seed:{label:"Aku mau coba menanamnya, Bu.", action:() => {
        garden.stage = 1;
        return activityReply(id,"Ini bibitnya. Tanam di bawah jendela sebelah kiri pintu kost. Siram lagi besok pagi, ya.");
      }}},
    };
    else if (garden.harvest && !a.toldRatmi) talk = {
      line:"Tercium wangi melati dari arah kost. Sudah berbunga, ya?",
      choices:{bloom:{label:"Sudah, Bu. Terima kasih bibitnya!",action:() => {
        a.toldRatmi = gameClock.day;
        return activityReply(id,"Melati pertamamu! Nara suka sekali bunga itu. Kalau kamu petik, rawat lagi tanamannya agar berbunga kembali.");
      }}},
    };
  }
  if (id === "nenek-sari" && !a.spices && a.spiceDelivery !== gameClock.day) talk = {
    line:"Bu Tatik pesan daun jeruk dan satu rimpang yang bikin nasi kuning jadi kuning. Nenek lupa menulis namanya. Kamu ingat?",
    choices:{ginger:{label:"Jahe, Nek?",line:"Jahe memang wangi, tapi yang ini meninggalkan warna kuning di jari. Coba ingat lagi."},
      turmeric:{label:"Kunyit! Sekalian aku antar, ya.", action:() => {
        a.spices = gameClock.day;
        return activityReply(id,"Benar! Titip bungkusan ini. Bu Tatik di warung sampai tengah hari. Kalau terlambat, besok pagi juga boleh.");
      }}},
  };
  if (id === "bu-tatik" && scene.id === warung && a.spices) talk = {
    line:"Wah, dari pasar, ya? Ibu sedang menunggu bumbu untuk nasi kuning.",
    choices:{spices:{label:"Ini kunyit dan daun jeruk dari Nenek Sari.",action:() => {
      delete a.spices;
      a.spiceDelivery = gameClock.day;
      giftProgress.bag.kelapa++;
      return activityReply(id,"Pas sebelum nasi ditanak. Ibu tadi beli roti kelapa. Ambil satu buat bekal jaga konter, ya.");
    }}},
  };
  if (talk) return {priority:true,...talk};
}

function restoreGarden(data) {
  const day = n => Number.isSafeInteger(n) && n>0 && n<=gameClock.day ? n : 0;
  return {stage:[1,2,3,4].includes(data?.stage) ? data.stage : 0,
    watered:day(data?.watered), harvest:day(data?.harvest)};
}

function careForJasmine() {
  const garden = village.garden;
  const day = gameClock.day;
  const pick = garden.stage === 4;
  const plant = garden.stage === 1;
  if (!plant && !pick && (garden.watered === day || gameClock.minutes >= 720)) {
    return offerActivity("Periksa melati", () => villageNotice(garden.watered === day ?
      "Tanahnya masih lembap. Tengok lagi besok pagi." : "Siram besok pagi sebelum tengah hari."));
  }
  return offerActivity(plant ? "Tanam melati" : pick ? "Petik melati" : "Siram melati", () => {
    if (pick) {
      garden.stage = 2;
      garden.harvest = day;
      garden.watered = day;
      giftProgress.bag.melati++;
      villageNotice("Melati putih masuk ke tas. Bunganya bisa kamu hadiahkan.");
    } else {
      garden.stage++;
      garden.watered = day;
      villageNotice(plant ? "Bibit tertanam. Siram besok pagi sebelum tengah hari." :
        garden.stage === 4 ? "Melatinya mekar! Kamu bisa memetiknya." : "Mulai muncul kuncup. Siram lagi besok pagi.");
    }
    updateGiftBag();
    saveShift();
  });
}

const jasmineX = 402;
function neighborhoodActivity(where) {
  if (where === gang && village.garden?.stage && nearVillagePoint(jasmineX,100)) return careForJasmine();
  if (where === "rumah-pemain" && player.x >= 416 && player.x < 483 && borrowedBook()) {
    const book = borrowedBook();
    return offerActivity("Baca “" + book.title + "”", () => {
      if (!village.actions.read) {
        if (gameClock.minutes+10 > latestHour) return villageNotice("Sudah larut. Baca besok pagi, ya.");
        village.actions.read = gameClock.day;
        advanceGameTime(10);
        saveShift();
      }
      homeTitle.textContent = book.title;
      homeText.textContent = book.text;
      pauseSideWalk(true);
      homeDialog.showModal();
    });
  }
}

const jasminePot = new Image();
jasminePot.src = "assets/lingkungan/modular/gang/pot-terakota.webp";
function drawJasmine(ctx,where) {
  if (where !== gang || !village.garden?.stage || !jasminePot.naturalWidth) return;
  const {stage,watered} = village.garden;
  ctx.save();
  ctx.translate(jasmineX,617);
  ctx.drawImage(jasminePot,0,163,260,83,-85,-42,170,54);
  ctx.fillStyle = watered === gameClock.day ? "#382519" : "#72462b";
  ctx.beginPath();ctx.ellipse(0,-41,40,5,0,0,Math.PI*2);ctx.fill();
  if (stage>1) {
    ctx.translate(0,-41);
    for (const direction of [-1,1,0]) {
      ctx.save();
      ctx.rotate(direction*.65);
      const length = (stage === 2 ? 48 : 85) - Math.abs(direction)*12;
      ctx.strokeStyle = "#5b691d";ctx.lineWidth = 3;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-length);ctx.stroke();
      for (let j=1;j<=5;j++) {
        ctx.save();
        ctx.translate(0,-length*j/6);
        ctx.rotate(j%2 ? -.65 : .65);
        const leaf = ctx.createLinearGradient(-7,0,7,0);
        leaf.addColorStop(0,"#bbbe52");leaf.addColorStop(.5,"#727f22");leaf.addColorStop(.54,"#43591b");leaf.addColorStop(1,"#63701c");
        ctx.fillStyle=leaf;
        ctx.beginPath();ctx.ellipse(0,-11,7,14,0,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }
      if (stage>=3) {
        ctx.translate(0,-length);
        ctx.fillStyle="#fffce0";
        for (let i=0;i<(stage===4?6:1);i++) {
          ctx.rotate(Math.PI/3);
          ctx.beginPath();ctx.ellipse(0,-6,5,8,0,0,Math.PI*2);ctx.fill();
        }
        ctx.fillStyle="#efc453";ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
sideSceneProps.push({draw:drawJasmine});
