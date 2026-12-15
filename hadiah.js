const giftShops = {
  bakery: { title: "Etalase Roti Kenanga", label: "Roti" },
  florist: { title: "Rangkaian Kios Bunga Nara", label: "Bunga" },
};
const giftCatalog = [
  { id: "mentega", shop: "bakery", name: "Roti mentega", price: 6500 },
  { id: "cokelat", shop: "bakery", name: "Roti cokelat", price: 8500 },
  { id: "kelapa", shop: "bakery", name: "Roti kelapa", price: 7500 },
  { id: "mawar", shop: "florist", name: "Mawar merah", price: 11500 },
  { id: "melati", shop: "florist", name: "Melati putih", price: 8000 },
  { id: "matahari", shop: "florist", name: "Bunga matahari", price: 9000 },
];
const giftResidents = {
  nara: {
    name: "Nara",
    reactions: {
      kelapa: [.5, "Wah, roti kelapa! Aku suka aroma kelapanya. Makasih, ya."],
      mawar: [.5, "Merahnya cantik. Aku punya vas kecil yang pas buat ini."],
      melati: [1, "Melati! Ini bunga favoritku. Wanginya mengingatkanku pada teras rumah Nenek."],
      matahari: [0, "Warnanya cerah sekali. Aku lebih suka bunga kecil yang harum, tapi ini bisa kupajang di kios."],
    },
  },
  rafi: {
    name: "Rafi",
    reactions: {
      mawar: [.5, "Wah, mawar merah. Makasih, nanti aku taruh di meja."],
      melati: [.5, "Harum juga. Nanti kubawa pulang, ya."],
      matahari: [1, "Bunga matahari! Warnanya bikin semangat lagi. Makasih!"],
    },
  },
  "bu-tatik": {
    name: "Bu Tatik",
    reactions: {
      mentega: [.5, "Roti mentega! Ini cocok sekali buat teman teh sore. Makasih, ya."],
      mawar: [0, "Makasih, ya. Ibu jarang menyimpan mawar karena durinya. Nanti Ibu taruh di tempat yang aman."],
      melati: [.5, "Harum sekali. Ibu taruh dekat jendela biar wanginya masuk ke ruang tamu."],
      matahari: [1, "Wah, bunga matahari kesukaan Ibu! Warnanya bikin meja di balai jadi ceria."],
    },
  },
};
for (const id of candidates) {
  if (giftResidents[id]) continue;
  const favorite = loveStories[id].favorite;
  giftResidents[id] = { name: counterResidents.get(id).name, reactions: {
    [favorite]: [1, favoriteReplies[id]],
  } };
}
const giftDialog = document.querySelector("#gift-dialog");
const giftTitle = document.querySelector("#gift-title");
const giftInfo = document.querySelector("#gift-info");
const giftSelection = document.querySelector("#gift-selection");
const giftFeedback = document.querySelector("#gift-feedback");
const giftResident = document.querySelector("#gift-resident");
const giftBagButton = document.querySelector("#open-gift-bag");
const giftBagCount = document.querySelector("#gift-bag-count");
const giftClose = giftDialog.querySelector("form button");
const giftImages = Object.fromEntries([...document.querySelector("#gift-art").content.querySelectorAll("img")]
  .map(img => {
    const art = new Image();
    art.src = img.getAttribute("src");
    art.alt = "";
    return [img.dataset.gift, art];
  }));

let giftProgress;
let giftView;

function restoreGiftProgress(saved) {
  const storedDay = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
  const storedUnits = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, 10) : 0;
  giftProgress = {
    social: restoreSocial(saved?.social),
    bag: Object.fromEntries(giftCatalog.map(({ id }) => {
      const count = saved?.bag?.[id];
      return [id, Number.isSafeInteger(count) && count >= 0 ? count : 0];
    })),
    residents: Object.fromEntries(residents.map(({ id }) => {
      const record = saved?.residents?.[id];
      const hasSavedRomance = record?.romanceDay !== undefined || record?.romanceUnits !== undefined;
      // Roti saves awarded one half-heart per gift, stored as a count.
      return [id, {
        lastDay: storedDay(record?.lastDay),
        number: record?.number === true || (record?.number === undefined && Boolean(
          record?.romanceUnits || saved?.social?.partner === id || saved?.social?.people?.[id]?.mail ||
          saved?.social?.date?.id === id || saved?.social?.visit?.id === id)),
        ping: restorePing(record?.ping),
        news: storedDay(record?.news?.day) && Object.hasOwn(streetNews, record.news.key)
          ? { key: record.news.key, day: record.news.day, readyAt: storedDay(record.news.readyAt) } : null,
        chatDay: storedDay(record?.chatDay),
        momentDay: storedDay(record?.momentDay),
        momentChoice: record?.momentChoice === 1 ? 1 : 0,
        counterDay: storedDay(record?.counterDay),
        counterMemory: ["break", "busy", "meal", "walk", "care", "flirt"].includes(record?.counterMemory)
          ? record.counterMemory : null,
        affinityUnits: storedUnits(record?.affinityUnits ?? record?.gifts),
        ...(Object.hasOwn(romanceRoutes, id) || hasSavedRomance ? {
          romanceDay: storedDay(record?.romanceDay), romanceUnits: storedUnits(record?.romanceUnits),
        } : {}),
      }];
    })),
    flowerRumors: restoreFlowerRumors(saved),
    naraFlowerMemory: restoreNaraFlowerMemory(saved?.naraFlowerMemory),
  };
  updateGiftBag();
}

function giftAffinity(id) {
  return giftProgress.residents[id].affinityUnits / 2;
}

function updateGiftBag() {
  const count = Object.values(giftProgress.bag).reduce((total, amount) => total + amount, 0) +
    (typeof carriedGoods === "function" ? carriedGoods().length : 0);
  giftBagCount.hidden = !count;
  giftBagCount.textContent = count;
  giftBagButton.setAttribute("aria-label", count ? `Tas, ${count} barang` : "Tas");
}

function recipientAffinity(id) {
  return id === "nara" ? naraAffinity() : giftAffinity(id);
}

function giftCard(product, mode, canGive) {
  const count = giftProgress.bag[product.id];
  const card = document.createElement("article");
  card.className = "gift-product";
  const name = document.createElement("h3");
  const details = document.createElement("p");
  name.textContent = product.name;
  details.textContent = `Di tas ${count}`;
  card.append(giftImages[product.id].cloneNode(), name, details);
  if (mode === "bag") {
    if (product.shop==="bakery") dailyAction(card,"Makan · 5 mnt",()=>consumeSnack(product.id,product.name));
    return card;
  }

  const action = document.createElement("button");
  action.type = "button";
  action.className = "primary";
  action.dataset.giftProduct = product.id;
  action.textContent = "Berikan";
  action.setAttribute("aria-label", `${action.textContent} ${product.name.toLowerCase()}`);
  action.disabled = !canGive;
  card.append(action);
  return card;
}

function renderGiftProducts(products, mode, canGive) {
  giftSelection.replaceChildren();
  if (!products.length) {
    const empty = document.createElement("p");
    empty.textContent = "Tas kosong. Beli roti di Roti Kenanga atau bunga di Kios Bunga Nara.";
    giftSelection.append(empty);
    return;
  }
  for (const [shop, data] of Object.entries(giftShops)) {
    const group = products.filter(product => product.shop === shop);
    if (!group.length) continue;
    const label = document.createElement("h3");
    label.className = "gift-category";
    label.textContent = data.label;
    giftSelection.append(label);
    const row = document.createElement("div");
    row.className = "gift-products";
    row.append(...group.map(product => giftCard(product, mode, canGive)));
    giftSelection.append(row);
  }
}

function renderGiftDialog(message = "", focusProduct) {
  const { mode, residentId } = giftView;
  const resident = giftResidents[residentId];
  const alreadyGifted = resident && giftProgress.residents[residentId].lastDay === gameClock.day;
  giftTitle.textContent = resident ? `Hadiah untuk ${resident.name}` : "Tas";
  giftInfo.textContent = resident ? describeRelationship(residentId) : "Uang di tangan · " + rupiah(counterRun.cash);
  giftResident.hidden = !resident;
  giftResident.replaceChildren();
  if (resident) {
    const portrait = new Image();
    portrait.src = residentPortraitPath(counterResidents.get(residentId).portrait);
    portrait.alt = "";
    const frame = document.createElement("span");
    frame.className = "gift-face";
    frame.classList.toggle("gift-face-happy", Boolean(giftView.happy));
    frame.append(portrait);
    const line = document.createElement("p");
    line.textContent = alreadyGifted ? "Sudah menerima hadiah hari ini." : "Pilih satu hadiah dari tas.";
    giftResident.append(frame, line);
  }
  const products = giftCatalog.filter(({ id }) => giftProgress.bag[id] > 0);
  renderGiftProducts(products, mode, !alreadyGifted);
  if (mode === "bag") {
    const goods = carriedGoods();
    if (goods.length && !products.length) giftSelection.replaceChildren();
    for (const name of goods) {
      const row = document.createElement("p");
      row.textContent = name;
      giftSelection.append(row);
    }
  }
  renderLifeBag(mode);
  giftFeedback.textContent = message;
  if (focusProduct) {
    const action = giftSelection.querySelector(`[data-gift-product="${focusProduct}"]:enabled`);
    (action ?? giftClose).focus();
  }
}

function openGiftDialog(mode, { residentId } = {}) {
  if (!playing || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  if (mode === "gift" && !canHandOver(residentId)) return;
  giftView = { mode, residentId };
  renderGiftDialog();
  openWalkMenu(giftDialog);
}

function buyGift(product) {
  if (counterRun.cash < product.price) return "Uang belum cukup.";
  counterRun.cash -= product.price;
  giftProgress.bag[product.id]++;
  updateGiftBag();
  updateBalances();
  saveShift();
  return `${product.name} masuk ke tas.`;
}

function giveGift(product, id) {
  const record = giftProgress.residents[id];
  if (record.lastDay === gameClock.day) return "Sudah menerima hadiah hari ini.";
  if (giftProgress.bag[product.id] < 1) return "Hadiah ini sudah habis.";
  const resident = giftResidents[id];
  const [bonus, response] = resident.reactions[product.id] ??
    [.5, product.shop === "florist" ? "Terima kasih bunganya. Cantik sekali!" : "Terima kasih rotinya. Aku simpan buat nanti, ya."];
  giftView.happy = bonus === 1;
  if (isCandidate(id) && product.id === loveStories[id].favorite) loveRecord(id).favoriteKnown = true;
  giftProgress.bag[product.id]--;
  changeFriendship(id, bonus);
  record.lastDay = gameClock.day;
  if (bonus > 0) {
    record.news = {
      key: product.shop === "florist" ? "bunga" : "roti",
      day: gameClock.day, readyAt: Math.ceil(gameClock.minutes + 30),
    };
  }
  const witnessed = witnessRafiFlower(product, id);
  const noticed = seeGift(product, id);
  saveShift();
  return `${resident.name} · “${response}”${witnessed ? " Bu Tatik melirik ke arah kalian." : noticed}`;
}

restoreGiftProgress();
giftBagButton.addEventListener("click", () => openGiftDialog("bag"));
window.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "b" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    openGiftDialog("bag");
  }
});
function closeGiftDialog(event) {
  event.preventDefault();
  resumeWalk(giftDialog);
}

giftDialog.querySelector("form").addEventListener("submit", closeGiftDialog);
giftDialog.addEventListener("cancel", closeGiftDialog);
giftSelection.addEventListener("click", event => {
  const button = event.target.closest("[data-gift-product]");
  if (!button || !giftDialog.open || !playing) return;
  const product = giftCatalog.find(item => item.id === button.dataset.giftProduct);
  if (giftView.mode !== "gift" || !canHandOver(giftView.residentId)) return;
  const ribbon = product.shop === "florist" && village.actions.kadoBag &&
    giftProgress.residents[giftView.residentId].lastDay !== gameClock.day && giftProgress.bag[product.id] > 0;
  if (ribbon) delete village.actions.kadoBag;
  const message = giveGift(product, giftView.residentId) + (ribbon ? " “Pita kecilnya manis sekali!”" : "");
  updateGiftBag();
  renderGiftDialog(message, product.id);
});
