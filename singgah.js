// Satu kunjungan menjadi kabar esok hari hanya jika kedua orang sempat bertemu.
// Kalimat kenangan dapat diucapkan oleh salah satu dari mereka.
const visitStories = {
  bungkus: {
    reply:"Nah, bisa kutenteng begini. Makasih!",
    lines:["Masih ada roti buat dibawa ke kios?", "Ada! Mau kubungkus sekalian?"],
    offer:"Rotinya untuk teman satu kios. Takut bunganya ketindih kalau kumasukkan ke tas.",
    help:"Pakai sisa pita buket untuk pegangan, yuk.",
    together:"Pegangan dari pita buatanmu kuat juga. Sampai kios, bunganya masih utuh.",
    apart:"Kemarin roti dibawa pakai keranjang bunga. Sampai sekarang masih wangi mentega.",
  },
  semai: {
    reply:"Di sini cukup terang, tapi daunnya terlindung. Pas!",
    lines:["Bu, kenapa daunnya menunduk semua?", "Potnya kepanasan, Bu Rina."],
    offer:"Saya mau memindahkan pot ke tempat teduh. Kalau di teras, Oyen suka tidur di atasnya.",
    help:"Kita geser ke bawah jendela, Bu.",
    together:"Pot yang kita geser sudah segar lagi. Oyen ikut pindah ke bawah jendela!",
    apart:"Kemarin kami pasang peneduh dari tampah. Oyen malah tidur di bawahnya.",
  },
  lagu: {
    reply:"Ada judulnya di sini! Biar kutulis sebelum lupa.",
    lines:["Mira, lagu ini pernah diputar di bioskop!", "Ingat judul filmnya, nggak?"],
    offer:"Aku hafal bagian akhirnya saja. Waktu judul lagunya lewat, lampu studio keburu menyala.",
    help:"Coba kita cari di daftar lagu kafe.",
    together:"Lagu yang kita cari akhirnya ketemu. Ternyata dari iklan sebelum film!",
    apart:"Kami tunggu sampai lagunya diputar lagi. Eh, pas bagian akhir malah ada suara mesin kopi.",
  },
  gelas: {
    reply:"Satu bungkus untuk panitia. Nah, sekarang semuanya kebagian.",
    lines:["Vina, gelas untuk peserta masih ada?", "Tinggal dua ukuran. Mau yang mana?"],
    offer:"Terakhir kali ada yang kehabisan gelas di lapangan. Aku lupa menghitung panitia.",
    help:"Hitung bareng, sisakan satu bungkus untuk panitia.",
    together:"Hitunganmu pas. Yang terakhir kebagian minum juga.",
    apart:"Kemarin panitia sepakat bawa tumbler. Sisa gelasnya bisa dipakai minggu depan.",
  },
  sampul: {
    reply:"Sambungannya rapi sekali! Coba lihat kalau bukunya ditutup.",
    lines:["Ada kertas buat menyampul buku, Ris?", "Mau coba sisa kertas kado?"],
    offer:"Buku baru di balai belum punya sampul. Kertas kadonya cuma cukup setengah.",
    help:"Coba sambung dua motif di bagian punggung buku.",
    together:"Sampul dua warna yang kita buat jadi favorit. Anak-anak menamainya Buku Belang.",
    apart:"Sisa kertas kado kemarin jadi pembatas buku. Setiap anak memilih motif sendiri.",
  },
  termos: {
    reply:"Ini dia! Ada goresan kecil di pinggirnya. Pasti punyaku.",
    lines:["Kopi di termos cepat sekali dingin.", "Sini, kita lihat tutupnya."],
    offer:"Tutup termosku tertukar saat latihan. Yang ini agak longgar.",
    help:"Cek kotak barang tertinggal di kafe, yuk.",
    together:"Tutup termos yang kita temukan benar-benar pas. Kopinya masih hangat sampai sore.",
    apart:"Tutup termosnya ternyata dibawa teman latihan. Mereka tukar lagi sore itu.",
  },
  jemuran: {
    reply:"Tarik sedikit… nah, selamat! Terima kasih, ya.",
    lines:["Bu Rina, hujannya sampai ke teras!", "Tolong pegang ujung seprainya, Bu!"],
    offer:"Seprai sudah hampir kering. Sekarang malah jadi penampung air!",
    help:"Biar aku angkat sisi ini.",
    together:"Untung kamu bantu angkat seprai kemarin. Oyen yang di bawahnya tetap kering.",
    apart:"Kami kebas seprainya bersama. Oyen lari duluan, kami berdua malah kuyup.",
  },
};

function atStop(id, where, minute) {
  const v = effectiveResidentVisit(counterResidents.get(id), gameClock.day, minute);
  return v?.where === where && !v.travel && !v.counterStop && !v.social ? v : null;
}

function callTogether(call, minute) {
  const guest = atStop(call.who, call.where, minute);
  const host = atStop(call.host, call.where, minute);
  return guest?.call === call && host && Math.abs(host.x - guest.x) <= 230;
}

function callConversation(call) {
  const { day, minutes } = gameClock;
  if (!callTogether(call, minutes)) return { priority:true, line:"Aku tunggu di sini sebentar, ya.", choices:{} };
  const story = visitStories[call.key];
  const a = village.actions;
  if (a["bantu-"+call.key] === day) return { priority:true, line:story.reply, choices:{} };
  return { priority:true, line:story.offer, choices:{ help:{ label:story.help, action:() => {
    a["singgah-"+call.key] = a["bantu-"+call.key] = day;
    return activityReply(call.who,story.reply);
  }}}};
}

function warungCharger() {
  return counterRun.receipts.some(r => ["bu-tatik-charger","hari-lima-charger"].includes(r.customer));
}

// Dipanggil juga saat pemain menjaga konter, menunggu, atau tidur melewati pertemuan.
function advanceVisits(before, after) {
  const { day } = gameClock;
  const a = village.actions;
  const call = neighborhoodCall(day);
  let changed = false;
  if (call && before < call.from+10 && after >= call.from+10 &&
      a["singgah-"+call.key] !== day && callTogether(call,call.from+10)) {
    a["singgah-"+call.key] = day;
    changed = true;
  }
  const teaTime = teaSeat.from + 24;
  if (before < teaTime && after >= teaTime && a.tehPemain !== day &&
      a.tehRafi !== day && a.tehTatik !== day && atStop("pak-harun",warung,teaTime)?.tea) {
    const rafi = atStop("rafi",warung,teaTime);
    const tatik = atStop("bu-tatik",warung,teaTime);
    if (rafi && (!tatik || !a.tehRafi || a.tehTatik > a.tehRafi)) a.tehRafi = day;
    else if (tatik) a.tehTatik = day;
    else return changed;
    changed = true;
  }
  return changed;
}

function visitMemory(id) {
  const yesterday = gameClock.day-1;
  if (yesterday < 1) return;
  const a = village.actions;
  const call = neighborhoodCall(yesterday);
  if (call && [call.who,call.host].includes(id) && a["singgah-"+call.key] === yesterday) {
    const story = visitStories[call.key];
    return a["bantu-"+call.key] === yesterday ? story.together : story.apart;
  }
  if (id === "pak-harun") {
    if (a.rekamGang === yesterday) return "Tadi saya putar rekaman kita. Di belakang suara motor, ada tawa kamu juga.";
    if (a.tebakBurung === yesterday) return "Burung yang kemarin kita dengar kembali lagi pagi ini. Coba lihat pohon mangga itu.";
    if (a.tebakRonda === yesterday) return "Pak Hendra tertawa waktu saya cerita kita bisa meniru kentongannya pakai gelas teh.";
    if (a.tehSantai === yesterday) return "Kemarin tehnya sampai dingin. Kita keasyikan melihat orang lewat, ya.";
    if (a.tehPemain === yesterday) return a.tebakRafi === yesterday
      ? "Dua kali klakson! Kemarin kamu langsung tahu itu Rafi. Sudah hafal suara gang ini, ya?"
      : "Pagar Bu Rina bunyinya mirip sekali. Pantas kemarin kamu kira beliau yang datang.";
    if (a.tehRafi === yesterday) return "Kemarin Rafi menemani saya minum teh. Sekarang tiap lewat dia bunyikan klakson dua kali.";
    if (a.tehTatik === yesterday) return "Kemarin Bu Tatik ikut minum teh. Baru tahu saya, ternyata beliau lebih suka teh tawar.";
  }
  if (id === "rafi" && a.tehRafi === yesterday) return "Kemarin Pak Harun hafal suara motorku. Sekarang kalau lewat, aku sapa pakai dua bunyi klakson.";
  if (id === "bu-tatik" && a.tehTatik === yesterday) return "Kemarin Pak Harun gantian menuangkan teh buat Ibu. Tumben Ibu yang dilayani!";
}

function playHonk() {
  tone(495,475,.15,.04);
  tone(495,475,.15,.04,.22);
}

function teaConversation() {
  const { day, minutes } = gameClock;
  const a = village.actions;
  const charger = warungCharger();
  if (a.tehPemain === day) return { priority:true, line:a.rekamGang === day
    ? "Rekamannya sudah saya simpan. Terima kasih sudah mengajari saya, Nak."
    : "Besok kita coba tebak suara lain, ya.", choices:{} };
  const line = a.tehRafi === day ? "Rafi tadi cerita soal jalan tikus di belakang pasar. Mau ikut dengar?" :
    a.tehTatik === day ? "Baru kali ini saya berhasil mengajak Bu Tatik istirahat sebentar." :
    charger ? "Baterai sudah penuh dari tadi. Yang masih kosong itu kursi di sebelah saya. Mau menemani?" :
    "Kalau kita diam sebentar, dari sini bisa kedengaran siapa yang lewat. Mau coba?";
  if (minutes+10 > teaSeat.until) return { priority:true, line:"Saya sudah mau pulang. Lain kali kita minum teh bareng, ya.",choices:{} };

  function finish(key, reply) {
    a.tehPemain = day;
    if (key) a[key] = day;
    advanceGameTime(10);
    if (gameClock.minutes < teaSeat.until && !companionAtTea()) {
      player.x = worldX(seatX);
      player.facing = "left";
      seatedPlayer = { village, day, until:Math.min(teaSeat.until,gameClock.minutes+8) };
    }
    return activityReply("pak-harun",reply);
  }

  const choices = {
    listen:{ label:"Temani Pak Harun dan tebak suara · 10 mnt", next:() => {
      playHonk();
      return {line:"Coba tebak, saya tirukan suaranya. Tit, tit! Siapa yang biasanya lewat begitu?", choices:{
        motor:{label:"Klakson motor Rafi, ya?", action:() => finish("tebakRafi",
          "Betul! Rafi pernah bilang, kalau dua kali itu artinya dia menyapa. Kalau sekali, saya harus minggir.")},
        gate:{label:"Pagar Bu Rina dibuka?", action:() => finish(null,
          "Hampir! Pagar Bu Rina biasanya diikuti suara Oyen. Yang ini klakson motor Rafi.")},
      }};
    }},
  };
  // Kunjungan lanjutan memakai suara yang belum ditebak, lalu beri kesempatan sekadar menemani.
  if (a.tehPemain && !a.tebakBurung) {
    choices.listen.next = () => {
      tone(1680,2660,.16,.021);
      tone(2180,1480,.18,.023,.17);
      return {line:"Cuit, cuit! Dari atas kanopi. Tahu siapa yang suka membangunkan saya?", choices:{
        bird:{label:"Burung di pohon mangga?",action:()=>finish("tebakBurung","Iya! Yang ekornya pendek selalu datang lebih dulu.")},
        alarm:{label:"Alarm HP Bapak?",action:()=>finish("tebakBurung","Kalau alarm bisa saya matikan. Burung itu malah memanggil teman-temannya.")},
      }};
    };
  } else if (a.tebakBurung && !a.tebakRonda) {
    choices.listen.next = () => {
      tone(520,450,.25,.03);
      tone(420,350,.27,.03,.28);
      return {line:"Tong, tong! Saya ketuk gelasnya pelan saja. Mirip bunyi apa kalau sudah malam?",choices:{
        post:{label:"Kentongan pos ronda!",action:()=>finish("tebakRonda","Persis! Pak Hendra pasti menoleh kalau dengar ini.")},
        cart:{label:"Gerobak makanan lewat?",action:()=>finish("tebakRonda","Wah, saya juga jadi lapar. Ini irama kentongan Pak Hendra.")},
      }};
    };
  } else if (a.tebakRonda) {
    choices.listen = {label:"Duduk sebentar sambil minum teh · 10 mnt",action:()=>finish("tehSantai",
      "Kadang saya ingin duduk begini saja. Senang ada yang menemani.")};
  }
  if (charger && !a.rekamGang) choices.record = {
    label:"Boleh kutunjukkan cara merekam suara di HP? · 10 mnt", next:() => ({
      line:day >= 31 ? "Sejak pindah ke Jalan Melati, saya kangen suara gang lama. Tombol yang mana, Nak?" :
        "Kalau suatu hari saya pindah, suara gang ini bisa dibawa juga, ya?",
      choices:{
        save:{label:"Ketuk tombol merah. Kita tunggu motornya lewat…",action:() => {
          playHonk();
          return finish("rekamGang","Tit, tit! Masuk suaranya! Besok saya putar lagi di teras.");
        }},
        later:{label:"Lain kali saja, Pak.",close:true},
      },
    }),
  };
  return {priority:true, line, choices};
}

function companionAtTea() {
  return gameClock.minutes >= 684 && gameClock.minutes < 699 &&
    (village.actions.tehRafi === gameClock.day || village.actions.tehTatik === gameClock.day);
}

function seatAction() {
  if (scene.id !== warung || !nearVillagePoint(1070,65) || village.actions.tehPemain === gameClock.day ||
      gameClock.minutes + 10 > teaSeat.until || !presentAt("pak-harun",warung)?.tea) return;
  return offerActivity(companionAtTea() ? "Ikut mengobrol" : "Temani Pak Harun", () => {
    const actor = residentsAt(warung).find(actor => actor.visit.tea);
    if (!actor) return;
    const talk = teaConversation();
    talk.choices.leave = { label:"Nanti lagi, Pak.",close:true };
    openResidentCinematic(actor,talk);
  });
}

// Ucapan mengikuti waktu kedatangan. Lewat di tengah pertemuan tidak memutarnya dari awal.
function visitSpeech(actors) {
  const {day,minutes} = gameClock;
  const a = village.actions;
  const guest = actors.find(actor => actor.visit.call);
  if (guest) {
    const call = guest.visit.call;
    const host = actors.find(actor => actor.resident.id === call.host);
    if (host && callTogether(call,minutes) && a["bantu-"+call.key] !== day) {
      const minute = minutes-call.from;
      const speaker = minute < 4 ? guest : host;
      if (minute < 8 && positionNear(player.x,speaker.x,300)) {
        return { speaker, line:visitStories[call.key].lines[minute < 4 ? 0 : 1] };
      }
    }
  }
  const harun = actors.find(actor => actor.visit.tea);
  if (!harun || a.tehPemain === day) return;
  const elapsed = minutes-teaSeat.from;
  const tatik = actors.find(actor => actor.resident.id === "bu-tatik" && actor.visit.job);
  const rafi = actors.find(actor => actor.resident.id === "rafi" && !actor.visit.travel && !actor.visit.counterStop);
  if (elapsed < 12 && tatik) {
    const charging = warungCharger();
    const script = a.rekamGang
      ? ["Dengar apa, Pak?", "Coba dengar bagian ini.", "Itu suara tawa saya?", "Sampai ke ujung gang, Bu!"]
      : charging
      ? ["Sudah penuh, Pak.", "Yang sebelah sana belum.", "Sebelah mana?", "Kursinya."]
      : ["Tehnya satu, Pak?", "Dua saja, Bu.", "Menunggu siapa?", "Siapa saja yang mau duduk."];
    const i = Math.floor(elapsed/3);
    return {speaker:i%2 ? harun : tatik,line:script[i]};
  }
  if (elapsed >= 24 && elapsed < 32) {
    if (a.tehRafi === day && rafi) return elapsed < 28 ?
      {speaker:rafi,line:"Saya temani sebentar, Pak."} : {speaker:harun,line:"Dua kali klakson itu kamu, ya?"};
    if (a.tehTatik === day && tatik) return elapsed < 28 ?
      {speaker:harun,line:"Sekarang giliran saya yang tuang."} : {speaker:tatik,line:"Teh tawar saja, Pak."};
  }
}

// Posisi kaki setiap pose mengikuti lembar gambar 1.254 × 1.254.
const teaArt = new Image();
teaArt.src = "assets/warga/warung-harun.png";
function drawTeaBreak(ctx, visit, x, floor, height) {
  if (!teaArt.naturalWidth) return false;
  const a = village.actions;
  const listen = a.rekamGang && (visit.tea ? a.rekamGang === gameClock.day : gameClock.day >= 31);
  const waving = ambient.checked && (gameClock.minutes - visit.from < 2 ||
    (gameClock.minutes >= 684 && gameClock.minutes < 686));
  const sx = !listen && waving ? 627 : 0;
  const sy = listen ? 627 : 0;
  const scale = height*.77/580;
  ctx.drawImage(teaArt,sx+118,sy,400,614,x-198*scale,floor-600*scale,400*scale,614*scale);
  if (visit.tea) {
    const tableX = x+185*scale;
    const occupied = playerAtTea() || visibleNeighbors.some(actor => actor.seated);
    // Tanpa kepala pengisi daya, hanya bangku kayu yang dikeluarkan.
    if (!listen && warungCharger()) {
      ctx.drawImage(teaArt,650,810,337,340,tableX,floor-322*scale,337*scale,340*scale);
    } else {
      // Gunakan kedua sisi meja kayu tanpa HP untuk menemani minum teh biasa.
      ctx.save();
      ctx.translate(tableX+165*scale,floor);
      for (const side of [1,-1]) {
        ctx.save();
        ctx.scale(side*scale,scale);
        ctx.drawImage(teaArt,650,810,108,340,-140,-322,140,340);
        ctx.restore();
      }
      ctx.restore();
    }
    if (!occupied) {
      ctx.drawImage(teaArt,990,948,210,198,seatX-100*scale,floor-184*scale,210*scale,198*scale);
    }
  }
  return true;
}

const seatX = 1100;
const seatArt = new Image();
seatArt.src = "assets/warga/warung-tamu.png";
let seatedPlayer;

function companionPose(id,visit,minute,height) {
  if (visit.where !== warung || minute < 684 || minute >= 699 || visit.travel || visit.social || visit.counterStop ||
      !village.actions || !["rafi","bu-tatik"].includes(id)) return;
  const key = id === "rafi" ? "tehRafi" : "tehTatik";
  if (village.actions[key] !== gameClock.day) return;
  // Mereka kembali ke posisi semula sebelum giliran berikutnya.
  const duration = Math.abs(visit.x-seatX) / 92;
  const fraction = Math.min(1,(minute-684)/duration,(699-minute)/duration);
  const x = visit.x + (seatX-visit.x)*fraction;
  const seated = fraction === 1;
  return {x, height, seated, left: seated || (minute < 690 ? visit.x > seatX : visit.x < seatX),
    frame:seated ? 0 : 1 + Math.floor(Math.abs(x-visit.x)/(height*.42)*6)%6};
}

function drawSeatedGuest(ctx,id,x,floor,height) {
  if (!seatArt.naturalWidth) return false;
  const sx = id === "bu-tatik" || id === "arga" ? 627 : 0;
  const sy = id === "alya" || id === "arga" ? 627 : 0;
  const scale = height*.77/600;
  ctx.drawImage(seatArt,sx+60,sy,515,623,x-262*scale,floor-611*scale,515*scale,623*scale);
  return true;
}

function playerAtTea() {
  return seatedPlayer?.village === village && seatedPlayer.day === gameClock.day && scene.id === warung &&
    gameClock.minutes < seatedPlayer.until && Math.abs(player.x-worldX(seatX)) < .01;
}
