const shelfStock = [
  { id: "usb-c", name: "Kabel USB-C", cost: 13500, price: 22000, stock: 1, cable: true },
  { id: "micro-usb", name: "Kabel Micro-USB", cost: 9500, price: 16000, stock: 2, cable: true },
  { id: "voucher-aplikasi", name: "Voucher aplikasi", cost: 48500, price: 52000, stock: 1, nominal: 50000 },
  { id: "voucher-gim", name: "Voucher gim", cost: 18500, price: 22000, stock: 1, nominal: 20000 },
  { id: "voucher-internet", name: "Voucher internet", cost: 12500, price: 17000, stock: 1, nominal: 15000 },
  { id: "charger-usb-a", name: "Charger USB-A", cost: 22500, price: 32000, stock: 1 },
  { id: "charger-usb-c", name: "Charger USB-C", cost: 32000, price: 45000, stock: 1 },
  { id: "adaptor-otg", name: "Adaptor OTG", cost: 8000, price: 14000, stock: 1 },
  { id: "tempered-glass", name: "Tempered glass", cost: 9000, price: 18000, stock: 1 },
  { id: "casing", name: "Casing HP", cost: 17500, price: 26000, stock: 1 },
  { id: "earphone-kabel", name: "Earphone kabel", cost: 27000, price: 40000, stock: 1 },
  { id: "dudukan-hp", name: "Dudukan HP", cost: 20000, price: 32000, stock: 1, glass: true },
  { id: "earbuds-tws", name: "Earbuds TWS", cost: 69500, price: 99000, stock: 1, glass: true },
  { id: "power-bank", name: "Power bank 10.000 mAh", cost: 74000, price: 95000, stock: 3, glass: true, warrantyMonths: 6 },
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
const basket = document.querySelector("#open-stock-basket");
const basketTray = document.querySelector("#stock-basket-tray");
const basketPeek = document.querySelector("#basket-peek");
const heldArt = document.querySelector("#shelf-held");
const rackColumns = [23, 32, 41, 50, 59, 68, 77];
const shelfSlots = [
  ...[21, 40].flatMap(y => rackColumns.map(x => ({ x, y, glass: false }))),
  ...[[87, 48.5], [94, 48.5], [87, 58.7], [94, 58.7]].map(([x, y]) => ({ x, y, glass: true })),
];
const shelfButtons = [];
const basketButtons = new Map();

function productImage(id) {
  return shelfAssets.querySelector(`[data-rack="${id}"]`).cloneNode();
}

function initialDisplays(stock) {
  const wall = shelfStock.filter(product => !product.glass);
  const cabinet = shelfStock.filter(product => product.glass);
  const defaults = [...wall, ...Array(shelfSlots.length - wall.length - cabinet.length - 1).fill(null), ...cabinet, null];
  return shelfSlots.map((_, index) => {
    const id = defaults[index]?.id;
    return id && stock[id] ? { id, quantity: stock[id] } : null;
  });
}

function restoreDisplays(saved, stock) {
  if (!Array.isArray(saved) || saved.length !== shelfSlots.length) return initialDisplays(stock);
  const counts = { ...stock };
  for (const [index, stack] of saved.entries()) {
    if (stack === null) continue;
    const product = shelfStock.find(item => item.id === stack?.id);
    if (!product || Boolean(product.glass) !== shelfSlots[index].glass ||
        !Number.isInteger(stack.quantity) || stack.quantity < 1 || stack.quantity > counts[stack.id]) {
      return initialDisplays(stock);
    }
    counts[stack.id] -= stack.quantity;
  }
  return saved;
}

function setupShelf() {
  for (const product of shelfStock) {
    supplierProduct.add(new Option(product.name, product.id));
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.basketProduct = product.id;
    const pile = document.createElement("span");
    pile.className = "shelf-pile";
    button.append(pile);
    basketTray.append(button);
    basketButtons.set(product.id, button);
  }
  for (const [index, { x, y, glass }] of shelfSlots.entries()) {
    const button = document.createElement("button");
    button.className = glass ? "shelf-spot glass-spot" : "shelf-spot";
    button.type = "button";
    button.dataset.slotIndex = index;
    button.style.left = `${x}%`;
    button.style.top = `${y}%`;
    if (!glass) button.append(shelfAssets.querySelector("[data-shelf-hook]").cloneNode());
    const pile = document.createElement("span");
    pile.className = "shelf-pile";
    button.append(pile);
    shelfGroups.append(button);
    shelfButtons.push({ button, pile });
  }
}

function shelfEditable() {
  const { stage, toolOpen } = counterRun;
  return ["success", "summary"].includes(stage) || (!toolOpen && ["order", "warranty"].includes(stage));
}

function stockInBasket() {
  const available = { ...counterRun.stock };
  for (const stack of counterRun.displays) {
    if (stack) available[stack.id] -= stack.quantity;
  }
  return available;
}

function renderPile(pile, id, quantity) {
  const key = `${id ?? ""}:${quantity}`;
  if (pile.dataset.contents === key) return;
  pile.dataset.contents = key;
  pile.replaceChildren();
  if (!quantity) return;
  // Keep deep stacks within the same hook and retain a visible edge for each front layer.
  const layers = Math.min(quantity, 7);
  const spacing = Math.min(6, 24 / Math.max(layers - 1, 1));
  for (let layer = layers - 1; layer >= 0; layer--) {
    const image = productImage(id);
    image.style.translate = `${layer * spacing}% ${-layer * spacing / 2}%`;
    pile.append(image);
  }
}

function updateShelf() {
  const { picked, cash, displays } = counterRun;
  shelfCash.textContent = rupiah(cash);
  const editable = shelfEditable();
  const held = Boolean(picked && editable);
  shelfView.dataset.holding = String(held);
  const heldProduct = held ? shelfStock.find(item => item.id === picked.id) : null;
  heldArt.hidden = !held;
  if (held && heldArt.dataset.product !== picked.id) {
    heldArt.dataset.product = picked.id;
    heldArt.replaceChildren(productImage(picked.id));
  }
  for (const [index, { button, pile }] of shelfButtons.entries()) {
    const stack = displays[index];
    const quantity = (stack?.quantity ?? 0) - Number(picked?.slot === index);
    const name = stack ? shelfStock.find(item => item.id === stack.id).name : "";
    button.dataset.sku = stack?.id ?? "";
    button.dataset.count = String(quantity);
    button.dataset.accepts = String(Boolean(heldProduct) && Boolean(heldProduct.glass) === shelfSlots[index].glass &&
      (!stack || stack.id === heldProduct.id));
    button.setAttribute("aria-label", quantity ? `${name}, ${quantity} unit` : `Tempat kosong ${index + 1}`);
    renderPile(pile, stack?.id, quantity);
  }
  const available = stockInBasket();
  const first = shelfStock.find(item => available[item.id] > 0);
  const peek = first?.id ?? "";
  if (basketPeek.dataset.product !== peek) {
    basketPeek.dataset.product = peek;
    basketPeek.replaceChildren(...(first ? [productImage(first.id)] : []));
  }
  for (const product of shelfStock) {
    const button = basketButtons.get(product.id);
    const quantity = available[product.id] - Number(picked?.slot === null && picked.id === product.id);
    button.hidden = quantity === 0;
    button.setAttribute("aria-label", `Ambil ${product.name} dari keranjang, ${quantity} unit`);
    renderPile(button.firstElementChild, product.id, quantity);
  }
  carryButton.hidden = !held || picked.slot === null || !["order", "warranty"].includes(counterRun.stage);
  returnItem.hidden = !held;
  carryButton.disabled = customerMoment !== "standing";
  shelfStatus.textContent = "";
}

function removeDisplayedUnit(index) {
  const stack = counterRun.displays[index];
  if (stack.quantity === 1) counterRun.displays[index] = null;
  else stack.quantity--;
}

function consumeHeldStock(productId) {
  removeDisplayedUnit(counterRun.picked.slot);
  counterRun.stock[productId]--;
  counterRun.picked = null;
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
  const { slot, id } = counterRun.picked;
  counterRun.picked = null;
  updateShelf();
  (slot === null ? basketButtons.get(id) : shelfButtons[slot].button).focus();
});
document.querySelector("#leave-from-shelf").addEventListener("click", () => leaveCounter());
basket.addEventListener("click", () => {
  const { picked } = counterRun;
  if (picked && shelfEditable()) {
    if (picked.slot !== null) removeDisplayedUnit(picked.slot);
    counterRun.picked = null;
    updateShelf();
    saveShift();
    shelfStatus.textContent = "Barang disimpan di keranjang.";
    return;
  }
  basketTray.hidden = !basketTray.hidden;
  basket.setAttribute("aria-expanded", String(!basketTray.hidden));
});
basketTray.addEventListener("click", event => {
  const button = event.target.closest("[data-basket-product]");
  if (!button || button.hidden || !shelfEditable()) return;
  if (counterRun.picked) {
    shelfStatus.textContent = "Letakkan barang yang sedang dipegang dahulu.";
    return;
  }
  counterRun.picked = { id: button.dataset.basketProduct, slot: null };
  basketTray.hidden = true;
  basket.setAttribute("aria-expanded", "false");
  updateShelf();
});
shelfGroups.addEventListener("click", event => {
  const button = event.target.closest("[data-slot-index]");
  if (!button || !shelfEditable()) return;
  const index = Number(button.dataset.slotIndex);
  const { picked, displays } = counterRun;
  const target = displays[index];
  if (!picked) {
    if (!target) return;
    counterRun.picked = { id: target.id, slot: index };
    updateShelf();
    return;
  }
  if (picked.slot === index) {
    counterRun.picked = null;
    updateShelf();
    return;
  }
  const product = shelfStock.find(item => item.id === picked.id);
  if (Boolean(product.glass) !== shelfSlots[index].glass || (target && target.id !== picked.id)) {
    shelfStatus.textContent = "Pilih tempat kosong yang sesuai atau tumpukan dengan produk yang sama.";
    return;
  }
  if (picked.slot !== null) removeDisplayedUnit(picked.slot);
  displays[index] = { id: picked.id, quantity: (target?.quantity ?? 0) + 1 };
  counterRun.picked = null;
  updateShelf();
  saveShift();
});

function renderSupplier() {
  const product = shelfStock.find(item => item.id === supplierProduct.value);
  const count = counterRun.stock[product.id];
  document.querySelector("#supplier-cash").textContent = `Kas ${rupiah(counterRun.cash)}`;
  document.querySelector("#supplier-price").textContent =
    `${rupiah(product.cost)} per unit · Stok ${count}`;
  buyStock.disabled = counterRun.cash < product.cost;
  document.querySelector("#supplier-status").textContent = buyStock.disabled ? "Kas belum cukup." : "";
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
  document.querySelector("#supplier-status").textContent = `Satu ${product.name} sudah masuk keranjang.`;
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
