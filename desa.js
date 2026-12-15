// Keadaan desa ikut slot pemain. Posisi disimpan dalam koordinat dunia, bebas resolusi.
const villageNote = document.querySelector("#village-note");
const filmScreen = document.querySelector("#village-film");
const routineArt = ["aktivitas", "aktivitas-2"].map(name => {
  const image = new Image();
  image.src = "assets/warga/" + name + ".png";
  return image;
});
let village = {};
let noteTimeout;
function villageSnapshot() {
  return { ...village, where: scene.id, x: player.x, facing: player.facing };
}

function enterVillage(save) {
  const data = save?.village;
  const past = value => Number.isSafeInteger(value) && value > 0 && value <= gameClock.day ? value : 0;
  village = {
    life: restoreLife(data?.life,gameClock.day),
    study: restoreStudy(data?.study),
    garden: restoreGarden(data?.garden),
    actions: Object.fromEntries(Object.entries(data?.actions ?? {}).filter(([,day]) => past(day))),
    pots: ["player","gilang"].includes(data?.pots) ? data.pots : null,
    potDay: past(data?.potDay), outing: restoreOuting(data?.outing),
    ticket: past(data?.ticket), watched: past(data?.watched),
  };
  meteorStart=0;
  refreshGlance();
  villageNote.hidden = true;
  updateGiftBag();
  greetedResidents.clear();
  lastGreeting = null;
  const destination = environment.scenes.get(data?.where);
  if (destination && Number.isFinite(data.x)) {
    const [min,max] = destination.batasJalan ?? [40,worldX(destination.lebar)-40];
    showScene(destination.id, 0, 0, Math.min(max, Math.max(min, data.x)));
    player.facing = data.facing === "left" ? "left" : "right";
  } else if (!save) {
    showScene("rumah-pemain", 0, 0, 377);
    villageNotice("Pagi pertama di kost. Pintu keluar di kiri, kontermu di kanan gang.");
  }
}

function villageNotice(text) {
  clearTimeout(noteTimeout);
  villageNote.textContent = text;
  villageNote.hidden = false;
  noteTimeout = setTimeout(() => { villageNote.hidden = true; }, 4100);
}

function morningNote() {
  const social = giftProgress.social;
  const plan = social.date ?? social.visit;
  if (plan) return "Janji dengan " + personName(plan.id) + " · " + meetingLabel(meetingSlot(plan, plan === social.visit));
  if (village.actions.bookParcel && [3,6].includes((gameClock.day-1)%7+1)) return "Hari ini Maryam di balai Jalan Melati pukul 14.00–17.00. Jangan lupa buku titipan Ustaz Ridwan.";
  if (village.garden.stage > 1 && village.garden.stage < 4 && village.garden.watered !== gameClock.day && gameClock.minutes < 720) return "Cek melati di bawah jendela kost. Kata Bu Ratmi, siram sebelum tengah hari.";
  if (village.study.step && gameClock.minutes < 510) return "Masih ada kartu hijaiyah yang belum selesai. Ustaz Ridwan ada di antara kost dan konter sampai pukul 08.30.";
  if (!missionProgress.counterOpened) return "Kunci konter sudah di tas. Keluar lewat pintu kiri, lalu jalan ke kanan sampai ketemu papan Konter Pulsa.";
  if (missionProgress.breadRequest === "accepted") return "Roti mentega untuk Bu Tatik. Salsa biasanya menutup toko rotinya jam empat sore.";
  return ["Pak Harun menyapu dekat gang pagi-pagi. Katanya Rafi juga sering lewat sana.",
    "Dari gang sempit, belok kiri ke warung. Di sebelahnya ada kios bunga.",
    "Bu Rina suka mengundang tetangga minum teh sepulang dari teras.",
    "Film pendek diputar di Plaza Kenanga selepas jam setengah lima."][gameClock.day % 4];
}

function presentAt(id, where) {
  const resident = counterResidents.get(id);
  const visit = effectiveResidentVisit(resident);
  return visit?.where === where && !visit.travel && !visit.social && !visit.counterStop ? visit : null;
}

function canHandOver(id) {
  return isGiftRecipient(id) && residentsAt(scene.id).some(a => a.resident.id === id &&
    !a.visit.travel && !a.visit.social && Math.abs(worldX(a.x) - player.x) < residentTalkReach);
}

function invitedInside() {
  if (!presentAt("bu-rina", neighborsHome)) {
    villageNotice("Tak ada jawaban. Bu Rina biasanya pulang setelah magrib.");
    return false;
  }
  if (recipientAffinity("bu-rina") < 1) {
    villageNotice("Sebaiknya kenalan dulu. Bu Rina sering duduk di teras sore hari.");
    return false;
  }
  villageNotice("Bu Rina membuka pintu. “Masuk, Nak. Tehnya masih hangat.”");
  return true;
}

// Satu gambar per kegiatan. Batas tiap baris mengikuti garis kaki hasil gambar.
const poses = {
  "pak-harun": [0, 0, 314, 298, 274], nara: [0, 320, 313, 619, 274],
  rafi: [0, 642, 289, 919, 292], rangga: [0, 940, 314, 1237, 277],
  "bu-tatik": [1, 0, 313, 306, 290], gilang: [1, 318, 303, 611, 359],
  bayu: [1, 624, 318, 933, 300], mira: [1, 943, 311, 1245, 290],
};
function drawRoutine(ctx, id, visit, x, floor, height, left, frame) {
  if (id === "pak-harun" && (visit.tea || (scene.id === melati && visit.fixed &&
      village.actions.rekamGang && gameClock.day >= 31))) return drawTeaBreak(ctx,visit,x,floor,height);
  const pose = poses[id];
  if (!pose || visit.meet || visit.social || visit.counterStop || !routineArt[pose[0]].naturalWidth) return false;
  const outdoors = !scene.batasJalan;
  const t = ambient.checked ? gameClock.minutes / gameMinutesPerSecond : 0;
  let phase;
  if (visit.travel && outdoors && id === "rafi") phase = Math.floor(t * 5) % 4;
  else if (visit.travel && id === "bu-tatik") phase = [0,1,2,0,3,3][frame-1];
  else if (visit.travel) return false;
  else if (id === "pak-harun" && scene.id === gang) phase = Math.floor(t * 3) % 4;
  else if (id === "nara" && scene.id === flowerPorch) phase = [0,0,1,2,2,3][Math.floor(t * 2) % 6];
  else if (id === "gilang" && scene.id === field) phase = nearbySpeaker?.resident.id === id ? [1,2,3,2][Math.floor(t * 3) % 4] : 0;
  else if (id === "bayu" && x > 5000) phase = [0,1,2,2,3,0,0,0][Math.floor(t * 1.6) % 8];
  else if (visit.job && (id === "rangga" || id === "mira")) phase = [0,1,0,2,3,0,1][frame];
  if (phase === undefined) return false;
  const [sheet, top, h, feet, reference] = pose;
  const scale = height / reference;
  ctx.save();
  ctx.translate(x, floor);
  if (left) ctx.scale(-1,1);
  ctx.drawImage(routineArt[sheet], Math.round(phase * 313.5), top, 313, h, -156.5 * scale, (top-feet)*scale, 313*scale, h*scale);
  ctx.restore();
  return true;
}

function nearVillagePoint(x, radius) {
  return Math.abs(player.x - worldX(x)) <= worldX(radius);
}

const shopInfo = {
  [bakery]: { code: "bakery", hours: "07.00–16.00", sellers: ["salsa"] },
  [flowerShop]: { code: "florist", hours: "07.00–15.00 · Minggu sampai 17.00", sellers: ["hana","nara"] },
};
function shopSeller(where) {
  return shopInfo[where]?.sellers.find(id => presentAt(id,where)?.job);
}
function shopProducts(where) {
  return giftCatalog.filter(item => item.shop === shopInfo[where].code);
}
const productSpots = [555,750,945];

function offerActivity(label, run) {
  return { action: "desa", label, run };
}
sideActions.desa = activity => activity.run();

function villageExit() {
  const where = scene.id;
  const shared = walkAction() || potAction() || seatAction() || neighborhoodActivity(where);
  if (shared) return shared;
  if (where===field && gameClock.day%43===17 && gameClock.minutes>=1140 && gameClock.minutes<=latestHour-10 &&
      village.actions.meteor!==gameClock.day && nearVillagePoint(355,95)) return offerActivity("Amati hujan meteor · 10 mnt",()=>{
    village.actions.meteor=gameClock.day;
    meteorStart=performance.now();
    benefit(village.life,"film");
    advanceGameTime(10);
    saveShift();
    villageNotice("Garis-garis cahaya melintas di atas lapangan. Kamu menyimpan satu permohonan.");
  });
  if (where==="rumah-pemain" && player.x>543 && player.x<665) return offerActivity("Buku kas · Kost dan konter",openAccounts);
  if (where==="rumah-pemain" && player.x>358 && player.x<416) return offerActivity("Rebahan · 30 mnt",restByBed);
  if (where === "rumah-pemain" && guestWaiting(giftProgress.social.partner) && player.x >= 94 && player.x < 175) {
    const id = giftProgress.social.partner;
    return offerActivity("Buka pintu untuk " + personName(id), () => welcomeGuest(id, 177));
  }
  if (where==="rumah-pemain" && player.x>=90 && player.x<175 && neighborAtDoor())
    return offerActivity("Buka pintu untuk Bu Rina",visitForBreakfast);
  if (where === cinema && nearVillagePoint(520,120) && village.ticket === gameClock.day) {
    return offerActivity("Masuk studio · 45 menit", playFilm);
  }
  if (shopInfo[where]) {
    const index = productSpots.findIndex(x => nearVillagePoint(x,97.5));
    if (index >= 0) {
      if (!shopSeller(where)) return offerActivity("Etalase tutup", () => villageNotice("Jam buka " + shopInfo[where].hours));
      const item = shopProducts(where)[index];
      return offerActivity("Beli " + item.name.toLowerCase() + " · " + rupiah(item.price), () => {
        if (shopSeller(where)) villageNotice(buyGift(item));
      });
    }
  }
  const stand = villageStands.find(s => s.where === where && nearVillagePoint(s.x, s.radius ?? 94));
  if (stand) return standAction(stand);
  return null;
}

function drawShop(ctx, where) {
  if (!shopInfo[where] || !shopSeller(where)) return;
  const items = shopProducts(where);
  const y = where === bakery ? 518 : 567;
  for (const [index, item] of items.entries()) {
    const image = giftImages[item.id];
    if (!image.naturalWidth) continue;
    const x = productSpots[index] + 70;
    const selected = nearVillagePoint(productSpots[index],97.5);
    const scale = (where === bakery ? 90 : 96) / Math.max(image.naturalWidth, image.naturalHeight);
    ctx.save();
    ctx.shadowBlur = selected ? 20 : 4;
    ctx.shadowColor = selected ? "#ffe798" : "#3a180d";
    ctx.drawImage(image, x - image.naturalWidth * scale / 2, y - image.naturalHeight * scale,
      image.naturalWidth * scale, image.naturalHeight * scale);
    if (selected) {
      ctx.fillStyle = "#fff4cc";
      ctx.beginPath();ctx.moveTo(x-11,y-118);ctx.lineTo(x+11,y-118);ctx.lineTo(x,y-106);ctx.fill();
    }
    ctx.restore();
  }
}

const villageStands = [
  { where: gang, x: 2460, key: "kelontong", seller: ["bang-doni"], hours: "07.00–12.00", label:"Beli es lilin", price:2000, time:5,
    line:"Bang Doni menyodorkan es lilin kacang hijau. “Kalau buru-buru, lewat gang sempit di kanan.”" },
  { where: warung, x: 498, key:"makan", seller:["bu-tatik","bu-yuni"], hours:"06.30–12.00 dan 16.00–21.00", label:"Makan nasi uduk", price:8000, time:15,
    line:"Sambal masih hangat. Dari meja sebelah terdengar kabar soal pot baru di kios bunga." },
  { where: mainStreet, x:1290, key:"belanja", seller:["vina","yusuf"], hours:"10.00–19.00", label:"Beli air mineral", price:3000, time:2,
    line:"Air mineral masuk tas. Bayu sering kehausan saat membetulkan sepeda di gang." },
  { where: mainStreet, x:2525, key:"kopi", seller:["rangga","mira"], hours:"Siang hingga 20.00", label:"Duduk dan ngopi", price:12000, time:20,
    line:"Dari meja dekat jendela terlihat kerumunan kecil di pasar. Seseorang meninggalkan sketsa bunga di tatakan gelas." },
  { where: mainStreet, x:4500, key:"pasar", seller:["pak-seno","bu-yuni"], hours:"07.00–15.00", label:"Beli pisang", price:5000, time:5,
    line:"Pisang sudah dibungkus. Bu Rina suka menggorengnya untuk teman minum teh." },
  { where: plaza, x:540, key:"kado", seller:["riris"], hours:"10.00–17.00", label:"Beli pita kado", price:3500, time:5,
    line:"Pita dari Riris bisa dipakai saat memberi bunga." },
  { where: cinema, x:885, key:"film", seller:["leon"], hours:"16.30–22.00", label:"Tiket film pendek", price:20000, time:0,
    line:"Tiket untuk “Pulang Sebelum Pagi”. Pintu studio di sebelah kiri loket." },
  { where: ronda, x:1060, key:"ronda", seller:["pak-hendra","bang-jaka"], hours:"17.00–23.00", label:"Ikut ronda", time:30,
    line:"Kalian memeriksa lampu gang. Dari kejauhan terdengar kentongan pos sebelah membalas." },
  { where: field, x:1170, key:"bola", label:"Latihan tendangan", time:10, radius:85 },
];

function standAction(stand) {
  const { key, label, seller, price = 0, time } = stand;
  const staff = seller?.find(id => presentAt(id, stand.where)?.job ||
    (key === "ronda" && gameClock.minutes >= 1020 && presentAt(id, ronda)));
  if (seller && !staff) return offerActivity("Tutup · " + stand.hours, () => villageNotice("Belum ada yang menjaga. Coba mampir lagi nanti."));
  if (key === "film" && village.ticket === gameClock.day) return offerActivity("Tiket di tangan", () => villageNotice("Masuk studio lewat pintu kiri loket."));
  if (key === "bola") {
    if (isDrizzling(gameClock.day,gameClock.minutes)) return offerActivity("Berteduh dulu", () => {
      advanceGameTime(12);
      saveShift();
      villageNotice("Kamu menunggu di bawah atap sambil mendengarkan rintik hujan.");
    });
    return ballActivity();
  }
  return offerActivity(label + (price ? " · " + rupiah(price) : "") + (time ? " · " + time + " mnt" : ""), () => {
    if (gameClock.minutes + time > latestHour) return villageNotice("Sudah terlalu malam. Saatnya pulang.");
    if (village.actions[key + "Bag"]) return villageNotice("Masih ada di tas.");
    if (key==="makan" && village.actions[gameClock.minutes<900 ? "breakfast" : "dinner"]===gameClock.day)
      return villageNotice("Sudah makan tadi. Boleh mampir lagi saat giliran berikutnya.");
    if (key!=="makan" && village.actions[key] === gameClock.day) return villageNotice("Sudah mampir tadi. Besok lagi, ya!");
    if (counterRun.cash < price) return villageNotice("Uang belum cukup.");
    if (key==="makan") village.actions[gameClock.minutes<900 ? "breakfast" : "dinner"]=gameClock.day;
    counterRun.cash -= price;
    village.actions[key] = gameClock.day;
    if (key === "film") village.ticket = gameClock.day;
    if (["belanja","pasar","kado"].includes(key)) village.actions[key + "Bag"] = gameClock.day;
    if (key === "ronda") changeFriendship(staff, .5);
    advanceGameTime(time);
    if (nourishment[key]) benefit(village.life,key);
    updateBalances();
    updateGiftBag();
    saveShift();
    villageNotice(stand.line);
  });
}

function carriedGoods() {
  const goods = { belanjaBag: "Air mineral", pasarBag: "Pisang", kadoBag: "Pita kado" };
  return Object.keys(goods).filter(key => village.actions?.[key]).map(key => goods[key])
    .concat(activityGoods())
    .concat(village.ticket === gameClock.day ? ["Tiket film malam ini"] : []);
}

function localConversation({ resident, visit }) {
  const { id } = resident;
  if (visit.travel || visit.counterStop) return;
  if (visit.festival) return festivalTalk(visit.festival);
  if (visit.dropBy) return breakfastTalk();
  if (visit.tea) return teaConversation();
  if (visit.call) return callConversation(visit.call);
  const activity = neighborConversation(id);
  if (activity) return activity;
  if (id === "bu-tatik" && scene.id === melati) return breadConversation();
  if (visit.meet) return meetNeighbors(id, visit);
  if (id === "salsa" && missionProgress.breadRequest === "accepted") return {
    line:"Bu Tatik pesan yang mentega, kan? Roti paling kiri di etalase. Masih hangat!",
    choices:{ place:{ label:"Ibu masih di balai?", action:() => answerSmallTalk(id,
      presentAt("bu-tatik",melati) ? "Iya. Tadi Ibu sudah mengabari dari sana." : "Biasanya Ibu ke lapangan dulu. Jam empat sore balik lagi ke balai.") } },
  };
  if (id==="pak-harun" && scene.id===melati && gameClock.day>=31 && village.actions.rekamGang) return {
    priority:true,line:"Coba dengar rekaman kita. Kedengarannya seperti saya masih duduk di gang lama.",
    choices:{play:{label:"Putar suara gang, Pak.",action:()=>{
      playHonk();
      return answerSmallTalk(id,"Tit, tit! Pindah rumah pun saya tetap disapa Rafi tiap pagi.");
    }}},
  };
  if (id==="pak-harun" && scene.id===melati && gameClock.day>=31) return {
    priority:true,line:"Akhirnya beres juga pindah dari gang. Masih susah mengingat jalan pulang ke rumah baru!",
    choices:{help:{label:"Boleh kubantu bereskan teras, Pak?",action:()=>activityReply(id,"Terima kasih. Sapu lamaku masih enak dipakai, ya.")}},
  };
  if (id === "pak-harun" && scene.id === gang && gameClock.minutes < 660) return {
    line:"Sapu sebentar, daunnya jatuh lagi. Kamu sudah hafal jalan sekitar sini?",
    choices:{ directions:{ label:"Kalau mau beli bunga lewat mana, Pak?", action:() => answerSmallTalk(id,
      "Masuk gang sempit setelah rumah Bu Rina. Belok kiri di pertigaan, lewati warung. Kios Nara ada di sebelahnya.") } },
  };
  if (id === "nara" && scene.id === field) return lanternConversation();
  if (id === "nara" && scene.id === flowerPorch && !village.pots && gameClock.minutes < 490 && village.actions.carryPot !== gameClock.day) {
    return { line:"Pot melati ini berat sekali. Aku harus memindahkannya ke sebelah kanan kios sebelum panas.",
      choices:{ pots:{ label:"Biar aku bawa ke sana.", close:true, action:() => {
        village.actions.carryPot = gameClock.day;
        villageNotice("Bawa melati ke bangku di kanan kios, dekat pintu masuk.");
        saveShift();
      } } } };
  }
  if (id === "bu-rina" && scene.id === gang) return {
    line: recipientAffinity(id) >= 1 ? "Nanti habis magrib, ketuk pintu rumah Ibu. Ada teh hangat dan Oyen." :
      "Kamu yang baru tinggal di kost itu, ya? Ibu sering di teras sini. Mampir saja kalau lewat.",
    choices: { cat:{ label:"Siapa nama kucing Ibu?", action:() => answerSmallTalk(id,"Oyen. Dia paling pintar memilih kursi yang mau diduduki tamu.") } },
  };
  if (id === "bu-rina" && scene.id === neighborsHome) {
    const bananas = village.actions.pasarBag;
    return { line:visit.line, choices:{ tea:{ label:bananas ? "Aku bawa pisang dari pasar, Bu." : "Aku tuangkan tehnya, Bu.",
      action:() => {
        delete village.actions.pasarBag;
        village.actions.tea = gameClock.day;
        updateGiftBag();
        advanceGameTime(15);
        const result = answerSmallTalk(id,bananas ? "Wah, pisangnya matang sekali! Sini, Ibu gorengkan. Kita bagi sama tetangga." :
          "Terima kasih. Dulu yang punya konter juga sering duduk di sini sampai tehnya dingin.");
        saveShift();
        return result;
      } } } };
  }
  if (id === "bayu" && village.actions.belanjaBag) return {
    line:"Botol saya kosong. Masih ada satu ban lagi yang harus saya pompa.",
    choices:{ water:{ label:"Ini, minum dulu.", action:() => {
      delete village.actions.belanjaBag;
      village.actions.water = gameClock.day;
      updateGiftBag();
      const result = answerSmallTalk(id,"Wah, dingin! Besok kalau lewat lagi, saya tunjukkan jalan pintas ke lapangan.");
      saveShift();
      return result;
    } } },
  };
}

function localMemory(id) {
  const memory = visitMemory(id);
  if (memory) return memory;
  if (id === "bayu" && village.actions.water === gameClock.day - 1) return "Masih ingat air kemarin? Lewat gang di dekat rumah Bu Rina, belok kanan. Langsung tembus lapangan.";
  if (id === "nara" && village.potDay >= gameClock.day - 1 && village.pots) return village.pots === "player"
    ? "Melati yang kita pindahkan sudah mekar. Coba cium wanginya kalau lewat kios." :
      (village.potDay === gameClock.day ? "Tadi" : "Kemarin") + " Gilang bantu angkat potku. Hampir saja sepatunya kena tanah.";
  if (id === "gilang" && village.pots === "gilang" && village.potDay >= gameClock.day - 1) return village.potDay === gameClock.day
    ? "Aku sudah pemanasan. Tadi angkat pot melati di kios Nara!" : "Kemarin aku bantu Nara angkat pot. Ternyata lebih berat dari kelihatannya!";
  if (id === "bu-tatik" && village.actions.makan === gameClock.day) return "Tadi nasinya cukup, kan? Besok Ibu tambahkan sambal sedikit lagi.";
  if (id === "tania" && village.watched === gameClock.day) return "Kamu juga nonton Pulang Sebelum Pagi? Aku suka saat perahunya nyaris hilang di balik kabut.";
  if (id === "pak-hendra" && village.actions.ronda === gameClock.day - 1) return "Terima kasih sudah keliling tadi malam. Lampu di ujung gang sekarang terang lagi.";
  if (id === "bu-rina" && village.actions.tea === gameClock.day - 1) return "Oyen masih mencari kamu di kursi sebelah sejak kita minum teh kemarin.";
  const shared = sharedNews(id);
  if (shared) return shared;
  const yesterday = neighborhoodGathering(gameClock.day - 1);
  if (yesterday.people.includes(id) && village.actions[yesterday.key] === gameClock.day-1) {
    return village.actions["joined-" + yesterday.key] === gameClock.day-1 ? yesterday.together : yesterday.apart;
  }
  return outingMemory(id);
}

function potAction() {
  if (village.actions.carryPot !== gameClock.day || village.pots || scene.id !== flowerPorch || !nearVillagePoint(1110,75)) return;
  return offerActivity("Letakkan melati", () => {
    village.pots = "player";
    village.potDay = gameClock.day;
    delete village.actions.carryPot;
    changeFriendship("nara", .5);
    saveShift();
    villageNotice("Melati sudah di tempat teduh. Nara melambaikan tangan.");
  });
}

function advanceVillage(before, after) {
  if (!village.actions) return false;
  let changed = advanceVisits(before,after);
  const meet = neighborhoodGathering(gameClock.day);
  if (before < meet.from + 10 && after >= meet.from + 10 && gatheringTogether(meet, meet.from + 10)) {
    recordMeet(meet);
    village.actions[meet.key] = gameClock.day;
    changed = true;
  }
  if (!village.pots && before < 490 && after >= 490 && village.actions.carryPot !== gameClock.day) {
    const atKiosk = ["nara", "gilang"].map(id => effectiveResidentVisit(counterResidents.get(id), gameClock.day, 490));
    if (atKiosk.every(v => v?.where === flowerPorch && !v.travel) && Math.abs(atKiosk[0].x-atKiosk[1].x) < 225) {
      village.pots = "gilang";
      village.potDay = gameClock.day;
      changed = true;
    }
  }
  return changed;
}

const streetChats = [
  ["nara","gilang","Pegang bagian bawahnya, ya.","Tenang, aku angkat pelan-pelan."],
  ["rafi","bu-tatik","Teh manis seperti biasa, Bu!","Tunggu, gorengannya hampir matang."],
  ["nara","bu-tatik","Ibu sempat mampir ke balai?","Sebentar lagi. Mau titip sesuatu?"],
  ["pak-seno","nenek-sari","Pisangnya baru datang, Nek.","Yang matang dua sisir, ya."],
  ["pak-hendra","bang-jaka","Aku cek ujung gang dulu.","Nanti gantian. Kopinya masih panas."],
  ["gilang","fadli","Daftar timnya sudah penuh?","Masih kurang satu pemain."],
  ["arman","pak-hendra","Saya berangkat dulu, Pak.","Hati-hati di jalan!"],
];
function overheard(actors) {
  const visiting = visitSpeech(actors);
  if (visiting) return visiting;
  const meet = actors.find(a => a.visit.meet)?.visit.meet;
  const conversations = meet ? [[...meet.people, ...meet.lines], ...streetChats] : streetChats;
  for (const [a,b,line,answer] of conversations) {
    const one = actors.find(actor => actor.resident.id === a);
    const two = actors.find(actor => actor.resident.id === b);
    if (!one || !two || [one,two].some(actor => actor.visit.social || actor.visit.travel) || Math.abs(one.x-two.x) > 240) continue;
    if (a === "nara" && b === "gilang" && (village.pots || village.actions.carryPot === gameClock.day)) continue;
    const moment = gameClock.minutes - Math.max(one.visit.from,two.visit.from);
    if (moment >= 6) continue;
    const speaker = moment < 3 ? one : two;
    if (positionNear(player.x,speaker.x,300)) return {speaker, line:moment < 3 ? line : answer};
  }
}

const sharedWalks = {
  [field]: [355,"bangku di kiri lapangan","Waktu kita duduk di bangku itu, aku sampai lupa menghitung bintang."],
  [plaza]: [975,"ujung koridor dekat bioskop","Aku masih ingat kita jalan pelan supaya nggak cepat sampai bioskop."],
  [warung]: [950,"ujung warung sebelah kanan","Sejak kita berbagi teh di warung, rasanya jadi lain kalau minum sendiri."],
  [mainStreet]: [2475,"lampu di kiri kafe","Aku masih ingat bayangan kita di bawah lampu kafe."],
  [cinema]: [395,"poster film di kiri","Masih ingat film yang mau kita tonton berdua?"],
};
function restoreOuting(data) {
  if (!isCandidate(data?.id) || !Object.hasOwn(sharedWalks, data?.where) || !Number.isInteger(data.day) ||
      data.day < gameClock.day - 1 || data.day > gameClock.day) return null;
  return { id:data.id, where:data.where, day:data.day, done:data.done === true };
}
function outingMemory(id) {
  const trip = village.outing;
  if (trip?.done && trip.id === id && trip.day === gameClock.day-1) return sharedWalks[trip.where][2];
}
function activeWalk() {
  const trip = village.outing;
  return trip && !trip.done && trip.day === gameClock.day && trip.where === scene.id &&
    giftProgress.social.date?.id === trip.id && socialVisit(trip.id, trip.day, gameClock.minutes)?.social === "date" ? trip : null;
}
function strollChoice(id) {
  if (!sharedWalks[scene.id] || activeWalk() || village.outing?.day === gameClock.day && village.outing.done) return;
  return {label:"Jalan sebentar berdua, yuk.", close:true, action:() => {
    village.outing = { id, where:scene.id, day:gameClock.day, done:false };
    saveShift();
    villageNotice("Berjalan bersama " + personName(id) + " ke " + sharedWalks[scene.id][1] + ".");
  }};
}
function walkAction() {
  const trip = activeWalk();
  if (!trip || !nearVillagePoint(sharedWalks[trip.where][0],95)) return;
  return offerActivity("Berhenti berdua", () => {
    const actor = residentsAt(scene.id).find(a => a.resident.id === trip.id && a.visit.social === "date");
    if (!actor) return;
    trip.done = true;
    saveShift();
    openResidentCinematic(actor, dateConversation(trip.id));
  });
}

function helloOnStreet(id, visit) {
  if (visit.festival) return visit.festival+" mulai!";
  if (visit.dropBy) return "Ada yang di rumah?";
  if (birthdayOf(id)) return "Hari ini spesial!";
  if (visit.shelter) return "Berteduh dulu, yuk!";
  if (visit.tea) return village.actions.tehPemain === gameClock.day
    ? "Sampai besok, Nak." : companionAtTea() ? "Sini, ikut ngobrol!" : "Ada kursi kosong, Nak.";
  if (visit.call) return "";
  if (visit.meet) return "Sini, ikut duduk!";
  if (visit.travel) return id === "rafi" ? "Permisi, mau antar pesanan!" : "Permisi, ya!";
  if (id === "bu-tatik" && scene.id === melati && breadConversation()) return hasRequestBread() ? "Wangi roti, ya?" : "Nak, bisa titip sesuatu?";
  if (id === "nara" && scene.id === flowerPorch && !village.pots && gameClock.minutes < 490 && village.actions.carryPot !== gameClock.day) return "Aduh, berat juga…";
  if (id === "nara" && scene.id === field && lanternStory === "invited") return "Bisa bantu sebentar?";
  if (id === "ustaz-ridwan") return village.study?.route === "letters" ? "Masih ingat kartu kita?" : "Selamat datang, tetangga!";
  if (id === "bu-ratmi" && !village.garden?.stage) return "Mau bibit melati?";
  if (id === "maryam") return village.actions?.bookParcel ? "Buku dari Pak Ridwan, ya?" : "Ada cerita baru!";
  if (id === "nenek-sari" && !village.actions?.spices) return "Bantu Nenek sebentar, Nak.";
  if (id === "pak-harun" && gameClock.minutes < 420) return "Sudah bangun, Nak?";
  if (id === "salsa" && hasServed("bu-tatik") && missionProgress.breadRequest === "available") return "Bu Tatik titip roti lagi?";
  if (id === "bu-tatik" && scene.id === warung && hasServed(id) && missionProgress.breadRequest === "available") return "Nanti sore mampir ke balai, ya.";
  if (id === "bu-rina" && recipientAffinity(id) >= 1) return "Mampir minum teh, yuk!";
  return passingGreeting(id,visit);
}

const ball = { start:0, kicked:0 };
function aim() {
  return Math.sin((performance.now()-ball.start)/410);
}
function ballActivity() {
  return offerActivity(ball.start ? "Tendang saat di tengah!" : "Latihan tendangan · 10 mnt", () => {
    if (!ball.start) {
      if (gameClock.minutes > latestHour-10) return villageNotice("Sudah larut, besok lagi saja.");
      ball.start = performance.now();
      return;
    }
    ball.offset = aim();
    ball.kicked = performance.now();
    ball.start = 0;
    advanceGameTime(10);
    benefit(village.life,"bola");
    const goal = Math.abs(ball.offset) < .31;
    if (goal) village.actions.goal = gameClock.day;
    saveShift();
    villageNotice(goal ? "Gol! Bola meluncur masuk ke tengah gawang." : "Bola melebar. Coba lagi!");
  });
}

function drawVillage(ctx, where, time) {
  drawShop(ctx,where);
  drawTownCelebration(ctx,where);
  if (where===field) drawMeteors(ctx);
  if (where === flowerPorch) {
    const pot = giftImages.melati;
    const carrying = village.actions.carryPot === gameClock.day;
    const y = scene.garisPijak ?? environment.garisPijak;
    const x = carrying ? player.x / worldX(1) + (player.facing === "left" ? -60 : 60) : village.pots ? 1110 : 730;
    if (pot.naturalWidth) ctx.drawImage(pot, x-53, y-108-(carrying ? 96 : 0),106,106);
  }
  if (where !== field || !nearVillagePoint(1170,85) || isDrizzling(gameClock.day,gameClock.minutes)) ball.start = 0;
  if (where !== field) return;
  const t = ball.kicked ? Math.min(1,(performance.now() - ball.kicked)/650) : 1;
  const y = (scene.garisPijak ?? environment.garisPijak)-20;
  ctx.save();
  if (ball.start) {
    ctx.fillStyle = "#203332";
    ctx.fillRect(1024,406,254,20);
    ctx.fillStyle = "#a6db90";
    ctx.fillRect(1115,406,72,20);
    ctx.fillStyle = "#fff5db";
    ctx.fillRect(1146+aim()*116,400,10,32);
  }
  const u = t === 1 ? 0 : t;
  ctx.translate(1140+(ball.offset || 0)*u*265, y + (541-y)*u - Math.sin(u*Math.PI)*98);
  ctx.rotate(u*9);
  ctx.fillStyle = "#fff2d7";
  ctx.strokeStyle = "#293634";
  ctx.lineWidth = 2;
  ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle = "#293634";
  for(let i=0;i<5;i++){
    ctx.rotate(Math.PI*.4);
    ctx.beginPath();ctx.arc(17,0,4,0,Math.PI*2);ctx.fill();
  }
  ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
sideSceneProps.push({ front:drawVillage });

// Film bisu pendek, digambar langsung di layar studio.
function playFilm() {
  if (village.ticket !== gameClock.day || village.watched === gameClock.day) return;
  if (gameClock.minutes + 45 > latestHour) return villageNotice("Pemutaran terakhir sudah selesai.");
  village.ticket = 0;
  village.watched = gameClock.day;
  advanceGameTime(45);
  benefit(village.life,"film");
  updateGiftBag();
  saveShift();
  pauseSideWalk(true);
  filmScreen.hidden = false;
  const ctx = filmScreen.getContext("2d");
  const start = performance.now();
  function exit() {
    filmScreen.hidden = true;
    filmScreen.onclick = null;
    window.removeEventListener("keydown", skip, true);
    pauseSideWalk(false);
    world.focus();
  }
  function skip(event) {
    event.stopImmediatePropagation();
    if (event.key === "Escape" || event.key === "Enter") exit();
  }
  window.addEventListener("keydown", skip, true);
  filmScreen.onclick = exit;
  function shot(now) {
    if (filmScreen.hidden) return;
    const t = (now-start)/12000;
    if (t>=1) return exit();
    const p = motionPreference.matches ? Math.floor(t*3)/3 : t;
    const sky = ctx.createLinearGradient(0,0,0,540);
    sky.addColorStop(0,"#101831");
    sky.addColorStop(.58,"#986680");
    sky.addColorStop(.68,"#f8bc78");
    sky.addColorStop(1,"#12192d");
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,960,540);
    ctx.fillStyle = "#fff3c4";
    for(let i=0;i<94;i++) ctx.fillRect(i*153.27%960,50+i*83.1%180,2,2);
    ellipse(ctx,"#ffdf97",681,184+p*135,57,57);
    for(let j=0;j<3;j++){
      ctx.fillStyle=["#86546b","#523c5a","#232a46"][j];
      ctx.beginPath();
      ctx.moveTo(0,337);
      for(let x=0;x<=960;x+=4){
        const k = x+p*(j+1)*68;
        ctx.lineTo(x,234+j*30 + Math.sin(k/81+j)*32 + Math.cos(k/31)*9);
      }
      ctx.lineTo(960,351);ctx.lineTo(0,351);ctx.fill();
    }
    for(let i=0;i<180;i++){
      ctx.fillStyle=i%2?"#fff2b44d":"#29193340";
      ctx.fillRect((i*117.3+p*74)%960,351+i*81.13%146,16+i%37,2);
    }
    ctx.save();
    ctx.translate(-70+p*1090,407+4*Math.sin(p*48));
    ctx.fillStyle="#101c32";
    ctx.beginPath();
    ctx.moveTo(-81,-15);ctx.quadraticCurveTo(0,1,85,-18);ctx.lineTo(59,9);ctx.lineTo(-62,9);ctx.fill();
    ctx.fillRect(0,-133,4,130);
    ctx.fillStyle = "#ffe5b2";
    ctx.beginPath();ctx.moveTo(7,-129);ctx.quadraticCurveTo(63,-70,66,-30);ctx.lineTo(7,-20);ctx.fill();
    ctx.restore();
    ctx.fillStyle="#100f1c";ctx.fillRect(0,0,960,49);ctx.fillRect(0,493,960,47);
    ctx.textAlign="center";ctx.fillStyle="#fff1cd";
    ctx.font="italic 32px Georgia";
    ctx.fillText(t<.31 ? "Pulang Sebelum Pagi" : t<.68 ? "Laut menghapus setiap jejak…" : "…tapi tak pernah arah pulang.",480,126);
    ctx.font="16px system-ui";ctx.fillText("Ketuk untuk keluar",480,523);
    requestAnimationFrame(shot);
  }
  requestAnimationFrame(shot);
}

// Layar mengikuti orang yang disapa. Di kerumunan, sentuh langsung sosok yang dituju.
let villageCamera;
function updateSpeechTarget(cameraX, cameraY, viewWidth, viewHeight) {
  villageCamera = {cameraX,cameraY,viewWidth,viewHeight};
  if (!nearbySpeaker) return;
  const { screenX:x,height } = nearbySpeaker;
  const top = (scene.garisPijak ?? environment.garisPijak) - height;
  const px = (x-cameraX)/viewWidth;
  residentButton.hidden = px < 0 || px > 1 || !!activeWalk();
  residentButton.style.setProperty("--actor-x", (px*100) + "%");
  residentButton.style.top = ((top-cameraY)/viewHeight*100) + "%";
}
world.addEventListener("click", event => {
  if (!playing || walkingPaused || gameScreen.hidden || !villageCamera) return;
  const {cameraX,cameraY,viewWidth,viewHeight} = villageCamera;
  const rect = world.getBoundingClientRect();
  const x = cameraX + (event.clientX-rect.left)/rect.width*viewWidth;
  const y = cameraY + (event.clientY-rect.top)/rect.height*viewHeight;
  const dy = (scene.garisPijak ?? environment.garisPijak)-y;
  if (scene.id === warung && Math.abs(x-seatX)<42 && dy>=0 && dy<65) {
    const seat = seatAction();
    if (seat && !companionAtTea()) return seat.run();
  }
  const inFront = shopInfo[scene.id] && visibleNeighbors.some(a => !a.visit.job && Math.abs(x-a.screenX)<a.height*.23 && dy+35>=0 && dy+35<a.height);
  if (shopInfo[scene.id] && !inFront && shopSeller(scene.id) && y > 420 && y < 590) {
    const index = productSpots.findIndex(spot => Math.abs(x-spot-70)<78);
    if (index >= 0) {
      if (Math.abs(x-player.x/worldX(1))>350) return villageNotice("Dekati etalase dulu.");
      villageNotice(buyGift(shopProducts(scene.id)[index]));
      return;
    }
  }
  const actor = visibleNeighbors.filter(a => {
    const offset = shopInfo[scene.id] && !a.visit.job ? 35 : 0;
    return Math.abs(x-a.screenX)<a.height*.26 && dy+offset>=0 && dy+offset<a.height;
  })
    .sort((a,b) => Math.abs(x-a.screenX)-Math.abs(x-b.screenX))[0];
  if (!actor) return;
  if (!positionNear(player.x,actor.x,residentTalkReach)) return villageNotice("Dekati " + actor.resident.name + " untuk menyapa.");
  residentButton.dataset.resident = actor.resident.id;
  openResidentDialog();
});

function gatheringTogether(meet, time) {
  return meet.people.every(id =>
    effectiveResidentVisit(counterResidents.get(id), gameClock.day, time)?.meet === meet);
}
function meetNeighbors(id, visit) {
  const meet = visit.meet;
  if (!gatheringTogether(meet, gameClock.minutes)) return { line:"Tadi janjian di sini. Aku tunggu sebentar lagi.", choices:{} };
  if (village.actions["joined-" + meet.key] === gameClock.day) return {line:meet.response, choices:{}};
  if (meetConflict(meet)) return reconcilePair(meet);
  return {
    priority:true, line:meet.offer, choices:{ join:{ label:meet.help, action:() => {
      village.actions["joined-" + meet.key] = gameClock.day;
      village.actions["friends-"+meet.key]=gameClock.day;
      village.actions[meet.key] = gameClock.day;
      const result = answerSmallTalk(id,meet.response);
      saveShift();
      return result;
    } } },
  };
}
