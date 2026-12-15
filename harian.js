const lifeGlance = document.querySelector("#life-glance");
const bagLife = document.querySelector("#daily-life");
lifeGlance.addEventListener("click",()=>openGiftDialog("bag"));

function refreshGlance() {
  const life = village.life;
  if (!life) return;
  const state = condition(life);
  const text = state.split(" · ")[0];
  if (lifeGlance.textContent!==text) {
    lifeGlance.textContent = text;
    lifeGlance.classList.toggle("low",!["Nyaman","Bersemangat"].includes(text));
  }
  lifeGlance.title = state+" · Buka tas";
  lifeGlance.setAttribute("aria-label",lifeGlance.title);
}
function dailyText(parent,tag,text) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function dailyAction(parent,label,fn) {
  const button = dailyText(parent,"button",label);
  button.type = "button";
  button.className = "hud-button";
  button.addEventListener("click",fn);
  return button;
}
function consumeSnack(id,name) {
  if (!giftDialog.open || giftView.mode!=="bag") return;
  if (gameClock.minutes+5>latestHour) return renderGiftDialog("Sudah larut, simpan untuk besok pagi.");
  if (["belanjaBag","pasarBag"].includes(id)) {
    if (!village.actions[id]) return;
    delete village.actions[id];
  } else {
    if (!(giftProgress.bag[id]>0)) return;
    if (id==="mentega" && missionProgress.breadRequest==="accepted" && giftProgress.bag[id]===1)
      return renderGiftDialog("Roti terakhir ini titipan Bu Tatik. Beli satu lagi untuk dimakan.");
    giftProgress.bag[id]--;
  }
  advanceGameTime(5);
  benefit(village.life,id);
  updateGiftBag();
  saveShift();
  renderGiftDialog(name+" habis. "+(id==="belanjaBag" ? "Badan lebih segar." : "Perut lebih terisi."));
  giftClose.focus({preventScroll:true});
}
function renderLifeBag(mode) {
  bagLife.hidden = mode!=="bag";
  bagLife.replaceChildren();
  if (bagLife.hidden) return;
  const life = village.life;
  const calendar = villageDate(gameClock.day);
  dailyText(bagLife,"small",calendar.stamp+" · Musim "+calendar.season.toLowerCase());
  for (const note of todaysNews()) dailyText(bagLife,"p",note);
  dailyText(bagLife,"h3",playerName.textContent+" · "+condition(life));
  const group = dailyText(bagLife,"div","");
  group.className = "daily-meters";
  for (const [key,[name,,color]] of Object.entries(needsInfo)) {
    const label = dailyText(group,"label",name);
    const value = Math.round(life[key]);
    dailyText(label,"strong",value);
    const bar = dailyText(label,"progress","");
    bar.max = 100;
    bar.value = value;
    bar.style.setProperty("--tone",color);
  }
  dailyText(bagLife,"p",habitHint(life)+(workDuration(life)>10 ? " Melayani satu pesanan perlu "+workDuration(life)+" menit." : ""));
  for (const [id,label] of [["pasarBag","Pisang"],["belanjaBag","Air mineral"]]) {
    if (village.actions[id]) dailyAction(bagLife,(id==="pasarBag" ? "Makan pisang" : "Minum air")+" · 5 mnt",()=>consumeSnack(id,label));
  }
  if (life.bills) dailyText(bagLife,"p","Tagihan di meja kost · "+rupiah(life.bills*weeklyBill));
  else if (gameClock.day-life.start<7) dailyText(bagLife,"p","Kost dan listrik · "+rupiah(weeklyBill)+" tiap 7 hari. Buku kas di kanan meja kost.");
}

const accounts = document.querySelector("#accounts");
function drawAccounts(message="") {
  const life=village.life;
  const week=counterRun.week;
  const remaining=7-(gameClock.day-life.start)%7;
  const bill=life.bills*weeklyBill;
  const page=accounts.querySelector("section");
  page.replaceChildren();
  dailyText(page,"small",villageDate(gameClock.day).stamp);
  dailyText(page,"h3","Kas tersedia · "+rupiah(counterRun.cash));
  dailyText(page,"p","Kost "+rupiah(rentPerWeek)+" dan listrik "+rupiah(powerPerWeek)+" per minggu. Tagihan baru dalam "+remaining+" hari.");
  dailyText(page,"p","Sudah dibayar "+rupiah(life.paid)+" · Tertunda "+rupiah(bill));
  function pay(kind,price,label) {
    const button=dailyAction(page,label+" · "+rupiah(price),()=>{
      if (!accounts.open || !deskPurchase(kind)) return;
      updateBalances();
      updateShelf();
      saveShift();
      drawAccounts(kind==="bill" ? "Satu minggu lunas." : "Renovasi selesai. Cek rak kanan di konter.");
    });
    button.disabled=counterRun.cash<price;
  }
  if (bill) pay("bill",weeklyBill,"Bayar satu minggu");
  for (const receipt of counterRun.receipts) {
    if (!receipt.payOn || receipt.paid && receipt.paid!==gameClock.day) continue;
    dailyText(page,"p",personName(shopperId(receipt))+" · "+rupiah(receipt.price)+(receipt.paid ? " lunas pagi ini" : " dibayar besok pagi"));
  }
  dailyText(page,"h3","Konter · Tingkat "+((week?.level??0)+1));
  const next=improvements[week?.level??0];
  if (next) {
    dailyText(page,"p",next.detail);
    if (week) pay("upgrade",next.cost,next.name);
    else dailyText(page,"p","Renovasi tersedia setelah giliran ketiga.");
  } else dailyText(page,"p","Etalase tambahan dan kursi kerja sudah terpasang.");
  if (week) dailyText(page,"p","Setiap Rabu ada promo di konter seberang. Reputasi 70 atau lebih menjaga kunjungan tetap ramai.");
  accounts.querySelector("output").textContent=message;
}
function openAccounts() {
  drawAccounts();
  openWalkMenu(accounts);
}
accounts.addEventListener("close",()=>{pauseSideWalk(false);world.focus({preventScroll:true});});
