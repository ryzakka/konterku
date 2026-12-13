const counterScreen = document.querySelector("#counter-screen");
const agentPhone = document.querySelector("#agent-phone");
const agentData = document.querySelector("#agent-data");
const dataQuestions = document.querySelector("#data-questions");
const dataComparison = document.querySelector("#data-comparison");
const dataTitle = document.querySelector("#agent-data-title");
const dataCompareButton = document.querySelector("#data-compare");
const dataProductsBody = document.querySelector("#data-products");
const agentEntry = document.querySelector("#agent-entry");
const agentNumber = document.querySelector("#agent-number");
const agentNominals = document.querySelector("#agent-nominals");
const agentReview = document.querySelector("#agent-review");
const agentFeedback = document.querySelector("#agent-feedback");
const orderForm = document.querySelector("#pulse-order");
const paymentForm = document.querySelector("#pulse-payment");
const successPanel = document.querySelector("#pulse-success");
const phoneField = document.querySelector("#pulse-phone");
const productShelf = document.querySelector("#counter-products");
const categoryButtons = [...document.querySelectorAll(".product-categories button")];
const counterQueue = document.querySelector("#counter-queue");
const counterNext = document.querySelector("#counter-next");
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
const orderNext = document.querySelector("#counter-order-next");
const editOrder = document.querySelector("#pulse-edit");
const receiptPhoneRow = document.querySelector("#receipt-phone-row");
const changeField = document.querySelector("#pulse-change");
const feedback = document.querySelector("#counter-feedback span");
const customerLine = document.querySelector("#customer-line");
const customerMessage = customerLine.parentElement;
const customerActor = document.querySelector(".customer-portrait");
const customerIdle = document.querySelector(".customer-idle");
const customerWalk = document.querySelector("#customer-walk");
const customerWalkContext = customerWalk.getContext("2d");
const naraWalkSheet = document.querySelector("#customer-walk-sheet");
const naraWalkReady = naraWalkSheet.decode().then(() => true, () => false);
const counterHeading = document.querySelector("#counter-title");
const leaveCounterButton = document.querySelector("#counter-leave");
const naraProfile = document.querySelector("#nara-profile");
const naraDialog = document.querySelector("#nara-dialog");
const profileIconSources = Object.fromEntries(
  [...document.querySelector("#profile-icons").content.querySelectorAll("img")]
    .map(image => [image.dataset.variant, image]),
);
const counterStep = document.querySelector("#counter-step");
const counterTool = document.querySelector("#counter-tool");
const toolLabel = document.querySelector("#counter-tool-label");
const toolArt = document.querySelector("#counter-tool-art");
const counterTools = {
  phone: "Ambil HP agen",
  cable: "Lihat rak kabel",
  bank: "Ambil power bank",
};
const powerBankUnits = [
  { box: "PB10-K031", device: "PB10-K013", charges: true },
  { box: "PB10-K034", device: "PB10-K034", charges: false },
  { box: "PB10-K043", device: "PB10-K043", charges: true },
];
const products = [
  { id: "pulsa-5", category: "pulsa", art: "pulsa", name: "Pulsa Rp5.000", nominal: 5000, cost: 4800, price: 6500 },
  { id: "pulsa-10", category: "pulsa", art: "pulsa", name: "Pulsa Rp10.000", nominal: 10000, cost: 9800, price: 12000 },
  { id: "pulsa-20", category: "pulsa", art: "pulsa", name: "Pulsa Rp20.000", nominal: 20000, cost: 19600, price: 22000 },
  { id: "data-3", category: "data", art: "data", name: "3 GB · 7 hari", quota: 3, days: 7, cost: 12500, price: 15000 },
  { id: "data-6", category: "data", art: "data", name: "6 GB · 14 hari", quota: 6, days: 14, cost: 17500, price: 22000 },
  { id: "data-8", category: "data", art: "data", name: "8 GB · 30 hari", quota: 8, days: 30, cost: 23500, price: 28000 },
  { id: "data-12", category: "data", art: "data", name: "12 GB · 30 hari", quota: 12, days: 30, cost: 31500, price: 38000 },
  { id: "usb-c", category: "aksesori", art: "usb-c", name: "Kabel USB-C", cost: 13500, price: 22000, stock: 2 },
  { id: "micro-usb", category: "aksesori", art: "micro-usb", name: "Kabel Micro-USB", cost: 9500, price: 16000, stock: 2 },
  { id: "power-bank", category: "aksesori", name: "Power bank 10.000 mAh", cost: 74000, price: 95000, stock: powerBankUnits.length, warrantyMonths: 6 },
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
];
const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const rupiah = amount => `Rp${rupiahFormatter.format(amount)}`;
let counterRun;
let customerMoment;
let motionVersion = 0;
let motionFrame;
let departureTimer;

const agentProducts = products.filter(product => product.category === "pulsa");
for (const product of agentProducts) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.nominal = product.id;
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

function rafiAnswers({ quota, days, budget }) {
  return {
    quota: `Buat peta dan chat pas narik. Paling sedikit ${quota} GB, ya.`,
    days: `Sebulan, ya. Yang aktif ${days} hari.`,
    budget: `Maksimal ${rupiah(budget)}. Aku bayar pakai uang lima puluh ribuan.`,
  };
}

function renderDataAgent() {
  const { dataAnswers, dataComparing, agentProduct } = counterRun;
  const { needs } = currentOrder();
  const answers = rafiAnswers(needs);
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
  dataTitle.textContent = dataComparing ? "Bandingkan paket data" : "Tanya kebutuhan Rafi";
  document.querySelector("#data-needs").textContent =
    `Rafi butuh minimal ${needs.quota} GB, aktif ${needs.days} hari, maks. ${rupiah(needs.budget)}.`;
  for (const option of dataProductsBody.querySelectorAll("input")) option.checked = option.value === agentProduct?.id;
}

dataQuestions.addEventListener("click", event => {
  const key = event.target.closest("[data-question]")?.dataset.question;
  if (!key) return;
  counterRun.dataAnswers.add(key);
  const answer = rafiAnswers(currentOrder().needs)[key];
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
}

function renderAgentPhone() {
  const { agentDraft, agentProduct, float } = counterRun;
  const isData = currentOrder().agentPhone === "data";
  agentEntry.hidden = Boolean(agentDraft) || isData;
  agentData.hidden = Boolean(agentDraft) || !isData;
  agentReview.hidden = !agentDraft;
  document.querySelector("#agent-service").textContent = isData ? "Paket data" : "Isi pulsa";
  if (isData) renderDataAgent();
  document.querySelector("#agent-balance").textContent = rupiah(float);
  for (const button of agentNominals.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.nominal === agentProduct?.id));
  }
  if (!agentDraft) return;
  document.querySelector("#agent-review-number").textContent = formatDestination(agentDraft.phone);
  document.querySelector("#agent-review-type").textContent = isData ? "Kuota" : "Nominal pulsa";
  document.querySelector("#agent-review-validity").hidden = !isData;
  document.querySelector("#agent-review-nominal").textContent = isData ? `${agentDraft.product.quota} GB` : rupiah(agentDraft.product.nominal);
  document.querySelector("#agent-review-days").textContent = isData ? `${agentDraft.product.days} hari` : "";
  document.querySelector("#agent-edit").textContent = isData ? "Kembali ke perbandingan" : "Ubah nomor atau nominal";
  document.querySelector("#agent-review-price").textContent = rupiah(agentDraft.product.price);
}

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

agentNominals.addEventListener("click", event => {
  const id = event.target.closest("button")?.dataset.nominal;
  if (!id) return;
  counterRun.agentProduct = agentProducts.find(product => product.id === id);
  clearAgentError();
  renderAgentPhone();
});

agentEntry.addEventListener("submit", event => {
  event.preventDefault();
  if (agentPhone.hidden || counterRun.agentDraft) return;
  const phone = agentNumber.value;
  if (!/^08\d{8,11}$/.test(phone)) {
    agentFeedback.textContent = "Masukkan nomor HP yang diawali 08 dan berisi 10–13 angka.";
    agentNumber.setAttribute("aria-invalid", "true");
    agentNumber.focus();
    return;
  }
  if (!counterRun.agentProduct) {
    agentFeedback.textContent = "Pilih nominal pulsa terlebih dahulu.";
    agentNominals.querySelector("button").focus();
    return;
  }
  showAgentReview(phone, counterRun.agentProduct);
});

function showAgentReview(phone, product) {
  counterRun.agentDraft = { phone, product };
  clearAgentError();
  renderAgentPhone();
  document.querySelector("#agent-review-title").focus();
}

document.querySelector("#agent-edit").addEventListener("click", () => {
  counterRun.agentDraft = null;
  clearAgentError();
  renderAgentPhone();
  (currentOrder().agentPhone === "data" ? dataTitle : agentNumber).focus();
});

document.querySelector("#agent-confirm").addEventListener("click", () => {
  if (agentPhone.hidden || !counterRun.agentDraft) return;
  const { phone, product } = counterRun.agentDraft;
  const order = currentOrder();
  if (order.agentPhone === "pulsa" && (phone !== order.phone || product.id !== order.product)) {
    agentFeedback.textContent = "Nomor atau nominalnya belum sesuai dengan pesanan Nara. Periksa lagi sebelum lanjut.";
    return;
  }
  if (canSell(product)) openPayment(product, phone);
});

function currentOrder() {
  return orders[counterRun.index];
}

function renderProducts() {
  for (const button of categoryButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.category === counterRun.category));
  }
  const visibleProducts = products.filter(product => product.category === counterRun.category && !product.warrantyMonths);
  productShelf.replaceChildren(...visibleProducts.map(product => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "product-card";
    button.dataset.product = product.id;
    button.setAttribute("aria-pressed", String(counterRun.product === product.id));
    const art = counterAssets.querySelector(`[data-product-art="${product.art}"]`).cloneNode();
    const name = document.createElement("strong");
    name.textContent = product.name;
    const price = document.createElement("span");
    price.textContent = rupiah(product.price);
    button.append(art, name, price);
    if (product.stock !== undefined) {
      const stock = document.createElement("small");
      stock.textContent = `Stok ${counterRun.stock[product.id]}`;
      button.disabled = counterRun.stock[product.id] === 0;
      button.append(stock);
    }
    return button;
  }));
}

function selectProduct(productId) {
  counterRun.product = productId;
  const product = products.find(item => item.id === productId);
  document.querySelector("#pulse-price").textContent = product ? rupiah(product.price) : "—";
  for (const button of productShelf.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.product === productId));
  }
  productShelf.removeAttribute("aria-invalid");
  feedback.textContent = "";
}

categoryButtons.forEach(button => button.addEventListener("click", () => {
  if (counterRun.category === button.dataset.category) return;
  counterRun.category = button.dataset.category;
  selectProduct(null);
  renderProducts();
}));
productShelf.addEventListener("click", event => {
  const button = event.target.closest("[data-product]");
  if (button) selectProduct(button.dataset.product);
});

function updateBalances() {
  document.querySelector("#counter-cash").textContent = rupiah(counterRun.cash);
  document.querySelector("#counter-float").textContent = rupiah(counterRun.float);
}

function renderCounterStage() {
  const { stage } = counterRun;
  const takingOrder = stage === "order" && customerMoment === "standing" && counterRun.toolOpen;
  const order = currentOrder();
  orderForm.hidden = !takingOrder || Boolean(order.agentPhone);
  agentPhone.hidden = !takingOrder || !order.agentPhone;
  inspectionPanel.hidden = stage !== "inspection" || customerMoment !== "standing";
  warrantyBench.hidden = stage !== "warranty" || customerMoment !== "standing" || !counterRun.toolOpen;
  counterTool.hidden = customerMoment !== "standing" || counterRun.toolOpen || (stage !== "order" && stage !== "warranty");
  counterScreen.dataset.stage = counterTool.hidden ? stage : "desk";
  paymentForm.hidden = stage !== "payment" || customerMoment !== "standing";
  successPanel.hidden = stage !== "success";
  counterSummary.hidden = stage !== "summary";
  counterNext.hidden = stage !== "success" || customerMoment !== "gone";
  counterNext.textContent = counterRun.index === orders.length - 1 ? "Lihat ringkasan giliran" : "Pelanggan berikutnya";
  counterQueue.textContent = stage === "summary" ? "Giliran selesai" : `Pelanggan ${counterRun.index + 1} / ${orders.length}`;
  counterStep.hidden = !counterTool.hidden;
  counterStep.querySelector("span").textContent = {
    order: takingOrder ? ({ pulsa: "Isi pulsa Nara", data: "Paket data Rafi" }[order.agentPhone] ?? "Katalog konter") : "Menunggu pelanggan",
    inspection: "Periksa kabel",
    warranty: customerMoment === "standing" ? "Power bank bergaransi" : "Menunggu pelanggan",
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

function openNaraProfile() {
  const served = counterRun.receipts.some(receipt => receipt.customer === "nara");
  populateMeter("#nara-affinity", "hati", served ? (hasFinishedLanterns() ? 1.5 : .5) : 0);
  populateMeter("#nara-impression", "bintang", served ? 1 : 0);
  document.querySelector("#nara-mood").replaceChildren(
    characterIcon(served ? "suasana-senang" : "suasana-netral"), served ? "Senang" : "Netral",
  );
  document.querySelector("#nara-trust").replaceChildren(
    characterIcon(served ? "kepercayaan-penuh" : "kepercayaan-kosong"), served ? "Mulai percaya" : "Belum terbentuk",
  );
  naraDialog.showModal();
}
naraProfile.addEventListener("click", openNaraProfile);

function setCounterStage(stage) {
  counterRun.stage = stage;
  renderCounterStage();
  feedback.textContent = "";
  for (const input of [phoneField, productShelf, changeField]) input.removeAttribute("aria-invalid");
}

function setCustomerMoment(moment) {
  customerMoment = moment;
  counterScreen.dataset.customer = moment;
  const speaking = moment === "standing" || moment === "thanking";
  const isNara = currentOrder().id === "nara";
  const moving = moment === "arriving" || moment === "leaving";
  naraProfile.hidden = !(counterRun.receipts.some(receipt => receipt.customer === "nara") || (isNara && speaking));
  customerMessage.hidden = !speaking;
  customerActor.hidden = moment === "pending" || moment === "gone";
  customerIdle.hidden = !(speaking || (moving && !isNara));
  customerWalk.hidden = !moving || !isNara;
  renderCounterStage();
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
  const distance = customerActor.offsetLeft + customerActor.offsetWidth + 16;
  customerActor.style.transform = arriving ? `translateX(${-distance}px)` : "";
  setCustomerMoment(direction);
  const isNara = currentOrder().id === "nara";
  const ready = !isNara || await naraWalkReady;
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
    const bob = isNara ? 0 : Math.sin(travel / strideDistance * Math.PI * 2) * 2;
    customerActor.style.transform = `translate(${arriving ? travel - distance : -travel}px, ${bob}px)`;
    const frame = Math.floor(travel * 4 / strideDistance) % 4;
    if (isNara && frame !== previousFrame) drawCustomerStride(direction, frame);
    previousFrame = frame;
    motionFrame = requestAnimationFrame(advance);
  }
  motionFrame = requestAnimationFrame(advance);
}

function prepareCustomer() {
  cancelCustomerMotion();
  const order = currentOrder();
  orderForm.reset();
  paymentForm.reset();
  counterRun.toolOpen = false;
  const tool = order.agentPhone ? "phone" : order.warranty ? "bank" : "cable";
  toolArt.src = counterAssets.querySelector(`[data-tool="${tool}"]`).src;
  toolLabel.textContent = counterTools[tool];
  counterRun.category = order.agentPhone || order.warranty ? "pulsa" : "aksesori";
  counterRun.draft = null;
  counterRun.inspection = null;
  counterRun.warranty = order.warranty ? { index: 0, phase: "serials", receiptSerial: "" } : null;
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
  orderNext.textContent = order.phone ? "Lanjut ke pembayaran" : "Periksa kabel";
  selectProduct(null);
  renderProducts();
  document.querySelector("#counter-phone").hidden = !order.phone;
  customerName.textContent = order.name;
  customerLine.textContent = `“${order.request}”`;
  customerIdle.src = counterAssets.querySelector(`[data-customer="${order.portrait ?? order.id}"]`).src;
  setCustomerMoment("pending");
  setCounterStage(order.warranty ? "warranty" : "order");
}

function resetCounter() {
  const startingStock = products.filter(product => product.stock !== undefined)
    .map(product => [product.id, product.stock]);
  counterRun = {
    cash: 50000, float: 100000, stage: "order", draft: null,
    index: 0, receipts: [], stock: Object.fromEntries(startingStock),
  };
  prepareCustomer();
  updateBalances();
}
resetCounter();
counterTool.addEventListener("click", () => {
  counterRun.toolOpen = true;
  renderCounterStage();
  counterStep.focus();
});

const shiftSaveKey = "konterku.shift.v1";

function readShiftSave(slot) {
  try {
    const slotValue = localStorage.getItem(`${shiftSaveKey}.${slot}`);
    const legacyValue = slot === 1 && slotValue === null ? localStorage.getItem(shiftSaveKey) : null;
    const save = JSON.parse(slotValue ?? legacyValue);
    if (!save || !["alya", "arga"].includes(save.character) || !Array.isArray(save.receipts) ||
        save.receipts.length > orders.length || !Number.isInteger(save.cash) || !Number.isInteger(save.float) ||
        !save.stock || !products.filter(product => product.stock !== undefined).every(product =>
          Number.isInteger(save.stock[product.id]) && save.stock[product.id] >= 0) ||
        !Number.isInteger(save.warrantyIndex) || save.warrantyIndex < 0 || save.warrantyIndex >= powerBankUnits.length) return null;
    if (!save.receipts.every((receipt, index) =>
      receipt?.customer === orders[index].id && Number.isInteger(receipt.price) && Number.isInteger(receipt.profit))) return null;
    return save;
  } catch {
    return null;
  }
}

function saveShift() {
  if (!playing || activeSaveSlot === null) return;
  const { cash, float, stock, receipts, warranty } = counterRun;
  try {
    localStorage.setItem(`${shiftSaveKey}.${activeSaveSlot}`, JSON.stringify({
      character: player.character, cash, float, stock, receipts,
      warrantyIndex: warranty?.index ?? 0,
      lanterns: { state: lanternStory, hung: [...hungLanterns] },
    }));
  } catch {
    // Browsers may disable local storage. The current session remains playable.
  }
}

function restoreCounter(save) {
  cancelCustomerMotion();
  const { cash, float, stock, receipts, warrantyIndex } = save;
  counterRun = { cash, float, stock, receipts, index: Math.min(receipts.length, orders.length - 1), stage: "order" };
  prepareCustomer();
  if (counterRun.warranty) {
    counterRun.warranty.index = warrantyIndex;
    renderWarranty();
  }
  updateBalances();
  if (receipts.length === orders.length) {
    setCustomerMoment("gone");
    showShiftSummary();
  }
}


function openCounter() {
  if (!playing || walkingPaused || gameScreen.hidden || counterEntry.hidden) return;
  pauseSideWalk(true);
  gameScreen.hidden = true;
  counterScreen.hidden = false;
  counterHeading.focus();
  if (customerMoment === "pending") admitCustomer();
}

function admitCustomer() {
  // Make the portrait measurable while it is positioned off screen.
  customerActor.style.transform = "translateX(-150vw)";
  customerActor.hidden = false;
  walkCustomer("arriving");
}

function leaveCounter() {
  cancelCustomerMotion();
  if (customerMoment === "arriving") setCustomerMoment("pending");
  if (customerMoment === "thanking" || customerMoment === "leaving") setCustomerMoment("gone");
  counterScreen.hidden = true;
  gameScreen.hidden = false;
  pauseSideWalk(false);
  counterEntry.focus();
}

counterEntry.addEventListener("click", openCounter);
leaveCounterButton.addEventListener("click", leaveCounter);
window.addEventListener("keydown", event => {
  if (naraDialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key.toLowerCase() === "f" && !gameScreen.hidden && !counterEntry.hidden) {
    event.preventDefault();
    openCounter();
  } else if (event.key === "Escape" && !counterScreen.hidden) {
    event.preventDefault();
    leaveCounter();
  }
});

function rejectCounterInput(field, message) {
  feedback.textContent = message;
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

for (const input of [phoneField, changeField]) {
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    feedback.textContent = "";
  });
}

function canSell(product) {
  if (product.stock !== undefined && counterRun.stock[product.id] < 1) {
    feedback.textContent = "Stok barang ini sudah habis.";
    return false;
  }
  if (product.stock === undefined && product.cost > counterRun.float) {
    feedback.textContent = "Saldo agen belum cukup untuk mengirim pesanan ini.";
    return false;
  }
  if (product.price > currentOrder().tender) {
    feedback.textContent = "Uang pelanggan belum cukup untuk pesanan ini.";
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
  test: "Ketuk port yang sesuai dengan ujung kabel.",
  passed: "Lampu hijau menyala. Kabel lulus tes dan siap dijual.",
};

function renderInspection(message) {
  const { step, product, back } = counterRun.inspection;
  const comparison = ["compare", "permission", "sealed"].includes(step);
  const testing = step === "test" || step === "passed";
  inspectionArt(document.querySelector("#inspection-box"), `${product.id}-${back ? "belakang" : "depan"}`, product.name);
  document.querySelector("#inspection-side").textContent = `Kemasan ${back ? "belakang" : "depan"}`;
  inspectionSeal.hidden = !back || testing;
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
  inspectionPackageFlip.disabled = testing;
  inspectionBack.hidden = testing;
  inspectionAction.textContent = {
    compare: "Cocokkan ujung kabel", permission: "Minta izin Bu Tatik",
    sealed: "Buka segel", passed: "Lanjut ke pembayaran",
  }[step] ?? "";
  inspectionAction.hidden = !inspectionAction.textContent;
  inspectionStatus.textContent = message ?? inspectionInstructions[step];
}

function openCableInspection(product) {
  counterRun.inspection = { step: "flip", product, back: false };
  inspectionArt(document.querySelector("#inspection-old-tip"), `ujung-${currentOrder().product}`, "Konektor kabel lama Bu Tatik berbentuk oval");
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
  customerLine.textContent = `“${currentOrder().request}”`;
  setCounterStage("order");
  productShelf.querySelector('[aria-pressed="true"]')?.focus();
});

inspectionAction.addEventListener("click", () => {
  const inspection = counterRun.inspection;
  switch (inspection.step) {
    case "compare":
      if (inspection.product.id !== currentOrder().product) {
        renderInspection("Ujung kabel ini berbeda dari kabel lama Bu Tatik. Kembali ke katalog untuk pilih kabel lain.");
        return;
      }
      inspection.step = "permission";
      break;
    case "permission":
      customerLine.textContent = "“Boleh dibuka. Tolong dites juga, ya. Ibu mau lihat lampunya.”";
      inspection.step = "sealed";
      break;
    case "sealed":
      inspection.step = "test";
      break;
    case "passed":
      openPayment(inspection.product);
      return;
  }
  renderInspection();
  if (inspection.step === "test") testerPorts[0].focus();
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

const warrantyInstructions = {
  serials: "Bandingkan nomor seri di kotak dan bodi power bank.",
  mismatch: "Seri kotak dan perangkat berbeda. Pisahkan unit ini.",
  connect: "Seri cocok. Sambungkan power bank ke HP uji.",
  connected: "HP uji tersambung. Nyalakan power bank dan lihat apakah HP mengisi daya.",
  failed: "HP uji tidak mengisi daya. Pisahkan unit ini.",
  receipt: "HP uji mengisi daya. Salin nomor seri perangkat ke struk garansi.",
};

function renderWarranty(message) {
  const { index, phase } = counterRun.warranty;
  const unit = powerBankUnits[index];
  const testing = ["connect", "connected", "failed", "receipt"].includes(phase);
  document.querySelector("#warranty-box-serial").textContent = unit.box;
  document.querySelector("#warranty-device-serial").textContent = unit.device;
  document.querySelector("#warranty-box").hidden = testing;
  document.querySelector("#warranty-phone").hidden = !testing;
  document.querySelector("#warranty-charge").hidden = phase !== "receipt";
  document.querySelector("#warranty-led").hidden = phase !== "receipt";
  warrantyBench.dataset.phase = phase;
  warrantyCompare.hidden = phase !== "serials";
  warrantyReplace.hidden = phase !== "mismatch" && phase !== "failed";
  warrantyTest.hidden = phase !== "connect" && phase !== "connected";
  warrantyTest.textContent = phase === "connect" ? "Sambungkan HP uji" : "Nyalakan power bank";
  warrantyReceipt.hidden = phase !== "receipt";
  warrantyStatus.textContent = message ?? warrantyInstructions[phase];
}

warrantyCompare.addEventListener("click", event => {
  const answer = event.target.closest("[data-serial-match]")?.dataset.serialMatch;
  if (!answer || warrantyBench.hidden || warrantyCompare.hidden) return;
  const warranty = counterRun.warranty;
  const { box, device } = powerBankUnits[warranty.index];
  const matches = box === device;
  if (matches !== (answer === "yes")) {
    renderWarranty("Baca lagi kedua label, termasuk urutan angka di bagian akhir.");
    return;
  }
  warranty.phase = matches ? "connect" : "mismatch";
  renderWarranty();
  (matches ? warrantyTest : warrantyReplace).focus();
});

warrantyReplace.addEventListener("click", () => {
  const warranty = counterRun.warranty;
  if (warrantyBench.hidden || !["mismatch", "failed"].includes(warranty.phase)) return;
  counterRun.stock[currentOrder().product]--;
  warranty.index++;
  warranty.phase = "serials";
  saveShift();
  renderWarranty("Unit tadi dipisahkan dari stok jual. Periksa seri pada unit berikutnya.");
  warrantyCompare.querySelector("button").focus();
});

warrantyTest.addEventListener("click", () => {
  if (warrantyBench.hidden || warrantyTest.hidden) return;
  const warranty = counterRun.warranty;
  if (warranty.phase === "connect") {
    warranty.phase = "connected";
    renderWarranty();
    return;
  }
  warranty.phase = powerBankUnits[warranty.index].charges ? "receipt" : "failed";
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
  const expected = powerBankUnits[warranty.index].device;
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

orderForm.addEventListener("submit", event => {
  event.preventDefault();
  if (orderForm.hidden) return;
  const order = currentOrder();
  const product = products.find(item => item.id === counterRun.product);
  if (!order.phone && product?.stock !== undefined) {
    if (canSell(product)) openCableInspection(product);
    return;
  }
  if (product?.id !== order.product) {
    rejectCounterInput(productShelf, `Pilih produk sesuai permintaan ${order.name}.`);
    return;
  }
  const phone = phoneField.value.trim().replace(/[\s-]/g, "");
  if (order.phone && phone !== order.phone) {
    rejectCounterInput(phoneField, `Cek lagi nomor tujuan yang disebut ${order.name}.`);
    return;
  }
  if (canSell(product)) openPayment(product, phone);
});

function openPayment(product, phone = "") {
  const order = currentOrder();
  counterRun.draft = product;
  editOrder.textContent = order.warranty ? "Kembali ke struk garansi" :
    order.agentPhone ? "Kembali ke HP agen" : order.phone ? "Ubah pesanan" : "Kembali ke alat tes";
  document.querySelector("#counter-payment-submit").textContent = {
    pulsa: "Kirim pulsa & selesaikan",
    data: "Kirim paket data & selesaikan",
  }[order.agentPhone] ?? "Selesaikan penjualan";
  receiptPhoneRow.hidden = !order.phone;
  document.querySelector("#receipt-warranty-preview").hidden = !product.warrantyMonths;
  document.querySelector("#receipt-warranty-preview-serial").textContent = counterRun.warranty?.receiptSerial ?? "";
  document.querySelector("#receipt-phone").textContent = formatDestination(phone);
  document.querySelector("#receipt-product").textContent = product.name;
  document.querySelector("#receipt-price").textContent = rupiah(product.price);
  document.querySelector("#receipt-tender").textContent = rupiah(order.tender);
  paymentForm.reset();
  setCounterStage("payment");
  changeField.focus();
}

editOrder.addEventListener("click", () => {
  counterRun.draft = null;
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
  (currentOrder().agentPhone ? document.querySelector("#agent-review-title") : currentOrder().phone ? phoneField : productShelf).focus();
});

paymentForm.addEventListener("submit", event => {
  event.preventDefault();
  if (counterRun.stage !== "payment" || customerMoment !== "standing") return;
  const order = currentOrder();
  const product = counterRun.draft;
  const change = changeField.value.trim().replace(/[.\s]/g, "");
  if (!/^\d+$/.test(change) || Number(change) !== order.tender - product.price) {
    rejectCounterInput(changeField, `Kembaliannya belum pas. Kurangi uang ${order.name} dengan harga jual.`);
    return;
  }
  if (!canSell(product)) return;

  const physical = product.stock !== undefined;
  const profit = product.price - product.cost;
  counterRun.cash += product.price;
  if (physical) counterRun.stock[product.id]--;
  else counterRun.float -= product.cost;
  const receipt = { customer: order.id, price: product.price, profit };
  if (product.warrantyMonths) {
    receipt.serial = counterRun.warranty.receiptSerial;
    receipt.warrantyMonths = product.warrantyMonths;
    document.querySelector("#receipt-warranty-product").textContent = product.name;
    document.querySelector("#receipt-warranty-serial").textContent = receipt.serial;
    document.querySelector("#receipt-warranty-period").textContent = `${receipt.warrantyMonths} bulan`;
  }
  counterRun.receipts.push(receipt);
  document.querySelector("#receipt-warranty").hidden = !receipt.serial;
  counterRun.draft = null;
  document.querySelector("#receipt-message").textContent = {
    pulsa: "Pulsa berhasil dikirim.",
    data: "Paket data berhasil dikirim.",
    aksesori: "Aksesori terjual.",
  }[product.category];
  if (receipt.serial) document.querySelector("#receipt-message").textContent = "Power bank terjual.";
  document.querySelector("#receipt-cash-change").textContent = "+" + rupiah(product.price);
  document.querySelector("#receipt-cost-label").textContent = physical ? "Stok terpakai" : "Saldo agen terpakai";
  document.querySelector("#receipt-cost").textContent = physical ? "−1 unit" : "−" + rupiah(product.cost);
  document.querySelector("#receipt-profit").textContent = rupiah(profit);
  customerLine.textContent = `“${order.thanks}”`;
  setCounterStage("success");
  setCustomerMoment("thanking");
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
  if (counterRun.index < orders.length - 1) {
    counterRun.index++;
    prepareCustomer();
    admitCustomer();
  } else {
    showShiftSummary();
  }
  counterStep.focus();
});

function showShiftSummary() {
  const { receipts, stock } = counterRun;
  const revenue = receipts.reduce((total, receipt) => total + receipt.price, 0);
  const profit = receipts.reduce((total, receipt) => total + receipt.profit, 0);
  fillCounterSummary("#counter-totals", [
    ["Transaksi", `${receipts.length} / ${orders.length}`],
    ["Omzet", rupiah(revenue)],
    ["Laba", rupiah(profit)],
  ]);
  const stockRows = products.filter(product => product.stock !== undefined)
    .map(product => [product.name, `${stock[product.id]} unit`]);
  if (counterRun.warranty?.index) stockRows.push(["Power bank dipisahkan", `${counterRun.warranty.index} unit`]);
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
