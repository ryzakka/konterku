const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start");
const loadStatus = document.querySelector("#load-status");
const pauseMenu = document.querySelector("#pause-menu");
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

function openPause() {
  if (!playing || gameScreen.hidden || pauseMenu.open) return;
  pauseSideWalk(true);
  pauseMenu.showModal();
}

document.querySelector("#pause").addEventListener("click", openPause);
window.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !playing || gameScreen.hidden || pauseMenu.open || event.repeat) return;
  event.preventDefault();
  openPause();
});
function resumeWalk() {
  pauseMenu.close();
  pauseSideWalk(false);
  world.focus();
}

pauseMenu.addEventListener("cancel", event => {
  event.preventDefault();
  resumeWalk();
});
document.querySelector("#resume").addEventListener("click", resumeWalk);
document.querySelector("#reset").addEventListener("click", resumeWalk);
document.querySelector("#return-title").addEventListener("click", () => {
  playing = false;
  pauseMenu.close();
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  startButton.focus();
});
