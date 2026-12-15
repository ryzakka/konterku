// Koordinat menggunakan piksel lukisan yang sama dengan pintu pemain.
const flowerPorch = "kios-bunga-nara";
const passage = "gang-pintas";
const cinema = "mall-bioskop";
const neighborsHome = "rumah-rina";
const junctions = [
  [gang, 3948, passage, 712], [gang, 7735, ronda, 150],
  [passage, 65, warung, 710], [passage, 1375, field, 710],
  [ronda, 1375, field, 65], [field, 1375, flowerPorch, 65],
  [flowerPorch, 1375, warung, 65], [flowerPorch, 1257, flowerShop, 232],
  [gang, 8220, mainStreet, 187], [mainStreet, 7059, melati, 160],
  [mainStreet, 6350, plaza, 141], [plaza, 1181, cinema, 141],
  [melati, 2807, bakery, 189], [gang, 3340, neighborsHome, 195],
];

function walkingRoute(start, end) {
  const todo = [{ where: start.where, x: start.x, legs: [] }];
  const seen = new Set();
  for (const { where, x, legs } of todo) {
    if (where === end.where) return [...legs, { where, x, end: end.x }];
    if (seen.has(where)) continue;
    seen.add(where);
    for (const [a, ax, b, bx] of junctions) {
      if (where !== a && where !== b) continue;
      todo.push({ where: where === a ? b : a, x: where === a ? bx : ax,
        legs: [...legs, { where, x, end: where === a ? ax : bx }] });
    }
  }
  return [];
}

const shifts = {
  "bu-tatik": [visit(warung, 710, 6.5, 7), visit(mainStreet, 4350, 12.75, 13.25, { line:"Baru beli cabai. Nanti Ibu lanjut ke balai." })],
  "bu-yuni": [visit(warung, 770, 16, 21, { line:"Bu Tatik ke balai. Malam ini aku yang jaga warung." })],
  "pak-harun": [visit(gang, 1160, 6.5, 6.76, { line:"Kalau pagi begini, daun mangga sudah menutup jalan lagi." })],
  "bu-rina": [visit(neighborsHome, 860, 18.25, 21.5, { line:"Masuk, Nak. Ibu baru bikin teh. Si Oyen sudah ambil kursi favoritmu." })],
  "pak-hendra": [visit(ronda, 1030, 6.5, 8)],
  nara: [visit(flowerPorch, 890, 7, 10.75, {line:"Pelan-pelan, ya. Lantainya masih basah, aku baru menyiram."})],
  gilang: [visit(flowerPorch, 1080, 8, 8.5, { days: weekdays, line:"Mau bantu Nara bereskan pot dulu sebelum latihan." })],
  bayu: [visit(gang, 5840, 8, 9.5, { days: weekdays, line:"Aku istirahat sebentar. Tadi rantai sepedaku lepas lagi." })],
  leon: [visit(cinema, 895, 16.5, 22, { line:"Aku jaga loket sore. Film pendeknya sebentar lagi mulai." })],
  "bang-doni": [visit(gang, 2590, 7, 12, {line:"Mau titip belanjaan? Aku lagi jaga kelontong."})],
};

const workplaces = {
  [bakery]: { salsa: "Roti Kenanga" },
  [flowerShop]: { hana: "Kios Bunga", nara: "Kios Bunga" },
  [warung]: { "bu-tatik": "warung", "bu-yuni": "warung" },
  [cinema]: { leon: "loket bioskop" },
  [mainStreet]: { rangga: "Kafe Sore", mira: "Kafe Sore", vina: "swalayan", yusuf: "swalayan",
    "pak-seno": "pasar", "bu-yuni": "pasar", "mas-iwan": "pasar" },
  [gang]: { "bang-doni": "kelontong" },
  [plaza]: { riris: "toko kado" },
};
const homeDoors = [
  {where:gang,x:3340}, {where:gang,x:4640}, {where:melati,x:3230},
  {where:passage,x:640}, {where:warung,x:1185}, {where:melati,x:5580},
];

// Satu tahun Kenanga terdiri atas dua belas bulan, masing-masing 30 hari.
function townEvent(day) {
  const date=(day-1)%30+1;
  if (date===28) return "Hajatan Kenanga";
  if (date===15) return "Pasar amal";
  if (day%7===0) return "Kerja bakti";
}
function visitorInTown(id,day) {
  const month = Math.floor((day-1)/30)%12+1;
  return id==="laras" ? month!==4 && month!==10 : id!=="rio" || month!==2 && month!==8;
}
// Kunjungan singkat ikut rute jalan dan memblokir waktu belanja seperti giliran kerja.
const teaSeat = { x: 925, from: 660, until: 715 };
function teaMorning(day) {
  return [1,3,5,7,10,12].includes((day-1)%14+1);
}

const errandsAroundTown = [
  { key:"bungkus", who:"hana", host:"salsa", where:bakery, x:940, from:735 },
  { key:"semai", who:"bu-rina", host:"bu-ratmi", where:gang, x:4440, from:550 },
  { key:"lagu", who:"tania", host:"mira", where:mainStreet, x:2650, from:865 },
  { key:"gelas", who:"fadli", host:"vina", where:mainStreet, x:1190, from:800, left:true },
  { key:"sampul", who:"maryam", host:"riris", where:plaza, x:690, from:676, left:true },
  { key:"termos", who:"wira", host:"rangga", where:mainStreet, x:2920, from:696, left:true },
];
const rainCall = { key:"jemuran", who:"bu-ratmi", host:"bu-rina", where:gang, x:3170, from:963 };

function neighborhoodCall(day) {
  if (isDrizzling(day,rainCall.from)) return rainCall;
  const index = (day-1 + 3*Math.floor((day-1)/7)) % 7;
  const call = errandsAroundTown[index];
  // Pada akhir pekan Fadli sudah di lapangan.
  if (call?.who==="fadli" && (day-1)%7>=5) return;
  return call;
}

function itinerary(resident, day) {
  const weekday = (day - 1) % 7 + 1;
  const { id, portrait } = resident;
  const stops = [];
  const gathering = neighborhoodGathering(day);
  const group = gathering.people.indexOf(id);
  const extras = group < 0 ? [] : [{ where:gathering.where, x:gathering.x + group*133, days:everyday,
    from:gathering.from, until:gathering.from+40, meet:gathering, fixed:true, left:group===1 }];
  if (id==="pak-darto" && townEvent(day)) extras.push(visit(field,365,8.5,9.5,{festival:townEvent(day),fixed:true}));
  if (id==="bu-rina" && day%3===0) extras.push(visit(gang,680,8,8.75,{dropBy:true,fixed:true}));
  const call = neighborhoodCall(day);
  if (id === call?.who) extras.push({ ...call, until:call.from+32, days:everyday, call, fixed:true });
  if (id === "pak-harun" && teaMorning(day)) {
    extras.push({ ...teaSeat, where:warung, days:everyday, tea:true, fixed:true });
  }
  for (const v of [...resident.visits, ...(shifts[id] ?? []), ...extras]) {
    if (!v.days.includes(weekday)) continue;
    if (id==="pak-harun" && day>=31 && v.where===gang) {
      stops.push({...v,where:melati,x:v.from<420 ? 3230 : 3460,fixed:true});
      continue;
    }
    const stop = { ...v, job: v.meet ? null : workplaces[v.where]?.[id] };
    // Pada hari Minggu Nara jaga lebih lama. Dahulukan giliran yang pertama.
    for (const other of stops) if (other.from <= stop.from && other.until > stop.from) stop.from = other.until;
    if (stop.until <= stop.from) continue;
    if (id === "pak-harun" || v.where === flowerPorch || v.where === neighborsHome || id === "gilang" ||
        (id === "bayu" && stop.x > 5000)) stop.fixed = true;
    if (id === "gilang" && v.where === flowerPorch) stop.left = true;
    if (id === "salsa" && v.where === bakery) stop.x = 1090;
    if (id === "bu-tatik" && v.where === warung) stop.x = 780;
    if (id === "rafi" && v.where === warung) {
      stop.x = teaMorning(day) ? 1290 : 640;
      if (teaMorning(day)) Object.assign(stop, {fixed:true, left:true});
    }
    if (v.where === field && !v.meet) {
      const offset = { "bu-tatik":960, farel:380, reza:520, ilham:660, nisa:260, nara:810 };
      stop.x = offset[id] ?? v.x;
      stop.patrol = 52;
    }
    stops.push(stop);
  }
  if (!stops.length) return [];
  stops.sort((a,b) => a.from - b.from);
  const home = id==="pak-harun" && day>=31 ? homeDoors[2] : id === "bu-rina" ? homeDoors[0] : id === "rafi" ? {where:gang, x:410} : homeDoors[portrait % homeDoors.length];
  const trips = [];
  let prev = { ...home, until: morning };
  for (const next of [...stops, { ...home, from: latestHour, home: true }]) {
    const route = walkingRoute(prev, next);
    const distance = route.reduce((total, leg) => total + Math.abs(leg.end - leg.x), 0);
    const speed = id === "rafi" ? 320 : 113 + portrait % 17;
    const duration = distance / speed;
    const gap = next.from - prev.until;
    // Jalan kaki memakan waktu. Jika dua giliran bersambung, berangkat sedikit lebih awal.
    const spare = !next.home && prev.from && !prev.counterStop && !prev.job ? Math.min(24, (prev.until - prev.from) / 3) : 0;
    const arriveLater = prev.from && !gap && !spare && !next.home && !next.job && !next.counterStop ?
      Math.min(duration, 12, (next.until-next.from)/4) : 0;
    next.from += arriveLater;
    const travel = Math.min(duration, gap + spare + arriveLater, !prev.from && id === "rafi" ? 24 : Infinity);
    if (travel > 0) {
      let from = next.home ? prev.until : next.from - travel;
      prev.until = Math.min(prev.until, from);
      for (const leg of route) {
        const until = from + travel * Math.abs(leg.end - leg.x) / distance;
        if (until > from) trips.push({ ...leg, from, until, travel: true, to: next.where,
          line: next.home ? "Aku mau pulang dulu. Sampai besok, ya!" : "Aku lagi di jalan. Ada apa?",
          reply: ["Hati-hati di jalan!", "Makasih, kamu juga, ya."] });
        from = until;
      }
    }
    prev = next;
  }
  return [...stops,...trips];
}

let timetableDay;
const timetables = new Map();
function villageVisit(resident, day, time) {
  if (timetableDay !== day) {
    timetableDay = day;
    timetables.clear();
  }
  if (!timetables.has(resident.id)) timetables.set(resident.id, itinerary(resident, day));
  return timetables.get(resident.id).find(v => time >= v.from && time < v.until);
}

// Pertemuan kecil di luar giliran kerja. Semua slot selesai sebelum waktu kencan.
const gatherings = [
  { key:"pita", people:["hana","salsa"], where:field, x:91, from:1035,
    lines:["Pitanya cukup untuk semua kotak?", "Cukup, asal simpulnya kecil."],
    offer:"Bantu ikat kotak roti, yuk. Sebentar lagi anak-anak latihan selesai.",
    help:"Aku pegang talinya.", response:"Pas sekali! Yang terakhir buat pelatih.",
    together:"Simpul yang kamu ajarkan kemarin akhirnya bisa kubuat sendiri.",
    apart:"Kemarin aku dan temanku membungkus roti sampai tangan pegal." },
  { key:"sepeda", people:["bayu","dimas"], where:gang, x:5870, from:978,
    lines:["Belnya sudah bunyi?", "Sudah, tapi sadelnya masih miring."],
    offer:"Bisa pegang setangnya sebentar? Aku ingin memastikan sadelnya lurus.",
    help:"Biar aku pegang.", response:"Nah, pas! Besok sepeda ini bisa dipakai antar buku lagi.",
    together:"Sepeda yang kemarin kita bereskan sudah dipakai mengantar buku.",
    apart:"Kemarin kami berdua sibuk dengan satu sepeda sampai sore." },
  { key:"kopi", people:["rangga","arman"], where:mainStreet, x:3070, from:1008,
    lines:["Kalau ditambah kayu manis?", "Coba dulu, jangan satu teko!"],
    offer:"Kami sedang coba resep kopi untuk acara warga. Mau jadi pencicip?",
    help:"Boleh, sedikit saja.", response:"Kamu senyum! Berarti resepnya boleh kusimpan.",
    together:"Kopi yang kamu cicipi kemarin jadi pilihan untuk rapat warga.",
    apart:"Kemarin kami coba tiga resep kopi. Alhasil semalam susah tidur." },
];
function neighborhoodGathering(day) {
  // Tiap tiga hari semua pasangan mendapat giliran. Variasikan urutan sesudah pengenalan.
  const order = [[0,1,2],[0,2,1],[2,1,0],[1,0,2]];
  const block = Math.floor(Math.max(0,day-1)/9) % order.length;
  return gatherings[order[block][(day+2)%3]];
}
// Cuaca tetap sama saat memuat ulang hari yang sama.
function isDrizzling(day, minutes) {
  const start = day % 2 ? 14 * 60 : 16 * 60;
  const month=Math.floor((day-1)/30)%12+1;
  const wet=month<=4 || month>=11;
  return ((wet && day % 5 === 2) || day % 7 === 5) && minutes >= start && minutes < start + 48;
}


// Jendela yang sama dipakai untuk merencanakan kencan dan kunjungan belanja.
function privateHours(visits) {
  return [[1095,1170],[1140,1170],[1260,1280]]
    .find(([start,end])=>!visits.some(v=>v.from<end && v.until>start));
}
