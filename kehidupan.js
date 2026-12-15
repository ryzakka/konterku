// Perubahan memakai menit gim. Pecahan disimpan agar berjalan dan menunggu setara.
const needsInfo = {
  energy:["Energi","Lelah","#ffcc73"], food:["Kenyang","Lapar","#f1a27d"],
  clean:["Kebersihan","Gerah","#90d9ef"], mood:["Suasana hati","Murung","#ef9db3"],
};
const nourishment = {
  makan:[15,72,0,9], kelontong:[5,14,0,8], kopi:[24,6,0,12],
  pasarBag:[7,24,0,4], belanjaBag:[9,0,0,3],
  mentega:[9,32,0,6], cokelat:[7,28,0,13], kelapa:[10,34,0,6],
  mandi:[5,0,100,8], istirahat:[24,0,0,6], film:[12,0,0,20], kencan:[5,0,0,15],
  ronda:[-8,-4,-3,10], bola:[-6,-3,-7,8], ngobrol:[0,0,0,4],
};
const boundNeed = value => Math.min(100,Math.max(0,value));
function restoreLife(data,day) {
  const initial = {energy:94,food:58,clean:62,mood:78};
  for (const key of Object.keys(initial)) {
    if (Number.isFinite(data?.[key])) initial[key] = boundNeed(data[key]);
  }
  const count = n => Number.isSafeInteger(n) && n>=0 ? n : 0;
  return {...initial, bills:count(data?.bills),
    start:count(data?.start) && data.start<=day ? data.start : day,
    served:count(data?.served), rested:count(data?.rested), paid:count(data?.paid)};
}
function useMinutes(life,minutes) {
  if (minutes<=0) return;
  const lowTime = (value,rate) => Math.max(0,minutes-Math.max(0,value-25)/rate);
  const hungry = lowTime(life.food,.083);
  const sticky = lowTime(life.clean,.052);
  life.food = boundNeed(life.food-minutes*.083);
  life.clean = boundNeed(life.clean-minutes*.052);
  life.energy = boundNeed(life.energy-minutes*.046-hungry*.027);
  life.mood = boundNeed(life.mood-minutes*.012-(hungry+sticky)*.042);
}
function benefit(life,action) {
  const effects = nourishment[action];
  Object.keys(needsInfo).forEach((k,i)=>life[k]=boundNeed(life[k]+effects[i]));
}
function condition(life) {
  const low = Object.keys(needsInfo).filter(key=>life[key]<25);
  return low.length ? low.map(key=>needsInfo[key][1]).join(" · ") :
    life.mood>=85 && life.energy>=65 ? "Bersemangat" : "Nyaman";
}
function workDuration(life) {
  return life.energy<20 ? 15 : life.food<15 || life.mood<20 ? 12 : 10;
}
function workAtShop(life,level=0) {
  const minutes = workDuration(life);
  life.served++;
  life.energy = boundNeed(life.energy - (level>=2 ? 2 : 4));
  life.clean = boundNeed(life.clean-1);
  return minutes;
}
function freshMorning(life,day,bedtime) {
  life.food = Math.max(34,Math.min(65,life.food-16));
  life.energy = boundNeed(Math.max(67,life.energy+(bedtime<1320 ? 85 : 66)));
  life.clean = Math.max(30,life.clean-12);
  life.mood = Math.max(55,boundNeed(life.mood+15));
  life.served = 0;
  life.rested = 0;
  if (day>life.start && (day-life.start)%7===0) life.bills++;
}
function habitHint(life) {
  if (life.food<25) return "Makan di warung Bu Tatik atau ambil bekal di tas.";
  if (life.energy<25) return "Istirahat di tepi kasur atau ngopi di kafe.";
  if (life.clean<25) return "Mandi di kamar mandi sebelah kanan kost.";
  if (life.mood<25) return "Coba ngobrol dengan tetangga atau nonton di Plaza.";
  return "Ketuk bekal untuk makan atau minum.";
}
function careLine(id) {
  const life = village.life;
  if (life.food<25) return id==="bu-tatik" && village.actions.lunch!==gameClock.day ? "Belum makan, Nak? Ibu bawa nasi kuning." :
    id==="salsa" ? "Ada roti hangat kalau perutmu kosong." : "Belum sempat makan, ya?";
  if (life.energy<25) return id==="rafi" ? "Aku ikut duduk kalau kamu mau istirahat." : "Kamu kelihatan capek. Istirahat dulu, yuk.";
  if (life.clean<25) return "Gerah, ya? Enak sekali kalau habis ini bisa mandi.";
  if (life.mood<25) return "Kamu lebih diam dari biasanya. Aku mau dengar kalau kamu mau cerita.";
}
function tatikLunch(id) {
  if (id!=="bu-tatik" || village.life.food>=25 || village.actions.lunch===gameClock.day) return;
  return {label:"Boleh minta nasi kuningnya, Bu?",action:()=>{
    village.actions.lunch = gameClock.day;
    benefit(village.life,"makan");
    advanceGameTime(10);
    return activityReply(id,"Makan pelan-pelan, Nak. Besok sebelum buka konter, sarapan dulu di warung Ibu.");
  }};
}
function restByBed() {
  if (gameClock.minutes+30>latestHour) return villageNotice("Sudah malam. Geser ke kiri sedikit untuk tidur.");
  if (village.life.rested>=2) return villageNotice("Sudah dua kali rebahan. Geser ke kiri kalau ingin tidur malam.");
  advanceGameTime(30);
  village.life.rested++;
  benefit(village.life,"istirahat");
  saveShift();
  villageNotice("Setengah jam berlalu. Bahumu terasa ringan lagi.");
}

function villageDate(day) {
  const date = (day-1)%30+1;
  const month = Math.floor((day-1)/30)%12+1;
  const year = Math.floor((day-1)/360)+1;
  const season = month<=4 || month>=11 ? "Hujan" : "Kemarau";
  const weekday = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"][(day-1)%7];
  return {date,month,year,weekday,season,stamp:weekday+" · "+date+" "+["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][month-1]+" · Tahun "+year};
}
