const shelfStock = [
  { id: "usb-c", name: "Kabel USB-C", cost: 13500, price: 22000, stock: 1, capacity: 3, cable: true },
  { id: "micro-usb", name: "Kabel Micro-USB", cost: 9500, price: 16000, stock: 2, capacity: 3, cable: true },
  { id: "voucher-aplikasi", name: "Voucher aplikasi", cost: 48500, price: 52000, stock: 1, capacity: 2, nominal: 50000 },
  { id: "voucher-gim", name: "Voucher gim", cost: 18500, price: 22000, stock: 1, capacity: 2, nominal: 20000 },
  { id: "voucher-internet", name: "Voucher internet", cost: 12500, price: 17000, stock: 1, capacity: 2, nominal: 15000 },
  { id: "charger-usb-a", name: "Charger USB-A", cost: 22500, price: 32000, stock: 1, capacity: 2 },
  { id: "charger-usb-c", name: "Charger USB-C", cost: 32000, price: 45000, stock: 1, capacity: 2 },
  { id: "adaptor-otg", name: "Adaptor OTG", cost: 8000, price: 14000, stock: 1, capacity: 2 },
  { id: "tempered-glass", name: "Tempered glass", cost: 9000, price: 18000, stock: 1, capacity: 2 },
  { id: "casing", name: "Casing HP", cost: 17500, price: 26000, stock: 1, capacity: 2 },
  { id: "earphone-kabel", name: "Earphone kabel", cost: 27000, price: 40000, stock: 1, capacity: 2 },
  { id: "dudukan-hp", name: "Dudukan HP", cost: 20000, price: 32000, stock: 1, capacity: 2, glass: true },
  { id: "earbuds-tws", name: "Earbuds TWS", cost: 69500, price: 99000, stock: 1, capacity: 2, glass: true },
  { id: "power-bank", name: "Power bank 10.000 mAh", cost: 74000, price: 95000, stock: 3, capacity: 3, glass: true, warrantyMonths: 6 },
];

const counterFront = document.querySelector(".counter-view");
const shelfView = document.querySelector("#counter-shelf");
const shelfScene = document.querySelector("#shelf-scene");
const shelfGroups = document.querySelector("#shelf-groups");
const shelfStatus = document.querySelector("#shelf-status");
const shelfCash = document.querySelector("#shelf-cash");
const openShelfButton = document.querySelector("#open-counter-shelf");
const closeShelfButton = document.querySelector("#close-counter-shelf");
const carryButton = document.querySelector("#sell-shelf-item");
const returnItem = document.querySelector("#return-shelf-item");
const supplier = document.querySelector("#supplier");
const supplierProduct = document.querySelector("#supplier-product");
const buyStock = document.querySelector("#buy-stock");
const shelfAssets = document.querySelector("#shelf-assets").content;
const shelfItems = new Map();

function placeOnShelf(element, x, y) {
  element.style.left = `${x}%`;
  element.style.top = `${y}%`;
}

function setupShelf() {
  let hooked = 0;
  let glass = 0;
  for (const product of shelfStock) {
    supplierProduct.add(new Option(product.name, product.id));
    const items = [];
    const group = document.createElement("div");
    group.className = product.glass ? "shelf-group glass-stock" : "shelf-group";
    const label = document.createElement("strong");
    label.className = "shelf-tag";
    label.textContent = product.name;
    const position = product.glass ? glass++ : hooked++;
    const glassPositions = [[87.3, 49], [94, 49], [90.6, 57.5]];
    const x = [23, 34, 45, 56, 67, 78][position % 6];
    placeOnShelf(group, ...(product.glass ? glassPositions[position] : [x, 21 + Math.floor(position / 6) * 22]));
    group.append(label);
    const row = document.createElement("div");
    row.className = "shelf-units";
    for (let unit = 0; unit < product.capacity; unit++) {
      const cell = document.createElement("span");
      cell.className = "shelf-unit";
      if (!product.glass) cell.append(shelfAssets.querySelector("[data-shelf-hook]").cloneNode());
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.sku = product.id;
      button.dataset.unit = unit;
      button.setAttribute("aria-label", `Ambil ${product.name}, unit ${unit + 1}`);
      button.append(shelfAssets.querySelector(`[data-rack="${product.id}"]`).cloneNode());
      if (product.nominal) {
        const nominal = document.createElement("span");
        nominal.className = "shelf-nominal";
        nominal.textContent = rupiah(product.nominal);
        button.append(nominal);
      }
      cell.append(button);
      row.append(cell);
      items.push(button);
    }
    group.append(row);
    shelfGroups.append(group);
    shelfItems.set(product.id, items);
  }
}

function updateShelf() {
  const { stock, picked, cash } = counterRun;
  shelfCash.textContent = rupiah(cash);
  for (const [id, units] of shelfItems) {
    const reserved = picked?.id === id ? Math.min(picked.unit, stock[id] - 1) : -1;
    for (const [index, button] of units.entries()) {
      button.hidden = index >= stock[id] || index === reserved;
    }
  }
  carryButton.hidden = !picked || (counterRun.stage !== "order" && counterRun.stage !== "warranty") || counterRun.toolOpen;
  returnItem.hidden = carryButton.hidden;
  carryButton.disabled = customerMoment !== "standing";
  shelfStatus.textContent = picked ? `${shelfStock.find(item => item.id === picked.id).name} sedang dipegang.` :
    "Pilih kemasan di rak atau barang di etalase.";
}

function showShelfFace(show, carry = false, focus = true) {
  if (!show && carry && !carryButton.hidden && !deliverShelfItem()) return;
  counterFront.hidden = show;
  shelfView.hidden = !show;
  if (show) {
    updateShelf();
    if (focus) closeShelfButton.focus();
  } else if (focus) {
    const nextFocus = { inspection: inspectionPackageFlip, warranty: counterStep, checkout: counterStep }[counterRun.stage];
    (nextFocus?.offsetParent ? nextFocus : openShelfButton).focus();
  }
}

openShelfButton.addEventListener("click", () => showShelfFace(true));
closeShelfButton.addEventListener("click", () => showShelfFace(false));
carryButton.addEventListener("click", () => showShelfFace(false, true));
returnItem.addEventListener("click", () => {
  const { id, unit } = counterRun.picked;
  counterRun.picked = null;
  updateShelf();
  shelfItems.get(id)[unit].focus();
});
document.querySelector("#leave-from-shelf").addEventListener("click", () => leaveCounter());
shelfGroups.addEventListener("click", event => {
  const button = event.target.closest("[data-sku]");
  if (!button) return;
  const { stage, toolOpen } = counterRun;
  const id = button.dataset.sku;
  if (!["order", "warranty"].includes(stage) || toolOpen) {
    shelfStatus.textContent = "Selesaikan langkah di etalase depan.";
    return;
  }
  if (counterRun.picked) {
    shelfStatus.textContent = "Kembalikan barang yang sedang dipegang sebelum mengambil yang lain.";
    return;
  }
  counterRun.picked = { id, unit: Number(button.dataset.unit) };
  updateShelf();
  carryButton.focus({ preventScroll: true });
});

function renderSupplier() {
  const product = shelfStock.find(item => item.id === supplierProduct.value);
  const count = counterRun.stock[product.id];
  document.querySelector("#supplier-cash").textContent = `Kas ${rupiah(counterRun.cash)}`;
  document.querySelector("#supplier-price").textContent =
    `${rupiah(product.cost)} per unit · Stok ${count} dari ${product.capacity}`;
  buyStock.disabled = count >= product.capacity || counterRun.cash < product.cost;
  document.querySelector("#supplier-status").textContent = count >= product.capacity ? "Tempat pajang penuh." :
    counterRun.cash < product.cost ? "Kas belum cukup." : "";
}

document.querySelector("#open-supplier").addEventListener("click", () => {
  renderSupplier();
  supplier.showModal();
});
supplierProduct.addEventListener("change", renderSupplier);
buyStock.addEventListener("click", () => {
  if (!supplier.open || buyStock.disabled) return;
  const product = shelfStock.find(item => item.id === supplierProduct.value);
  counterRun.cash -= product.cost;
  counterRun.stock[product.id]++;
  counterRun.restockSpent += product.cost;
  updateBalances();
  updateShelf();
  saveShift();
  renderSupplier();
  document.querySelector("#supplier-status").textContent = `Satu ${product.name} sudah masuk rak.`;
  if (counterRun.stage === "summary") showShiftSummary();
});

function shelfSwipe(surface, direction, action) {
  let start;
  surface.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) {
      start = null;
      return;
    }
    const point = event.touches[0];
    start = { x: point.clientX, y: point.clientY };
  }, { passive: true });
  surface.addEventListener("touchcancel", () => { start = null; });
  surface.addEventListener("touchend", event => {
    if (!start) return;
    const point = event.changedTouches[0];
    const horizontal = (point.clientX - start.x) * direction;
    if (horizontal > 50 && horizontal > Math.abs(point.clientY - start.y) * 1.5) action();
    start = null;
  }, { passive: true });
}
shelfSwipe(document.querySelector(".counter-scene"), 1, () => showShelfFace(true));
shelfSwipe(document.querySelector(".shelf-header"), -1, () => showShelfFace(false));

window.addEventListener("keydown", event => {
  if (counterScreen.hidden || document.querySelector("dialog[open]") ||
      event.target.matches("input,select,textarea") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight" && shelfView.hidden) {
    event.preventDefault();
    showShelfFace(true);
  } else if (event.key === "ArrowLeft" && !shelfView.hidden) {
    event.preventDefault();
    showShelfFace(false);
  }
});
