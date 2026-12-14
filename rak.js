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
const shelfScroller = document.querySelector(".shelf-scroll");
const shelfPan = document.querySelector("#shelf-pan");
const shelfPanButtons = [...shelfPan.querySelectorAll("[data-pan]")];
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
const stockCheck = document.querySelector("#stock-check");
const stockCheckStatus = document.querySelector("#stock-check-status");
const stockCheckList = document.querySelector("#stock-check-list");
const stockCheckBuy = document.querySelector("#stock-check-buy");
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
let shelfDrag = null;
let suppressShelfClick = false;

function productImage(id) {
  const image = shelfAssets.querySelector(`[data-rack="${id}"]`).cloneNode();
  image.draggable = false;
  return image;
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

function spotAcceptsProduct(index, product) {
  const stack = counterRun.displays[index];
  return Boolean(product.glass) === shelfSlots[index].glass && (!stack || stack.id === product.id);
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
  const reserved = reservedSlot();
  for (const [index, { button, pile }] of shelfButtons.entries()) {
    const stack = displays[index];
    const quantity = (stack?.quantity ?? 0) - Number(picked?.slot === index);
    const name = stack ? shelfStock.find(item => item.id === stack.id).name : "";
    button.dataset.sku = stack?.id ?? "";
    button.dataset.count = String(quantity);
    button.dataset.accepts = String(Boolean(heldProduct) && spotAcceptsProduct(index, heldProduct));
    button.setAttribute("aria-label", quantity ? `${name}, ${quantity} unit` : `Tempat kosong ${index + 1}`);
    if (index === reserved && quantity) {
      button.dataset.booking = pickupLabel(promisedOrder());
      button.setAttribute("aria-label", `${name}, ${quantity} unit, titipan ${button.dataset.booking}`);
    } else delete button.dataset.booking;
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
  if (!show && shelfDrag) finishShelfDrag(null, true);
  if (!show && carry && !carryButton.hidden && !deliverShelfItem()) return;
  counterFront.hidden = show;
  shelfView.hidden = !show;
  if (show) {
    updateShelf();
    updateShelfPan();
    if (focus) closeShelfButton.focus();
  } else if (focus) {
    const nextFocus = { inspection: inspectionPackageFlip, warranty: counterStep, checkout: counterStep }[counterRun.stage];
    (nextFocus?.offsetParent ? nextFocus : openShelfButton).focus();
  }
}

function updateShelfPan() {
  const maxScroll = shelfScroller.scrollWidth - shelfScroller.clientWidth;
  shelfPan.hidden = maxScroll <= 1;
  shelfPanButtons[0].disabled = shelfScroller.scrollLeft <= 1;
  shelfPanButtons[1].disabled = shelfScroller.scrollLeft >= maxScroll - 1;
}

shelfScroller.addEventListener("scroll", updateShelfPan, { passive: true });
new ResizeObserver(updateShelfPan).observe(shelfScroller);
for (const button of shelfPanButtons) {
  button.addEventListener("click", () => {
    shelfScroller.scrollBy({
      left: Number(button.dataset.pan) * shelfScroller.clientWidth * .72,
      behavior: "auto",
    });
  });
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
    putHeldInBasket();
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
  if (counterRun.picked) {
    if (!placeHeldOnShelf(index)) {
      shelfStatus.textContent = "Pilih tempat kosong yang sesuai atau tumpukan dengan produk yang sama.";
    }
    return;
  }
  const target = counterRun.displays[index];
  if (!target) return;
  counterRun.picked = { id: target.id, slot: index };
  updateShelf();
});

function placeHeldOnShelf(index) {
  const { picked, displays } = counterRun;
  const product = shelfStock.find(item => item.id === picked.id);
  if (!spotAcceptsProduct(index, product)) return false;
  if (picked.slot !== index) {
    if (picked.slot !== null) removeDisplayedUnit(picked.slot);
    const quantity = (displays[index]?.quantity ?? 0) + 1;
    displays[index] = { id: picked.id, quantity };
    if (counterRun.thirdDay && !counterRun.thirdDay.stockReady) finishStockPreparation();
    saveShift();
  }
  counterRun.picked = null;
  updateShelf();
  return true;
}

function putHeldInBasket() {
  if (lastReservedUnit(counterRun.picked.id)) {
    counterRun.picked = null;
    updateShelf();
    shelfStatus.textContent = `Sisakan satu di kait untuk ${promisedOrder().name}.`;
    return;
  }
  if (counterRun.picked.slot !== null) removeDisplayedUnit(counterRun.picked.slot);
  counterRun.picked = null;
  updateShelf();
  saveShift();
  shelfStatus.textContent = "Barang disimpan di keranjang.";
}

function dragShelfSource(target) {
  const fromBasket = target.closest("[data-basket-product]");
  if (fromBasket && !fromBasket.hidden) return { id: fromBasket.dataset.basketProduct, slot: null };
  const fromShelf = target.closest("[data-slot-index]");
  if (!fromShelf) return null;
  const slot = Number(fromShelf.dataset.slotIndex);
  const stack = counterRun.displays[slot];
  return stack ? { id: stack.id, slot } : null;
}

function shelfDropTarget(x, y) {
  const button = document.elementFromPoint(x, y)?.closest("[data-slot-index],#open-stock-basket");
  return button && shelfView.contains(button) ? button : null;
}

function trackShelfDrag() {
  const drag = shelfDrag;
  if (!drag?.ghost) return;
  const bounds = shelfScroller.getBoundingClientRect();
  if (drag.y >= bounds.top && drag.y <= bounds.bottom) {
    const edge = 48;
    if (drag.x >= bounds.left && drag.x < bounds.left + edge) {
      shelfScroller.scrollLeft -= (bounds.left + edge - drag.x) / 4;
    } else if (drag.x <= bounds.right && drag.x > bounds.right - edge) {
      shelfScroller.scrollLeft += (drag.x - bounds.right + edge) / 4;
    }
  }
  const target = shelfDropTarget(drag.x, drag.y);
  if (drag.target !== target) {
    drag.target?.removeAttribute("data-drag-over");
    drag.target = target;
    if (target) target.dataset.dragOver = target === basket || target.dataset.accepts === "true" ? "valid" : "invalid";
  }
  drag.frame = requestAnimationFrame(trackShelfDrag);
}

function shelfGhostPosition(x, y) {
  return `translate(${x}px, ${y}px) translate(-50%, -50%)`;
}

shelfView.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || shelfDrag) return;
  suppressShelfClick = false;
  if (!shelfEditable() || counterRun.picked) return;
  const item = dragShelfSource(event.target);
  if (!item) return;
  shelfDrag = {
    pointerId: event.pointerId, item,
    startX: event.clientX, startY: event.clientY,
  };
});

shelfView.addEventListener("pointermove", event => {
  const drag = shelfDrag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 7) return;
    shelfView.setPointerCapture(event.pointerId);
    suppressShelfClick = true;
    shelfView.dataset.dragging = "true";
    counterRun.picked = drag.item;
    drag.ghost = productImage(drag.item.id);
    drag.ghost.className = "shelf-drag-ghost";
    shelfView.append(drag.ghost);
    updateShelf();
    drag.frame = requestAnimationFrame(trackShelfDrag);
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
  drag.ghost.style.transform = shelfGhostPosition(drag.x, drag.y);
});

function finishShelfDrag(event, cancelled = false) {
  const drag = shelfDrag;
  if (!drag || (event && event.pointerId !== drag.pointerId)) return;
  shelfDrag = null;
  if (!drag.ghost) return;
  // On phones, restoring the action buttons can shift the shelf below the pointer.
  const target = cancelled || !shelfEditable() ? null : shelfDropTarget(event.clientX, event.clientY);
  cancelAnimationFrame(drag.frame);
  drag.target?.removeAttribute("data-drag-over");
  delete shelfView.dataset.dragging;
  if (shelfView.hasPointerCapture(drag.pointerId)) shelfView.releasePointerCapture(drag.pointerId);

  if (target === basket) {
    putHeldInBasket();
    drag.ghost.remove();
    return;
  }
  if (target && placeHeldOnShelf(Number(target.dataset.slotIndex))) {
    drag.ghost.remove();
    return;
  }

  counterRun.picked = null;
  updateShelf();
  if (!cancelled) shelfStatus.textContent = "Paket kembali ke tempat semula.";
  const origin = drag.item.slot === null ? basketButtons.get(drag.item.id) : shelfButtons[drag.item.slot].button;
  const bounds = origin.getBoundingClientRect();
  if (motionPreference.matches || !bounds.width || !bounds.height) {
    drag.ghost.remove();
    return;
  }
  drag.ghost.animate(
    [{ transform: drag.ghost.style.transform }, { transform: shelfGhostPosition(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2), opacity: 0 }],
    { duration: 160, easing: "ease-out" },
  ).finished.then(() => drag.ghost.remove(), () => drag.ghost.remove());
}

window.addEventListener("pointerup", event => finishShelfDrag(event));
window.addEventListener("pointercancel", event => finishShelfDrag(event, true));
shelfView.addEventListener("lostpointercapture", event => {
  if (event.target === shelfView) finishShelfDrag(event, true);
});
window.addEventListener("blur", () => finishShelfDrag(null, true));
shelfView.addEventListener("click", event => {
  if (!suppressShelfClick || !event.detail) return;
  suppressShelfClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

function renderSupplier() {
  const product = shelfStock.find(item => item.id === supplierProduct.value);
  const count = counterRun.stock[product.id];
  document.querySelector("#supplier-cash").textContent = `Kas ${rupiah(counterRun.cash)}`;
  document.querySelector("#supplier-price").textContent =
    `${rupiah(product.cost)} per unit · Stok ${count}`;
  buyStock.disabled = counterRun.cash < product.cost;
  document.querySelector("#supplier-status").textContent = buyStock.disabled ? "Kas belum cukup." : "";
}

function openSupplier(productId) {
  if (productId) supplierProduct.value = productId;
  renderSupplier();
  supplier.showModal();
}

function soldOutProducts() {
  return shelfStock.filter(product => counterRun.stock[product.id] === 0);
}

function finishStockPreparation() {
  const { secondDay, thirdDay } = counterRun;
  if (thirdDay) {
    if (thirdDay.stockChecked && counterRun.displays.some(stack => stack?.id === "voucher-gim")) {
      thirdDay.stockReady = true;
    }
  } else if (secondDay?.emptyStock?.every(id => counterRun.stock[id] > 0)) {
    secondDay.stockReady = true;
  }
  renderCounterStage();
}

document.querySelector("#open-stock-check").addEventListener("click", () => {
  const soldOut = soldOutProducts();
  const { secondDay, thirdDay } = counterRun;
  if (thirdDay && !thirdDay.stockChecked) {
    thirdDay.stockChecked = true;
    finishStockPreparation();
    saveShift();
  } else if (secondDay?.emptyStock === null) {
    secondDay.emptyStock = soldOut.map(product => product.id);
    finishStockPreparation();
    saveShift();
  }
  const needsVoucher = thirdDay && !thirdDay.stockReady;
  const inBasket = stockInBasket();
  stockCheckStatus.textContent = needsVoucher ? (counterRun.stock["voucher-gim"] > 0
    ? "Ambil voucher gim dari keranjang dan gantung di rak."
    : "Voucher gim habis. Pesan dari pemasok untuk mengisi rak.")
    : soldOut.length
    ? `${soldOut.length} jenis barang habis. Barang baru masuk ke keranjang stok.`
    : "Semua jenis barang tersedia.";
  stockCheckBuy.hidden = soldOut.length === 0;
  stockCheckList.replaceChildren(...shelfStock.map(product => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    const quantity = document.createElement("strong");
    const count = counterRun.stock[product.id];
    name.textContent = product.name;
    quantity.textContent = count ? `${count - inBasket[product.id]} di rak · ${inBasket[product.id]} di keranjang` : "Habis";
    if (!count) row.dataset.empty = "true";
    row.append(name, quantity);
    return row;
  }));
  stockCheck.showModal();
});

stockCheckBuy.addEventListener("click", () => {
  stockCheck.close();
  const soldOut = soldOutProducts();
  const needsVoucher = counterRun.thirdDay && !counterRun.thirdDay.stockReady && counterRun.stock["voucher-gim"] === 0;
  const requested = counterRun.stage !== "summary" && soldOut.find(product => product.id === currentOrder().product);
  openSupplier(needsVoucher ? "voucher-gim" : requested?.id ?? soldOut[0]?.id);
});

document.querySelector("#open-supplier").addEventListener("click", () => openSupplier());
supplierProduct.addEventListener("change", renderSupplier);
buyStock.addEventListener("click", () => {
  if (!supplier.open || buyStock.disabled) return;
  const product = shelfStock.find(item => item.id === supplierProduct.value);
  counterRun.cash -= product.cost;
  counterRun.stock[product.id]++;
  counterRun.restockSpent += product.cost;
  updateBalances();
  updateShelf();
  if (counterRun.thirdDay ? !counterRun.thirdDay.stockReady : !counterRun.secondDay?.stockReady) {
    finishStockPreparation();
  }
  saveShift();
  renderSupplier();
  document.querySelector("#supplier-status").textContent = `Satu ${product.name} sudah masuk keranjang.`;
  if (counterRun.stage === "summary") showShiftSummary();
});

function counterSwipe(surface, axis, direction, action) {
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
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    const distance = (axis === "x" ? dx : dy) * direction;
    const crossDistance = Math.abs(axis === "x" ? dy : dx);
    if (distance > 50 && distance > crossDistance * 1.5) action();
    start = null;
  }, { passive: true });
}
counterSwipe(document.querySelector(".counter-scene"), "x", 1, () => showShelfFace(true));
counterSwipe(document.querySelector(".shelf-header"), "x", -1, () => showShelfFace(false));

window.addEventListener("keydown", event => {
  if (counterScreen.hidden || document.querySelector("dialog[open]") ||
      event.target.matches("input,select,textarea") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape" && shelfDrag?.ghost) {
    event.preventDefault();
    event.stopImmediatePropagation();
    finishShelfDrag(null, true);
  } else if (event.key === "ArrowRight" && !counterFront.hidden) {
    event.preventDefault();
    showShelfFace(true);
  } else if (event.key === "ArrowLeft" && !shelfView.hidden) {
    event.preventDefault();
    showShelfFace(false);
  }
});
