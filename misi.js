const journal = document.querySelector("#mission-journal");
const journalContent = document.querySelector("#journal-content");
const journalDay = document.querySelector("#journal-day");
const journalButton = document.querySelector("#open-journal");
const counterJournalButton = document.querySelector("#counter-journal");
const tracker = document.querySelector("#mission-tracker");
const trackedName = document.querySelector("#tracked-mission-name");
const trackedStep = document.querySelector("#tracked-mission-step");
const breadRequestButton = document.querySelector("#bread-mission-action");
const breadRequestLabel = breadRequestButton.querySelector("span");
const requestedBread = giftCatalog.find(product => product.id === "mentega");
const breadRequestResident = residents.find(resident => resident.id === "bu-tatik");

let missionProgress;
let journalOpener;

function hasServed(customer) {
  return counterRun.receipts.some(receipt => receipt.customer === customer);
}

function hasRequestBread() {
  return giftProgress.bag[requestedBread.id] > 0;
}

const missions = [
  {
    id: "hari-pertama",
    title: "Hari Pertama Jaga Konter",
    kind: "Utama",
    goals: () => [
      ["Buka konter di Gang Konter", missionProgress.counterOpened || counterRun.receipts.length > 0],
      ["Selesaikan transaksi pulsa Nara", hasServed("nara")],
      ["Selesaikan transaksi paket data Rafi", hasServed("rafi")],
      ["Selesaikan penjualan kabel USB-C Bu Tatik", hasServed("bu-tatik")],
    ],
  },
  {
    id: "hari-kedua",
    title: "Hari Kedua Jaga Konter",
    kind: "Utama",
    locked: () => counterRun.secondDay ? ""
      : firstShiftComplete(counterRun.receipts) ? "Tidur di kost untuk memulai giliran berikutnya."
        : "Selesaikan Hari Pertama Jaga Konter.",
    goals: () => {
      const shift = counterRun.secondDay;
      const missing = shift?.emptyStock?.filter(id => !shift.stockReady && counterRun.stock[id] === 0) ?? [];
      const shortage = missing.map(id => shelfStock.find(product => product.id === id).name);
      const restockStep = shift?.emptyStock?.length === 0 ? "Pastikan stok sudah lengkap"
        : shortage.length ? `Beli stok yang habis: ${shortage.join(", ")}` : "Beli stok yang habis";
      return [
        ["Cek stok di rak kanan", Boolean(shift?.emptyStock)],
        [restockStep, Boolean(shift?.stockReady)],
        ["Selesaikan pesanan kabel USB-C Bu Tatik", hasServed("hari-kedua-bu-tatik")],
        ["Selesaikan isi pulsa Nara", hasServed("hari-kedua-nara")],
      ];
    },
  },
  {
    id: "hari-ketiga",
    title: "Hari Ketiga Jaga Konter",
    kind: "Utama",
    locked: () => counterRun.thirdDay ? ""
      : secondShiftComplete(counterRun.receipts, counterRun.secondDay) ? "Tidur di kost untuk memulai giliran berikutnya."
        : "Selesaikan Hari Kedua Jaga Konter.",
    goals: () => {
      const shift = counterRun.thirdDay;
      return [
        ["Cek stok voucher gim di rak kanan", Boolean(shift?.stockChecked)],
        ["Siapkan voucher gim di kait rak", Boolean(shift?.stockReady)],
        ["Buka Saldo Agen di HP agen", Boolean(shift?.balanceChecked)],
        ["Jual voucher gim kepada Nara", hasServed("hari-ketiga-nara-voucher")],
        ["Selesaikan top up GoPay Rafi", hasServed("hari-ketiga-rafi-topup")],
      ];
    },
  },
  {
    id: "pekan-konter",
    title: "Pekan Pertama Konter",
    kind: "Utama",
    locked: () => counterRun.week ? ""
      : thirdShiftComplete(counterRun.receipts, counterRun.thirdDay) ? "Tidur di kost untuk memulai giliran keempat."
        : "Selesaikan Hari Ketiga Jaga Konter.",
    goals: () => businessWeek.map((shift, index) => {
      const { week, closedOn, receipts } = counterRun;
      const sales = shift.orders.filter(order => receipts.some(receipt => receipt.customer === order.id)).length;
      const resolved = shift.orders.every(order => hasServed(order.id) || week?.skipped.includes(order.id));
      const day = (week?.startedOn ?? 0) + index;
      return [`${shift.title} · ${sales} / ${shift.orders.length} transaksi`,
        Boolean(week && (gameClock.day > day || closedOn === day || resolved))];
    }),
  },
  {
    id: "mandiri",
    title: "Konter Mandiri",
    kind: "Utama",
    locked: () => counterRun.freeShift ? "" : "Tidur setelah giliran ketujuh untuk mengatur jam buka sendiri.",
    goals: () => {
      const { freeShift, receipts } = counterRun;
      if (!freeShift) return [];
      const { sales, profit } = dailySales(freeShift, receipts);
      const target = Math.min(3, freeShift.orders.length);
      return [[`Hari ini · ${sales.length} transaksi · Target ${target} · Laba ${rupiah(profit)}`, sales.length >= target]];
    },
  },
  {
    id: "jam-lima",
    title: "Jam Lima, Satu Janji",
    kind: "Selingan",
    locked: () => counterRun.promises?.story ? "" : "Tunggu pesan Rafi saat ia akan mampir pukul 17.00 di Konter Mandiri.",
    goals: () => {
      const story = counterRun.promises?.story;
      if (!story) return [];
      const result = {
        done: story.postponed ? "Rafi mengambil kabel pagi hari" : "Rafi membeli kabel dan merekomendasikan konter ke Dimas",
        missed: "Rafi membeli kabel di tempat lain",
        cancelled: "Rafi sudah dikabari. Kabel bisa dijual lagi",
        declined: "Titipan ditolak", expired: "Waktu membalas pesan Rafi sudah habis",
      };
      const answered = Boolean(story.outcome || promisedOrder()?.state === "held");
      const goals = [
        ["Buka Pesan dan jawab permintaan Rafi", answered],
        [story.photo ? (story.photo === "hana" ? "Hana menemani Nara" : "Foto lampion bersama Nara")
          : "Baca pesan Nara pukul 16.20 dan pilih kegiatan sore", Boolean(story.photo)],
        [result[story.outcome] ?? (story.postponed ? "Siapkan kabel Rafi pukul 08.00" : "Temui Rafi pukul 17.00 atau kabari perubahan"), Boolean(story.outcome)],
        [story.print ? "Foto tersimpan di Pesan" : "Pilih foto di Pesan mulai besok pagi", Boolean(story.print)],
      ];
      return goals;
    },
  },
  {
    id: "lampion-nara",
    title: "Lampion Nara",
    kind: "Selingan",
    locked: () => lanternStory === "inactive" ? "Selesaikan transaksi pulsa Nara." : "",
    goals: () => [
      ["Temui Nara di lapangan dan tawarkan bantuan", ["hanging", "finished"].includes(lanternStory)],
      [`Pasang lampion di lapangan · ${hasFinishedLanterns() ? lanternPositions.length : hungLanterns.size} / ${lanternPositions.length}`, hasFinishedLanterns()],
    ],
  },
  {
    id: "titipan-roti",
    title: "Titipan Roti Bu Tatik",
    kind: "Selingan",
    locked: () => !hasServed("bu-tatik") ? "Layani pesanan kabel Bu Tatik di konter." : "",
    goals: () => [
      ["Terima titipan Bu Tatik di Balai Warga", missionProgress.breadRequest !== "available"],
      ["Siapkan roti mentega dari Roti Kenanga", missionProgress.breadRequest === "finished" ||
        (missionProgress.breadRequest === "accepted" && hasRequestBread())],
      ["Serahkan roti mentega kepada Bu Tatik di Balai Warga", missionProgress.breadRequest === "finished"],
    ],
  },
];

function restoreMissionProgress(saved) {
  missionProgress = {
    counterOpened: saved?.counterOpened === true || counterRun.receipts.length > 0,
    breadRequest: ["accepted", "finished"].includes(saved?.breadRequest) ? saved.breadRequest : "available",
    tracked: saved?.tracked === null || missions.some(mission => mission.id === saved?.tracked)
      ? saved.tracked : missions[0].id,
  };
  if (counterRun.secondDay) trackSecondDay();
  if (counterRun.thirdDay) trackThirdDay();
  if (counterRun.week) trackBusinessWeek();
  if (counterRun.freeShift && missionProgress.tracked === "pekan-konter") missionProgress.tracked = "mandiri";
  updateMissionTracker();
}

function trackSecondDay() {
  if (missionProgress.tracked === "hari-pertama") missionProgress.tracked = "hari-kedua";
}

function trackThirdDay() {
  if (missionProgress.tracked === "hari-kedua") missionProgress.tracked = "hari-ketiga";
}

function trackBusinessWeek() {
  if (missionProgress.tracked === "hari-ketiga") missionProgress.tracked = "pekan-konter";
}

function recordCounterOpening() {
  if (missionProgress.counterOpened) return;
  missionProgress.counterOpened = true;
  saveShift();
}

function updateMissionTracker() {
  renderMessageButtons();
  const mission = missions.find(item => item.id === missionProgress.tracked);
  tracker.hidden = !mission;
  if (!mission) return;
  trackedName.textContent = mission.title;
  if (mission.id === "mandiri" && counterRun.freeShift) {
    const next = nextBusinessCustomer();
    const { sales, profit } = dailySales(counterRun.freeShift, counterRun.receipts);
    trackedName.textContent = `${counterRun.closedOn ? "Konter tutup" : mission.title} · ${sales.length} transaksi · Laba ${rupiah(profit)}`;
    trackedStep.textContent = promiseReminder() || (next ? independentArrival(next) : "Kunjungan selesai · Besok ada pesanan baru");
    return;
  }
  trackedStep.textContent = mission.locked?.() ||
    mission.goals().find(([, done]) => !done)?.[0] || "Misi selesai";
}

function missionCard(mission) {
  const card = document.createElement("article");
  card.className = "journal-mission";
  const header = document.createElement("header");
  const name = document.createElement("h3");
  name.textContent = mission.title;
  const status = document.createElement("span");
  status.className = "mission-status";
  const locked = mission.locked?.();
  const goals = mission.goals();
  const completed = !locked && goals.every(([, done]) => done);
  card.dataset.status = locked ? "locked" : completed ? "complete" : "active";
  status.textContent = locked ? "Terkunci" : completed ? "Selesai" : mission.id === "titipan-roti" &&
    missionProgress.breadRequest === "available" ? "Tersedia" : "Berlangsung";
  header.append(name, status);
  card.append(header);

  if (locked) {
    const hint = document.createElement("p");
    hint.textContent = locked;
    card.append(hint);
  } else {
    const list = document.createElement("ol");
    list.className = "mission-goals";
    if (mission.id === "mandiri") {
      const { receipts, week, freeShift } = counterRun;
      const yesterday = gameClock.day - 1;
      const sales = yesterday === week.startedOn + businessWeek.length - 1
        ? dailySales(businessWeek.at(-1), receipts).sales
        : receipts.filter(receipt => readIndependentId(receipt.customer)?.day === yesterday);
      const profit = sales.reduce((sum, receipt) => sum + receipt.profit, 0);
      const recap = document.createElement("p");
      recap.textContent = `Kemarin · ${sales.length} transaksi, laba ${rupiah(profit)}. Hari ini kamu bisa tutup dan buka lagi. Warga pergi jika konter tutup saat mereka tiba.`;
      card.append(recap);
      const reminder = promiseReminder();
      if (reminder) {
        const message = document.createElement("p");
        message.className = "booking-note";
        message.textContent = reminder;
        card.append(message);
      }
      list.classList.add("counter-visits");
      for (const order of freeShift.orders) {
        const sold = hasServed(order.id);
        const missed = week.skipped.includes(order.id) || gameClock.minutes >= order.until;
        const item = document.createElement("li");
        const status = sold ? "Terjual" : missed ? "Terlewat" : gameClock.minutes >= order.from ? "Menunggu" : "Direncanakan";
        const time = document.createElement("time");
        time.textContent = formatGameTime(order.from);
        const label = document.createElement("span");
        label.textContent = `${order.name} · ${independentItem(order)}`;
        const state = document.createElement("small");
        state.textContent = status;
        item.dataset.visit = sold ? "sold" : missed ? "missed" : "upcoming";
        item.append(time, label, state);
        list.append(item);
      }
    }
    for (const [text, done] of goals) {
      const step = document.createElement("li");
      step.dataset.done = String(done);
      const mark = document.createElement("span");
      mark.className = "visually-hidden";
      mark.textContent = done ? "Selesai: " : "Belum selesai: ";
      step.append(mark, text);
      if (mission.id === "mandiri") list.prepend(step);
      else list.append(step);
    }
    card.append(list);
  }

  const tracked = missionProgress.tracked === mission.id;
  if (tracked || (!locked && (!completed || mission.id === "mandiri"))) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hud-button mission-track-button";
    button.dataset.trackMission = mission.id;
    button.setAttribute("aria-pressed", String(tracked));
    button.setAttribute("aria-label", `${tracked ? "Berhenti lacak" : "Lacak"} ${mission.title}`);
    button.textContent = tracked ? "Berhenti lacak" : "Lacak misi";
    card.append(button);
  }
  return card;
}

function renderJournal() {
  journalDay.textContent = `Hari ${gameClock.day}`;
  journalContent.replaceChildren();
  for (const kind of ["Utama", "Selingan"]) {
    const section = document.createElement("section");
    const title = document.createElement("h3");
    title.className = "journal-group-title";
    title.textContent = `Misi ${kind.toLowerCase()}`;
    const group = missions.filter(mission => mission.kind === kind);
    if (counterRun.freeShift && kind === "Utama") {
      const index = group.findIndex(item => item.id === "mandiri");
      group.unshift(...group.splice(index, 1));
    }
    section.append(title, ...group.map(missionCard));
    journalContent.append(section);
  }
}

function openJournal(opener) {
  if (!playing || document.querySelector("dialog[open]") || (gameScreen.hidden && counterFront.hidden)) return;
  journalOpener = opener;
  renderJournal();
  if (!gameScreen.hidden) pauseSideWalk(true);
  journal.showModal();
}

function closeJournal(event) {
  event.preventDefault();
  journal.close();
  if (!gameScreen.hidden) pauseSideWalk(false);
  journalOpener.focus({ preventScroll: true });
}

journalButton.addEventListener("click", () => openJournal(journalButton));
counterJournalButton.addEventListener("click", () => openJournal(counterJournalButton));
journal.querySelector("form").addEventListener("submit", closeJournal);
journal.addEventListener("cancel", closeJournal);
journalContent.addEventListener("click", event => {
  const action = event.target.closest("[data-track-mission]");
  if (!action) return;
  const { trackMission } = action.dataset;
  missionProgress.tracked = missionProgress.tracked === trackMission ? null : trackMission;
  saveShift();
  renderJournal();
  (journalContent.querySelector(`[data-track-mission="${trackMission}"]`) ?? journal.querySelector("form button")).focus();
});

function updateBreadRequestAction(location) {
  const visible = location === "jalan-melati" && hasServed("bu-tatik") &&
    missionProgress.breadRequest !== "finished" && nearbyExit()?.resident === "bu-tatik";
  breadRequestButton.hidden = !visible;
  if (!visible) return;
  const label = missionProgress.breadRequest === "available" ? "Terima titipan Bu Tatik"
    : hasRequestBread() ? "Serahkan roti" : "Titipan roti";
  if (breadRequestLabel.textContent !== label) breadRequestLabel.textContent = label;
}

function openBreadRequest() {
  if (breadRequestButton.hidden || walkingPaused || !playing || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  const stop = nearbyExit();
  if (stop?.resident !== "bu-tatik") return;
  const available = missionProgress.breadRequest === "available";
  const owned = hasRequestBread();
  const leave = { label: "Nanti dulu, Bu.", close: true };
  const line = available ? `Bisa belikan Ibu roti mentega di Roti Kenanga? Nanti uang rotinya Ibu ganti ${rupiah(requestedBread.price)}.`
    : owned ? "Wah, kamu sudah bawa roti menteganya?" : "Ibu masih menunggu roti menteganya. Cari di Roti Kenanga, ya.";
  const choices = available ? { accept: { label: "Terima titipan", action: acceptBreadRequest }, leave }
    : owned ? { deliver: { label: "Serahkan roti", action: deliverBreadRequest }, leave }
      : { leave: { label: "Baik, Bu.", close: true } };
  openResidentCinematic({ resident: breadRequestResident, visit: { portrait: 74 }, x: stop.x }, { line, choices });
}

function acceptBreadRequest() {
  missionProgress.breadRequest = "accepted";
  saveShift();
  updateBreadRequestAction(scene.id);
  return { line: "Makasih. Kalau sudah dapat, temui Ibu lagi di Balai Warga, ya.", expression: "bright" };
}

function deliverBreadRequest() {
  giftProgress.bag[requestedBread.id]--;
  counterRun.cash += requestedBread.price;
  missionProgress.breadRequest = "finished";
  updateGiftBag();
  updateBalances();
  saveShift();
  updateBreadRequestAction(scene.id);
  return { line: `Terima kasih! Rotinya pas buat teman teh. Ini ${rupiah(requestedBread.price)} buat ganti uang rotinya.`, expression: "bright" };
}

breadRequestButton.addEventListener("click", openBreadRequest);

window.addEventListener("keydown", event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
  const key = event.key.toLowerCase();
  if (key === "j" && playing && (!gameScreen.hidden || !counterFront.hidden)) {
    event.preventDefault();
    openJournal(gameScreen.hidden ? counterJournalButton : journalButton);
  } else if (key === "t" && !breadRequestButton.hidden && !gameScreen.hidden) {
    event.preventDefault();
    openBreadRequest();
  }
});

restoreMissionProgress();
sideSceneProps.push({ update: updateBreadRequestAction });
