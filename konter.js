const counterScreen = document.querySelector("#counter-screen");
const orderForm = document.querySelector("#pulse-order");
const paymentForm = document.querySelector("#pulse-payment");
const successPanel = document.querySelector("#pulse-success");
const phoneField = document.querySelector("#pulse-phone");
const nominalField = document.querySelector("#pulse-nominal");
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
const naraOrder = { phone: "081200002416", nominal: 10000, tender: 20000 };
const products = [
  { nominal: 5000, cost: 4800, price: 6500 },
  { nominal: 10000, cost: 9800, price: 12000 },
  { nominal: 20000, cost: 19600, price: 22000 },
];
const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const rupiah = amount => `Rp${rupiahFormatter.format(amount)}`;
const initialCustomerLine = customerLine.textContent;
let counterRun;
let customerMoment;
let motionVersion = 0;
let motionFrame;
let departureTimer;

const placeholder = new Option("Pilih nominal", "");
nominalField.append(placeholder, ...products.map(product => new Option(rupiah(product.nominal), product.nominal)));

function updateBalances() {
  document.querySelector("#counter-cash").textContent = rupiah(counterRun.cash);
  document.querySelector("#counter-float").textContent = rupiah(counterRun.float);
}

function renderCounterStage() {
  const { stage } = counterRun;
  orderForm.hidden = stage !== "order" || customerMoment !== "standing";
  paymentForm.hidden = stage !== "payment" || customerMoment !== "standing";
  successPanel.hidden = stage !== "success";
  counterStep.querySelector("span").textContent = {
    order: customerMoment === "standing" ? "Isi pulsa" : "Menunggu pelanggan",
    payment: "Pembayaran",
    success: "Transaksi selesai",
  }[stage];
  const icon = stage === "order" ? (customerMoment === "standing" ? "pulsa" : "waktu") : "struk";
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

naraProfile.addEventListener("click", () => {
  const served = counterRun.stage === "success";
  populateMeter("#nara-affinity", "hati", served ? .5 : 0);
  populateMeter("#nara-impression", "bintang", served ? 1 : 0);
  document.querySelector("#nara-mood").replaceChildren(
    characterIcon(served ? "suasana-senang" : "suasana-netral"), served ? "Senang" : "Netral",
  );
  document.querySelector("#nara-trust").replaceChildren(
    characterIcon(served ? "kepercayaan-penuh" : "kepercayaan-kosong"), served ? "Mulai percaya" : "Belum terbentuk",
  );
  naraDialog.showModal();
});

function setCounterStage(stage) {
  counterRun.stage = stage;
  renderCounterStage();
  feedback.textContent = "";
  for (const input of [phoneField, nominalField, changeField]) input.removeAttribute("aria-invalid");
}

function setCustomerMoment(moment) {
  customerMoment = moment;
  counterScreen.dataset.customer = moment;
  const speaking = moment === "standing" || moment === "thanking";
  naraProfile.hidden = moment === "pending" || moment === "arriving";
  customerMessage.hidden = !speaking;
  customerActor.hidden = moment === "pending" || moment === "gone";
  customerIdle.hidden = !speaking;
  customerWalk.hidden = speaking || customerActor.hidden;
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
  const ready = await naraWalkReady;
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
    customerActor.style.transform = `translateX(${arriving ? travel - distance : -travel}px)`;
    const frame = Math.floor(travel * 4 / strideDistance) % 4;
    if (frame !== previousFrame) drawCustomerStride(direction, frame);
    previousFrame = frame;
    motionFrame = requestAnimationFrame(advance);
  }
  motionFrame = requestAnimationFrame(advance);
}

function resetCounter() {
  cancelCustomerMotion();
  counterRun = { cash: 50000, float: 100000, stage: "order", draft: null };
  orderForm.reset();
  paymentForm.reset();
  document.querySelector("#pulse-price").textContent = "—";
  customerLine.textContent = initialCustomerLine;
  setCustomerMoment("pending");
  setCounterStage("order");
  updateBalances();
}
resetCounter();
startButton.addEventListener("click", resetCounter);

function openCounter() {
  if (!playing || walkingPaused || gameScreen.hidden || counterEntry.hidden) return;
  pauseSideWalk(true);
  gameScreen.hidden = true;
  counterScreen.hidden = false;
  counterHeading.focus();
  if (customerMoment === "pending") {
    // Make the portrait measurable while it is positioned off screen.
    customerActor.style.transform = "translateX(-150vw)";
    customerActor.hidden = false;
    walkCustomer("arriving");
  }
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

function selectedProduct() {
  return products.find(product => product.nominal === Number(nominalField.value));
}

nominalField.addEventListener("change", () => {
  const product = selectedProduct();
  document.querySelector("#pulse-price").textContent = product ? rupiah(product.price) : "—";
});
for (const input of [phoneField, nominalField, changeField]) {
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    feedback.textContent = "";
  });
}

orderForm.addEventListener("submit", event => {
  event.preventDefault();
  if (counterRun.stage !== "order" || customerMoment !== "standing") return;
  const phone = phoneField.value.trim().replace(/[\s-]/g, "");
  if (phone !== naraOrder.phone) {
    rejectCounterInput(phoneField, "Nomor tujuan belum cocok. Cek lagi nomor yang disebut Nara.");
    return;
  }
  const product = selectedProduct();
  if (product?.nominal !== naraOrder.nominal) {
    rejectCounterInput(nominalField, "Pilih nominal sesuai permintaan Nara.");
    return;
  }
  if (product.cost > counterRun.float || product.price > naraOrder.tender) {
    feedback.textContent = "Saldo agen atau uang pelanggan belum cukup untuk transaksi ini.";
    return;
  }
  counterRun.draft = { phone, product };
  document.querySelector("#receipt-phone").textContent = phone.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");
  document.querySelector("#receipt-nominal").textContent = rupiah(product.nominal);
  document.querySelector("#receipt-price").textContent = rupiah(product.price);
  document.querySelector("#receipt-tender").textContent = rupiah(naraOrder.tender);
  paymentForm.reset();
  setCounterStage("payment");
  changeField.focus();
});

document.querySelector("#pulse-edit").addEventListener("click", () => {
  counterRun.draft = null;
  setCounterStage("order");
  phoneField.focus();
});

paymentForm.addEventListener("submit", event => {
  event.preventDefault();
  if (counterRun.stage !== "payment") return;
  const { product } = counterRun.draft;
  const change = changeField.value.trim().replace(/[.\s]/g, "");
  if (!/^\d+$/.test(change) || Number(change) !== naraOrder.tender - product.price) {
    rejectCounterInput(changeField, "Kembaliannya belum pas. Kurangi uang Nara dengan harga jual.");
    return;
  }
  if (product.cost > counterRun.float) {
    feedback.textContent = "Saldo agen belum cukup untuk mengirim pulsa.";
    return;
  }

  counterRun.cash += product.price;
  counterRun.float -= product.cost;
  counterRun.draft = null;
  document.querySelector("#receipt-cash-change").textContent = "+" + rupiah(product.price);
  document.querySelector("#receipt-float-change").textContent = "−" + rupiah(product.cost);
  document.querySelector("#receipt-profit").textContent = rupiah(product.price - product.cost);
  customerLine.textContent = "“Makasih, pulsanya sudah masuk! Nanti sore aku pasang lampion di lapangan.”";
  setCustomerMoment("thanking");
  setCounterStage("success");
  updateBalances();
  feedback.textContent = "Transaksi tercatat.";
  leaveCounterButton.focus();
  departureTimer = setTimeout(() => walkCustomer("leaving"), 2400);
});
