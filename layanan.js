// Hasil negosiasi disimpan per kunjungan. Harga katalog tidak ikut berubah.
function shopReputation() {
  return counterRun.week?.reputation ?? 50;
}
function reviewService(points) {
  if (counterRun.freeShift) counterRun.week.reputation = Math.min(100,Math.max(0,shopReputation()+points));
}
function needsReply(order) {
  const booking = counterRun.promises?.booking;
  const held = booking?.state === "held" && booking.id === order.id;
  return Boolean(order.encounter || (order.bargain && !held && !counterRun.week?.deals?.[order.id]));
}
function saleOffer(order,item) {
  if (order.extra) {
    const first = products.find(p=>p.id===counterRun.pair?.id);
    if (!first || first.id===item.id || ![first.id,item.id].every(id=>id===order.product || id===order.extra)) return;
    return {...item, name:first.name+" + "+item.name, price:first.price+item.price, cost:first.cost+item.cost,
      items:[first.id,item.id]};
  }
  if (order.bargain && counterRun.week?.deals?.[order.id]==="cut") {
    return {...item, price:item.price-order.bargain, discount:order.bargain};
  }
  return item;
}
function basketReady(product) {
  const picks = [counterRun.pair,counterRun.picked];
  return product.items.every((id,i)=>{
    const pick = picks[i];
    const stack = counterRun.displays[pick?.slot];
    return pick?.id===id && stack?.id===id && stack.quantity>0 &&
      counterRun.stock[id]>0 && !lastReservedUnit(id);
  });
}
function consumeBasket() {
  for (const pick of [counterRun.pair,counterRun.picked]) {
    removeDisplayedUnit(pick.slot);
    counterRun.stock[pick.id]--;
  }
  counterRun.pair = null;
  counterRun.picked = null;
}
function keepFirstItem(pick) {
  counterRun.pair = pick;
  counterRun.picked = null;
  updateShelf();
  counterStep.focus();
}

function encounterLabel(order) {
  return {chat:"Mampir",price:"Tanya harga",complaint:"Keluhan"}[order.encounter];
}
function finishConversation(order,line,outcome,points) {
  if (counterRun.week.encounters[order.id]) return;
  counterRun.week.encounters[order.id] = outcome;
  reviewService(points);
  if (points>0 && !counterResidents.get(order.who).guest) answerSmallTalk(order.who,line);
  customerLine.textContent = "“"+line+"”";
  setCustomerMoment("thanking");
  advanceGameTime(5);
  saveShift();
  departureTimer = setTimeout(()=>walkCustomer("leaving"),motionPreference.matches ? 1100 : 2700);
}

function renderVisitChoices(order) {
  const kind = order.encounter;
  const item = products.find(p=>p.id===order.product);
  const choices = {};
  const done = (line,result="helped",points=1) => () => finishConversation(order,line,result,points);
  let line = order.request;
  if (kind==="chat") {
    const label = {rafi:"Duduk dulu. Mau air minum?",rio:"Masuk gang sempit, lalu ke kanan.",
      rangga:"Selamat! Besok aku mampir.", "bu-rina":"Sebentar lagi, Bu. Terima kasih."}[order.who];
    choices.welcome = {label,action:done(order.reply)};
    choices.busy = {label:"Maaf, lagi sibuk. Lain kali, ya.",action:done("Baik, sampai ketemu lagi!","later",0)};
  } else if (kind==="price") {
    choices.tell = {label:"Harganya "+rupiah(item.price)+".",action:done("Makasih, aku pikir dulu, ya. Nanti kalau cocok aku kembali.","quoted")};
    choices.later = {label:"Boleh mampir lagi nanti?",action:done("Baik, nanti aku cek lagi.","later",0)};
  } else if (kind==="complaint") {
    const prior = counterRun.receipts.find(r=>{
      const visit = readIndependentId(r.customer);
      return visit?.day===gameClock.day-1 && "keluhan-"+visit.key===readIndependentId(order.id).key;
    });
    choices.check = {label:"Cek struk kemarin",action:()=>{
      if (!prior) return finishConversation(order,"Nanti kubawa struknya dari rumah, ya.","later",0);
      customerLine.textContent = item.name+" · "+rupiah(prior.price)+(prior.serial ? " · "+prior.serial : "")+
        " — “Kalau begitu, apa yang bisa dibantu?”";
      options({
        help:{label:prior.serial ? "Catat permintaan garansi." : "Mari cek kecocokannya bersama.",action:done(order.reply,"assisted",2)},
        decline:{label:"Maaf, saya belum bisa bantu.",action:done("Baik, saya cari bantuan di tempat lain.","deferred",-1)},
      });
    }};
    choices.no = {label:"Saya tidak mau memeriksa.",action:done("Sayang sekali, padahal struknya masih ada.","dismissed",-2)};
  } else if (order.bargain) {
    const price = item.price-order.bargain;
    line = item.name+" biasanya "+rupiah(item.price)+", ya? Kalau "+rupiah(price)+" boleh?";
    function agree(deal) {
      counterRun.week.deals[order.id] = deal;
      saveShift();
      greetAtCounter(order);
      renderCounterStage();
    }
    choices.lower = {label:"Boleh, jadi "+rupiah(price)+".",action:()=>agree("cut")};
    choices.firm = {label:"Harga pas, "+rupiah(item.price)+".",action:()=>{
      const {day,from} = readIndependentId(order.id);
      if ((from+day)%3===0) finishConversation(order,"Belum cukup uangnya. Aku nabung dulu, ya.","declined",0);
      else agree("list");
    }};
  }
  customerLine.textContent = "“"+line+"”";
  function options(items) {
    renderDialogueAnswers(counterConversation,items,(_,choice)=>{
      if (currentOrder()===order && customerMoment==="standing") choice.action();
    });
    customerMessage.parentElement.scrollTop = 0;
  }
  options(choices);
}

function counterOrderText(order) {
  const intro = counterRun.week?.deals?.[order.id];
  const item = products.find(p=>p.id===order.product);
  if (intro) return "Jadi ambil "+item.name+" seharga "+rupiah(saleOffer(order,item).price)+". Ini "+rupiah(order.tender)+".";
  return order.request;
}
