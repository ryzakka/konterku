const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start");
const loadStatus = document.querySelector("#load-status");
const pauseMenu = document.querySelector("#pause-menu");
const mapMenu = document.querySelector("#map-menu");
const portrait = document.querySelector("#hud-portrait");
const portraits = { alya: portrait.getAttribute("src"), arga: portrait.dataset.alternate };
let playing = false;

pauseSideWalk(true);

function enableStart() {
  loadStatus.textContent = "";
  startButton.disabled = false;
}

document.addEventListener("sidewalkready", enableStart);
document.addEventListener("sidewalkerror", () => {
  loadStatus.textContent = "Aset gagal dimuat. Muat ulang untuk mencoba lagi.";
});
if (environment) enableStart();

startButton.addEventListener("click", () => {
  reset();
  portrait.src = portraits[player.character];
  playing = true;
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  pauseSideWalk(false);
  world.focus();
});

function openWalkMenu(menu) {
  if (!playing || gameScreen.hidden || pauseMenu.open || mapMenu.open) return;
  pauseSideWalk(true);
  menu.showModal();
}

document.querySelector("#pause").addEventListener("click", () => openWalkMenu(pauseMenu));
document.querySelector("#open-map").addEventListener("click", () => {
  if (!scene) return;
  document.querySelector("#map-current").textContent = `Lokasi saat ini · ${scene.nama}`;
  openWalkMenu(mapMenu);
});
window.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !playing || gameScreen.hidden || pauseMenu.open || mapMenu.open || event.repeat) return;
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
document.querySelector("#reset").addEventListener("click", () => resumeWalk(pauseMenu));
document.querySelector("#map-close").addEventListener("click", () => resumeWalk(mapMenu));
document.querySelector("#return-title").addEventListener("click", () => {
  playing = false;
  pauseMenu.close();
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  startButton.focus();
});
