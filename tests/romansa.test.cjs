const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ids = ("mas-fikri arman dimas bayu rangga yusuf pak-tono wira farel reza dava gilang ilham bima jovan fadli " +
  "tania riris selina maryam rania vina mira hana salsa nara").split(" ");

function sim(character = "alya") {
  const c = vm.createContext({
    morning:420, latestHour:1380, gameClock: { day: 1, minutes: 420 }, player: { character, x: 0 },
    gameScreen: { hidden: false }, scene: { id: "lapangan" },
    saveShift() {}, naraStoryAffinity: () => 0, formatGameTime: String,
    positionNear: (x,y,d) => Math.abs(x-y) < d,
    document: { querySelector: () => ({
      querySelector() { return this; }, content: { querySelectorAll: () => [] },
      setAttribute() {}, addEventListener() {},
    }) }, sideActions: {}, window: { addEventListener() {} },
  });
  for (const file of ["warga-data","rutinitas","katalog-rak","pelanggan","warga-kepribadian","obrolan-konter","giliran-konter","konter-mandiri","relasi-warga","kisah-cinta","romansa","momen-warga","sapaan","kontak","bunga-rafi","hadiah"]) {
    if (file === "hadiah") vm.runInContext(`
      function naraAffinity() { return giftAffinity("nara") }
    `,c);
    vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"),c,{ filename:file });
  }
  vm.runInContext(`
    this.stories = loveStories;
    this.loveRecord = loveRecord;
    this.routes = romanceRoutes;
    this.social = () => giftProgress.social;
    this.reload = () => restoreGiftProgress(JSON.parse(JSON.stringify(giftProgress)));
    this.start = id => { numberChoice(id)?.action(); changeFriendship(id, 2); romanceChoice(id).action() };
    this.present = id => {
      const product = giftCatalog.find(g => g.id === loveStories[id].favorite);
      giftView = {};
      giftProgress.bag[product.id] = 1;
      return giveGift(product,id);
    };
    this.roster = counterResidents;
  `, c);
  c.residentsAt = () => [];
  return c;
}

test("26 jalur dengan dialog, hadiah, dan waktu luang pada setiap hari", () => {
  const c = sim();
  assert.deepEqual(Object.keys(c.stories).sort(),ids.slice().sort());
  assert.deepEqual(Object.keys(c.routes).sort(),ids.slice().sort());
  assert.equal(new Set(Object.values(c.stories).map(s=>s.scene)).size,26);
  for (const id of ids) {
    c.present(id);
    assert.equal(c.recipientAffinity(id), 1, id);
    assert.equal(c.loveRecord(id).favoriteKnown,true);
    assert.match(c.present(id), /Sudah menerima/);
    assert.equal(c.romanceChoice(id),null);
    for (let day = 1; day <= 7; day++) {
      const slot = c.meetingSlot({id,day});
      assert.ok(!c.roster.get(id).visits.some(v => v.days.includes(day) && v.from < slot.until && v.until > slot.from), id);
    }
  }
  c.changeFriendship("rafi", 5);
  assert.equal(c.romanceChoice("rafi"), null);
  assert.equal(c.social().people.rafi,undefined);
});

for (const hero of ["alya","arga"]) test(hero + " · tiap kandidat bisa berkencan, pacaran, putus, dan balikan", () => {
  const c = sim(hero);
  for (const id of ids) {
    c.restoreGiftProgress();
    c.start(id);
    assert.equal(c.romanceChoice(id),null);
    assert.equal(c.loveStage(id),"Tertarik");
    assert.equal(c.relationshipMenu(id).choices.confess, undefined);
    for (let n = 0; n < c.stories[id].datesNeeded; n++) {
      c.relationshipMenu(id).choices.date.action();
      c.reload();
      c.gameClock.day++;
      c.morningLetters();
      const slot = c.meetingSlot(c.social().date);
      assert.equal(c.socialVisit(id,slot.day,slot.from-1),undefined);
      const visit = c.socialVisit(id,slot.day,slot.from);
      const convo = c.personalEncounter(id,visit);
      assert.equal(convo.line,n === 0 ? c.stories[id].scene : n === 1 ? c.stories[id].memory : c.stories[id].confession);
      convo.choices.detail.action();
      assert.equal(c.social().date,null);
      c.advanceSocialTime(420,1380);
      assert.equal(c.loveRecord(id).issue,null);
      c.romanceChoice(id)?.action();
    }
    c.gameClock.day++;
    c.romanceChoice(id)?.action();
    c.relationshipMenu(id).choices.confess.action();
    c.reload();
    assert.equal(c.social().partner,id);
    assert.equal(c.loveStage(id),"Pacaran");
    assert.equal(c.canCourt(ids.find(other => other !== id)),false);
    c.relationshipMenu(id).choices.separate.next().choices.end.action();
    c.reload();
    assert.equal(c.loveStage(id),"Mantan");
    assert.equal(c.relationshipMenu(id).choices.reunite,undefined);
    c.gameClock.day+=2;
    c.relationshipMenu(id).choices.reunite.action();
    assert.equal(c.social().partner,id);
  }
});

test("Pesan masuk, mampir, pembatalan, mangkir sekali, dan berbaikan setelah reload", () => {
  const c = sim();
  c.start("nara");
  c.gameClock.day++;
  c.morningLetters();
  c.reload();
  assert.equal(c.social().visit.id,"nara");
  c.advanceSocialTime(420,1380);
  assert.equal(c.loveRecord("nara").mail,"miss");
  assert.equal(c.bookDate("nara",3),true);
  c.cancelDate();
  c.gameClock.day++;
  c.advanceSocialTime(420,1380);
  assert.equal(c.romanceLevel("nara"),1);
  c.bookDate("nara",4);
  c.gameClock.day++;
  c.reload();
  c.advanceSocialTime(420,1380);
  c.reload();
  c.advanceSocialTime(420,1380);
  assert.equal(c.loveRecord("nara").issue,"missed");
  assert.equal(c.romanceLevel("nara"),.5);
  c.personalEncounter("nara",{}).choices.repair.action();
  assert.equal(c.romanceLevel("nara"),1);
  assert.equal(c.loveRecord("nara").issue,null);
});

test("Bunga memerlukan saksi dekat, lalu pertemuan nyata sebelum gosip sampai", () => {
  const c = sim();
  c.start("mira");
  c.changeRomance("mira",1);
  const actors = [{resident:c.roster.get("arman"),x:20},{resident:c.roster.get("bu-tatik"),x:400}];
  c.residentsAt = () => actors;
  const flower = {shop:"florist"};
  c.seeGift(flower,"arman");
  assert.equal(c.social().rumors.length,0);
  actors[1].x = 100;
  c.seeGift(flower,"arman");
  c.reload();
  assert.equal(c.social().rumors.length,1);
  c.effectiveResidentVisit = r => ({where:r.id === "mira" ? "lapangan" : "depan-konter"});
  c.residentPose = () => ({x:90});
  c.passGiftTalk(420,480);
  assert.equal(c.loveRecord("mira").issue,null);
  c.effectiveResidentVisit = () => ({where:"lapangan"});
  c.passGiftTalk(480,510);
  assert.equal(c.social().rumors.length,0);
  c.reload();
  assert.match(c.troubleLine("mira"),/Bu Tatik.*Arman/);
  assert.equal(c.loveRecord("mira").issue,"jealous");
  c.conflictConversation("mira").choices.dismiss.action();
  assert.equal(c.canCourt("mira"),false);
  c.gameClock.day++;
  c.conflictConversation("mira").choices.repair.action();
  assert.equal(c.canCourt("mira"),true);
});

test("Simpanan lama mempertahankan hati tanpa otomatis berpacaran",()=>{
  const c = sim();
  c.restoreGiftProgress({residents:{nara:{affinityUnits:8,romanceUnits:10}}});
  assert.equal(c.romanceLevel("nara"),5);
  assert.equal(c.recipientAffinity("nara"),4);
  assert.equal(c.social().partner,null);
  assert.ok(c.relationshipMenu("nara").choices.date);
});

test("Ajakan dan pernyataan cinta dari warga tetap menunggu persetujuan", () => {
  const c = sim();
  c.numberChoice("selina").action();
  c.changeFriendship("selina", 3);
  c.gameClock.day++;
  c.morningLetters();
  assert.equal(c.loveRecord("selina").mail,"invite");
  assert.equal(c.romanceLevel("selina"),0);
  assert.ok(c.bookDate("selina",2));
  for (let day = 2; day <= 4; day++) {
    c.gameClock.day = day;
    if (day > 2) c.bookDate("selina",day);
    c.dateConversation("selina").choices.detail.action();
  }
  c.gameClock.day = 6;
  c.morningLetters();
  c.reload();
  assert.equal(c.social().partner,null);
  const visit = c.meetingSlot(c.social().visit,true);
  c.personalEncounter("selina",visit).choices.wait.action();
  assert.equal(c.social().partner,null);
  assert.equal(c.canCourt("selina"),false);
  c.gameClock.day = 8;
  c.morningLetters();
  c.personalEncounter("selina",c.meetingSlot(c.social().visit,true)).choices.yes.action();
  assert.equal(c.social().partner,"selina");
});

test("Jadwal kencan dan kunjungan konter mandiri tidak menempatkan warga di dua tempat", () => {
  const c = sim();
  const week = {startedOn:4,startIndex:0};
  const receipts = [];
  for (let day = 8; day <= 100; day++) {
    for (const order of c.independentShift(week,receipts,day).orders) {
      receipts.push({customer:order.id});
      if (!ids.includes(order.who)) continue;
      const slot = c.meetingSlot({id:order.who,day});
      assert.ok(order.until <= slot.from || order.from >= slot.until, order.id);
    }
  }
});

test("Janji pemain didahulukan, kunjungan spontan tidak menggusur kencan", () => {
  const c = sim();
  c.start("arman");
  c.start("nara");
  c.bookDate("nara",2);
  assert.equal(c.bookDate("arman",2),false);
  c.gameClock.day++;
  c.morningLetters();
  assert.equal(c.social().visit,null);
  assert.equal(c.social().date.id,"nara");
});

test("Saksi langsung bisa cemburu tanpa menunggu gosip, warga biasa tetap teman", () => {
  const c = sim();
  c.start("arman");
  c.changeRomance("arman",1);
  c.residentsAt = () => [
    {resident:c.roster.get("arman"),x:70},{resident:c.roster.get("nara"),x:35},
  ];
  c.seeGift({shop:"florist"},"nara");
  assert.equal(c.loveRecord("arman").issue,"jealous");
  assert.equal(c.loveRecord("arman").source,null);
  assert.equal(c.social().rumors.length,0);
  assert.equal(c.bookDate("rafi",2),false);
});

test("Semua kandidat bisa berbelanja dan mengobrol, sapaan mengikuti relasi", () => {
  const c = sim();
  for (const id of ids) {
    c.restoreGiftProgress();
    assert.ok(vm.runInContext(`needKeys.some(k => counterNeeds[k].who === "${id}")`,c),id);
    assert.ok(c.counterSmallTalk(id).every(t => t.label && t.reply), id);
    c.start(id);
    c.bookDate(id,2);
    assert.match(c.counterOpening(id),/janji kita besok/);
    c.cancelDate();
    c.commitToPartner(id,"Iya");
    assert.match(c.counterOpening(id),/sayang/);
    c.relationshipTrouble(id,"missed");
    assert.match(c.counterOpening(id),/bicara/);
  }
});

test("Obrolan tersimpan per warga dan rekomendasi tepat menambah keakraban", () => {
  const c = sim();
  vm.runInContext('Object.assign(giftProgress.residents.riris, {counterDay:1, counterMemory:"meal"})', c);
  c.gameClock.day++;
  c.reload();
  assert.match(c.counterOpening("riris"),/makan/);
  assert.doesNotMatch(c.counterOpening("nara"),/makan/);
  const order = c.independentOrder(2, 995, "dengar");
  assert.equal(c.counterThanks(order,{id:"earbuds-tws"}),order.alternativeThanks);
  assert.equal(c.recipientAffinity("riris"),0);
  assert.equal(c.counterThanks(order,{id:"earphone-kabel"}),order.thanks);
  assert.equal(c.recipientAffinity("riris"),.5);
  c.gameClock.day = 7;
  assert.doesNotMatch(c.counterOpening("riris"),/makan/);
});

test("Semua pose momen tersedia berpasangan dan mengikuti jadwal warga", () => {
  const c = sim();
  const sheets = new Map();
  const moments = [];
  c.changeRomance("bayu", 3);
  for (const [id, resident] of c.roster) {
    for (const visit of resident.visits) {
      const { moment } = c.streetMomentFor(id, visit);
      assert.equal(Boolean(moment), Boolean(visit.moment), id);
      if (moment) moments.push([id, moment]);
    }
  }
  c.gameClock.minutes = 1170;
  for (const id of ["bayu","yusuf","gilang"]) {
    c.social().partner = id;
    c.changeRomance(id, 5);
    moments.push([id, c.eveningInvitation(id)]);
  }
  for (const [id, moment] of moments) {
    assert.ok(moment.askAt < moment.beats.length - 1);
    assert.equal(moment.answers.length, 2);
    for (const [name, frame, line] of moment.beats) {
      assert.ok(name.startsWith(id));
      if (Array.isArray(line)) assert.equal(line.length, moment.answers.length);
      if (!sheets.has(name)) sheets.set(name, new Set());
      sheets.get(name).add(frame);
    }
  }
  const folder = path.join(__dirname, "..", "assets", "warga", "momen");
  assert.deepEqual([...sheets.keys()].map(n => n + ".webp").sort(), fs.readdirSync(folder).sort());
  assert.equal(sheets.size, 11);
  for (const [name, frames] of sheets) assert.deepEqual([...frames].sort(), [0, 1], name);
});

test("Pilihan momen tersimpan, menghormati konflik dan berbagi batas obrolan harian", () => {
  for (const choice of [0, 1]) {
    const c = sim();
    c.changeRomance("bayu", 3);
    for (const id of ["bayu", "rangga"]) {
      const visit = c.roster.get(id).visits.find(v => v.moment);
      const { moment } = c.streetMomentFor(id, visit);
      assert.ok(moment);
      assert.equal(c.streetMomentFor(id, { ...visit, social: "date" }).moment, undefined);
      c.loveRecord(id).issue = "hurt";
      assert.equal(c.streetMomentFor(id, visit).moment, undefined);
      c.loveRecord(id).issue = null;
      if (choice === 1) c.answerSmallTalk(id, "Pagi!");
      c.finishStreetMoment(id, choice, "Sampai nanti!");
      c.reload();
      assert.equal(c.streetMomentFor(id, visit).recall, moment.recall[choice]);
      assert.equal(c.streetMomentFor(id, visit).moment, undefined);
      c.answerSmallTalk(id, "Pagi!");
      assert.equal(c.recipientAffinity(id), .5);
      assert.equal(c.romanceLevel(id), id === "bayu" ? 3 : 0);
      c.gameClock.day++;
      assert.ok(c.streetMomentFor(id, visit).moment);
    }
  }
});

test("Momen jalan tidak membuka pose privat, termasuk pada simpanan versi lama", () => {
  const c = sim();
  c.restoreGiftProgress({ residents: {
    yusuf: { momentDay: 1, momentChoice: 1 }, gilang: { momentDay: 1, momentChoice: 0 },
    bayu: { romanceUnits: 5 },
  } });
  const bayu = c.roster.get("bayu").visits[0];
  assert.ok(!c.streetMomentFor("bayu", bayu).moment);
  c.changeRomance("bayu", .5);
  assert.deepEqual([...new Set(c.streetMomentFor("bayu", bayu).moment.beats.map(b => b[0]))], ["bayu1", "bayu2"]);
  for (const id of ["yusuf", "gilang"]) {
    assert.equal(c.eveningMemory(id), "");
    for (const visit of c.roster.get(id).visits) {
      const { moment, recall } = c.streetMomentFor(id, visit);
      assert.equal(moment, undefined);
      assert.equal(recall, undefined);
    }
  }
});

test("Undangan kost hanya untuk pasangan lima hati yang sedang bebas", () => {
  for (const id of ["bayu", "gilang", "yusuf", "bima", "mas-fikri"]) {
    const c = sim();
    c.gameClock.minutes = 1170;
    c.changeRomance(id, 5);
    assert.equal(c.eveningInvitation(id), null);
    c.social().partner = "nara";
    assert.equal(c.eveningInvitation(id), null);
    c.social().partner = id;
    c.changeRomance(id, -.5);
    assert.equal(c.eveningInvitation(id), null);
    c.changeRomance(id, .5);
    c.gameClock.minutes = 1169;
    assert.equal(c.eveningInvitation(id), null);
    c.gameClock.minutes = 1170;
    for (const key of ["date", "visit"]) {
      c.social()[key] = { id, day: 1 };
      assert.equal(c.eveningInvitation(id), null);
      c.social()[key] = null;
    }
    c.loveRecord(id).issue = "jealous";
    assert.equal(c.eveningInvitation(id), null);
    c.loveRecord(id).issue = null;
    c.loveRecord(id).pauseUntil = 2;
    assert.equal(c.eveningInvitation(id), null);
    c.gameClock.day = 2;
    assert.ok(c.eveningInvitation(id));
    c.gameClock.minutes = 1380;
    assert.equal(c.eveningInvitation(id), null);
  }
});

test("Menunda bebas penalti, ingatan besok mengikuti pilihan dan bertahan setelah reload", () => {
  for (const id of ["bayu", "gilang", "yusuf", "bima", "mas-fikri"]) for (const choice of [0,1]) {
    const c = sim(choice ? "arga" : "alya");
    c.gameClock.minutes = 1190;
    c.social().partner = id;
    c.changeRomance(id, 5);
    c.recordEvening(id, null);
    c.reload();
    assert.equal(c.romanceLevel(id), 5);
    assert.equal(c.eveningInvitation(id), null);
    assert.equal(c.loveRecord(id).contact, 0);
    c.gameClock.day++;
    const story = c.eveningInvitation(id);
    c.recordEvening(id, choice);
    c.reload();
    assert.equal(c.eveningInvitation(id), null);
    assert.equal(c.loveRecord(id).contact, 2);
    c.gameClock.day++;
    c.gameClock.minutes = 420;
    c.morningLetters();
    c.reload();
    assert.equal(c.eveningMemory(id), story.recall[choice]);
    c.separateChoice(id).next().choices.end.action();
    assert.equal(c.eveningMemory(id), "");
  }
});

test("Cerita belanja mengikuti pelanggan dan hanya memberi keakraban sekali sehari", () => {
  const c = sim();
  c.counterRun = { rafiMissedOn: null };
  c.rememberPurchase({ id: "rafi" }, { id: "data-8", category: "data" });
  c.reload();
  assert.equal(c.passingGreeting("rafi", {}), "Paketnya pas!");
  assert.equal(c.recentNews("nara"), null);
  c.gameClock.day++;
  c.counterRun.rafiMissedOn = 1;
  assert.equal(c.passingGreeting("rafi", {}), "Kemarin kok tutup?");
  c.counterRun.rafiMissedOn = null;
  const story = c.recentNews("rafi");
  assert.match(c.discussNews("rafi", story[3]).line, /pancong/);
  c.reload();
  assert.equal(c.recentNews("rafi"), null);
  assert.equal(c.recipientAffinity("rafi"), .5);
  c.rememberPurchase({ id: "rafi-power-bank", portrait: "rafi" }, { id: "power-bank", category: "aksesori" });
  assert.match(c.recentNews("rafi")[2], /garansi/);
  c.discussNews("rafi", c.recentNews("rafi")[3]);
  c.reload();
  assert.equal(c.recipientAffinity("rafi"), .5);
  assert.equal(c.recentNews("rafi"), null);
});

test("Cerita hadiah menunggu 30 menit gim, mengalah pada konflik dan kedaluwarsa setelah besok", () => {
  const c = sim();
  c.present("gilang");
  c.present("bayu");
  c.reload();
  c.gameClock.minutes += 29;
  assert.equal(c.recentNews("gilang"), null);
  c.gameClock.minutes++;
  assert.match(c.recentNews("gilang")[0], /Bunga/);
  assert.match(c.recentNews("bayu")[0], /Roti/);
  c.loveRecord("gilang").issue = "hurt";
  assert.equal(c.recentNews("gilang"), null);
  assert.equal(c.passingGreeting("gilang", {}), "Bisa bicara sebentar?");
  c.gameClock.day++;
  c.gameClock.minutes = 420;
  assert.match(c.recentNews("bayu")[0], /Roti/);
  c.gameClock.day++;
  assert.equal(c.recentNews("bayu"), null);
});

test("Tukar nomor terjadi dengan persetujuan, balasan menyebut tempat saat membalas dan bertahan setelah reload",()=>{
  const c = sim();
  assert.ok(ids.every(id=>!c.hasNumber(id)));
  c.rememberPurchase({id:"nara"}, {category:"pulsa"});
  assert.equal(c.hasNumber("nara"), false);
  c.numberChoice("nara").action();
  c.reload();
  assert.equal(c.hasNumber("nara"), true);
  assert.equal(c.numberChoice("nara"), undefined);
  c.askWhere("nara");
  c.reload();
  c.effectiveResidentVisit = () => ({job:"Kios Bunga"});
  assert.equal(c.deliverPings(421),false);
  assert.equal(c.deliverPings(435),true);
  c.reload();
  assert.equal(c.deliverPings(445),false);
  assert.match(vm.runInContext("giftProgress.residents.nara.ping.text",c),/Kios Bunga/);
  c.gameClock.day++;
  c.reload();
  assert.equal(vm.runInContext("giftProgress.residents.nara.ping",c),null);
  assert.equal(c.hasNumber("nara"),true);
});

test("Save lama mempertahankan nomor pasangan, orang asing tidak mengirim pesan pribadi", () => {
  const c = sim();
  c.restoreGiftProgress({social:{ partner:"gilang" },residents:{gilang:{romanceUnits:10}}});
  assert.equal(c.hasNumber("gilang"),true);
  assert.equal(c.hasNumber("bayu"),false);
  c.restoreGiftProgress();
  c.changeFriendship("bayu",4);
  c.gameClock.day++;
  c.morningLetters();
  assert.equal(c.loveRecord("bayu").mail,null);
});

for (const hero of ["alya","arga"]) test(hero+" · lamaran, penundaan dan pernikahan terpisah untuk semua pasangan",()=>{
  const c=sim(hero);
  for (const id of ids) {
    c.restoreGiftProgress();
    c.start(id);
    c.changeRomance(id,5);
    c.loveRecord(id).dates=c.stories[id].datesNeeded+1;
    assert.equal(c.milestoneChoice(id),undefined);
    c.commitToPartner(id,"Ya.");
    assert.equal(c.bookDate(id,c.gameClock.day),true);
    const proposal=c.dateConversation(id).choices.milestone.next();
    proposal.choices.wait.next();
    assert.equal(c.loveStage(id),"Pacaran");
    proposal.choices.yes.action();
    c.reload();
    assert.equal(c.loveStage(id),"Bertunangan");
    assert.equal(c.milestoneChoice(id),undefined);
    c.gameClock.day++;
    assert.equal(c.bookDate(id,c.gameClock.day),true);
    c.dateConversation(id).choices.milestone.next().choices.yes.action();
    c.reload();
    assert.equal(c.loveStage(id),"Menikah");
    assert.equal(c.milestoneChoice(id),undefined);
    c.relationshipMenu(id).choices.separate.next().choices.end.action();
    assert.equal(c.loveRecord(id).married,0);
  }
});

test("Lanjutan malam Bayu memakai ilustrasi dan musik tersendiri serta diingat setelah memuat simpanan", () => {
  const c = sim("arga");
  c.gameClock.minutes = 1175;
  c.social().partner = "bayu";
  c.changeRomance("bayu", 5);
  const story = c.eveningInvitation("bayu");
  const root = path.join(__dirname, "..");
  assert.ok(fs.statSync(path.join(root,story.music)).size);
  assert.deepEqual(Array.from(story.encore, part => part.art), ["lagu","kecup","tatap","usap","genggam","temaram"]);
  assert.equal(story.encore.find(part => part.lightsOff).art, "tatap");
  for (const part of story.encore) {
    assert.ok(fs.statSync(path.join(root,"assets/cerita/bayu",part.art+".webp")).size);
    if (part !== story.encore.at(-1) && !part.next) assert.ok(part.yes && part.no && (part.reply || part.alternate));
    if (part.alternate) {
      assert.ok(story.encore.findIndex(next => next.art === part.alternate) > story.encore.indexOf(part));
      assert.ok(story.recall[part.alternateOutcome]);
    }
  }
  c.recordEvening("bayu",2);
  c.reload();
  assert.equal(c.eveningInvitation("bayu"), null);
  c.gameClock.day++;
  c.reload();
  // Simpanan versi 0.1.3 tetap mengenang bisikan, sebelum pilihan usap rambut ada.
  assert.match(c.eveningMemory("bayu"), /bisikanmu waktu lampunya padam/);
  c.recordEvening("bayu", story.encore.find(part => part.alternate).outcome);
  c.gameClock.day++;
  c.reload();
  assert.match(c.eveningMemory("bayu"), /rambut saya/);
  assert.equal(c.romanceLevel("bayu"), 5);
});

test("Memilih genggaman langsung menyimpan pesan Bayu yang berbeda tanpa mengurangi hati", () => {
  const c = sim("alya");
  c.gameClock.minutes = 1175;
  c.social().partner = "bayu";
  c.changeRomance("bayu", 5);
  const part = c.eveningInvitation("bayu").encore.find(part => part.alternate);
  assert.equal(part.alternate, "genggam");
  c.recordEvening("bayu", part.alternateOutcome);
  c.gameClock.day++;
  c.reload();
  assert.match(c.eveningMemory("bayu"), /gemetar/);
  assert.equal(c.romanceLevel("bayu"), 5);
});

test("Mas Fikri mengingat pilihan di gang, termasuk saat langsung pulang", () => {
  const c = sim();
  const id = "mas-fikri";
  c.gameClock.minutes = 1175;
  c.social().partner = id;
  c.changeRomance(id, 5);
  const { encore, recall } = c.eveningInvitation(id);
  const outcomes = [];
  assert.equal(encore[0].art, "sudut");
  for (const [index, part] of encore.entries()) {
    assert.ok(fs.statSync(path.join(__dirname, "../assets/cerita", id, part.art + ".webp")).size);
    if (part.alternate) {
      const target = encore.findIndex(next => (next.id ?? next.art) === part.alternate);
      assert.ok(target > index);
      assert.equal(encore[target].art, "pulang");
      assert.equal(target, encore.length - 1);
    }
    if (part.no) {
      assert.ok(part.alternate || part.reply);
      outcomes.push(part.alternateOutcome);
    }
    if (part.outcome != null) outcomes.push(part.outcome);
  }
  assert.deepEqual(outcomes, [0, 1, 2, 3, 4, 5]);
  assert.equal(new Set(recall).size, outcomes.length);
  for (const choice of outcomes) {
    c.recordEvening(id, choice);
    c.reload();
    c.gameClock.day++;
    assert.equal(c.eveningMemory(id), recall[choice]);
    assert.equal(c.romanceLevel(id), 5);
  }
});

test("Bima datang dengan seragam latihan dan mengingat setiap akhir kunjungan", () => {
  const c = sim("arga");
  c.gameClock.minutes = 1175;
  c.social().partner = "bima";
  c.changeRomance("bima", 5);
  const { portrait, encore, recall } = c.eveningInvitation("bima");
  assert.equal(portrait, 62);
  assert.equal(encore[0].art, "jersey");
  const folder = path.join(__dirname, "../assets/cerita/bima");
  const outcomes = new Set([0]);
  for (const [index, part] of encore.entries()) {
    assert.ok(fs.statSync(path.join(folder, part.art + ".webp")).size);
    if (part.alternate) assert.ok(encore.findIndex(next => next.art === part.alternate) > index);
    if (part.outcome != null) outcomes.add(part.outcome);
    if (part.alternateOutcome != null) outcomes.add(part.alternateOutcome);
  }
  assert.deepEqual(outcomes, new Set([0, 1, 2, 3, 4, 5]));
  assert.equal(new Set(recall).size, outcomes.size);
  for (const choice of outcomes) {
    c.recordEvening("bima", choice);
    c.reload();
    assert.equal(c.eveningInvitation("bima"), null);
    c.gameClock.day++;
    assert.equal(c.eveningMemory("bima"), recall[choice]);
    assert.equal(c.romanceLevel("bima"), 5);
  }
});

test("Surat Yusuf bercabang ke ilustrasi dan ingatan pagi sesuai pilihan", () => {
  const c = sim("arga");
  c.gameClock.minutes = 1175;
  c.social().partner = "yusuf";
  c.changeRomance("yusuf", 5);
  const { askAt, encoreAt, encore, recall } = c.eveningInvitation("yusuf");
  assert.equal(encoreAt, askAt + 1);
  assert.equal(encore[0].art, "seragam");
  const outcomes = new Set([0, 1]);
  for (const [index, part] of encore.entries()) {
    assert.ok(fs.statSync(path.join(__dirname, "../assets/cerita/yusuf", part.art + ".webp")).size);
    if (part.alternate) {
      const target = encore.findIndex(beat => (beat.id ?? beat.art) === part.alternate);
      assert.ok(target > index, part.alternate);
      assert.ok(encore[target].end || target === encore.length - 1);
      outcomes.add(part.alternateOutcome);
    }
    if (part.outcome != null) outcomes.add(part.outcome);
  }
  assert.deepEqual(outcomes, new Set([0, 1, 2, 3, 4, 5]));
  assert.equal(new Set(recall).size, outcomes.size);
  for (const choice of outcomes) {
    c.recordEvening("yusuf", choice);
    c.gameClock.day++;
    c.reload();
    assert.equal(c.eveningMemory("yusuf"), recall[choice]);
    assert.equal(c.romanceLevel("yusuf"), 5);
  }
});

test("Pilihan malam Gilang memiliki ilustrasi dan pesan pagi yang bertahan setelah dimuat ulang", () => {
  const c = sim("alya");
  c.gameClock.minutes = 1175;
  c.social().partner = "gilang";
  c.changeRomance("gilang", 5);
  const { encore, recall } = c.eveningInvitation("gilang");
  const outcomes = new Set([1]); // Genggaman tangan sebelum masuk ke ilustrasi penuh.
  for (const [index, part] of encore.entries()) {
    assert.ok(fs.statSync(path.join(__dirname, "../assets/cerita/gilang", part.art + ".webp")).size);
    if (part.alternate) assert.ok(encore.findIndex(next => next.art === part.alternate) > index);
    if (part.outcome != null) outcomes.add(part.outcome);
    if (part.alternateOutcome != null) outcomes.add(part.alternateOutcome);
  }
  assert.equal(encore.find(part => part.lightsOff).art, "redup");
  assert.deepEqual(outcomes, new Set([0, 1, 2, 3, 4, 5]));
  assert.equal(new Set(recall).size, outcomes.size);
  assert.match(recall[2], /kecupan semalam/);
  for (const choice of outcomes) {
    c.recordEvening("gilang", choice);
    c.reload();
    assert.equal(c.eveningInvitation("gilang"), null);
    c.gameClock.day++;
    c.reload();
    assert.equal(c.eveningMemory("gilang"), recall[choice]);
    assert.equal(c.romanceLevel("gilang"), 5);
  }
});
