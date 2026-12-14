const inbox = document.querySelector("#messages");
const messageList = inbox.querySelector(".message-list");
const messageChoices = inbox.querySelector(".message-choices");
const messageButtons = document.querySelectorAll("[data-messages]");
const keepsake = document.querySelector("#lantern-photo");

function renderMessageButtons() {
  const visible = Boolean(counterRun.freeShift);
  const reminder = visible && promiseReminder();
  for (const button of messageButtons) {
    button.hidden = !visible;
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

function moveFromMessages(destination, targetTime) {
  inbox.close();
  if (!counterScreen.hidden) leaveCounter();
  pauseSideWalk(false);
  if (destination === "photo") {
    showScene(field, 0, performance.now(), worldX(nrStandingX - 88));
    openPhotoScene();
  } else {
    if (targetTime > gameClock.minutes) {
      counterRun.closedOn = null;
      renderCounterHours();
      advanceGameTime(targetTime - gameClock.minutes);
      saveShift();
    }
    showScene(gang, 0, performance.now(), worldX(environment.scenes.get(gang).konter.x));
    openCounter();
    if (destination === "shelf") {
      const { product } = promisedOrder();
      showShelfFace(true);
      if (counterRun.stock[product] === 0) openSupplier(product);
      else if (basketTray.hidden) basket.click();
    }
  }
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
      messageAction(stock ? "Pajang dari keranjang dulu" : "Beli stok di rak kanan", () => moveFromMessages("shelf"), true);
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
  if (day === gameClock.day && gameClock.minutes < from) {
    messageAction(`Jaga konter untuk ${name} · ${time}`, () => {
      moveFromMessages("counter", from);
    });
  } else if (day === gameClock.day) {
    messageAction(`Layani ${name} di konter`, () => moveFromMessages("counter"));
  }
  messageAction("Kabari dan batalkan titipan", () => updatePromise(cancelBooking));
}

function renderPhotoMail(story) {
  const today = story.day === gameClock.day;
  if (!story.photo) {
    if (today && gameClock.minutes < inviteTime) {
      if (counterRun.promises.booking?.state !== "offer") {
        if (nextBusinessCustomer()?.from < inviteTime) {
          const warning = document.createElement("p");
          warning.textContent = "Menunggu hingga sore akan melewatkan pelanggan sebelum pukul 16.20.";
          messageList.append(warning);
        }
        messageAction("Tunggu sampai 16.20", () => updatePromise(() => advanceGameTime(inviteTime - gameClock.minutes)), true);
      }
    } else if (photoInvitation()) {
      const clash = promisedOrder()?.state === "held" && !story.postponed;
      addMessage("nara", "Aku mau foto lampion buat Nenek. Bisa bantu pegang tali di lapangan jam lima? Berangkat paling lambat 16.50, ya.");
      messageAction(clash ? "Ke lapangan tanpa mengabari Rafi" : "Temui Nara di lapangan", () => moveFromMessages("photo"), !clash);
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
  const { booking, story } = counterRun.promises;
  inbox.querySelector("time").textContent = `Hari ${gameClock.day} · ${formatGameTime(gameClock.minutes)}`;
  messageList.replaceChildren();
  messageChoices.replaceChildren();
  keepsake.hidden = true;
  if (booking) renderBooking(promisedOrder());
  if (story?.outcome === "done" && story.day === gameClock.day - 1 && !story.postponed) {
    addMessage("rafi", "Aku sudah cerita ke Dimas soal kabel kemarin. Dia bilang mau isi pulsa di kontermu pukul 08.30.");
  }
  if (story) renderPhotoMail(story);
  if (!messageList.childElementCount) {
    messageList.textContent = "Belum ada pesan baru. Cek kembali setelah tidur di kost.";
  }
  inbox.querySelector(".message-body").scrollTop = 0;
}

function openMessages() {
  if (!playing || !counterRun.freeShift || document.querySelector("dialog[open]") ||
      (gameScreen.hidden && counterFront.hidden)) return;
  const serving = !counterScreen.hidden && ["standing", "arriving", "thanking", "leaving"].includes(customerMoment);
  if (serving) {
    objectStatus.textContent = "Selesaikan atau lewati pesanan ini sebelum membuka pesan.";
    return;
  }
  if (!gameScreen.hidden) pauseSideWalk(true);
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
