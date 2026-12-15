const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function game() {
  const c = vm.createContext({
    gameClock:{day:1,minutes:400}, scene:{id:"depan-konter"}, village:{actions:{}},
    giftProgress:{bag:{melati:0,kelapa:0}}, sideSceneProps:[], Image:class {},
    saveShift(){ c.saved = JSON.stringify(c.village); }, updateGiftBag(){},
    answerSmallTalk(id,line){ return {line}; }, advanceGameTime(minutes){ c.gameClock.minutes += minutes; },
    offerActivity:(label,run)=>({label,run}), villageNotice(){},
    homeTitle:{},homeText:{},homeDialog:{showModal(){}}, pauseSideWalk(){},
    player:{x:430}, latestHour:1380,
  });
  for (const file of ["warga-data","warga-kepribadian","belajar","kegiatan"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"),c,{filename:file});
  }
  c.reload = () => {
    const data = JSON.parse(c.saved || "{}");
    c.village = {actions:data.actions ?? {},study:c.restoreStudy(data.study),garden:c.restoreGarden(data.garden)};
  };
  c.reload();
  return c;
}

test("Menolak atau melewati pertanyaan tidak mengulangnya saat bertemu lagi dan tetap bisa membantu Maryam", () => {
  for (const answer of ["other","skip"]) {
    const c = game();
    c.ridwanConversation().choices[answer].action();
    c.reload();
    const next = c.ridwanConversation().choices;
    assert.ok(!next.islam && !next.learn);
    next.books.action();
    c.reload();
    assert.match(c.activityGoods()[0],/Maryam/);
    c.scene.id="jalan-melati";
    c.neighborConversation("maryam").choices.deliver.action();
    assert.equal(c.activityGoods().length,0);
    assert.ok(!c.ridwanConversation().choices.books);
    assert.ok(next.revisit.next().choices.islam.next().choices.learn);
  }
});

test("Tiga kartu per halaman, petunjuk tanpa penalti, lanjut setelah reload dan ulang setelah tamat", () => {
  const c = game();
  c.ridwanConversation().choices.islam.next();
  c.reload();
  const letters = new Set();
  for (let page=0;page<=13;page++) {
    const preview = c.ridwanConversation().choices.learn.next();
    const lettersToday = new Set();
    const time = c.gameClock.minutes;
    for (let step=0;step<3;step++) {
      const q = c.lessonQuestion();
      const card = preview.examples.findIndex(([,name]) => q.line.includes(name+"?") || q.line.includes("“"+name+"”"));
      assert.ok(card>=0,q.line);
      const glyph = preview.examples[card][0];
      assert.equal(q.choices["card"+card].label,glyph);
      lettersToday.add(glyph);
      if (page<10) letters.add(glyph);
      const retry = q.choices["card"+((card+1)%3)].next();
      assert.match(retry.line,/Cari yang/);
      assert.equal(c.village.study.step,step);
      retry.choices["card"+card].next();
      c.reload();
      assert.equal(c.village.study.step,(step+1)%3);
    }
    assert.equal(lettersToday.size,3);
    assert.equal(c.gameClock.minutes,time+10);
    assert.equal(c.ridwanConversation().choices.learn,undefined);
    c.gameClock.day++;
  }
  assert.equal(letters.size,29);
});

test("Stek, siram pada dua pagi berbeda, lalu panen satu melati tanpa menggandakan hadiah", () => {
  const c=game();
  c.neighborConversation("bu-ratmi").choices.seed.action();
  assert.match(c.activityGoods()[0],/Bibit/);
  c.careForJasmine().run();
  c.careForJasmine().run();
  c.reload();
  assert.equal(c.village.garden.stage,2);
  c.gameClock.day=2;
  c.careForJasmine().run();
  c.gameClock.day=3;
  c.gameClock.minutes=860;
  c.careForJasmine().run();
  assert.equal(c.village.garden.stage,3);
  c.gameClock.day=4;
  c.gameClock.minutes=435;
  c.careForJasmine().run();
  assert.equal(c.village.garden.stage,4);
  c.careForJasmine().run();
  c.careForJasmine().run();
  assert.equal(c.giftProgress.bag.melati,1);
});

test("Buku bisa dibaca ulang di meja, dibahas dan dikembalikan tanpa menghabiskan waktu dua kali", () => {
  const c=game();
  c.scene.id="jalan-melati";
  const titles = new Set();
  for(const day of [3,6,10]) {
    c.gameClock.day=day;
    c.neighborConversation("maryam").choices.loan.action();
    c.reload();
    const time=c.gameClock.minutes;
    c.neighborhoodActivity("rumah-pemain").run();
    titles.add(c.homeTitle.textContent);
    c.neighborhoodActivity("rumah-pemain").run();
    assert.equal(c.gameClock.minutes,time+10);
    c.reload();
    assert.ok(c.maryamBooks().choices.no.line);
    c.maryamBooks().choices.yes.action();
    assert.equal(c.activityGoods().length,0);
    assert.equal(c.maryamBooks(),undefined);
  }
  assert.equal(titles.size,3);
});

test("Bumbu hanya bisa diserahkan di warung dan bertahan hingga hari berikutnya", () => {
  const c=game();
  c.scene.id="jalan-besar";
  c.neighborConversation("nenek-sari").choices.turmeric.action();
  c.gameClock.day++;
  c.reload();
  c.scene.id="jalan-melati";
  assert.equal(c.neighborConversation("bu-tatik"),undefined);
  c.scene.id="warung-bu-tatik";
  c.neighborConversation("bu-tatik").choices.spices.action();
  assert.equal(c.giftProgress.bag.kelapa,1);
  assert.equal(c.neighborConversation("bu-tatik"),undefined);
  assert.equal(c.neighborConversation("nenek-sari"),undefined);
});
