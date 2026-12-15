// Ulang tahun dibagi sepanjang tahun, tetap sama saat memuat ulang.
function birthdayOf(id) {
  const index = residents.findIndex(r=>r.id===id);
  return index>=0 && (gameClock.day-1)%360===(index*37+2)%360;
}
function birthdayWish(id) {
  if (!birthdayOf(id) || village.actions.birthday===gameClock.day) return;
  return {label:"Selamat ulang tahun, "+personName(id)+"!",action:()=>{
    village.actions.birthday=gameClock.day;
    benefit(village.life,"ngobrol");
    const effect=changeFriendship(id,1);
    saveShift();
    return {line:"Kamu ingat tanggalnya? Terima kasih! Ambil potongan pertama kuenya, ya.",effect,expression:"bright"};
  }};
}
function spontaneousDate(id,visit) {
  if (!isCandidate(id) || visit.counterStop || visit.meet || visit.job || visit.social || !canCourt(id) ||
      giftProgress.social.date || giftProgress.social.visit || romanceLevel(id)<2 || recipientAffinity(id)<2 ||
      gameClock.minutes+15>visit.until || gameClock.minutes+15>latestHour ||
      loveRecord(id).lastDate===gameClock.day || !sharedWalks[scene.id]) return;
  return {label:"Ada waktu 15 menit buat kencan singkat?",action:()=>{
    const p=loveRecord(id);
    p.lastDate=gameClock.day;
    // Kencan singkat tidak melompati bab cerita di kencan terjadwal.
    advanceGameTime(15);
    benefit(village.life,"kencan");
    return loveReply(id,"Ternyata enak juga duduk di "+sharedWalks[scene.id][1]+". Lain kali aku yang ajak duluan, ya.","merona",changeRomance(id,.5));
  }};
}
function neighborAtDoor() {
  return village.actions.neighbor!==gameClock.day && presentAt("bu-rina",gang)?.dropBy;
}
function breakfastTalk() {
  if (village.actions.neighbor===gameClock.day) return {line:"Piringnya bisa kamu kembalikan kapan-kapan.",choices:{}};
  return {priority:true,line:"Tadi Ibu buat pisang goreng kebanyakan. Mau sarapan bareng sebentar?",
    choices:{stay:{label:"Masuk, Bu. Aku siapkan teh. · 10 mnt",action:()=>{
      village.actions.neighbor=gameClock.day;
      advanceGameTime(10);
      benefit(village.life,"kelapa");
      return activityReply("bu-rina","Baru diangkat dari wajan. Hati-hati, tengahnya masih panas!");
    }},later:{label:"Terima kasih, Bu. Aku harus berangkat.",close:true}}};
}
function visitForBreakfast() {
  if (neighborAtDoor()) openResidentCinematic({resident:counterResidents.get("bu-rina"),x:180},breakfastTalk());
}
function festivalTalk(event) {
  const a=village.actions;
  if (a.festival===gameClock.day) return {line:"Terima kasih tadi sudah ikut. Sampai bertemu di acara berikutnya!",choices:{}};
  const [line,label,reply]={
    "Kerja bakti":["Kami sedang memperbaiki penerangan pos ronda. Mau ikut?", "Bantu pasang lampu", "Coba tengok pos ronda setelah gelap. Lampunya sudah bisa dinyalakan!"],
    "Hajatan Kenanga":["Tamu sudah mulai datang. Bisa bantu menyambut mereka?", "Bantu terima tamu", "Mejanya sudah penuh. Ayo makan nasi kuning bareng!"],
    "Pasar amal":["Kotak donasi sudah siap, tinggal menata dagangan.", "Bantu susun meja", "Habis semua! Orang-orang sekarang tahu letak kontermu."],
  }[event];
  return {priority:true,line,choices:{join:{label:label+" · 20 mnt",action:()=>{
    a.festival=gameClock.day;
    if (event==="Kerja bakti") a.lamps=gameClock.day;
    if (event==="Hajatan Kenanga") benefit(village.life,"makan");
    if (event==="Pasar amal" && counterRun.week) counterRun.week.reputation=Math.min(100,shopReputation()+4);
    advanceGameTime(20);
    benefit(village.life,"ngobrol");
    return activityReply("pak-darto",reply);
  }}}};
}
function todaysNews() {
  const day=gameClock.day, notes=[];
  if (day%43===17) notes.push("Hujan meteor malam ini · Amati dari bangku kiri lapangan setelah 19.00.");
  if (day>=28 && day<=33) notes.push(day<31 ? "Pak Harun segera pindah ke Jalan Melati." : "Pak Harun sekarang menyapu teras barunya di Jalan Melati pagi-pagi.");
  if (townEvent(day) && gameClock.minutes<570 && village.actions.festival!==day)
    notes.push(townEvent(day)+" · Temui Pak Darto di kiri lapangan, 08.30–09.30.");
  if (day%3===0 && gameClock.minutes<525 && village.actions.neighbor!==day)
    notes.push("Bu Rina mampir ke kost pukul 08.00–08.45.");
  const birthday=residents.find(r=>birthdayOf(r.id));
  if (birthday && village.actions.birthday!==day) notes.push("Hari ini ulang tahun "+birthday.name+".");
  for (const traveler of travelers) {
    if (!visitorInTown(traveler.id,day)) notes.push(traveler.name+" sedang di luar kota sampai bulan depan.");
    else if (day>1 && !visitorInTown(traveler.id,day-1)) notes.push(traveler.name+" sudah kembali ke Kenanga.");
  }
  return notes;
}

// Pertengkaran dan kabar hanya muncul setelah keduanya hadir di tempat yang sama.
const disagreements = {
  pita:["Hana ingin membungkus satu-satu. Salsa khawatir waktunya habis.","Bagaimana kalau dibagi dua tugas?","Hana dan Salsa sudah membagi tugas membungkus roti."],
  sepeda:["Bayu ingin mengganti sadel. Dimas bilang masih bisa diperbaiki.","Coba setel dulu, baru kita putuskan.","Bayu dan Dimas akhirnya sepakat memperbaiki sadelnya."],
  kopi:["Rangga mau menambah kayu manis. Arman takut kopinya terlalu kuat.","Seduh dua cangkir kecil, yuk.","Arman dan Rangga sudah menemukan takaran kopinya."],
};
function meetConflict(meet) {
  const a=village.actions;
  const lastPeace=a["friends-"+meet.key]??0;
  return lastPeace<gameClock.day && (gameClock.day%9===gatherings.indexOf(meet)+4 &&
    lastPeace<=gameClock.day-3 || (a["fight-"+meet.key]??0)>lastPeace);
}
function recordMeet(meet) {
  const a=village.actions;
  const fight="fight-"+meet.key;
  const friends="friends-"+meet.key;
  if ((a[fight]??0)>(a[friends]??0)) {
    // Mereka juga bisa berdamai sendiri saat bertemu lagi, tanpa campur tangan pemain.
    if (gameClock.day-a[fight]>=6) a[friends]=a["peace-"+meet.key]=gameClock.day;
    return;
  }
  const key=meetConflict(meet) ? "fight-" : "friends-";
  a[key+meet.key]=gameClock.day;
  // Hanya tetangga yang ada di dekat pasangan ketika mereka berdebat bisa bercerita.
  if (key==="fight-") {
    for (const person of residents) {
      if (meet.people.includes(person.id)) continue;
      const time=meet.from+10;
      const visit=effectiveResidentVisit(person,gameClock.day,time);
      if (!visit || visit.where!==meet.where || visit.social || visit.travel) continue;
      const x=residentPose(person,visit,time).x;
      if (Math.abs(x-(meet.x+66))<235) village.actions["heard-"+meet.key+"-"+person.id]=gameClock.day;
    }
  }
}
function reconcilePair(meet) {
  const [line,label,response]=disagreements[meet.key];
  return {priority:true,line,choices:{peace:{label,action:()=>{
    const a=village.actions;
    a["friends-"+meet.key]=a["peace-"+meet.key]=a["joined-"+meet.key]=a[meet.key]=gameClock.day;
    for (const id of meet.people) changeFriendship(id,.5);
    benefit(village.life,"ngobrol");
    saveShift();
    return {line:response+" Terima kasih sudah menengahi kami!",expression:"bright"};
  }}}};
}
function sharedNews(id) {
  const a=village.actions;
  for (const meet of gatherings) {
    const heard=a["heard-"+meet.key+"-"+id];
    if (heard>=gameClock.day-1 && heard>(a["friends-"+meet.key]??0))
      return (heard===gameClock.day ? "Tadi" : "Kemarin")+" aku dengar "+meet.people.map(personName).join(" dan ")+" berdebat. "+disagreements[meet.key][0];
    if (!meet.people.includes(id)) continue;
    const other=personName(meet.people.find(person=>person!==id));
    if (a["fight-"+meet.key]>(a["friends-"+meet.key]??0)) return "Aku dan "+other+" masih beda pendapat. Nanti kami coba bicara lagi.";
    if (a["peace-"+meet.key]>=gameClock.day-2) return disagreements[meet.key][2];
    if (a["friends-"+meet.key]>=gameClock.day-2) return "Sejak sering ketemu, aku makin akrab dengan "+other+".";
  }
}

function drawTownCelebration(ctx,where) {
  if (!village.actions) return;
  const social=giftProgress.social;
  const wedding=social.partner && loveRecord(social.partner).married===gameClock.day;
  const event=where===field && (townEvent(gameClock.day) || wedding);
  const lanterns=where===ronda && village.actions.lamps;
  if (!event && !lanterns) return;
  ctx.save();
  const evening=gameClock.minutes>=1050;
  ctx.strokeStyle="#49372b";
  ctx.lineWidth=3;
  for (let side=0;side<2;side++) {
    const left=side*720;
    ctx.beginPath();
    ctx.moveTo(left,56);
    ctx.quadraticCurveTo(left+360,213,left+720,56);
    ctx.stroke();
    for (let i=1;i<16;i++) {
      const t=i/16, x=left+t*720, y=56+314*t*(1-t);
      ctx.save();
      ctx.translate(x,y);
      if (event) {
        ctx.rotate(Math.atan(314*(1-2*t)/720));
        ctx.fillStyle=["#e28453","#f7d275","#eee1b7","#42928c"][i%4];
        ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(16,0);ctx.lineTo(2,31);ctx.fill();
      } else {
        ctx.fillStyle="#584635";ctx.fillRect(-4,0,8,9);
        ctx.fillStyle=evening ? "#ffe2a3" : "#e5dbbd";
        if (evening) {ctx.shadowColor="#ffb73b";ctx.shadowBlur=24;}
        ctx.beginPath();ctx.arc(0,15,8,0,Math.PI*2);ctx.fill();
        if (evening) ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

let meteorStart=0;
function drawMeteors(ctx) {
  if (!meteorStart) return;
  const elapsed=performance.now()-meteorStart;
  if (elapsed>4800) {meteorStart=0;return;}
  ctx.save();
  ctx.shadowColor="#ffe9ba";
  ctx.shadowBlur=6;
  for (let i=0;i<12;i++) {
    const t=motionPreference.matches ? .45 : (elapsed-i*295)/1120;
    if (t<0 || t>1) continue;
    const x=120+((i*179)%650)-165*t,y=30+(i*53)%112+99*t;
    const glow=ctx.createLinearGradient(x,y,x+90,y-54);
    glow.addColorStop(0,"#fff8df");
    glow.addColorStop(1,"#fff8df00");
    ctx.globalAlpha=Math.sin(t*Math.PI);
    ctx.strokeStyle=glow;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+90,y-54);ctx.stroke();
  }
  ctx.restore();
}
