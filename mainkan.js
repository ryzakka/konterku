const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start");
const splashScreen = document.querySelector("#splash-screen");
const homeMenu = document.querySelector("#home-menu");
const saveMenu = document.querySelector("#save-menu");
const newGameMenu = document.querySelector("#new-game-menu");
const openSaves = document.querySelector("#open-saves");
const saveSlots = [...document.querySelectorAll(".save-slot")];
const loadStatus = document.querySelector("#load-status");
const pauseMenu = document.querySelector("#pause-menu");
const mapMenu = document.querySelector("#map-menu");
const mapRoutes = [...mapMenu.querySelectorAll("[data-route]")];
const routesByScene = {
  "rumah-rina": "gang", "depan-konter": "gang", "rumah-pemain": "gang", "pos-ronda": "gang",
  "jalan-besar": "besar", "mall-koridor": "besar", "mall-bioskop": "besar",
  "jalan-melati": "melati", "roti-kenanga": "melati",
};
const portrait = document.querySelector("#hud-portrait");
const portraits = { alya: portrait.getAttribute("src"), arga: portrait.dataset.alternate };
let playing = false;
let activeSaveSlot = null;
let lastSlotValue = null;
const slotStatus = document.querySelector("#slot-status");
const eraseDialog = document.querySelector("#erase-dialog");
const shownSlots = new Map();
let pendingErase = null;
let worldReady = false;

pauseSideWalk(true);

function enableStart() {
  loadStatus.textContent = "";
  startButton.disabled = false;
  worldReady = true;
  if (!saveMenu.hidden) renderSaveSlots();
}

document.addEventListener("sidewalkready", enableStart);
document.addEventListener("sidewalkerror", () => {
  loadStatus.textContent = "Aset gagal dimuat. Muat ulang untuk mencoba lagi.";
});
if (environment) enableStart();

function showTitlePage(page, focusTarget) {
  titleScreen.hidden = false;
  titleScreen.classList.toggle("at-home", page === homeMenu);
  for (const menu of [homeMenu, saveMenu, newGameMenu]) menu.hidden = menu !== page;
  focusTarget.focus();
}

function finishSplash() {
  if (splashScreen.hidden) return;
  clearTimeout(splashTimer);
  splashScreen.hidden = true;
  showTitlePage(homeMenu, openSaves);
}

const splashTimer = setTimeout(finishSplash, motionPreference.matches ? 600 : 1300);
document.querySelector("#skip-splash").addEventListener("click", finishSplash);

function inspectSlot(slot) {
  try {
    return slotValue(slot);
  } catch {
    return undefined; // Penyimpanan diblokir. Tetap izinkan bermain tanpa menyimpan.
  }
}

function renderSaveSlots() {
  for (const button of saveSlots) {
    const slot = Number(button.dataset.slot);
    const value = inspectSlot(slot);
    shownSlots.set(slot, value);
    const save = parseShiftSave(value);
    const unreadable = value != null && !save;
    if (value === undefined) slotStatus.textContent = "Penyimpanan diblokir. Progres baru tidak akan tersimpan.";
    button.parentElement.querySelector(".erase-slot").hidden = value == null;
    const slotPortrait = button.querySelector(".slot-portrait");
    const progress = button.querySelector(".slot-progress");
    button.disabled = !worldReady || unreadable;
    button.dataset.occupied = String(Boolean(save));
    slotPortrait.hidden = !save;
    progress.hidden = !save;
    if (unreadable) {
      button.querySelector(".slot-name").textContent = "Data bermasalah";
      button.querySelector(".slot-action").textContent = "Tidak bisa dibuka";
      continue;
    }
    button.querySelector(".slot-name").textContent = save ? names[save.character] : "Kosong";
    button.querySelector(".slot-action").textContent = save ? "Lanjutkan" : "Permainan baru";
    if (!save) continue;
    slotPortrait.querySelector("img").src = portraits[save.character];
    const day = validGameDay(save.day);
    const time = formatGameTime(validGameMinutes(save.residentMinutes));
    const { queue, week } = savedShiftPlan(save);
    const shift = week ? businessWeek[day - week.startedOn] : undefined;
    const sales = week ? shift?.title ?? "Konter mandiri" : save.receipts.length === queue.length
      ? "Giliran selesai" : `${save.receipts.length} / ${queue.length} transaksi`;
    progress.textContent = `Hari ${day} · ${time}\n${sales}`;
  }
}

function openSaveMenu() {
  slotStatus.textContent = "";
  renderSaveSlots();
  showTitlePage(saveMenu, document.querySelector("#save-title"));
}

for (const button of saveSlots) {
  button.parentElement.querySelector(".erase-slot").addEventListener("click", () => {
    const slot = Number(button.dataset.slot);
    const value = shownSlots.get(slot);
    const save = parseShiftSave(value);
    const description = save ? `${names[save.character]} · Hari ${validGameDay(save.day)} · ${formatGameTime(validGameMinutes(save.residentMinutes))}` : "Data tidak terbaca";
    pendingErase = { slot, value, button };
    document.querySelector("#erase-title").textContent = `Hapus simpanan Slot ${slot}?`;
    document.querySelector("#erase-summary").textContent = description;
    eraseDialog.showModal();
  });
}

eraseDialog.addEventListener("close", () => {
  pendingErase = null;
  renderSaveSlots();
});
document.querySelector("#confirm-erase").addEventListener("click", () => {
  if (!pendingErase) return;
  const { slot, value, button } = pendingErase;
  try {
    slotStatus.textContent = eraseSlot(slot, value)
      ? `Slot ${slot} sudah kosong. Kamu bisa mulai lagi.`
      : `Slot ${slot} sudah berubah. Periksa kembali sebelum menghapus.`;
  } catch {
    slotStatus.textContent = "Gagal menghapus simpanan. Periksa izin penyimpanan di browser.";
  }
  eraseDialog.close();
  (button.disabled ? button.parentElement.querySelector(".erase-slot") : button).focus();
});

window.addEventListener("storage", event => {
  if (event.key !== null && ![shiftSaveKey, slotKey(1), slotKey(2)].includes(event.key)) return;
  if (!saveMenu.hidden && !eraseDialog.open) renderSaveSlots();
  if (playing && activeSaveSlot !== null && inspectSlot(activeSaveSlot) !== lastSlotValue) {
    villageNotice("Slot berubah di tab lain. Penyimpanan dijeda. Buka ulang slot dari beranda.");
  }
});

openSaves.addEventListener("click", openSaveMenu);
document.querySelector("#back-to-home").addEventListener("click", () => showTitlePage(homeMenu, openSaves));
document.querySelector("#back-to-saves").addEventListener("click", openSaveMenu);

function enterNeighborhood() {
  reset();
  portrait.src = portraits[player.character];
  playing = true;
  document.body.classList.toggle("trial-mode", activeSaveSlot === null);
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  pauseSideWalk(false);
  world.focus();
}

function startFreshGame(day = 1) {
  setGameTime(day);
  enterNeighborhood();
  resetCounter();
  restoreLanternProgress();
  restoreGiftProgress();
  restoreMissionProgress();
  enterVillage();
}

function startTrial(character, day) {
  // Lepas slot sebelum reset, termasuk jika pemain batal membuat simpanan baru.
  pauseMenu.close();
  playing = false;
  activeSaveSlot = null;
  lastSlotValue = null;
  characterButtons.find(button => button.dataset.character === character).click();
  startFreshGame(day);
}

startButton.addEventListener("click", () => {
  if (newGameMenu.hidden || activeSaveSlot === null) return;
  if (inspectSlot(activeSaveSlot) != null) {
    openSaveMenu();
    return;
  }
  startFreshGame();
  saveShift();
});

for (const button of saveSlots) {
  button.addEventListener("click", () => {
    activeSaveSlot = Number(button.dataset.slot);
    lastSlotValue = inspectSlot(activeSaveSlot);
    if (lastSlotValue !== shownSlots.get(activeSaveSlot)) {
      openSaveMenu();
      slotStatus.textContent = "Simpanan berubah. Pilih kembali slotmu.";
      return;
    }
    const save = parseShiftSave(lastSlotValue);
    if (!save) {
      document.querySelector("#character-title").textContent = `Pilih karakter · Slot ${activeSaveSlot}`;
      showTitlePage(newGameMenu, document.querySelector("#character-title"));
      return;
    }
    characterButtons.find(choice => choice.dataset.character === save.character).click();
    setGameTime(save.day, save.residentMinutes);
    enterNeighborhood();
    restoreCounter(save);
    restoreLanternProgress(save.lanterns, save.receipts.some(receipt => receipt.customer === "nara"));
    restoreGiftProgress(save.gifts ?? save.bread);
    restoreMissionProgress(save.missions);
    enterVillage(save);
  });
}

function openWalkMenu(menu) {
  if (!playing || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  pauseSideWalk(true);
  menu.showModal();
}

document.querySelector("#pause").addEventListener("click", () => openWalkMenu(pauseMenu));
document.querySelector("#open-map").addEventListener("click", () => {
  if (!scene) return;
  document.querySelector("#map-current").textContent = `Lokasi saat ini · ${scene.nama}`;
  const currentRoute = routesByScene[scene.id] ?? "komplek";
  for (const route of mapRoutes) {
    if (route.dataset.route === currentRoute) route.setAttribute("aria-current", "location");
    else route.removeAttribute("aria-current");
  }
  openWalkMenu(mapMenu);
});
window.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !playing || gameScreen.hidden || document.querySelector("dialog[open]") || event.repeat) return;
  event.preventDefault();
  openWalkMenu(pauseMenu);
});
function resumeWalk(menu) {
  menu.close();
  pauseSideWalk(false);
  world.focus();
}

for (const menu of [pauseMenu, mapMenu]) {
  menu.addEventListener("cancel", event => {
    event.preventDefault();
    resumeWalk(menu);
  });
}
document.querySelector("#resume").addEventListener("click", () => resumeWalk(pauseMenu));
document.querySelector("#map-close").addEventListener("click", () => resumeWalk(mapMenu));
document.querySelector("#return-title").addEventListener("click", () => {
  saveShift();
  playing = false;
  document.body.classList.remove("trial-mode");
  pauseMenu.close();
  gameScreen.hidden = true;
  activeSaveSlot = null;
  showTitlePage(homeMenu, openSaves);
});
