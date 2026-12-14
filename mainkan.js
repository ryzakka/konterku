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
  "depan-konter": "gang", "rumah-pemain": "gang", "pos-ronda": "gang",
  "jalan-besar": "besar", "mall-koridor": "besar", "mall-bioskop": "besar",
  "jalan-melati": "melati", "roti-kenanga": "melati",
};
const portrait = document.querySelector("#hud-portrait");
const portraits = { alya: portrait.getAttribute("src"), arga: portrait.dataset.alternate };
let playing = false;
let activeSaveSlot = null;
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

function renderSaveSlots() {
  for (const button of saveSlots) {
    const save = readShiftSave(Number(button.dataset.slot));
    const slotPortrait = button.querySelector(".slot-portrait");
    const progress = button.querySelector(".slot-progress");
    button.disabled = !worldReady;
    button.dataset.occupied = String(Boolean(save));
    slotPortrait.hidden = !save;
    progress.hidden = !save;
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
    progress.textContent = `Hari ${day} · ${time} · ${sales}`;
  }
}

function openSaveMenu() {
  renderSaveSlots();
  showTitlePage(saveMenu, document.querySelector("#save-title"));
}

openSaves.addEventListener("click", openSaveMenu);
document.querySelector("#back-to-home").addEventListener("click", () => showTitlePage(homeMenu, openSaves));
document.querySelector("#back-to-saves").addEventListener("click", openSaveMenu);

function enterNeighborhood() {
  reset();
  portrait.src = portraits[player.character];
  playing = true;
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  pauseSideWalk(false);
  world.focus();
}

startButton.addEventListener("click", () => {
  if (newGameMenu.hidden || activeSaveSlot === null) return;
  if (readShiftSave(activeSaveSlot)) {
    openSaveMenu();
    return;
  }
  setGameTime(1);
  enterNeighborhood();
  resetCounter();
  restoreLanternProgress();
  restoreGiftProgress();
  restoreMissionProgress();
  saveShift();
});

for (const button of saveSlots) {
  button.addEventListener("click", () => {
    activeSaveSlot = Number(button.dataset.slot);
    const save = readShiftSave(activeSaveSlot, true);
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
document.querySelector("#reset").addEventListener("click", () => {
  reset();
  resumeWalk(pauseMenu);
});
document.querySelector("#map-close").addEventListener("click", () => resumeWalk(mapMenu));
document.querySelector("#return-title").addEventListener("click", () => {
  saveShift();
  playing = false;
  pauseMenu.close();
  gameScreen.hidden = true;
  activeSaveSlot = null;
  showTitlePage(homeMenu, openSaves);
});
