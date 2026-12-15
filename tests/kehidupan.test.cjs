const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
function sim() {
  const ctx=vm.createContext({morning:390,latestHour:1380,gameClock:{day:1,minutes:390},
    counterRun:{stock:{},cash:120000,restockSpent:0,receipts:[],drawer:{},queue:[]},
    village:{actions:{}},changeFriendship(){},saveShift(){},effectiveResidentVisit(){},
    addToDrawer(drawer,n){drawer.total=(drawer.total??0)+n;}});
  for(const file of ["warga-data","rutinitas","kehidupan","katalog-rak","usaha","kalender"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file+".js"),"utf8"),ctx,{filename:file});
  }
  vm.runInContext("this.items=shelfStock;this.people=residents;village.life=restoreLife(null,1)",ctx);
  return ctx;
}

test("Jam berjalan dan menunggu mengubah kondisi secara konsisten setelah reload",()=>{
  const c=sim(), life=c.village.life;
  let copy=c.restoreLife(life,1);
  c.useMinutes(life,820);
  for(let i=0;i<820;i++) {
    c.useMinutes(copy,1);
    if(i===405) copy=c.restoreLife(JSON.parse(JSON.stringify(copy)),1);
  }
  for(const k of ["food","energy","mood","clean"]) assert.ok(Math.abs(life[k]-copy[k])<1e-6);
  assert.match(c.condition(life),/Lapar/);
  assert.equal(c.workDuration(life),12);
  c.benefit(life,"makan");
  c.benefit(life,"mandi");
  assert.equal(life.clean,100);
  assert.equal(c.workDuration(life),10);
  for(let i=0;i<25;i++) c.workAtShop(life);
  assert.equal(life.energy,0);
  assert.equal(c.workDuration(life),15);
  c.freshMorning(life,2,1365);
  assert.ok(life.energy>=65 && life.food>0 && life.served===0);
});

test("Save lama tidak ditagih surut dan tagihan baru tidak mengambil kas tanpa izin",()=>{
  const c=sim();
  const life=c.village.life=c.restoreLife(null,45);
  for(let day=46;day<=59;day++) c.freshMorning(life,day,1080);
  assert.equal(life.bills,2);
  assert.equal(c.counterRun.cash,120000);
  assert.ok(c.deskPurchase("bill"));
  assert.equal(c.counterRun.cash,100000);
  assert.equal(life.bills,1);
  c.counterRun.cash=5000;
  assert.equal(c.deskPurchase("bill"),false);
  assert.equal(life.bills,1);
});

test("Harga harian dan biaya rata-rata dua produk tetap cocok dengan stok",()=>{
  const c=sim(),run=c.counterRun;
  const [first,second]=c.items;
  run.week={level:0,reputation:50};
  for(const item of [first,second]){
    run.stock[item.id]=1;
    assert.equal(c.distributorCost(item,5,null),item.cost);
    assert.notEqual(c.distributorCost(item,1,run.week),c.distributorCost(item,2,run.week));
    c.recordRestock(item,item.cost+1000);
  }
  run.stockValue=c.restoreStockValue(JSON.parse(JSON.stringify(run.stockValue)),run.stock);
  assert.equal(c.soldCost({...second,items:[first.id,second.id]}),first.cost+second.cost+1000);
  assert.equal(run.stockValue[first.id],first.cost+500);
  assert.equal(run.stockValue[second.id],second.cost+500);
});

test("Utang masuk tepat sekali ke kas dan laci setelah pergantian hari",()=>{
  const c=sim(),run=c.counterRun;
  run.receipts=[{price:12000,payOn:2}];
  assert.equal(c.receiveCredit(),0);
  c.gameClock.day=2;
  assert.equal(c.receiveCredit(),12000);
  run.receipts=JSON.parse(JSON.stringify(run.receipts));
  assert.equal(c.receiveCredit(),0);
  assert.equal(run.drawer.total,12000);
  assert.equal(run.cash,132000);
});

test("Acara, pindahan dan ulang tahun mengikuti kalender 360 hari",()=>{
  const c=sim();
  const harun=c.people.find(r=>r.id==="pak-harun");
  const host=c.people.find(r=>r.id==="pak-darto");
  assert.equal(c.villageVisit(harun,30,500).where,"depan-konter");
  assert.equal(c.villageVisit(harun,31,500).where,"jalan-melati");
  assert.equal(c.villageDate(361).year,2);
  assert.equal(c.villageDate(151).season,"Kemarau");
  const birthdays=new Set();
  for(let day=1;day<=360;day++) {
    c.gameClock.day=day;
    for(const r of c.people) if(c.birthdayOf(r.id)) birthdays.add(r.id);
    if(c.townEvent(day)) assert.equal(c.villageVisit(host,day,520)?.festival,c.townEvent(day));
  }
  assert.equal(birthdays.size,c.people.length);
});

test("Ketiga pasangan warga dapat berselisih, berdamai dan mengingat bantuan",()=>{
  const c=sim();
  for(let day=1;day<=6;day++) {
    c.gameClock.day=day;
    const meet=c.neighborhoodGathering(day);
    c.recordMeet(meet);
    assert.equal(c.meetConflict(meet),day>=4);
    if(day<4) continue;
    c.reconcilePair(meet).choices.peace.action();
    assert.ok(!c.meetConflict(meet));
    assert.equal(c.village.actions["peace-"+meet.key],day);
  }
});

test("Perselisihan juga bisa selesai meski pemain tidak datang",()=>{
  const c=sim();
  const meet=c.neighborhoodGathering(4);
  for(const day of [4,7,10]) {
    c.gameClock.day=day;
    c.recordMeet(meet);
    assert.equal(c.meetConflict(meet),day!==10);
  }
});
