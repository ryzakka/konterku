const inbox = document.querySelector("#messages");
const messageList = inbox.querySelector(".message-list");
const messageChoices = inbox.querySelector(".message-choices");
const messageButtons = document.querySelectorAll("[data-messages]");
const keepsake = document.querySelector("#lantern-photo");

function renderMessageButtons() {
  const reminder = (counterRun.freeShift && promiseReminder()) || socialReminder();
  for (const button of messageButtons) {
    button.hidden = false;
    button.classList.toggle("has-message", Boolean(reminder));
    button.title = reminder || "Pesan";
  }
}

function addMessage(id, text) {
  const resident = counterResidents.get(id);
  const row = document.createElement("div");
  row.className = "message-row";
  const avatar = document.createElement("span");
  const image = document.createElement("img");
  image.src = residentPortraitPath(resident.portrait);
  image.alt = "";
  avatar.append(image);
  const body = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = resident.name;
  const copy = document.createElement("p");
  copy.textContent = text;
  body.append(name, copy);
  row.append(avatar, body);
  messageList.append(row);
}

function messageAction(label, act, primary = false) {
  const button = document.createElement("button");
  button.className = primary ? "primary" : "hud-button";
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", act);
  messageChoices.append(button);
}

function updatePromise(action) {
  action();
  if (!counterScreen.hidden) syncBusinessQueue();
  saveShift();
  renderMessages();
}

function renderBooking(order) {
  const { key, state, name, product, day, from } = order;
  const item = independentItem(order);
  const time = formatGameTime(from);
  const cable = key === "titipan";
  const held = state === "held";
  const rescheduled = cable && from === pickupMorning;
  if (state === "offer") {
    const onShelf = counterRun.displays.some(stack => stack?.id === product);
    addMessage(order.who, cable
      ? "Kabelku cuma bisa ngecas kalau ditekuk. Bisa sisihkan satu kabel USB-C? Jam lima sore aku mampir setelah antar pesanan."
      : `Boleh titip satu ${item}? Nanti saya ambil pukul ${time}.`);
    if (onShelf) {
      messageAction("Sisihkan satu di rak", () => updatePromise(acceptBooking), true);
    } else {
      const stock = counterRun.stock[product];
      contactNote(stock ? "Barang masih di keranjang. Pajang dulu di konter." : "Stok habis. Cek pemasok di rak konter.");
    }
    messageAction("Belum bisa janji", () => updatePromise(() => finishBooking("declined")));
    return;
  }

  const replies = {
    held: rescheduled ? "Bisa, kok. Aku ambil pukul 08.00 sebelum narik. Tolong jangan dijual dulu, ya."
      : `Makasih sudah menyisihkan ${item}. Sampai ketemu pukul ${time}!`,
    cancelled: "Terima kasih sudah mengabari. Aku cari di tempat lain dulu, ya.",
    done: cable && !rescheduled ? "Kabelnya pas! Aku kasih tahu Dimas. Besok pagi dia mau mampir isi pulsa."
      : "Barangnya sudah kuterima. Terima kasih sudah menepati janji.",
    missed: "Tadi aku sempat menunggu. Akhirnya aku beli di tempat lain. Lain kali kabari dulu, ya.",
    expired: "Belum ada kabar, jadi aku tidak menitip barang dulu.",
    declined: "Oke, terima kasih sudah kasih tahu.",
  };
  addMessage(order.who, replies[state]);
  if (!held) return;
  const note = document.createElement("p");
  note.className = "booking-note";
  note.textContent = `${pickupLabel(order)} · ${item} · 1 unit`;
  messageList.append(note);
  if (cable && counterRun.promises.story.late) {
    addMessage("rafi", "Aku sudah di ujung gang. Besok pagi langsung keluar kota, jadi perlu kabelnya sekarang. Bisa tunggu sebentar?");
  } else if (cable && !rescheduled && gameClock.minutes >= inviteTime && gameClock.minutes < photoTime) {
    messageAction("Tanya Rafi, bisa besok pukul 08.00?", () => updatePromise(postponeCable), true);
  }
  if (pauseForInvitation(from)) {
    messageAction("Kabari dan batalkan titipan", () => updatePromise(cancelBooking));
    return;
  }
  if (day === gameClock.day) contactNote("Tunggu di konter saat pelanggan datang.");
  messageAction("Kabari dan batalkan titipan", () => updatePromise(cancelBooking));
}

function renderPhotoMail(story) {
  const today = story.day === gameClock.day;
  if (!story.photo) {
    if (today && gameClock.minutes < inviteTime) return;
    if (photoInvitation()) {
      addMessage("nara", "Aku mau foto lampion buat Nenek. Ketemu di lapangan sebelum 16.50, ya? Aku di dekat tali lampion.");
      if (promisedOrder()?.state === "held" && !story.postponed) contactNote("Waktunya bertepatan dengan titipan Rafi.");
    } else if (today) {
      addMessage("nara", "Cahayanya sudah mulai berubah. Aku minta tolong Hana saja, ya.");
    }
    return;
  }
  const hana = story.photo === "hana";
  addMessage("nara", story.print ? "Sudah kucetak! Ini satu salinan buatmu. Yang satu lagi kukirim ke Nenek."
    : hana ? "Hana yang bantu pegang tali. Lihat simpul pita khasnya! Mau bantu pilih foto yang akan kucetak?"
    : story.photo === "melati" ? "Nenek langsung mengenali melatinya. Makasih sudah mengingat bunga kesukaannya."
    : "Pita yang kamu pegang kelihatan seperti menari. Nenek suka sekali!");
  keepsake.hidden = false;
  keepsake.dataset.framing = story.print ?? "lebar";
  keepsake.dataset.detail = story.photo;
  const companion = hana ? 44 : player.character === "alya" ? 78 : 77;
  keepsake.querySelector(".photo-companion img").src = residentPortraitPath(companion);
  const companionName = hana ? "Hana" : names[player.character];
  keepsake.querySelector("figcaption").textContent =
    `Nara & ${companionName} · Hari ${story.day}${story.print ? " · Tercetak" : ""}`;
  if (!today && !story.print) {
    for (const [print, label] of [["lebar", "Cetak suasana lapangan"], ["dekat", "Cetak potret berdua"]]) {
      messageAction(label, () => {
        if (story.print) return;
        story.print = print;
        changeFriendship("nara", .5);
        saveShift();
        renderMessages();
      });
    }
  }
}

function renderMessages() {
  const { booking, story } = counterRun.freeShift ? counterRun.promises : {};
  inbox.querySelector("time").textContent = `Hari ${gameClock.day} · ${formatGameTime(gameClock.minutes)}`;
  messageList.replaceChildren();
  messageChoices.replaceChildren();
  keepsake.hidden = true;
  for (const tab of inbox.querySelectorAll("[data-channel]")) {
    tab.setAttribute("aria-pressed", String(channel === tab.dataset.channel));
    tab.classList.toggle("pending", tab.dataset.channel === "business" ? Boolean(counterRun.freeShift && promiseReminder()) : Boolean(socialReminder()));
  }
  inbox.querySelector(".message-body").scrollTop = 0;
  if (channel === "personal") {
    renderContacts();
    return;
  }
  if (booking) renderBooking(promisedOrder());
  if (story?.outcome === "done" && story.day === gameClock.day - 1 && !story.postponed) {
    addMessage("rafi", "Aku sudah cerita ke Dimas soal kabel kemarin. Dia bilang mau isi pulsa di kontermu pukul 08.30.");
  }
  if (story) renderPhotoMail(story);
  if (!messageList.childElementCount) {
    messageList.textContent = counterRun.freeShift ? "Belum ada pesan baru. Cek kembali setelah tidur di kost."
      : "Pesanan lewat pesan mulai masuk setelah pekan panduan konter.";
  }
  inbox.querySelector(".message-body").scrollTop = 0;
}

function openMessages() {
  if (!playing || document.querySelector("dialog[open]") ||
      (gameScreen.hidden && counterFront.hidden)) return;
  const serving = !counterScreen.hidden && ["standing", "arriving", "thanking", "leaving"].includes(customerMoment);
  if (serving) {
    objectStatus.textContent = "Selesaikan atau lewati pesanan ini sebelum membuka pesan.";
    return;
  }
  if (!gameScreen.hidden) pauseSideWalk(true);
  channel = !counterRun.freeShift || socialReminder() ? "personal" : "business";
  openContact = null;
  renderMessages();
  inbox.showModal();
}

for (const button of messageButtons) button.addEventListener("click", openMessages);
inbox.querySelector(".message-close").addEventListener("click", () => inbox.close());
inbox.addEventListener("close", () => {
  if (document.querySelector("dialog[open]")) return;
  if (!gameScreen.hidden) pauseSideWalk(false);
  else admitIndependentCustomer();
});
window.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "m" && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey) openMessages();
});

let channel;
let openContact;
for (const tab of inbox.querySelectorAll("[data-channel]")) {
  tab.addEventListener("click", () => {
    channel = tab.dataset.channel;
    openContact = null;
    renderMessages();
  });
}

function socialReminder() {
  const s = giftProgress.social;
  if (guestWaiting(s.partner)) return "Ada yang mengetuk pintu kost";
  if (eveningInvitation(s.partner)) return `Undangan malam dari ${personName(s.partner)}`;
  const plan = s.date ?? s.visit;
  if (plan) return `${personName(plan.id)} · ${meetingLabel(meetingSlot(plan, !s.date))}`;
  const sender = residents.find(({id}) => hasNumber(id) && (loveRecord(id)?.unread || giftProgress.residents[id].ping?.unread))?.id;
  return sender ? `Pesan dari ${personName(sender)}` : "";
}

function personalText(id) {
  const p = loveRecord(id);
  const story = loveStories[id];
  const s = giftProgress.social;
  if (s.date?.id === id) return "Sampai ketemu, ya! Kalau rencanamu berubah, tolong kabari aku.";
  if (s.visit?.id === id && p.mail === "confess") return "Aku mau bilang sesuatu langsung. Boleh aku tunggu di depan konter?";
  if (s.visit?.id === id) return "Nanti aku mampir ke depan kontermu. Kalau sempat, keluar sebentar, ya.";
  if (p.issue) return troubleLine(id);
  switch (p.mail) {
    case "invite": return story.invitation;
    case "miss": return "Sudah beberapa kali aku ingin menyapamu. Aku kangen. Kapan kita bisa ketemu lagi?";
    case "cancel": return "Terima kasih sudah mengabari. Nanti kita cari waktu lain, ya.";
    case "after": return p.detail ? story.memory : "Terima kasih sudah meluangkan waktu buatku. Senang bisa ngobrol berdua.";
    case "repaired": return "Aku lega kita sudah baikan. Terima kasih mau mendengarkan.";
    case "partner": return story.confession;
    case "ex": return "Aku perlu waktu sendiri. Kita ngobrol lagi nanti, ya.";
    case "decline": return "Oke, semoga harimu lancar. Sampai ketemu lagi.";
    default: return "";
  }
}

function contactNote(text) {
  const note = document.createElement("p");
  note.textContent = text;
  messageList.append(note);
}

function acceptEvening(id) {
  if (!eveningInvitation(id)) return;
  giftProgress.social.guest = { id, day: gameClock.day };
  saveShift();
  renderMessages();
}

function welcomeGuest(id, x) {
  const story = eveningInvitation(id);
  if (!story || !guestWaiting(id) || scene.id !== "rumah-pemain") return;
  openResidentCinematic({
    resident: counterResidents.get(id), visit: { social: "evening", name: "Kost pemain", portrait: story.portrait }, x,
  }, {
    line: story.greeting, showRelationship: true,
    choices: {
      together: { label: story.label, moment: story },
      later: { label: "Aku mau istirahat dulu.", action: () => {
        recordEvening(id, null);
        return { line: eveningMemory(id) };
      } },
    },
  });
}

function renderContacts() {
  const s = giftProgress.social;
  if (!openContact) {
    const rank = id => guestWaiting(id) || eveningInvitation(id) ? 5 : s.date?.id === id || s.visit?.id === id ? 4 :
      giftProgress.residents[id].ping?.unread || loveRecord(id)?.unread ? 3 : s.partner === id ? 2 : 0;
    const list = residents.map(r => r.id).filter(hasNumber).sort((a,b) => rank(b) - rank(a) ||
      personName(a).localeCompare(personName(b), "id"));
    if (!list.length) contactNote("Belum ada kontak pribadi. Coba kenalan dan bertukar nomor saat mengobrol di jalan atau di konter.");
    for (const id of list) {
      const row = document.createElement("button");
      row.className = "message-row contact";
      row.type = "button";
      const avatar = document.createElement("span");
      const image = new Image();
      image.src = residentPortraitPath(counterResidents.get(id).portrait);
      image.alt = "";
      avatar.append(image);
      const body = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = personName(id);
      const status = document.createElement("small");
      status.textContent = isCandidate(id) ? loveStage(id) : "Kenalan";
      name.append(status);
      const text = document.createElement("p");
      const invitation = eveningInvitation(id);
      const ping = giftProgress.residents[id].ping;
      const recent = isCandidate(id) && (eveningMemory(id) || personalText(id));
      text.textContent = guestWaiting(id) ? "Ketuk pintu kost kalau sudah siap, ya." :
        invitation?.invitation || (ping?.unread && ping.text) || recent || ping?.text || "Nomor tersimpan";
      body.append(name, text);
      row.append(avatar, body);
      row.classList.toggle("unread", Boolean(invitation || ping?.unread || loveRecord(id)?.unread));
      row.addEventListener("click", () => {
        openContact = id;
        if (loveRecord(id)) loveRecord(id).unread = false;
        if (ping) ping.unread = false;
        saveShift();
        renderMessages();
      });
      messageList.append(row);
    }
    return;
  }
  const id = openContact;
  const p = loveRecord(id);
  const plan = s.date?.id === id ? s.date : s.visit?.id === id ? s.visit : null;
  const backToContacts = () => { openContact = null; renderMessages(); };
  const invitation = eveningInvitation(id);
  const memory = p && eveningMemory(id);
  if (memory) addMessage(id, memory);
  if (guestWaiting(id)) {
    addMessage(id, "Aku tunggu di depan pintu kostmu. Buka dari dalam kalau sudah siap, ya.");
    messageAction("Maaf, malam ini aku perlu istirahat", () => { recordEvening(id, null); renderMessages(); });
    messageAction("Kembali ke kontak", backToContacts);
    return;
  }
  if (invitation) {
    addMessage(id, invitation.invitation);
    messageAction("Boleh, ketuk pintu kostku nanti, ya.", () => acceptEvening(id), true);
    messageAction("Lain kali, ya", () => { recordEvening(id, null); renderMessages(); });
    messageAction("Kembali ke kontak", backToContacts);
    return;
  }
  const text = p && personalText(id);
  if (text && (!memory || plan || p.mail === "invite")) addMessage(id, text);
  const ping = giftProgress.residents[id].ping;
  if (ping) {
    contactNote("Kamu · Lagi di mana?");
    if (ping.text) addMessage(id, ping.text + " · " + formatGameTime(ping.at));
    else contactNote("Terkirim. Tutup HP sambil menunggu balasan.");
  } else if (!text && !memory) contactNote("Belum ada percakapan.");
  if (!plan && (!ping || (ping.text && gameClock.minutes >= ping.at + 45))) {
    messageAction("Lagi di mana?", () => {
      askWhere(id);
      renderMessages();
    });
  }
  const saveReply = act => {
    act();
    saveShift();
    renderMessages();
  };
  if (plan) {
    const slot = meetingSlot(plan, plan === s.visit);
    contactNote(meetingLabel(slot));
    if (plan === s.date) messageAction("Kabari dan batalkan kencan", () => saveReply(cancelDate));
  } else {
    if (p && canCourt(id) && recipientAffinity(id) >= 2 && !s.date && (romanceLevel(id) || p.mail === "invite")) {
      const today = meetingSlot({ id, day: gameClock.day });
      const day = p.mail === "invite" && gameClock.minutes < today.from ? gameClock.day : gameClock.day + 1;
      const slot = meetingSlot({ id, day });
      messageAction(`${p.mail === "invite" ? "Terima kencan" : "Ajak kencan"} · ${meetingLabel(slot)}`,
        () => saveReply(() => bookDate(id, day)), true);
      if (p.mail === "invite") messageAction("Belum bisa, lain kali ya", () => saveReply(() => writeLoveMail(id, "decline", false)));
    }
  }
  messageAction("Kembali ke kontak", backToContacts);
}
