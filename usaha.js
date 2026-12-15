// Tagihan tidak menarik uang otomatis. Harga dan biaya barang dicatat terpisah.
const rentPerWeek = 15000;
const powerPerWeek = 5000;
const weeklyBill = rentPerWeek + powerPerWeek;
const improvements = [
  {name:"Etalase kaca dua petak",cost:45000,detail:"Tambahan dua tempat untuk power bank, TWS, atau dudukan HP di meja rak kanan."},
  {name:"Kursi kerja dan lampu etalase",cost:60000,detail:"Hemat dua poin energi setiap kali melayani dan lebih banyak pelanggan lewat."},
];

function distributorCost(product,day,week) {
  if (!week) return product.cost;
  const cycle = (day+shelfStock.indexOf(product)*3)%7;
  const difference = [-1000,0,500,0,-500,500,1000][cycle];
  return product.cost+difference;
}
function stockCost(item) {
  const quantity = counterRun.stock[item.id];
  const total = counterRun.stockValue?.[item.id];
  return quantity && Number.isSafeInteger(total) ? Math.round(total/quantity) : item.cost;
}
function recordRestock(item,cost) {
  const count = counterRun.stock[item.id];
  const values = counterRun.stockValue ??= {};
  values[item.id] = (values[item.id] ?? item.cost*count)+cost;
  counterRun.stock[item.id]++;
  counterRun.cash-=cost;
  counterRun.restockSpent+=cost;
}
function soldCost(product) {
  if (product.stock===undefined) return product.cost;
  let cost=0;
  for (const id of product.items ?? [product.id]) {
    const item = shelfStock.find(item=>item.id===id);
    const unit = stockCost(item);
    cost+=unit;
    if (counterRun.stockValue?.[id]!==undefined) counterRun.stockValue[id]-=unit;
  }
  return cost;
}
function restoreStockValue(saved,stock) {
  const values = {};
  for (const {id,cost} of shelfStock) {
    const total = saved?.[id];
    if (Number.isSafeInteger(total) && total>=(cost-1000)*stock[id] && total<=(cost+1000)*stock[id]) values[id]=total;
  }
  return values;
}

function shopperId(receipt) {
  const visit = readIndependentId(receipt.customer);
  if (visit) return counterNeeds[visit.key].who;
  const order = counterRun.queue.find(o=>o.id===receipt.customer);
  return order?.portrait ?? order?.id;
}
function isRegular(id) {
  return counterRun.receipts.filter(r=>shopperId(r)===id).length>=2;
}
function allowCredit(order,product) {
  return Boolean(counterRun.freeShift && !order.encounter && !counterResidents.get(order.who).guest &&
    product.price<=30000 && isRegular(order.who) && !counterRun.receipts.some(r=>r.payOn && !r.paid));
}
function receiveCredit() {
  let paid=0;
  for (const r of counterRun.receipts) {
    if (!r.paid && Number.isSafeInteger(r.payOn) && r.payOn<=gameClock.day && r.price>0 && r.price<=30000) {
      r.paid=gameClock.day;
      counterRun.cash+=r.price;
      addToDrawer(counterRun.drawer,r.price);
      paid+=r.price;
    }
  }
  return paid;
}
function deskPurchase(kind) {
  const life=village.life;
  const week=counterRun.week;
  const upgrade=week && improvements[week.level];
  const price=kind==="bill" ? (life.bills ? weeklyBill : 0) : upgrade?.cost;
  if (!price || counterRun.cash<price) return false;
  counterRun.cash-=price;
  if (kind==="bill") {
    life.bills--;
    life.paid+=price;
  } else {
    week.level++;
    week.reputation=Math.min(100,week.reputation+5);
  }
  return true;
}
