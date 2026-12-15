const counterScreen = document.querySelector("#counter-screen");
const agentPhone = document.querySelector("#agent-phone");
const agentProp = document.querySelector('[data-object="phone"]');
const agentShortcut = document.querySelector("#counter-agent-shortcut");
let agentReturnFocus = agentProp;
const agentHome = document.querySelector("#agent-home");
const agentAppScreen = document.querySelector("#agent-app-screen");
const agentService = document.querySelector("#agent-service");
const agentOrderNote = document.querySelector("#agent-order-note");
const agentServiceMessage = document.querySelector("#agent-service-message");
const agentAppNames = { pulsa: "Pulsa", data: "Paket Data", topup: "Top Up", saldo: "Saldo Agen", riwayat: "Riwayat" };
const agentData = document.querySelector("#agent-data");
const dataQuestions = document.querySelector("#data-questions");
const dataComparison = document.querySelector("#data-comparison");
const dataTitle = document.querySelector("#agent-data-title");
const dataCompareButton = document.querySelector("#data-compare");
const dataProductsBody = document.querySelector("#data-products");
const agentEntry = document.querySelector("#agent-entry");
const agentNumber = document.querySelector("#agent-number");
const agentNominals = document.querySelector("#agent-nominals");
const agentWalletOptions = document.querySelector("#agent-wallet-options");
const walletNames = { dana: "DANA", gopay: "GoPay", ovo: "OVO", shopeepay: "ShopeePay" };
const topUpFee = 2000;
const agentReview = document.querySelector("#agent-review");
const agentFeedback = document.querySelector("#agent-feedback");
const paymentForm = document.querySelector("#pulse-payment");
const cashierView = document.querySelector("#cashier-view");
const cashierCheckout = document.querySelector("#cashier-checkout");
const lookDown = document.querySelector("#look-down");
const lookUp = document.querySelector("#look-up");
const successPanel = document.querySelector("#pulse-success");
const counterQueue = document.querySelector("#counter-queue");
const counterNext = document.querySelector("#counter-next");
const startCounterService = document.querySelector("#start-counter-service");
const counterSummary = document.querySelector("#counter-summary");
const customerName = document.querySelector("#customer-name");
const counterAssets = document.querySelector("#counter-assets").content;
const inspectionPanel = document.querySelector("#cable-inspection");
const inspectionAction = document.querySelector("#inspection-action");
const inspectionPackageFlip = document.querySelector("#inspection-package-flip");
const inspectionBack = document.querySelector("#inspection-back");
const inspectionSeal = document.querySelector("#inspection-seal");
const inspectionStatus = document.querySelector("#inspection-status");
const testerPorts = [...inspectionPanel.querySelectorAll("[data-port]")];
const warrantyBench = document.querySelector("#warranty-bench");
const warrantyStatus = document.querySelector("#warranty-status");
const warrantyCompare = document.querySelector("#warranty-compare");
const warrantyTest = document.querySelector("#warranty-test");
const warrantyReplace = document.querySelector("#warranty-replace");
const warrantyReceipt = document.querySelector("#warranty-receipt");
const warrantySerial = document.querySelector("#warranty-serial");
const editOrder = document.querySelector("#pulse-edit");
const receiptPhoneRow = document.querySelector("#receipt-phone-row");
const counterScene = document.querySelector(".counter-scene");
const cashierScene = document.querySelector(".cashier-scene");
const drawerPieces = [...document.querySelectorAll("[data-change]")];
const changeChoices = document.querySelector("#change-choices");
const changeTotal = document.querySelector("#change-total");
const undoChange = document.querySelector("#undo-change");
const exchangeChange = document.querySelector("#exchange-change");
const feedback = document.querySelector("#counter-feedback span");
const frontFeedback = document.querySelector("#front-counter-feedback");
const cashierFeedback = document.querySelector("#cashier-feedback");
const customerLine = document.querySelector("#customer-line");
const counterRafiAnswers = document.querySelector("#counter-rafi-answers");
const counterNaraAnswers = document.querySelector("#counter-nara-answers");
const counterNaraAffinity = document.querySelector("#counter-nara-affinity");
const customerMessage = customerLine.parentElement;
const customerActor = document.querySelector(".customer-portrait");
const customerIdle = document.querySelector(".customer-idle");
const customerWalk = document.querySelector("#customer-walk");
const customerWalkContext = customerWalk.getContext("2d");
const naraWalkSheet = document.querySelector("#customer-walk-sheet");
const naraWalkReady = naraWalkSheet.decode().then(() => true, () => false);
const counterHeading = document.querySelector("#counter-title");
const leaveCounterButton = document.querySelector("#counter-leave");
const closeCounterButton = document.querySelector("#counter-close-day");
const counterClosing = document.querySelector("#counter-closing");
const naraProfile = document.querySelector("#nara-profile");
const naraDialog = document.querySelector("#nara-dialog");
const profileIconSources = Object.fromEntries(
  [...document.querySelector("#profile-icons").content.querySelectorAll("img")]
    .map(image => [image.dataset.variant, image]),
);
const counterStep = document.querySelector("#counter-step");
const counterObjects = document.querySelector("#counter-objects");
const sideTestTools = document.querySelector("#side-test-tools");
const handoffItem = document.querySelector("#handoff-item");
const objectStatus = document.querySelector("#counter-object-status");
const powerBankUnits = [
  { box: "PB10-K031", device: "PB10-K013", charges: true },
  { box: "PB10-K034", device: "PB10-K034", charges: false },
  { box: "PB10-K043", device: "PB10-K043", charges: true },
];
const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const rupiah = amount => `Rp${rupiahFormatter.format(amount)}`;
const products = [
  { id: "pulsa-5", category: "pulsa", name: "Pulsa Rp5.000", nominal: 5000, cost: 4800, price: 6500 },
  { id: "pulsa-10", category: "pulsa", name: "Pulsa Rp10.000", nominal: 10000, cost: 9800, price: 12000 },
  { id: "pulsa-20", category: "pulsa", name: "Pulsa Rp20.000", nominal: 20000, cost: 19600, price: 22000 },
  { id: "data-3", category: "data", name: "3 GB · 7 hari", quota: 3, days: 7, cost: 12500, price: 15000 },
  { id: "data-6", category: "data", name: "6 GB · 14 hari", quota: 6, days: 14, cost: 17500, price: 22000 },
  { id: "data-8", category: "data", name: "8 GB · 30 hari", quota: 8, days: 30, cost: 23500, price: 28000 },
  { id: "data-12", category: "data", name: "12 GB · 30 hari", quota: 12, days: 30, cost: 31500, price: 38000 },
  ...[10000, 20000, 50000].map(nominal => ({
    id: `topup-${nominal}`, category: "topup", nominal, cost: nominal, price: nominal + topUpFee,
    name: `Isi saldo ${rupiah(nominal)}`,
  })),
  ...shelfStock.map(product => ({ ...product, category: "aksesori" })),
];
const orders = [
  {
    id: "nara", name: "Nara", agentPhone: "pulsa", phone: "081200002416", product: "pulsa-10", tender: 20000,
    request: "Tolong isi pulsa Rp10.000 ke 0812 0000 2416, ya. Aku bayar pakai uang Rp20.000.",
    thanks: "Makasih, pulsanya sudah masuk! Nanti sore aku pasang lampion di lapangan.",
  },
  {
    id: "rafi", name: "Rafi", agentPhone: "data", phone: "085300007312", tender: 50000,
    needs: { quota: 6, days: 30, budget: 30000 },
    request: "Paketku habis pas lagi narik. Bisa bantu pilih? Nomorku 0853 0000 7312. Ini lima puluh ribu.",
    thanks: "Sip, sudah masuk. Bisa lanjut narik lagi. Makasih!",
  },
  {
    id: "bu-tatik", name: "Bu Tatik", product: "usb-c", tender: 25000,
    request: "Ibu cari kabel USB-C yang ujungnya oval, seperti kabel lama ini. Bisa dites dulu? Ini Rp25.000, ya.",
    thanks: "Nah, yang ini pas buat HP Ibu. Makasih, ya!",
  },
  {
    id: "rafi-power-bank", portrait: "rafi", name: "Rafi", product: "power-bank", tender: 100000,
    warranty: true,
    request: "Aku balik lagi. Ada power bank 10.000 mAh yang bergaransi? Tolong dites dulu, ya. Ini seratus ribu.",
    thanks: "Sip, HP-ku bisa ngecas. Struk garansinya aku simpan, ya.",
  },
  {
    id: "nara-voucher", portrait: "nara", name: "Nara", product: "voucher-gim", tender: 25000,
    request: "Mau satu voucher gim Rp20.000 buat hadiah. Ini uang Rp25.000, ya.",
    thanks: "Terima kasih! Aku simpan vouchernya buat hadiah.",
  },
  {
    id: "bu-tatik-charger", portrait: "bu-tatik", name: "Bu Tatik", product: "charger-usb-c", tender: 50000,
    request: "Ibu sekalian beli kepala charger USB-C, yang port-nya kecil dan oval. Ini Rp50.000.",
    thanks: "Yang ini cocok sama kabel yang tadi. Makasih, ya.",
  },
  {
    id: "rafi-topup", portrait: "rafi", name: "Rafi", agentPhone: "topup",
    phone: "085300007312", wallet: "gopay", product: "topup-20000", tender: 25000,
    request: "Bisa isi saldo GoPay Rp20.000 ke 0853 0000 7312? Ini Rp25.000, ya.",
    thanks: "Sip, saldo GoPay-nya sudah masuk. Makasih!",
  },
];
const secondDayOrders = [
  {
    id: "hari-kedua-bu-tatik", portrait: "bu-tatik", name: "Bu Tatik",
    product: "usb-c", tender: 25000,
    request: "Ibu perlu satu kabel USB-C lagi buat cadangan di warung. Boleh dites dulu? Ini Rp25.000, ya.",
    thanks: "Makasih. Yang satu ini Ibu simpan di warung.",
  },
  {
    id: "hari-kedua-nara", portrait: "nara", name: "Nara",
    agentPhone: "pulsa", phone: "081200002416", product: "pulsa-5", tender: 10000,
    request: "Hari ini aku isi pulsa Rp5.000 ke 0812 0000 2416, ya. Ini Rp10.000.",
    thanks: "Makasih, sekarang aku bisa hubungi pemasok bunga.",
  },
];
const thirdDayOrders = [
  {
    id: "hari-ketiga-nara-voucher", portrait: "nara", name: "Nara",
    product: "voucher-gim", tender: 25000,
    request: "Keponakanku ulang tahun hari ini. Ada voucher gim Rp20.000 buat kadonya? Ini Rp25.000, ya.",
    thanks: "Makasih, nanti kuselipkan vouchernya di kartu ulang tahun.",
  },
  {
    id: "hari-ketiga-rafi-topup", portrait: "rafi", name: "Rafi",
    agentPhone: "topup", phone: "085300007312", wallet: "gopay", product: "topup-20000", tender: 25000,
    request: "Sebelum mulai narik, tolong isi GoPay Rp20.000 ke 0853 0000 7312. Aku bayar Rp25.000.",
    thanks: "Saldo sudah masuk. Aku mampir isi bensin dulu, ya!",
  },
];
const openingShiftCount = 3;

function customerQueue(secondDay, thirdDay) {
  if (!secondDay) return orders;
  const queue = [...orders];
  queue.splice(secondDay.startIndex, 0, ...secondDayOrders);
  if (thirdDay) queue.splice(thirdDay.startIndex, 0, ...thirdDayOrders);
  return queue;
}

function firstShiftComplete(receipts) {
  return orders.slice(0, openingShiftCount).every((order, index) => receipts[index]?.customer === order.id);
}

function secondShiftComplete(receipts, secondDay) {
  return Boolean(secondDay && secondDayOrders.every((order, index) =>
    receipts[secondDay.startIndex + index]?.customer === order.id));
}

function counterPreparationStep() {
  const { secondDay, thirdDay, week } = counterRun;
  if (week) return "";
  if (thirdDay) {
    if (!thirdDay.stockChecked) return "Cek stok voucher gim di rak kanan";
    if (!thirdDay.stockReady) return counterRun.stock["voucher-gim"] > 0
      ? "Gantung voucher gim dari keranjang" : "Beli stok voucher gim";
    if (!thirdDay.balanceChecked) return "Buka Saldo Agen di HP agen";
  }
  if (secondDay && !secondDay.stockReady) {
    return secondDay.emptyStock ? "Lengkapi stok di rak kanan" : "Periksa rak sebelum buka";
  }
  return "";
}
const denominations = drawerPieces.map(piece => Number(piece.dataset.change));
const startingDrawer = { 100000: 0, 50000: 0, 20000: 1, 10000: 1, 5000: 1, 2000: 5, 1000: 4, 500: 2 };
const businessArrival = document.querySelector("#business-arrival");
const skipBusinessOrder = document.querySelector("#business-skip");
const reloadAgentFloat = document.querySelector("#agent-reload-float");
const agentReloadFeedback = document.querySelector("#agent-reload-feedback");
const floatReloadAmount = 10000;
let counterRun;
let customerMoment;
let motionVersion = 0;
let motionFrame;
let departureTimer;

const agentProducts = products.filter(product => ["pulsa", "topup"].includes(product.category));
for (const product of agentProducts) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.nominal = product.id;
  button.dataset.service = product.category;
  button.setAttribute("aria-pressed", "false");
  button.textContent = rupiah(product.nominal);
  agentNominals.append(button);
}

const dataProducts = products.filter(product => product.category === "data");
for (const product of dataProducts) {
  const row = dataProductsBody.insertRow();
  const quota = row.insertCell();
  const label = document.createElement("label");
  const option = document.createElement("input");
  option.type = "radio";
  option.name = "data-package";
  option.value = product.id;
  option.setAttribute("aria-label", `${product.quota} GB, ${product.days} hari, ${rupiah(product.price)}`);
  label.append(option, `${product.quota} GB`);
  quota.append(label);
  row.insertCell().textContent = `${product.days} hari`;
  row.insertCell().textContent = rupiah(product.price);
}

function dataAnswersFor({ needs: { quota, days, budget, use }, tender }) {
  return {
    quota: `${use ?? "Buat peta dan chat pas narik."} Paling sedikit ${quota} GB, ya.`,
    days: `Yang aktif setidaknya ${days} hari, ya.`,
    budget: `Maksimal ${rupiah(budget)}. Uang yang dibawa ${rupiah(tender)}.`,
  };
}

function renderDataAgent() {
  const { dataAnswers, dataComparing, agentProduct } = counterRun;
  const order = currentOrder();
  const { needs, name } = order;
  const answers = dataAnswersFor(order);
  for (const button of dataQuestions.querySelectorAll("[data-question]")) {
    const key = button.dataset.question;
    const expanded = dataAnswers.has(key);
    button.setAttribute("aria-expanded", String(expanded));
    const answer = document.getElementById(button.getAttribute("aria-controls"));
    answer.hidden = !expanded;
    answer.textContent = answers[key];
  }
  dataCompareButton.disabled = dataAnswers.size !== Object.keys(answers).length;
  dataQuestions.hidden = dataComparing;
  dataComparison.hidden = !dataComparing;
  dataTitle.textContent = dataComparing ? "Bandingkan paket data" : `Tanya kebutuhan ${name}`;
  document.querySelector("#data-back").textContent = `Lihat jawaban ${name}`;
  document.querySelector("#data-needs").textContent =
    `${name} butuh minimal ${needs.quota} GB, aktif ${needs.days} hari, maks. ${rupiah(needs.budget)}.`;
  for (const option of dataProductsBody.querySelectorAll("input")) option.checked = option.value === agentProduct?.id;
}

dataQuestions.addEventListener("click", event => {
  const key = event.target.closest("[data-question]")?.dataset.question;
  if (!key) return;
  counterRun.dataAnswers.add(key);
  const answer = dataAnswersFor(currentOrder())[key];
  customerLine.textContent = `“${answer}”`;
  renderDataAgent();
});

dataCompareButton.addEventListener("click", () => {
  counterRun.dataComparing = true;
  renderDataAgent();
  dataTitle.focus();
});

document.querySelector("#data-back").addEventListener("click", () => {
  counterRun.dataComparing = false;
  clearAgentError();
  renderDataAgent();
  dataTitle.focus();
});

dataProductsBody.addEventListener("change", event => {
  counterRun.agentProduct = dataProducts.find(product => product.id === event.target.value);
  clearAgentError();
});

document.querySelector("#data-review").addEventListener("click", () => {
  const product = counterRun.agentProduct;
  if (!product) {
    agentFeedback.textContent = "Pilih satu paket untuk diperiksa.";
    return;
  }
  const { needs, phone } = currentOrder();
  const issues = [];
  if (product.quota < needs.quota) issues.push(`kuota di bawah ${needs.quota} GB`);
  if (product.days < needs.days) issues.push(`masa aktif kurang dari ${needs.days} hari`);
  if (product.price > needs.budget) issues.push(`harga di atas ${rupiah(needs.budget)}`);
  if (issues.length) {
    agentFeedback.textContent = `Coba paket lain. Paket ini punya ${issues.join(", ")}.`;
    return;
  }
  showAgentReview(phone, product);
});

const formatDestination = phone => phone.replace(/(\d{4})(\d{4})(\d+)/, "$1 $2 $3");
const localPhoneDigits = value => value.replace(/\D/g, "").slice(0, 13);

function clearAgentError() {
  agentFeedback.textContent = "";
  agentNumber.removeAttribute("aria-invalid");
  agentWalletOptions.removeAttribute("aria-invalid");
}

function renderAgentPhone() {
  const { agentDraft, agentProduct, float, stage } = counterRun;
  const order = currentOrder();
  const app = agentPhone.dataset.app;
  const home = app === "home";
  const isData = app === "data";
  const isTopUp = app === "topup";
  const isService = app === "pulsa" || isData || isTopUp;
  const canTransact = stage === "order" && customerMoment === "standing" && order.agentPhone === app;
  agentHome.hidden = !home;
  agentAppScreen.hidden = home;
  document.querySelector("#agent-home-button").hidden = home;
  agentService.textContent = agentAppNames[app] ?? "";
  agentEntry.hidden = !canTransact || Boolean(agentDraft) || isData;
  agentData.hidden = !canTransact || Boolean(agentDraft) || !isData;
  agentReview.hidden = !canTransact || !agentDraft;
  agentOrderNote.hidden = customerMoment !== "standing";
  document.querySelector("#agent-order-label").textContent = `Pesanan ${order.name}`;
  document.querySelector("#agent-order-text").textContent = order.request;
  agentServiceMessage.hidden = !isService || canTransact;
  agentServiceMessage.textContent = customerMoment === "standing" && order.agentPhone && stage === "order"
    ? `${order.name} memesan ${agentAppNames[order.agentPhone]}. Buka aplikasi yang sesuai dari beranda.`
    : "Layanan ini bisa dipakai saat ada pesanan yang sesuai.";
  document.querySelector("#agent-topup").hidden = !isTopUp || canTransact;
  agentWalletOptions.hidden = !isTopUp;
  document.querySelector("#agent-nominal-label").textContent = isTopUp ? "Nominal saldo" : "Nominal pulsa";
  document.querySelector("#agent-wallet").hidden = app !== "saldo";
  document.querySelector("#agent-history").hidden = app !== "riwayat";
  document.querySelector("#agent-balance").textContent = rupiah(float);
  document.querySelector("#agent-wallet-value").textContent = rupiah(float);
  reloadAgentFloat.disabled = counterRun.cash < floatReloadAmount;
  if (app === "riwayat") renderAgentHistory();
  if (canTransact && isData) renderDataAgent();
  for (const button of agentNominals.querySelectorAll("button")) {
    button.hidden = button.dataset.service !== app;
    button.setAttribute("aria-pressed", String(button.dataset.nominal === agentProduct?.id));
  }
  if (agentReview.hidden) return;
  document.querySelector("#agent-review-number").textContent = formatDestination(agentDraft.phone);
  document.querySelector("#agent-review-wallet-row").hidden = !isTopUp;
  document.querySelector("#agent-review-wallet").textContent = walletNames[agentDraft.wallet] ?? "";
  document.querySelector("#agent-review-type").textContent = isData ? "Kuota" : isTopUp ? "Saldo yang masuk" : "Nominal pulsa";
  document.querySelector("#agent-review-validity").hidden = !isData;
  document.querySelector("#agent-review-nominal").textContent = isData ? `${agentDraft.product.quota} GB` : rupiah(agentDraft.product.nominal);
  document.querySelector("#agent-review-days").textContent = isData ? `${agentDraft.product.days} hari` : "";
  document.querySelector("#agent-review-fee-row").hidden = !isTopUp;
  document.querySelector("#agent-review-fee").textContent = rupiah(topUpFee);
  document.querySelector("#agent-review-price-label").textContent = isTopUp ? "Total bayar" : "Harga jual";
  document.querySelector("#agent-edit").textContent = isData ? "Kembali ke perbandingan" : isTopUp ? "Ubah detail top up" : "Ubah nomor atau nominal";
  document.querySelector("#agent-review-price").textContent = rupiah(agentDraft.product.price);
}

function renderAgentHistory() {
  const { receipts } = counterRun;
  document.querySelector("#agent-history-empty").hidden = receipts.length > 0;
  document.querySelector("#agent-history-items").replaceChildren(...[...receipts].reverse().map(receipt => {
    const visit = readIndependentId(receipt.customer);
    const order = visit ? independentOrder(visit.day, visit.from, visit.key)
      : counterRun.queue.find(order => order.id === receipt.customer);
    const row = document.createElement("li");
    const detail = document.createElement("strong");
    const value = document.createElement("span");
    detail.textContent = receipt.items ? order.name+" · "+independentItem(order) : `${order.name} · ${walletNames[receipt.wallet] ?? agentAppNames[order.agentPhone] ?? products.find(product => product.id === (receipt.item ?? order.product))?.name ?? "Penjualan"}`;
    value.textContent = rupiah(receipt.price);
    row.append(detail, value);
    return row;
  }));
}

function selectAgentApp(app, focus = true) {
  agentPhone.dataset.app = app;
  clearAgentError();
  agentReloadFeedback.textContent = "";
  renderAgentPhone();
  agentPhone.querySelector(".agent-content").scrollTop = 0;
  if (focus) (app === "home" ? document.querySelector("#agent-home-title") : agentService).focus({ preventScroll: true });
  if (app === "saldo" && counterRun.thirdDay && !counterRun.thirdDay.balanceChecked) {
    counterRun.thirdDay.balanceChecked = true;
    renderCounterStage();
    saveShift();
  }
}

reloadAgentFloat.addEventListener("click", () => {
  if (!agentPhone.open || agentPhone.dataset.app !== "saldo" || counterRun.cash < floatReloadAmount) return;
  counterRun.cash -= floatReloadAmount;
  counterRun.float += floatReloadAmount;
  updateBalances();
  renderAgentPhone();
  agentReloadFeedback.textContent = `Saldo agen bertambah ${rupiah(floatReloadAmount)}.`;
  saveShift();
});

function openAgentPhone(app = "home", animate = true) {
  agentReturnFocus = document.activeElement === agentShortcut ? agentShortcut : agentProp;
  const origin = agentProp.querySelector("img").getBoundingClientRect();
  agentOrderNote.open = false;
  selectAgentApp(app, false);
  agentPhone.showModal();
  agentProp.dataset.lifted = "true";
  if (animate && !motionPreference.matches && origin.width) {
    const target = agentPhone.getBoundingClientRect();
    const x = origin.x + origin.width / 2 - target.x - target.width / 2;
    const y = origin.y + origin.height / 2 - target.y - target.height / 2;
    agentPhone.animate([
      { transform: `translate(${x}px, ${y}px) scale(${origin.width / target.width}) rotate(-12deg)`, opacity: .55 },
      { transform: "translate(0, 0) scale(1) rotate(0)", opacity: 1 },
    ], { duration: 290, easing: "cubic-bezier(.2,.82,.28,1)" });
  }
  (app === "home" ? document.querySelector("#agent-home-title") : document.querySelector("#agent-review-title"))
    .focus({ preventScroll: true });
}

function closeAgentPhone(focus = true) {
  if (!agentPhone.open) return;
  agentPhone.getAnimations().forEach(animation => animation.cancel());
  agentPhone.close();
  delete agentProp.dataset.lifted;
  if (focus) agentReturnFocus.focus({ preventScroll: true });
}

agentPhone.addEventListener("click", event => {
  const app = event.target.closest("[data-agent-app]")?.dataset.agentApp;
  if (app) selectAgentApp(app);
});
agentPhone.addEventListener("cancel", event => {
  event.preventDefault();
  closeAgentPhone();
});
document.querySelector("#agent-put-down").addEventListener("click", () => closeAgentPhone());
document.querySelector("#agent-voucher").addEventListener("click", () => {
  closeAgentPhone(false);
  showShelfFace(true);
});

document.querySelector("#agent-keypad").addEventListener("click", event => {
  const key = event.target.closest("button")?.dataset.key;
  if (!key) return;
  const { value, selectionStart: start, selectionEnd: end } = agentNumber;
  if (key === "clear") agentNumber.value = "";
  else if (key === "delete") {
    agentNumber.setRangeText("", start === end ? Math.max(0, start - 1) : start, end, "end");
  } else if (value.length - (end - start) < 13) {
    agentNumber.setRangeText(key, start, end, "end");
  }
  clearAgentError();
});

agentNumber.addEventListener("input", () => {
  const position = localPhoneDigits(agentNumber.value.slice(0, agentNumber.selectionStart)).length;
  const digits = localPhoneDigits(agentNumber.value);
  if (agentNumber.value !== digits) {
    agentNumber.value = digits;
    agentNumber.setSelectionRange(position, position);
  }
  clearAgentError();
});

agentWalletOptions.addEventListener("change", clearAgentError);

agentNominals.addEventListener("click", event => {
  const id = event.target.closest("button")?.dataset.nominal;
  if (!id) return;
  counterRun.agentProduct = agentProducts.find(product => product.id === id);
  clearAgentError();
  renderAgentPhone();
});

agentEntry.addEventListener("submit", event => {
  event.preventDefault();
  if (!agentPhone.open || agentEntry.hidden || counterRun.agentDraft) return;
  const isTopUp = agentPhone.dataset.app === "topup";
  const wallet = isTopUp ? agentEntry.elements.namedItem("topup-wallet").value : "";
  if (isTopUp && !walletNames[wallet]) {
    agentFeedback.textContent = "Pilih dompet digital pelanggan terlebih dahulu.";
    agentWalletOptions.setAttribute("aria-invalid", "true");
    agentWalletOptions.querySelector("input").focus();
    return;
  }
  const phone = agentNumber.value;
  if (!/^08\d{8,11}$/.test(phone)) {
    agentFeedback.textContent = "Masukkan nomor HP yang diawali 08 dan berisi 10–13 angka.";
    agentNumber.setAttribute("aria-invalid", "true");
    agentNumber.focus();
    return;
  }
  if (counterRun.agentProduct?.category !== agentPhone.dataset.app) {
    agentFeedback.textContent = isTopUp ? "Pilih nominal saldo terlebih dahulu." : "Pilih nominal pulsa terlebih dahulu.";
    agentNominals.querySelector("button:not([hidden])").focus();
    return;
  }
  showAgentReview(phone, counterRun.agentProduct, wallet);
});

function showAgentReview(phone, product, wallet = "") {
  counterRun.agentDraft = { phone, product, wallet };
  clearAgentError();
  renderAgentPhone();
  document.querySelector("#agent-review-title").focus();
}

document.querySelector("#agent-edit").addEventListener("click", () => {
  counterRun.agentDraft = null;
  clearAgentError();
  renderAgentPhone();
  const app = currentOrder().agentPhone;
  const walletField = agentWalletOptions.querySelector("input:checked");
  (app === "data" ? dataTitle : app === "topup" ? walletField : agentNumber).focus();
});

document.querySelector("#agent-confirm").addEventListener("click", () => {
  if (!agentPhone.open || agentReview.hidden || !counterRun.agentDraft) return;
  const { phone, product, wallet } = counterRun.agentDraft;
  const order = currentOrder();
  if (order.agentPhone === "pulsa" && (phone !== order.phone || product.id !== order.product)) {
    agentFeedback.textContent = `Nomor atau nominalnya belum sesuai dengan pesanan ${order.name}. Periksa lagi sebelum lanjut.`;
    return;
  }
  if (order.agentPhone === "topup" && (wallet !== order.wallet || phone !== order.phone || product.id !== order.product)) {
    agentFeedback.textContent = `Dompet digital, nomor, atau nominal belum sesuai dengan pesanan ${order.name}.`;
    return;
  }
  if (canSell(product, agentFeedback)) openPayment(product, phone, wallet);
});

function currentOrder() {
  return counterRun.queue[counterRun.index];
}

function residentAtCounter(id) {
  if (counterScreen.hidden || !["arriving", "standing", "thanking", "leaving"].includes(customerMoment)) return false;
  const order = currentOrder();
  return (order.portrait ?? order.id) === id || order.companion===id;
}

function updateCounterObjects() {
  for (const station of [counterObjects, sideTestTools]) {
    for (const button of station.querySelectorAll("button[data-object]")) {
      button.disabled = customerMoment !== "standing";
    }
  }
  const { picked, stage, toolOpen } = counterRun;
  agentProp.disabled = !["order", "warranty", "success", "summary"].includes(stage);
  agentShortcut.disabled = agentProp.disabled;
  const onCounter = picked && (
    ["inspection", "checkout", "payment"].includes(stage) || (stage === "warranty" && toolOpen)
  );
  handoffItem.hidden = !onCounter;
  if (onCounter && handoffItem.dataset.product !== (counterRun.pair?.id ?? "")+picked.id) {
    handoffItem.replaceChildren(...(counterRun.pair ? [productImage(counterRun.pair.id)] : []),productImage(picked.id));
    handoffItem.dataset.product = (counterRun.pair?.id ?? "")+picked.id;
  }
  updateShelf();
}

function updateBalances() {
  document.querySelector("#counter-cash").textContent = rupiah(counterRun.cash);
  document.querySelector("#counter-float").textContent = rupiah(counterRun.float);
  shelfCash.textContent = rupiah(counterRun.cash);
  document.querySelector("#cashier-cash").textContent = rupiah(counterRun.cash);
}

function selectedChange() {
  return counterRun.change.reduce((total, value) => total + value, 0);
}

function addToDrawer(stock, amount) {
  for (const value of denominations) {
    stock[value] += Math.floor(amount / value);
    amount %= value;
  }
}

function canMakeChange(amount) {
  if (amount === 0) return true;
  const totals = new Set([0]);
  for (const value of denominations) {
    const count = Math.min(counterRun.drawer[value], Math.floor(amount / value));
    for (const total of [...totals]) {
      for (let n = 1; n <= count && total + n * value <= amount; n++) totals.add(total + n * value);
    }
    if (totals.has(amount)) return true;
  }
  return false;
}

const quickChange = new Map(drawerPieces.map(piece => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hud-button";
  const amount = document.createElement("strong");
  const count = document.createElement("small");
  amount.textContent = rupiah(Number(piece.dataset.change));
  button.append(amount, count);
  button.addEventListener("click", () => takeDrawerPiece(piece, button));
  changeChoices.append(button);
  return [piece, { button, count }];
}));

function renderDrawer(takingPayment) {
  const { drawer, change } = counterRun;
  changeTotal.value = rupiah(selectedChange());
  for (const piece of drawerPieces) {
    const value = Number(piece.dataset.change);
    const remaining = drawer[value] - change.filter(selected => selected === value).length;
    piece.dataset.count = remaining;
    piece.style.setProperty("--stack-depth", Math.min(12, Math.max(0, remaining - 1)));
    piece.querySelector(".drawer-count").textContent = remaining;
    const unit = value < 2000 ? "koin" : "lembar";
    piece.setAttribute("aria-label", `Ambil ${rupiah(value)}, tersisa ${remaining} ${unit}`);
    piece.disabled = !takingPayment || remaining === 0;
    const quick = quickChange.get(piece);
    quick.button.disabled = piece.disabled;
    quick.button.setAttribute("aria-label", `Pilih ${rupiah(value)}, tersisa ${remaining} ${unit}`);
    quick.count.textContent = `${remaining} ${unit}`;
  }
  undoChange.disabled = change.length === 0;
  exchangeChange.hidden = !takingPayment || canMakeChange(tenderFor(currentOrder(), counterRun.draft) - counterRun.draft.price);
}

function updateSelectedChange() {
  feedback.textContent = "";
  renderDrawer(true);
}

function takeDrawerPiece(piece, control) {
  if (cashierView.hidden || piece.disabled) return;
  counterRun.change.push(Number(piece.dataset.change));
  updateSelectedChange();
  if (control.disabled) undoChange.focus({ preventScroll: true });
}

for (const piece of drawerPieces) {
  piece.addEventListener("click", () => takeDrawerPiece(piece, piece));
}

undoChange.addEventListener("click", () => {
  if (cashierView.hidden || undoChange.disabled) return;
  const value = counterRun.change.pop();
  updateSelectedChange();
  if (undoChange.disabled) {
    const piece = drawerPieces.find(piece => Number(piece.dataset.change) === value);
    const target = changeChoices.offsetParent ? quickChange.get(piece).button : piece;
    target.focus({ preventScroll: true });
  }
});

exchangeChange.addEventListener("click", () => {
  if (cashierView.hidden || exchangeChange.hidden) return;
  const due = tenderFor(currentOrder(), counterRun.draft) - counterRun.draft.price;
  const total = denominations.reduce((sum, value) => sum + value * counterRun.drawer[value], 0);
  if (total < due) return;
  counterRun.drawer = Object.fromEntries(denominations.map(value => [value, 0]));
  addToDrawer(counterRun.drawer, due);
  addToDrawer(counterRun.drawer, total - due);
  counterRun.change = [];
  updateSelectedChange();
  saveShift();
  drawerPieces.find(piece => !piece.disabled).focus({ preventScroll: true });
});

function renderCounterStage() {
  const { stage } = counterRun;
  const takingOrder = stage === "order" && customerMoment === "standing" && counterRun.toolOpen;
  const order = currentOrder();
  if (agentPhone.open) renderAgentPhone();
  inspectionPanel.hidden = stage !== "inspection" || customerMoment !== "standing";
  warrantyBench.hidden = stage !== "warranty" || customerMoment !== "standing" || !counterRun.toolOpen;
  const lookingForObject = stage === "checkout" ||
    (stage === "inspection" && counterRun.inspection?.step === "bench") ||
    (stage === "warranty" && counterRun.warranty?.phase === "connect" && counterRun.toolOpen);
  const shopping = customerMoment === "standing" && !counterRun.toolOpen && (stage === "order" || stage === "warranty");
  updateCounterConversation(shopping);
  counterScreen.dataset.stage = shopping || lookingForObject ? "desk" : stage;
  updateCounterObjects();
  const takingPayment = stage === "payment" && customerMoment === "standing";
  paymentForm.hidden = !takingPayment;
  cashierCheckout.hidden = !takingPayment;
  renderDrawer(takingPayment);
  lookDown.classList.toggle("payment-ready", stage === "checkout" || takingPayment);
  agentShortcut.classList.toggle("counter-recommended", shopping && Boolean(order.agentPhone));
  openShelfButton.classList.toggle("counter-recommended", shopping && !order.agentPhone && !needsReply(order));
  successPanel.hidden = stage !== "success";
  counterSummary.hidden = stage !== "summary";
  counterNext.hidden = stage !== "success" || customerMoment !== "gone";
  counterNext.textContent = counterRun.week ? "Lanjut jaga konter" :
    counterRun.index === counterRun.queue.length - 1 ? "Lihat ringkasan giliran" : "Pelanggan berikutnya";
  const shift = counterRun.thirdDay ?? counterRun.secondDay;
  const offset = shift?.startIndex ?? 0;
  const preparation = counterPreparationStep();
  startCounterService.hidden = !(shift && !preparation && counterRun.index === offset && customerMoment === "pending");
  counterQueue.textContent = stage === "summary" ? "Giliran selesai" : preparation
    ? `Persiapan Hari ${counterRun.thirdDay ? "Ketiga" : "Kedua"}`
    : `Pelanggan ${counterRun.index - offset + 1} / ${counterRun.queue.length - offset}`;
  renderBusinessService();
  counterStep.hidden = shopping;
  counterStep.querySelector("span").textContent = {
    order: preparation || (takingOrder
      ? ({ pulsa: `Isi pulsa ${order.name}`, data: `Paket data ${order.name}`, topup: "Top up dompet digital" }[order.agentPhone] ?? "Pilih barang di rak") : "Menunggu pelanggan"),
    inspection: "Periksa kabel",
    warranty: customerMoment === "standing" ? "Power bank bergaransi" : "Menunggu pelanggan",
    checkout: "Terima pembayaran",
    payment: "Pembayaran",
    success: "Transaksi selesai",
    summary: "Ringkasan giliran",
  }[stage];
  const icon = stage === "order" ? (customerMoment === "standing" ? "belanja" : "waktu") : stage === "inspection" ? "belanja" : "struk";
  const stepIcon = counterStep.querySelector("img");
  if (stepIcon.dataset.variant !== icon) stepIcon.replaceWith(characterIcon(icon));
}

function characterIcon(variant) {
  return profileIconSources[variant].cloneNode();
}

function populateMeter(selector, symbol, value) {
  const target = document.querySelector(selector);
  const marks = document.createElement("span");
  marks.className = "meter-marks";
  marks.setAttribute("aria-hidden", "true");
  for (let slot = 0; slot < 5; slot++) {
    const fill = value >= slot + 1 ? "penuh" : value > slot ? "setengah" : "kosong";
    marks.append(characterIcon(`${symbol}-${fill}`));
  }
  const count = document.createElement("span");
  count.textContent = `${value.toLocaleString("id-ID")} / 5`;
  target.replaceChildren(marks, count);
}

function naraStoryAffinity() {
  const served = counterRun.receipts.some(receipt => receipt.customer === "nara");
  return served ? (hasFinishedLanterns() ? 1.5 : .5) : 0;
}

function naraAffinity() {
  return Math.min(5, naraStoryAffinity() + giftAffinity("nara"));
}

function openNaraProfile() {
  const served = counterRun.receipts.some(receipt => receipt.customer === "nara");
  const affinity = naraAffinity();
  document.querySelector("#nara-affinity").textContent = relationshipScore(affinity);
  populateMeter("#nara-romance", "hati", romanceLevel("nara"));
  populateMeter("#nara-impression", "bintang", served ? 1 : 0);
  document.querySelector("#nara-mood").replaceChildren(
    characterIcon(affinity ? "suasana-senang" : "suasana-netral"), affinity ? "Senang" : "Netral",
  );
  document.querySelector("#nara-trust").replaceChildren(
    characterIcon(served ? "kepercayaan-penuh" : "kepercayaan-kosong"), served ? "Mulai percaya" : "Belum terbentuk",
  );
  const { lastDay } = giftProgress.residents.nara;
  document.querySelector("#nara-gift-status").textContent = !lastDay ? "Belum ada"
    : lastDay === gameClock.day ? "Diterima hari ini" : `Terakhir hari ${lastDay}`;
  naraDialog.showModal();
}
naraProfile.addEventListener("click", openNaraProfile);

function setCounterStage(stage) {
  counterRun.stage = stage;
  renderCounterStage();
  feedback.textContent = "";
  objectStatus.textContent = "";
}

function setCustomerMoment(moment) {
  customerMoment = moment;
  counterScreen.dataset.customer = moment;
  const speaking = moment === "standing" || moment === "thanking";
  const order = currentOrder();
  const portrait = order.portrait ?? order.id;
  counterRafiAnswers.hidden = true;
  counterNaraAnswers.hidden = true;
  counterNaraAffinity.hidden = true;
  delete counterScreen.dataset.naraExpression;
  resetCounterConversation();
  const isNara = portrait === "nara";
  if (moment === "standing") greetAtCounter(order);
  const animated = residentSpriteIds.has(portrait);
  const moving = moment === "arriving" || moment === "leaving";
  naraProfile.hidden = !(counterRun.receipts.some(receipt => receipt.customer === "nara") || (isNara && speaking));
  document.querySelector("#counter-friend").hidden = !(speaking && order.companion);
  customerMessage.hidden = !speaking;
  customerActor.hidden = moment === "pending" || moment === "gone";
  customerIdle.hidden = !(speaking || (moving && !animated));
  customerWalk.hidden = !moving || !animated;
  renderCounterStage();
  if (moment==="gone" && counterRun.week?.encounters?.[order.id] && !counterScreen.hidden) {
    queueMicrotask(()=>{ if (customerMoment==="gone" && counterRun.stage!=="summary" && currentOrder()===order) syncBusinessQueue(); });
  }
}

function renderNaraFlowerLine(order) {
  const encounter = `counter:${gameClock.day}:${order.id}`;
  const conversation = naraFlowerConversation(encounter);
  if (!conversation) return false;
  counterNaraAnswers.hidden = true;
  counterNaraAffinity.hidden = true;
  counterScreen.dataset.naraExpression = conversation?.expression ?? "calm";
  customerLine.textContent = `“${conversation.line} ${order.request}”`;
  if (conversation.awaitingAnswer) {
    conversation.renderAnswers(counterNaraAnswers, answer => {
      customerLine.textContent = `“${answer.line} ${order.request}”`;
      counterScreen.dataset.naraExpression = answer.expression ?? "calm";
      counterNaraAffinity.textContent = `${answer.effect.metric} Nara ${answer.effect.amount}`;
      counterNaraAffinity.hidden = false;
      customerLine.focus({ preventScroll: true });
    });
  }
  return true;
}

function renderRafiAtCounter(order) {
  const encounter = `counter:${gameClock.day}:${order.id}`;
  const conversation = rafiClosingConversation(encounter);
  if (!conversation) return false;
  counterRafiAnswers.hidden = true;
  customerLine.textContent = `“${conversation.line} ${order.request}”`;
  if (conversation.awaitingAnswer) {
    renderRafiAnswers(counterRafiAnswers, encounter, answer => {
      customerLine.textContent = `“${answer.reaction} ${order.request}”`;
      customerLine.focus({ preventScroll: true });
    });
  }
  return true;
}

function cancelCustomerMotion() {
  motionVersion++;
  cancelAnimationFrame(motionFrame);
  clearTimeout(departureTimer);
  customerActor.style.transform = "";
}

function drawCustomerStride(direction, frame) {
  const arriving = direction === "arriving";
  const columnWidth = 384;
  const rowHeight = 512;
  // Pivot each frame around the head so the close-up stays lined up with her idle portrait.
  const headX = arriving ? [196, 195, 195, 195][frame] : [191, 191, 191, 190][frame];
  const headY = arriving ? [8, 8, 10, 8][frame] : 9;
  const scale = 5.45;
  customerWalkContext.clearRect(0, 0, customerWalk.width, customerWalk.height);
  customerWalkContext.drawImage(naraWalkSheet, frame * columnWidth, arriving ? 0 : rowHeight,
    columnWidth, rowHeight, customerWalk.width / 2 - headX * scale,
    -headY * scale + (frame % 2) * 10, columnWidth * scale, rowHeight * scale);
}

async function walkCustomer(direction) {
  const version = ++motionVersion;
  const arriving = direction === "arriving";
  const end = arriving ? "standing" : "gone";
  const fromRight = (gameClock.day + counterRun.index) % 2 === 0;
  const facingLeft = arriving === fromRight;
  customerActor.style.transform = "";
  const bounds = customerActor.getBoundingClientRect();
  const distance = (fromRight ? window.innerWidth - bounds.left : bounds.right) + 16;
  const side = fromRight ? 1 : -1;
  if (arriving) customerActor.style.transform = `translateX(${distance * side}px)`;
  customerWalkContext.clearRect(0, 0, customerWalk.width, customerWalk.height);
  setCustomerMoment(direction);
  const order = currentOrder();
  const portrait = order.portrait ?? order.id;
  const isNara = portrait === "nara";
  const sheet = isNara ? null : residentWalkSheet(portrait);
  const ready = isNara ? await naraWalkReady : !sheet || await sheet.decode().then(() => true, () => false);
  if (version !== motionVersion) return;
  if (!ready || motionPreference.matches) {
    customerActor.style.transform = "";
    setCustomerMoment(end);
    return;
  }

  const strideDistance = customerActor.offsetWidth * .45;
  const duration = Math.max(930, Math.min(1950, distance * 3.35));
  let started;
  let previousFrame = -1;
  function advance(time) {
    started ??= time;
    const progress = Math.min(1, (time - started) / duration);
    if (progress === 1) {
      customerActor.style.transform = "";
      setCustomerMoment(end);
      return;
    }
    const travel = distance * progress * progress * (3 - 2 * progress);
    const bob = isNara || sheet ? 0 : Math.sin(travel / strideDistance * Math.PI * 2) * 2;
    customerActor.style.transform = `translate(${side * (arriving ? distance - travel : travel)}px, ${bob}px)`;
    const steps = sheet ? 6 : 4;
    const frame = Math.floor(travel * steps / strideDistance) % steps;
    if (frame !== previousFrame) {
      if (isNara) drawCustomerStride(facingLeft ? "leaving" : "arriving", frame);
      if (sheet) {
        customerWalkContext.clearRect(0, 0, customerWalk.width, customerWalk.height);
        drawResidentFrame(customerWalkContext, sheet, frame + 1, customerWalk.width / 2, 1810, 920, 1810, facingLeft);
      }
    }
    previousFrame = frame;
    motionFrame = requestAnimationFrame(advance);
  }
  motionFrame = requestAnimationFrame(advance);
}

function prepareCustomer() {
  cancelCustomerMotion();
  const order = currentOrder();
  const portrait = order.portrait ?? order.id;
  if (portrait !== "nara") residentWalkSheet(portrait);
  counterRun.change = [];
  counterRun.toolOpen = false;
  counterRun.picked = null;
  counterRun.pair = null;
  counterRun.draft = null;
  counterRun.inspection = null;
  const soldPowerBanks = counterRun.receipts.filter(receipt => receipt.serial).length;
  counterRun.warranty = order.warranty ? {
    index: counterRun.warrantyIndex + soldPowerBanks, phase: "serials", receiptSerial: "",
  } : null;
  if (order.warranty) {
    warrantyReceipt.reset();
    renderWarranty();
  }
  counterRun.agentDraft = null;
  counterRun.agentProduct = null;
  counterRun.dataAnswers = new Set();
  counterRun.dataComparing = false;
  agentEntry.reset();
  clearAgentError();
  renderAgentPhone();
  customerName.textContent = order.name+(order.companion ? " & Rafi" : "");
  customerLine.textContent = `“${order.request}”`;
  const person = counterResidents.get(portrait);
  customerIdle.dataset.guest = person.guest ?? "";
  customerIdle.src = person.guest ? "assets/konter/pendatang.png" : residentPortraitPath(person.portrait);
  setCustomerMoment("pending");
  setCounterStage(order.warranty ? "warranty" : "order");
}

const startingStock = Object.fromEntries(shelfStock.map(product => [product.id, product.stock]));

function resetCounter() {
  counterRun = {
    cash: 50000, float: 100000, stage: "order", draft: null,
    drawer: { ...startingDrawer },
    index: 0, queue: orders, secondDay: null, thirdDay: null, week: null, closedOn: null, rafiMissedOn: null, rafiMemory: null,
    receipts: [], stock: { ...startingStock }, warrantyIndex: 0, restockSpent: 0,
    displays: initialDisplays(startingStock),
  };
  prepareCustomer();
  updateBalances();
  renderCounterHours();
}
setupShelf();
resetCounter();
counterObjects.addEventListener("click", useCounterObject);
sideTestTools.addEventListener("click", useCounterObject);

function useCounterObject(event) {
  const button = event.target.closest("[data-object]");
  if (!button) return;
  const id = button.dataset.object;
  const { stage, inspection, warranty } = counterRun;
  objectStatus.textContent = "";
  if (id === "phone" && !agentPhone.open && !agentProp.disabled) {
    openAgentPhone();
    return;
  }
  if (customerMoment !== "standing") return;

  if (stage === "inspection" && inspection.step === "bench" && id === "tester") {
    inspection.step = "test";
    renderInspection();
    renderCounterStage();
    showShelfFace(false, false, false);
    testerPorts[0].focus();
    return;
  }
  if (stage === "warranty" && counterRun.toolOpen && warranty.phase === "connect" && id === "test-phone") {
    warranty.phase = "connected";
    renderWarranty();
    renderCounterStage();
    showShelfFace(false, false, false);
    warrantyTest.focus();
    return;
  }

  objectStatus.textContent = "Benda itu belum diperlukan untuk langkah ini.";
  if (!shelfView.hidden) shelfStatus.textContent = objectStatus.textContent;
}

function deliverShelfItem() {
  const { picked } = counterRun;
  const order = currentOrder();
  if (!picked || picked.slot === null || customerMoment !== "standing") {
    shelfStatus.textContent = "Tunggu pelanggan mendekat ke etalase.";
    return false;
  }
  if (needsReply(order)) {
    shelfStatus.textContent = "Jawab pelanggan di depan dulu.";
    return false;
  }
  const product = products.find(item => item.id === picked.id);
  if (order.extra) {
    if (![order.product,order.extra].includes(product.id) || counterRun.pair?.id===product.id) {
      shelfStatus.textContent = "Pesanan "+independentItem(order)+". Ambil satu dari masing-masing jenis.";
      return false;
    }
    if (!canSell(product,shelfStatus)) return false;
    if (!counterRun.pair) {
      keepFirstItem(picked);
      return false;
    }
    openPayment(saleOffer(order,product));
    return true;
  }
  const requested = products.find(item => item.id === order.product);
  if (order.agentPhone || (requested?.cable ? !product.cable : product.id !== order.product && product.id !== order.alternative)) {
    shelfStatus.textContent = `Barang itu berbeda dari pesanan ${order.name}.`;
    return false;
  }
  if (!canSell(product)) {
    shelfStatus.textContent = feedback.textContent;
    return false;
  }
  if (order.warranty) {
    counterRun.toolOpen = true;
    renderCounterStage();
  } else if (product.cable) {
    openCableInspection(product);
  } else {
    openPayment(saleOffer(order,product));
  }
  return true;
}

const shiftSaveKey = "konterku.shift.v1";
let lastSlotValue = null;

function newSecondDay(startIndex) {
  return { startIndex, emptyStock: null, stockReady: false };
}

function restoreSecondDay(saved, receipts, day) {
  // Legacy saves can reach the morning after the first shift without a shift marker.
  if (saved === undefined && day >= 2 && receipts.length <= orders.length && firstShiftComplete(receipts)) {
    return newSecondDay(receipts.length);
  }
  const startIndex = saved?.startIndex;
  if (!Number.isInteger(startIndex) || startIndex < openingShiftCount || startIndex > orders.length ||
      startIndex > receipts.length || !firstShiftComplete(receipts)) return null;
  const emptyStock = Array.isArray(saved.emptyStock)
    ? shelfStock.filter(product => saved.emptyStock.includes(product.id)).map(product => product.id)
    : null;
  return { startIndex, emptyStock, stockReady: Boolean(emptyStock && saved.stockReady === true) };
}

function newThirdDay(startIndex) {
  return { startIndex, stockChecked: false, stockReady: false, balanceChecked: false };
}

function restoreThirdDay(saved, receipts, secondDay) {
  if (!saved || !secondShiftComplete(receipts, secondDay)) return null;
  const { startIndex } = saved;
  if (!Number.isInteger(startIndex) || startIndex < secondDay.startIndex + secondDayOrders.length ||
      startIndex > orders.length + secondDayOrders.length || startIndex > receipts.length) return null;
  const stockChecked = saved.stockChecked === true;
  return { startIndex, stockChecked, stockReady: stockChecked && saved.stockReady === true,
    balanceChecked: saved.balanceChecked === true };
}

function savedShiftPlan(save) {
  const secondDay = restoreSecondDay(save.secondDay, save.receipts, save.day);
  const thirdDay = restoreThirdDay(save.thirdDay, save.receipts, secondDay);
  const tutorialQueue = customerQueue(secondDay, thirdDay);
  const week = restoreBusinessWeek(save.week, save.receipts, save.day, thirdDay, tutorialQueue);
  const queue = week ? [...tutorialQueue.slice(0, week.startIndex), ...guidedOrders(week)] : tutorialQueue;
  const freeShift = restoreIndependentShift(week, save);
  if (freeShift) {
    queue.push(...freeShift.orders);
    for (const order of freeShift.orders) {
      const result = save.week.encounters?.[order.id];
      if ((order.encounter || order.bargain) && ["helped","quoted","later","assisted","deferred","dismissed","declined"].includes(result)) week.encounters[order.id] = result;
      const deal = save.week.deals?.[order.id];
      if (order.bargain && ["cut","list"].includes(deal)) week.deals[order.id]=deal;
      if (Array.isArray(save.week.skipped) && save.week.skipped.includes(order.id) &&
          !save.receipts.some(receipt => receipt.customer === order.id)) week.skipped.push(order.id);
    }
  }
  return { secondDay, thirdDay, week, queue, freeShift };
}

function readShiftSave(slot, activate = false) {
  try {
    const slotValue = localStorage.getItem(`${shiftSaveKey}.${slot}`);
    if (activate) lastSlotValue = slotValue;
    const legacyValue = slot === 1 && slotValue === null ? localStorage.getItem(shiftSaveKey) : null;
    const save = JSON.parse(slotValue ?? legacyValue);
    if (!save || !["alya", "arga"].includes(save.character) || !Array.isArray(save.receipts) ||
        !Number.isInteger(save.cash) || !Number.isInteger(save.float) ||
        !save.stock || !shelfStock.every(({ id }) =>
          save.stock[id] === undefined || (Number.isSafeInteger(save.stock[id]) && save.stock[id] >= 0)) ||
        !Number.isInteger(save.warrantyIndex) || save.warrantyIndex < 0 ||
        (save.restockSpent !== undefined && (!Number.isInteger(save.restockSpent) || save.restockSpent < 0))) return null;
    const { queue, week, freeShift } = savedShiftPlan(save);
    let previousVisit;
    let previousOrder = -1;
    for (const [index, receipt] of save.receipts.entries()) {
      if (!Number.isInteger(receipt?.price) || !Number.isInteger(receipt.profit)) return null;
      const visit = readIndependentId(receipt.customer);
      if (visit) {
        if (!freeShift || index < week.startIndex || visit.day < week.startedOn + businessWeek.length ||
            visit.day > save.day || (visit.day === save.day && !freeShift.orders.some(order => order.id === receipt.customer)) ||
            (previousVisit && (visit.day < previousVisit.day ||
              (visit.day === previousVisit.day && visit.from <= previousVisit.from)))) return null;
        previousVisit = visit;
        continue;
      }
      if (previousVisit) return null;
      const order = week && index >= week.startIndex
        ? queue.findIndex(candidate => candidate.id === receipt.customer) : index;
      if (order <= previousOrder || queue[order]?.id !== receipt.customer) return null;
      previousOrder = order;
    }
    return save;
  } catch {
    return null;
  }
}

function saveShift({ background = false } = {}) {
  if (!playing || activeSaveSlot === null) return;
  refreshGlance();
  updateMissionTracker();
  const { cash, float, stock, receipts, warrantyIndex, restockSpent, displays, drawer, secondDay, thirdDay,
    week, closedOn, rafiMissedOn, rafiMemory } = counterRun;
  try {
    const key = `${shiftSaveKey}.${activeSaveSlot}`;
    // A clock checkpoint should not replace a newer snapshot written by another tab.
    if (background && localStorage.getItem(key) !== lastSlotValue) return;
    const value = JSON.stringify({
      character: player.character, day: gameClock.day, residentMinutes: Math.floor(gameClock.minutes),
      cash, float, stock, receipts, stockValue:counterRun.stockValue,
      warrantyIndex, restockSpent, displays, drawer, secondDay, thirdDay, closedOn, rafiMissedOn, rafiMemory,
      week: counterRun.freeShift ? { ...week, plan: counterRun.freeShift.orders.map(order => order.id) } : week,
      lanterns: { state: lanternStory, hung: [...hungLanterns] },
      gifts: giftProgress, village: villageSnapshot(),
      missions: missionProgress, promises: counterRun.promises,
    });
    localStorage.setItem(key, value);
    lastSlotValue = value;
  } catch {
    // Browsers may disable local storage. The current session remains playable.
  }
}

function startCounterMorning(yesterday) {
  const wasClosed = counterRun.closedOn === yesterday;
  counterRun.closedOn = null;
  if (counterRun.rafiMissedOn !== yesterday) counterRun.rafiMissedOn = null;
  let nextShift;
  if (!counterRun.secondDay && firstShiftComplete(counterRun.receipts)) {
    nextShift = counterRun.secondDay = newSecondDay(counterRun.receipts.length);
    trackSecondDay();
  } else if (!counterRun.thirdDay && secondShiftComplete(counterRun.receipts, counterRun.secondDay)) {
    nextShift = counterRun.thirdDay = newThirdDay(counterRun.receipts.length);
    trackThirdDay();
  } else if (!counterRun.week && thirdShiftComplete(counterRun.receipts, counterRun.thirdDay)) {
    const startIndex = counterRun.receipts.length;
    counterRun.week = { startedOn: gameClock.day, startIndex, skipped: [], level:0, seed:1+Math.floor(Math.random()*2147483646), reputation:50, deals:{}, encounters:{} };
    counterRun.week.guides = planGuides(counterRun.week);
    counterRun.queue = [...counterRun.queue.slice(0, startIndex), ...guidedOrders(counterRun.week)];
    trackBusinessWeek();
  }
  if (counterRun.week) {
    startIndependentDay();
    if (counterRun.freeShift) {
      counterRun.promises ??= restorePromises(null, gameClock.day);
      schedulePromises();
    }
    syncBusinessQueue();
  } else if (nextShift) {
    counterRun.queue = customerQueue(counterRun.secondDay, counterRun.thirdDay);
    counterRun.index = nextShift.startIndex;
    prepareCustomer();
  } else if (wasClosed && counterRun.receipts.length < counterRun.queue.length) {
    counterRun.index = counterRun.receipts.length;
    prepareCustomer();
  }
  renderCounterHours();
}

function restoreCounter(save) {
  cancelCustomerMotion();
  const { cash, float, receipts, warrantyIndex, restockSpent = 0 } = save;
  const stock = { ...startingStock, ...save.stock };
  const { secondDay, thirdDay, week, queue, freeShift } = savedShiftPlan(save);
  counterRun = {
    cash, float, stock, receipts, stockValue:restoreStockValue(save.stockValue,stock), warrantyIndex, restockSpent, secondDay, thirdDay, week, queue, freeShift,
    promises: restorePromises(save.promises, gameClock.day),
    closedOn: save.closedOn === gameClock.day ? gameClock.day : null,
    rafiMissedOn: save.rafiMissedOn > 0 && [gameClock.day, gameClock.day - 1].includes(save.rafiMissedOn) ? save.rafiMissedOn : null,
    rafiMemory: restoreRafiMemory(save.rafiMemory),
    drawer: Object.fromEntries(denominations.map(value => {
      const count = save.drawer?.[value];
      return [value, Number.isSafeInteger(count) && count >= 0 ? count : startingDrawer[value]];
    })),
    displays: restoreDisplays(save.displays, stock),
    index: Math.min(receipts.length, queue.length - 1), stage: "order",
  };
  if (freeShift) schedulePromises();
  if (week) syncBusinessQueue();
  else prepareCustomer();
  updateBalances();
  renderCounterHours();
  if (!week && receipts.length === queue.length) {
    setCustomerMoment("gone");
    showShiftSummary();
  }
}

function openCashierView() {
  if (counterScreen.hidden || counterFront.hidden) return;
  cashierView.hidden = false;
  counterFront.hidden = true;
  cashierScene.append(counterScene);
  counterScene.inert = true;
  cashierFeedback.append(feedback.parentElement);
  if (counterRun.stage === "checkout" && customerMoment === "standing") setCounterStage("payment");
  lookUp.focus({ preventScroll: true });
}

function closeCashierView(focus = true) {
  if (cashierView.hidden) return;
  cashierView.hidden = true;
  counterFront.hidden = false;
  counterFront.prepend(counterScene);
  counterScene.inert = false;
  frontFeedback.append(feedback.parentElement);
  if (focus) lookDown.focus();
}

lookDown.addEventListener("click", openCashierView);
lookUp.addEventListener("click", () => closeCashierView());
counterSwipe(document.querySelector(".counter-scene"), "y", 1, openCashierView);
counterSwipe(document.querySelector(".cashier-art"), "y", -1, () => closeCashierView());

function openCounter() {
  if (!playing || walkingPaused || gameScreen.hidden || counterEntry.hidden || counterEntry.disabled) return;
  pauseSideWalk(true);
  gameScreen.hidden = true;
  counterScreen.hidden = false;
  closeCashierView(false);
  showShelfFace(false, false, false);
  if (counterRun.freeShift && counterRun.closedOn === gameClock.day) {
    counterRun.closedOn = null;
    renderCounterHours();
    saveShift();
  }
  recordCounterOpening();
  counterHeading.focus();
  if (counterRun.week) {
    syncBusinessQueue();
    return;
  }
  const order = currentOrder();
  if (customerMoment === "standing" && ["order", "warranty"].includes(counterRun.stage)) {
    resetCounterConversation();
    greetAtCounter(order);
    renderCounterStage();
  }
  if (customerMoment === "pending" && counterRun.thirdDay?.startIndex !== counterRun.index) admitCustomer();
}

function admitCustomer() {
  if (counterRun.closedOn === gameClock.day || counterPreparationStep() || customerMoment !== "pending") return;
  // Make the portrait measurable while it is positioned off screen.
  customerActor.style.transform = "translateX(-150vw)";
  customerActor.hidden = false;
  walkCustomer("arriving");
}

function renderBusinessService() {
  if (!counterRun.week) {
    businessArrival.hidden = true;
    skipBusinessOrder.hidden = true;
    startCounterService.textContent = "Buka layanan";
    return;
  }

  const shift = activeBusinessShift();
  const order = currentOrder();
  counterQueue.textContent = counterRun.freeShift ? marketDay(gameClock.day,counterRun.week).label+" · Reputasi "+shopReputation() : shift.title;
  const pending = counterRun.stage !== "summary" && customerMoment === "pending";
  startCounterService.hidden = !pending;
  businessArrival.hidden = !pending;
  skipBusinessOrder.textContent = order?.encounter ? "Akhiri kunjungan" : "Lewati pesanan ini";
  skipBusinessOrder.hidden = !(customerMoment === "standing" && counterRun.stage !== "success");
  if (!pending) return;

  const waiting = gameClock.minutes < order.from;
  const arrival = counterRun.freeShift ? independentArrival(order) : waiting
    ? `${order.name} bisa mampir pukul ${formatGameTime(order.from)}–${formatGameTime(order.until)}.`
    : `${order.name} siap dilayani sampai pukul ${formatGameTime(order.until)}.`;
  const service = pauseForInvitation(order.from) ? "Tunggu pesan sore · 16.20"
    : waiting && counterRun.freeShift ? "Tunggu pengunjung" : waiting ? `Tunggu sampai ${formatGameTime(order.from)}` : `Layani ${order.name}`;
  if (businessArrival.textContent !== arrival) businessArrival.textContent = arrival;
  if (startCounterService.textContent !== service) startCounterService.textContent = service;
}

function syncBusinessQueue() {
  const order = nextBusinessCustomer();
  const latestOrder = activeBusinessShift()?.orders.at(-1) ?? weekOrders.at(-1);
  counterRun.index = counterRun.queue.indexOf(order ?? latestOrder);
  prepareCustomer();
  if (!order) {
    setCustomerMoment("gone");
    showShiftSummary();
  } else {
    admitIndependentCustomer();
  }
}

function admitIndependentCustomer() {
  if ((counterRun.freeShift || counterRun.week?.guides) && !counterScreen.hidden && !counterFront.hidden &&
      !document.querySelector("dialog[open]") && customerMoment === "pending" &&
      gameClock.minutes >= currentOrder().from) admitCustomer();
}

function refreshWaitingBusinessCustomer() {
  if (!counterRun.week || counterScreen.hidden || customerMoment !== "pending") return;
  if (nextBusinessCustomer() !== currentOrder()) syncBusinessQueue();
  else {
    renderBusinessService();
    admitIndependentCustomer();
  }
}

function leaveCounter() {
  closeAgentPhone(false);
  finishShelfDrag(null, true);
  closeCashierView(false);
  cancelCustomerMotion();
  if (customerMoment === "arriving") setCustomerMoment("pending");
  if (customerMoment === "thanking" || customerMoment === "leaving") setCustomerMoment("gone");
  counterScreen.hidden = true;
  gameScreen.hidden = false;
  pauseSideWalk(false);
  (counterEntry.disabled ? world : counterEntry).focus();
}

function renderCounterHours() {
  const closed = counterRun.closedOn === gameClock.day;
  const flexible = Boolean(counterRun.freeShift);
  counterEntry.disabled = closed && !flexible;
  counterEntry.querySelector("span").textContent = closed
    ? (flexible ? "Buka lagi konter" : "Konter tutup sampai besok") : "Jaga konter";
  counterEntry.querySelector("kbd").hidden = counterEntry.disabled;
  document.querySelector("#counter-closing-title").textContent = flexible ? "Tutup konter sekarang?" : "Tutup konter sampai besok?";
  document.querySelector("#counter-closing-note").textContent = flexible
    ? "Pelanggan yang datang saat tutup akan pergi. Kamu bisa buka lagi hari ini dari depan konter."
    : counterRun.week ? "Pesanan hari ini akan terlewat. Besok ada jadwal baru."
    : "Kamu bisa lanjut melayani pesanan yang tersisa setelah tidur di kost.";
}

counterEntry.addEventListener("click", openCounter);
startCounterService.addEventListener("click", () => {
  if (counterRun.week) {
    const order = nextBusinessCustomer();
    if (order !== currentOrder()) {
      syncBusinessQueue();
      return;
    }
    if (gameClock.minutes < order.from) {
      if (pauseForInvitation(order.from)) {
        advanceGameTime(inviteTime - gameClock.minutes);
        saveShift();
        openMessages();
        return;
      }
      advanceGameTime(order.from - gameClock.minutes);
      saveShift();
      return;
    }
  }
  admitCustomer();
  counterStep.focus();
});
skipBusinessOrder.addEventListener("click", () => {
  if (!counterRun.week || customerMoment !== "standing") return;
  reviewService(-1);
  counterRun.week.skipped.push(currentOrder().id);
  settlePromiseTime(gameClock.minutes, gameClock.minutes);
  syncBusinessQueue();
  saveShift();
  (startCounterService.hidden ? counterStep : startCounterService).focus({ preventScroll: true });
});
agentShortcut.addEventListener("click", () => agentProp.click());
leaveCounterButton.addEventListener("click", leaveCounter);
closeCounterButton.addEventListener("click", () => counterClosing.showModal());
counterClosing.querySelector("form").addEventListener("submit", event => {
  if (event.submitter.value !== "close") return;
  event.preventDefault();
  counterClosing.close();
  if (counterRun.freeShift) {
    const order = nextBusinessCustomer();
    if (order && gameClock.minutes >= order.from) counterRun.week.skipped.push(order.id);
  }
  counterRun.closedOn = gameClock.day;
  settlePromiseTime(gameClock.minutes, gameClock.minutes);
  renderCounterHours();
  leaveCounter();
  saveShift();
});
window.addEventListener("keydown", event => {
  if (document.querySelector("dialog[open]") || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!cashierView.hidden && (event.key === "Escape" ||
      (event.key === "ArrowUp" && !event.target.matches("input, select, textarea")))) {
    event.preventDefault();
    closeCashierView();
  } else if (event.key === "ArrowDown" && !counterScreen.hidden && !counterFront.hidden &&
      !event.target.matches("input, select, textarea")) {
    event.preventDefault();
    openCashierView();
  } else if (event.key.toLowerCase() === "f" && !gameScreen.hidden && !counterEntry.hidden) {
    event.preventDefault();
    openCounter();
  } else if (event.key === "Escape" && !counterScreen.hidden) {
    event.preventDefault();
    leaveCounter();
  }
});

function canSell(product, status = feedback) {
  if (product.stock !== undefined && lastReservedUnit(product.id) && currentOrder().id !== counterRun.promises.booking.id) {
    status.textContent = `Unit terakhir di rak sudah dititip ${promisedOrder().name}. Pajang satu lagi sebelum menjualnya.`;
    return false;
  }
  if (product.stock !== undefined && counterRun.stock[product.id] < 1) {
    status.textContent = "Stok barang ini sudah habis.";
    return false;
  }
  if (product.stock === undefined && product.cost > counterRun.float) {
    status.textContent = "Saldo agen belum cukup. Buka Saldo Agen untuk memindahkan uang dari kas.";
    return false;
  }
  if (product.price > currentOrder().tender) {
    status.textContent = "Uang pelanggan belum cukup untuk pesanan ini.";
    return false;
  }
  return true;
}

function inspectionArt(image, key, description) {
  image.src = counterAssets.querySelector(`[data-inspection-art="${key}"]`).src;
  image.alt = description;
}

const inspectionInstructions = {
  flip: "Ketuk kemasan untuk melihat jenis konektor dan segel di belakang.",
  compare: "Bandingkan ujung kabel pilihan dengan kabel lama Bu Tatik.",
  permission: "Ujung kabelnya cocok. Minta izin Bu Tatik sebelum membuka segel.",
  sealed: "Bu Tatik sudah mengizinkan. Buka segel untuk mengambil kabel.",
  bench: "Segel terbuka. Buka rak kanan dan pilih alat tes.",
  test: "Ketuk port yang sesuai dengan ujung kabel.",
  passed: "Lampu hijau menyala. Kabel lulus tes dan siap dijual.",
};

function renderInspection(message) {
  const { step, product, back } = counterRun.inspection;
  const comparison = ["compare", "permission", "sealed"].includes(step);
  const testing = step === "test" || step === "passed";
  const opened = testing || step === "bench";
  inspectionArt(document.querySelector("#inspection-box"), `${product.id}-${back ? "belakang" : "depan"}`, product.name);
  document.querySelector("#inspection-side").textContent = `Kemasan ${back ? "belakang" : "depan"}`;
  inspectionSeal.hidden = !back || opened;
  document.querySelector("#inspection-comparison").hidden = !comparison;
  document.querySelector("#inspection-tester").hidden = !testing;
  document.querySelector("#inspection-led").hidden = step !== "passed";
  document.querySelector("#inspection-plug").hidden = step !== "passed";
  const lampLabel = document.querySelector("#inspection-led-label");
  lampLabel.textContent = step === "passed" ? "Lampu hijau · lulus tes" : "Lampu mati";
  lampLabel.classList.toggle("lit", step === "passed");
  for (const port of testerPorts) {
    port.disabled = step === "passed";
    port.setAttribute("aria-pressed", String(step === "passed" && port.dataset.port === product.id));
  }
  inspectionPackageFlip.disabled = opened;
  inspectionBack.hidden = opened;
  inspectionAction.textContent = {
    compare: "Cocokkan ujung kabel", permission: "Minta izin Bu Tatik",
    sealed: "Buka segel", passed: "Lanjut ke pembayaran",
  }[step] ?? "";
  inspectionAction.hidden = !inspectionAction.textContent;
  const name = currentOrder().name;
  inspectionStatus.textContent = (message ?? inspectionInstructions[step]).replace("Bu Tatik", name);
  if (step === "permission") inspectionAction.textContent = `Minta izin ${name}`;
}

function openCableInspection(product) {
  counterRun.inspection = { step: "flip", product, back: false };
  inspectionArt(document.querySelector("#inspection-old-tip"), `ujung-${currentOrder().product}`, `Konektor kabel lama ${currentOrder().name}`);
  inspectionArt(document.querySelector("#inspection-tip"), `ujung-${product.id}`, `Konektor ${product.name}`);
  inspectionArt(document.querySelector("#inspection-plug"), `ujung-${product.id}`, `${product.name} tercolok`);
  setCounterStage("inspection");
  renderInspection();
  inspectionPackageFlip.focus();
}

inspectionPackageFlip.addEventListener("click", () => {
  const inspection = counterRun.inspection;
  inspection.back = !inspection.back;
  if (inspection.step === "flip") inspection.step = "compare";
  renderInspection();
});

inspectionBack.addEventListener("click", () => {
  counterRun.inspection = null;
  counterRun.picked = null;
  customerLine.textContent = `“${currentOrder().request}”`;
  setCounterStage("order");
  showShelfFace(true);
});

inspectionAction.addEventListener("click", () => {
  const inspection = counterRun.inspection;
  switch (inspection.step) {
    case "compare":
      if (inspection.product.id !== currentOrder().product) {
        renderInspection("Ujung kabel ini berbeda dari kabel lama Bu Tatik. Kembalikan ke rak dan ambil kabel lain.");
        return;
      }
      inspection.step = "permission";
      break;
    case "permission":
      customerLine.textContent = (currentOrder().portrait ?? currentOrder().id) !== "bu-tatik"
        ? "“Boleh dibuka. Aku mau lihat lampu tesnya menyala dulu, ya.”"
        : "“Boleh dibuka. Tolong dites juga, ya. Ibu mau lihat lampunya.”";
      inspection.step = "sealed";
      break;
    case "sealed":
      inspection.step = "bench";
      break;
    case "passed":
      openPayment(inspection.product);
      return;
  }
  renderInspection();
  if (inspection.step === "bench") {
    renderCounterStage();
    counterStep.focus();
  }
});

for (const port of testerPorts) {
  port.addEventListener("click", () => {
    const inspection = counterRun.inspection;
    if (inspection.step !== "test") return;
    if (port.dataset.port !== inspection.product.id) {
      renderInspection("Konektornya tidak pas di port ini. Coba port yang bentuknya sama.");
      return;
    }
    inspection.step = "passed";
    renderInspection();
    inspectionAction.focus();
  });
}

function powerBankUnit(index) {
  const unit = powerBankUnits[index];
  if (unit) return unit;
  const serial = `PB10-K${String(index + 51).padStart(3, "0")}`;
  return { box: serial, device: serial, charges: true };
}

const warrantyInstructions = {
  serials: "Bandingkan nomor seri di kotak dan bodi power bank.",
  mismatch: "Seri kotak dan perangkat berbeda. Pisahkan unit ini.",
  connect: "Seri cocok. Buka rak kanan dan pilih HP uji.",
  connected: "HP uji tersambung. Nyalakan power bank dan lihat apakah HP mengisi daya.",
  failed: "HP uji tidak mengisi daya. Pisahkan unit ini.",
  receipt: "HP uji mengisi daya. Salin nomor seri perangkat ke struk garansi.",
};

function renderWarranty(message) {
  const { index, phase } = counterRun.warranty;
  const unit = powerBankUnit(index);
  const testing = ["connected", "failed", "receipt"].includes(phase);
  document.querySelector("#warranty-box-serial").textContent = unit.box;
  document.querySelector("#warranty-device-serial").textContent = unit.device;
  document.querySelector("#warranty-box").hidden = testing;
  document.querySelector("#warranty-phone").hidden = !testing;
  document.querySelector("#warranty-charge").hidden = phase !== "receipt";
  document.querySelector("#warranty-led").hidden = phase !== "receipt";
  warrantyBench.dataset.phase = phase;
  warrantyCompare.hidden = phase !== "serials";
  warrantyReplace.hidden = phase !== "mismatch" && phase !== "failed";
  warrantyTest.hidden = phase !== "connected";
  warrantyTest.textContent = "Nyalakan power bank";
  warrantyReceipt.hidden = phase !== "receipt";
  warrantyStatus.textContent = message ?? warrantyInstructions[phase];
}

warrantyCompare.addEventListener("click", event => {
  const answer = event.target.closest("[data-serial-match]")?.dataset.serialMatch;
  if (!answer || warrantyBench.hidden || warrantyCompare.hidden) return;
  const warranty = counterRun.warranty;
  const { box, device } = powerBankUnit(warranty.index);
  const matches = box === device;
  if (matches !== (answer === "yes")) {
    renderWarranty("Baca lagi kedua label, termasuk urutan angka di bagian akhir.");
    return;
  }
  warranty.phase = matches ? "connect" : "mismatch";
  renderWarranty();
  renderCounterStage();
  (matches ? counterStep : warrantyReplace).focus();
});

warrantyReplace.addEventListener("click", () => {
  const warranty = counterRun.warranty;
  if (warrantyBench.hidden || !["mismatch", "failed"].includes(warranty.phase)) return;
  consumeHeldStock(currentOrder().product);
  warranty.index++;
  counterRun.warrantyIndex++;
  warranty.phase = "serials";
  counterRun.toolOpen = false;
  renderWarranty();
  renderCounterStage();
  saveShift();
  showShelfFace(true);
  shelfStatus.textContent = "Unit tadi dipisahkan. Ambil power bank berikutnya dari etalase.";
});

warrantyTest.addEventListener("click", () => {
  if (warrantyBench.hidden || warrantyTest.hidden) return;
  const warranty = counterRun.warranty;
  warranty.phase = powerBankUnit(warranty.index).charges ? "receipt" : "failed";
  renderWarranty();
  (warranty.phase === "receipt" ? warrantySerial : warrantyReplace).focus();
});

warrantySerial.addEventListener("input", () => {
  warrantySerial.removeAttribute("aria-invalid");
  warrantyStatus.textContent = warrantyInstructions.receipt;
});

warrantyReceipt.addEventListener("submit", event => {
  event.preventDefault();
  if (warrantyBench.hidden || counterRun.warranty?.phase !== "receipt") return;
  const warranty = counterRun.warranty;
  const expected = powerBankUnit(warranty.index).device;
  if (warrantySerial.value.trim().toUpperCase() !== expected) {
    warrantySerial.setAttribute("aria-invalid", "true");
    renderWarranty("Nomor pada struk harus sama dengan nomor seri perangkat.");
    warrantySerial.focus();
    return;
  }
  const product = products.find(item => item.id === currentOrder().product);
  if (!canSell(product)) return;
  warranty.receiptSerial = expected;
  openPayment(product);
});

function openPayment(product, phone = "", wallet = "") {
  closeAgentPhone(false);
  const order = currentOrder();
  counterRun.draft = product;
  editOrder.textContent = order.warranty ? "Kembali ke struk garansi" :
    order.agentPhone ? "Kembali ke HP agen" : counterRun.inspection ? "Kembali ke alat tes" : "Kembalikan ke rak";
  document.querySelector("#counter-payment-submit").textContent = {
    pulsa: "Kirim pulsa & selesaikan",
    data: "Kirim paket data & selesaikan",
    topup: "Isi saldo & selesaikan",
  }[order.agentPhone] ?? "Selesaikan penjualan";
  receiptPhoneRow.hidden = !order.phone;
  document.querySelector("#receipt-warranty-preview").hidden = !product.warrantyMonths;
  document.querySelector("#receipt-warranty-preview-serial").textContent = counterRun.warranty?.receiptSerial ?? "";
  document.querySelector("#receipt-phone").textContent = formatDestination(phone);
  document.querySelector("#receipt-product").textContent = wallet ? `${walletNames[wallet]} · ${rupiah(product.nominal)}` : product.name;
  document.querySelector("#receipt-topup-fee-row").hidden = !wallet;
  document.querySelector("#receipt-price-label").textContent = wallet ? "Total bayar" : "Harga jual";
  document.querySelector("#receipt-topup-fee").textContent = rupiah(topUpFee);
  document.querySelector("#receipt-price").textContent = rupiah(product.price);
  document.querySelector("#receipt-tender").textContent = rupiah(tenderFor(order, product));
  const credit = document.querySelector("#credit-sale");
  credit.hidden = !allowCredit(order,product);
  if (!credit.hidden) credit.textContent = "Langganan · Izinkan bayar "+rupiah(product.price)+" besok";
  counterRun.change = [];
  setCounterStage("checkout");
  objectStatus.textContent = "Lihat ke bawah untuk menerima pembayaran.";
  counterStep.focus();
}

editOrder.addEventListener("click", () => {
  closeCashierView(false);
  counterRun.draft = null;
  counterRun.change = [];
  if (counterRun.warranty?.phase === "receipt") {
    setCounterStage("warranty");
    warrantySerial.focus();
    return;
  }
  if (counterRun.inspection?.step === "passed") {
    setCounterStage("inspection");
    inspectionAction.focus();
    return;
  }
  setCounterStage("order");
  if (currentOrder().agentPhone) {
    openAgentPhone(currentOrder().agentPhone, false);
  } else {
    counterRun.picked = null;
    showShelfFace(true);
  }
});

paymentForm.addEventListener("submit", event => {
  event.preventDefault();
  if (counterRun.stage !== "payment" || customerMoment !== "standing") return;
  const order = currentOrder();
  const product = counterRun.draft;
  const tender = tenderFor(order, product);
  const due = tender - product.price;
  const credit=event.submitter?.id==="credit-sale";
  if (credit && !allowCredit(order,product)) return;
  if (credit && selectedChange()) {
    feedback.textContent="Kembalikan semua pecahan dulu sebelum mencatat utang.";
    return;
  }
  if (!credit && selectedChange() !== due) {
    feedback.textContent = `Kembaliannya belum pas. ${order.name} perlu menerima ${rupiah(due)}.`;
    return;
  }
  if (!canSell(product)) return;
  if (product.items && !basketReady(product)) {
    feedback.textContent = "Cek lagi kedua barang dan stok titipan di rak.";
    return;
  }

  const physical = product.stock !== undefined;
  const profit = product.price - soldCost(product);
  for (const value of counterRun.change) counterRun.drawer[value]--;
  if (!credit) {
    addToDrawer(counterRun.drawer, tender);
    counterRun.cash += product.price;
  }
  counterRun.change = [];
  if (product.items) consumeBasket();
  else if (physical) consumeHeldStock(product.id);
  else counterRun.float -= product.cost;
  const receipt = { customer: order.id, price: product.price, profit };
  if (credit) receipt.payOn=gameClock.day+1;
  if (order.alternative) receipt.item = product.id;
  if (product.items) receipt.items=product.items;
  if (product.discount) receipt.discount=product.discount;
  reviewService(order.alternative && order.product===product.id ? 2 : 1);
  if (product.category === "topup") receipt.wallet = counterRun.agentDraft.wallet;
  if (product.warrantyMonths) {
    receipt.serial = counterRun.warranty.receiptSerial;
    receipt.warrantyMonths = product.warrantyMonths;
    document.querySelector("#receipt-warranty-product").textContent = product.name;
    document.querySelector("#receipt-warranty-serial").textContent = receipt.serial;
    document.querySelector("#receipt-warranty-period").textContent = `${receipt.warrantyMonths} bulan`;
  }
  counterRun.receipts.push(receipt);
  rememberPurchase(order, product);
  if (counterRun.promises?.booking?.id === order.id && counterRun.promises.booking.state === "held") finishBooking("done");
  advanceGameTime(workAtShop(village.life,counterRun.week?.level));
  counterRun.picked = null;
  document.querySelector("#receipt-warranty").hidden = !receipt.serial;
  counterRun.draft = null;
  document.querySelector("#receipt-message").textContent = {
    pulsa: "Pulsa berhasil dikirim.",
    data: "Paket data berhasil dikirim.",
    topup: `Saldo ${walletNames[receipt.wallet]} ${rupiah(product.nominal)} berhasil diisi.`,
    aksesori: "Aksesori terjual.",
  }[product.category];
  if (receipt.serial) document.querySelector("#receipt-message").textContent = "Power bank terjual.";
  if (credit) document.querySelector("#receipt-message").textContent = "Piutang "+rupiah(product.price)+" · dibayar besok.";
  document.querySelector("#receipt-cash-change").textContent = credit ? "Rp0" : "+" + rupiah(product.price);
  document.querySelector("#receipt-cost-label").textContent = physical ? "Stok terpakai" : "Saldo agen terpakai";
  document.querySelector("#receipt-cost").textContent = physical ? (product.items ? "−2 unit" : "−1 unit") : "−" + rupiah(product.cost);
  document.querySelector("#receipt-profit").textContent = rupiah(profit);
  customerLine.textContent = `“${counterThanks(order, product)}${credit ? " Besok pagi kulunasi, ya." : ""}”`;
  setCounterStage("success");
  setCustomerMoment("thanking");
  closeCashierView(false);
  updateBalances();
  if (order.id === "nara") document.dispatchEvent(new Event("nara-served"));
  saveShift();
  counterStep.focus();
  departureTimer = setTimeout(() => walkCustomer("leaving"), motionPreference.matches ? 900 : 2400);
});

function fillCounterSummary(selector, rows) {
  document.querySelector(selector).replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    return row;
  }));
}

counterNext.addEventListener("click", () => {
  if (counterRun.stage !== "success" || customerMoment !== "gone") return;
  if (counterRun.week) {
    syncBusinessQueue();
  } else if (counterRun.index < counterRun.queue.length - 1) {
    counterRun.index++;
    prepareCustomer();
    admitCustomer();
  } else {
    showShiftSummary();
  }
  counterStep.focus();
});

function showShiftSummary() {
  const { receipts, stock, warrantyIndex, restockSpent, week, queue } = counterRun;
  const shift = week ? activeBusinessShift() : { orders: queue };
  const scheduled = shift.orders.filter(o=>!o.encounter && !week?.encounters?.[o.id]);
  const visits = Object.keys(week?.encounters ?? {}).length;
  const { sales, profit } = dailySales(shift, receipts);
  const revenue = sales.reduce((total, receipt) => total + receipt.price, 0);
  fillCounterSummary("#counter-totals", [
    ["Transaksi", `${sales.length} / ${scheduled.length}`],
    ...(week ? [["Pesanan terlewat", scheduled.length - sales.length]] : []),
    ...(counterRun.freeShift ? [["Tanpa transaksi",visits],["Reputasi",shopReputation()+" / 100"]] : []),
    ["Omzet", rupiah(revenue)],
    ["Laba penjualan", rupiah(profit)],
    [week ? "Belanja stok sejak awal" : "Belanja stok", rupiah(restockSpent)],
  ]);
  const stockRows = products.filter(product => product.stock !== undefined)
    .map(product => [product.name, `${stock[product.id]} unit`]);
  if (warrantyIndex) stockRows.push(["Power bank dipisahkan", `${warrantyIndex} unit`]);
  fillCounterSummary("#counter-stock", stockRows);
  const warrantySale = receipts.find(receipt => receipt.serial);
  const warrantyBook = document.querySelector("#counter-warranty-book");
  warrantyBook.hidden = !warrantySale;
  warrantyBook.open = false;
  if (warrantySale) {
    fillCounterSummary("#counter-warranty-record", [
      ["Nomor seri", warrantySale.serial],
      ["Garansi toko", `${warrantySale.warrantyMonths} bulan`],
    ]);
  }
  setCounterStage("summary");
}
