const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

function town(day, actions = {}) {
  const ctx = vm.createContext({
    morning:390, latestHour:1380, gameClock:{day, minutes:660}, village:{actions},
    counterRun:{receipts:[]}, Image:class {}, tone(){}, player:{},worldX:x=>x,
    activityReply:(id,line)=>({line}),
    advanceGameTime(minutes) {
      const before = ctx.gameClock.minutes;
      ctx.gameClock.minutes += minutes;
      ctx.advanceVisits(before,ctx.gameClock.minutes);
    },
  });
  for (const file of ["warga-data","rutinitas","singgah"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"),ctx,{filename:file});
  }
  vm.runInContext(`
    this.counterResidents = new Map(residents.map(r=>[r.id,r]));
    this.effectiveResidentVisit = villageVisit;
    this.check = call=>Boolean(visitStories[call.key]);
  `,ctx);
  return ctx;
}

test("360 hari Kenanga: kunjungan nyata mengikuti giliran, perjalanan, hujan dan pindahan", () => {
  const c=town(1);
  const seen=new Set();
  for(let day=1;day<=360;day++) {
    c.gameClock.day=day;
    const call=c.neighborhoodCall(day);
    if (call) {
      assert.ok(c.check(call));
      assert.ok(c.callTogether(call,call.from+10),call.key+" hari "+day);
      if (call.key==="jemuran") assert.ok(c.isDrizzling(day,call.from));
      seen.add(call.key);
    }
    const meet=c.neighborhoodGathering(day);
    for (const id of meet.people) assert.equal(c.villageVisit(c.counterResidents.get(id),day,meet.from+10)?.meet,meet);
    for(const id of new Set(["pak-harun", "rafi", ...meet.people, ...(call?[call.who]:[])])) {
      let cursor=c.morning;
      for(const stop of c.itinerary(c.counterResidents.get(id),day).sort((a,b)=>a.from-b.from)) {
        assert.ok(stop.from>=cursor-1e-6 && stop.until>stop.from && stop.until<=1380,id+" hari "+day);
        cursor=stop.until;
      }
    }
  }
  assert.equal(seen.size,7);
});

test("Lewat saat tidur atau bekerja menghasilkan ingatan yang sama dengan berjalan per menit", () => {
  const asleep=town(1), walking=town(1);
  asleep.advanceVisits(390,1380);
  for(let t=390;t<1380;t++) walking.advanceVisits(t,t+1);
  assert.deepEqual(asleep.village.actions,walking.village.actions);
  assert.equal(asleep.advanceVisits(390,1380),false);
  const tomorrow=town(2,JSON.parse(JSON.stringify(asleep.village.actions)));
  assert.match(tomorrow.visitMemory("pak-harun"),/Rafi/);
  assert.match(tomorrow.visitMemory("rafi"),/klakson/);
  assert.match(tomorrow.visitMemory("salsa"),/keranjang/);
  assert.equal(tomorrow.visitMemory("bu-tatik"),undefined);
});

test("Temani Pak Harun, bantu Hana, lalu muat ulang. Cerita yang dilewatkan tidak mengganti pilihan pemain",()=>{
  const c=town(1);
  c.gameClock.minutes=679;
  c.teaConversation().choices.listen.next().choices.gate.action();
  assert.equal(c.gameClock.minutes,689);
  assert.equal(c.village.actions.tehRafi,undefined);
  const call=c.neighborhoodCall(1);
  c.gameClock.minutes=call.from+1;
  c.callConversation(call).choices.help.action();
  c.advanceVisits(call.from+1,1380);
  const tomorrow=town(2,JSON.parse(JSON.stringify(c.village.actions)));
  assert.match(tomorrow.visitMemory("pak-harun"),/Pagar/);
  for (const id of ["hana","salsa"]) assert.match(tomorrow.visitMemory(id),/pita/);
});

test("Tidak ada kenangan palsu saat warga absen, Bu Tatik bisa menggantikan Rafi",()=>{
  const c=town(1);
  c.effectiveResidentVisit=(person,day,minute)=>!["rafi","salsa"].includes(person.id) && c.villageVisit(person,day,minute);
  c.advanceVisits(390,1380);
  c.gameClock.day=2;
  assert.match(c.visitMemory("pak-harun"),/Bu Tatik/);
  assert.equal(c.visitMemory("hana"),undefined);
  assert.equal(c.visitMemory("rafi"),undefined);
});

test("Rekaman terbuka lewat pembelian, sekali per slot, tetap ada sesudah Pak Harun pindah",()=>{
  const c=town(31);
  assert.ok(c.atStop("pak-harun","warung-bu-tatik",660)?.tea);
  assert.equal(c.teaConversation().choices.record,undefined);
  c.counterRun.receipts.push({customer:"bu-tatik-charger"});
  c.teaConversation().choices.record.next().choices.save.action();
  assert.equal(c.village.actions.rekamGang,31);
  c.gameClock.day++;
  assert.match(c.visitMemory("pak-harun"),/rekaman/);
  assert.equal(c.teaConversation().choices.record,undefined);
  assert.equal(town(32).visitMemory("pak-harun"),undefined);
});

test("Tebakan berganti setelah pemain kembali dan sesi duduk berhenti saat berjalan",()=>{
  const c=town(1);
  c.scene={id:"warung-bu-tatik"};
  c.teaConversation().choices.listen.next().choices.motor.action();
  assert.ok(c.playerAtTea());
  c.player.x+=2;
  assert.ok(!c.playerAtTea());
  c.gameClock.day=3;
  c.teaConversation().choices.listen.next().choices.bird.action();
  c.gameClock.day=5;
  c.teaConversation().choices.listen.next().choices.post.action();
  c.gameClock.day=7;
  assert.match(c.teaConversation().choices.listen.label,/minum teh/);
});

test("Bangku diisi satu tamu yang benar-benar datang lalu kosong lagi",()=>{
  const c=town(1);
  for (const [day,guest] of [[1,"rafi"],[3,"bu-tatik"]]) {
    c.gameClock.day=day;
    c.advanceVisits(660,688);
    for(const id of ["rafi","bu-tatik"]) {
      const visit=c.atStop(id,"warung-bu-tatik",688);
      const p=c.companionPose(id,visit,688,180);
      assert.equal(Boolean(p?.seated),guest===id);
      assert.equal(c.companionPose(id,visit,700,180),undefined);
    }
  }
});
