const breadCatalog = [
  { id: "mentega", name: "Roti mentega", price: 6500 },
  { id: "cokelat", name: "Roti cokelat", price: 8500 },
  { id: "kelapa", name: "Roti kelapa", price: 7500 },
];
const breadResidents = {
  nara: {
    name: "Nara", favorite: "kelapa",
    thanks: "Wah, roti kelapa! Aku suka aroma kelapanya. Makasih, ya.",
  },
  "bu-tatik": {
    name: "Bu Tatik", favorite: "mentega",
    thanks: "Roti mentega! Ini cocok sekali buat teman teh sore. Makasih, ya.",
  },
};
const breadDialog = document.querySelector("#bread-dialog");
const breadTitle = document.querySelector("#bread-title");
const breadInfo = document.querySelector("#bread-info");
const breadSelection = document.querySelector("#bread-selection");
const breadFeedback = document.querySelector("#bread-feedback");
const breadResident = document.querySelector("#bread-resident");
const breadBagButton = document.querySelector("#open-bread-bag");
const breadBagCount = document.querySelector("#bread-bag-count");
const breadClose = breadDialog.querySelector("form button");
const breadImages = Object.fromEntries([...document.querySelector("#bread-art").content.querySelectorAll("img")]
  .map(img => [img.dataset.bread, img]));

let breadProgress;
let breadView;

function restoreBreadProgress(saved) {
  breadProgress = {
    bag: Object.fromEntries(breadCatalog.map(({ id }) => {
      const count = saved?.bag?.[id];
      return [id, Number.isSafeInteger(count) && count >= 0 ? count : 0];
    })),
    residents: Object.fromEntries(Object.keys(breadResidents).map(id => {
      const record = saved?.residents?.[id];
      const lastDay = Number.isSafeInteger(record?.lastDay) && record.lastDay > 0 ? record.lastDay : 0;
      const gifts = Number.isSafeInteger(record?.gifts) && record.gifts >= 0 ? Math.min(record.gifts, 10) : 0;
      return [id, { lastDay, gifts }];
    })),
  };
  updateBreadBag();
}

function breadAffinity(id) {
  return breadProgress.residents[id].gifts / 2;
}

function updateBreadBag() {
  const count = Object.values(breadProgress.bag).reduce((total, amount) => total + amount, 0);
  breadBagCount.hidden = !count;
  breadBagCount.textContent = count;
  breadBagButton.setAttribute("aria-label", count ? `Tas, ${count} roti` : "Tas");
}

function recipientAffinity(id) {
  return id === "nara" ? naraAffinity() : breadAffinity(id);
}

function breadCard(product, view, canGive) {
  const count = breadProgress.bag[product.id];
  const card = document.createElement("article");
  card.className = "bread-product";
  const name = document.createElement("h3");
  const details = document.createElement("p");
  name.textContent = product.name;
  details.textContent = view === "shop" ? `${rupiah(product.price)} · Di tas ${count}` : `Di tas ${count}`;
  card.append(breadImages[product.id].cloneNode(), name, details);
  if (view === "bag") return card;

  const action = document.createElement("button");
  action.type = "button";
  action.className = "primary";
  action.dataset.breadProduct = product.id;
  action.textContent = view === "shop" ? "Beli" : "Berikan";
  action.setAttribute("aria-label", `${action.textContent} ${product.name.toLowerCase()}`);
  action.disabled = view === "shop" ? counterRun.cash < product.price : !canGive;
  card.append(action);
  return card;
}

function renderBreadDialog(message = "", focusProduct) {
  const { mode, residentId } = breadView;
  const resident = breadResidents[residentId];
  const alreadyGifted = resident && breadProgress.residents[residentId].lastDay === gameDay;
  breadTitle.textContent = resident ? `Hadiah untuk ${resident.name}` : mode === "shop" ? "Etalase Roti Kenanga" : "Tas";
  breadInfo.textContent = mode === "shop" ? `Uang tersedia · ${rupiah(counterRun.cash)}`
    : resident ? `Keakraban · ${recipientAffinity(residentId).toLocaleString("id-ID")} / 5`
      : "Roti bisa diberikan kepada Nara di kios bunga atau Bu Tatik di Balai Warga.";
  breadResident.hidden = !resident;
  breadResident.replaceChildren();
  if (resident) {
    const portrait = counterAssets.querySelector(`[data-customer="${residentId}"]`).cloneNode();
    const frame = document.createElement("span");
    frame.className = "bread-face";
    frame.append(portrait);
    const line = document.createElement("p");
    line.textContent = alreadyGifted ? "Sudah menerima hadiah hari ini." : "Pilih satu roti dari tas.";
    breadResident.append(frame, line);
  }
  const products = mode === "shop" ? breadCatalog : breadCatalog.filter(({ id }) => breadProgress.bag[id] > 0);
  breadSelection.replaceChildren(...products.map(product => breadCard(product, mode, !alreadyGifted)));
  if (!products.length) {
    const empty = document.createElement("p");
    empty.textContent = "Belum ada roti di tas. Kamu bisa membelinya di Roti Kenanga.";
    breadSelection.append(empty);
  }
  breadFeedback.textContent = message || (mode === "shop" && counterRun.cash < breadCatalog[0].price
    ? "Uang belum cukup untuk membeli roti." : "");
  if (focusProduct) {
    const action = breadSelection.querySelector(`[data-bread-product="${focusProduct}"]:enabled`);
    (action ?? breadClose).focus();
  }
}

function openBreadDialog(mode, residentId) {
  if (!playing || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  breadView = { mode, residentId };
  renderBreadDialog();
  openWalkMenu(breadDialog);
}

function buyBread(product) {
  if (counterRun.cash < product.price) return "Uang belum cukup untuk membeli roti ini.";
  counterRun.cash -= product.price;
  breadProgress.bag[product.id]++;
  updateBalances();
  saveShift();
  return `${product.name} masuk ke tas.`;
}

function giveBread(product, id) {
  const record = breadProgress.residents[id];
  if (record.lastDay === gameDay) return "Sudah menerima hadiah hari ini.";
  if (breadProgress.bag[product.id] < 1) return "Roti ini sudah habis.";
  const before = recipientAffinity(id);
  breadProgress.bag[product.id]--;
  record.gifts = Math.min(10, record.gifts + 1);
  record.lastDay = gameDay;
  saveShift();
  const resident = breadResidents[id];
  const response = product.id === resident.favorite ? resident.thanks : "Terima kasih rotinya. Aku simpan buat nanti, ya.";
  const gain = recipientAffinity(id) - before;
  return `${resident.name} · “${response}”${gain ? ` Keakraban +${gain.toLocaleString("id-ID")}.` : ""}`;
}

restoreBreadProgress();
sideActions["beli-roti"] = () => openBreadDialog("shop");
sideActions["beri-roti"] = ({ resident }) => openBreadDialog("gift", resident);
breadBagButton.addEventListener("click", () => openBreadDialog("bag"));
window.addEventListener("keydown", event => {
  if (event.key.toLowerCase() === "b" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    openBreadDialog("bag");
  }
});
function closeBreadDialog(event) {
  event.preventDefault();
  resumeWalk(breadDialog);
}

breadDialog.querySelector("form").addEventListener("submit", closeBreadDialog);
breadDialog.addEventListener("cancel", closeBreadDialog);
breadSelection.addEventListener("click", event => {
  const button = event.target.closest("[data-bread-product]");
  if (!button || !breadDialog.open || !playing) return;
  const product = breadCatalog.find(item => item.id === button.dataset.breadProduct);
  const message = breadView.mode === "shop" ? buyBread(product) : giveBread(product, breadView.residentId);
  updateBreadBag();
  renderBreadDialog(message, product.id);
});
