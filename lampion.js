const storyAction = document.querySelector("#story-action");
const storyActionLabel = storyAction.querySelector("span");
const storyProgress = document.querySelector("#story-progress");
const lanternDialog = document.querySelector("#lantern-dialog");
const lanternLine = document.querySelector("#lantern-line");
const lanternConfirm = document.querySelector("#lantern-confirm");
const lanternLater = document.querySelector("#lantern-later");
const outdoorNara = document.querySelector("#park-nara-sprite");
const lanternSprite = document.querySelector("#lantern-sprite");
const lanternPositions = [326, 720, 1100];
const nrStandingX = 810;
const hungLanterns = new Set();
let lanternStory = "inactive";

function hasFinishedLanterns() {
  return lanternStory === "finished";
}

function positionNear(x, artX, reach) {
  return Math.abs(x - artX * world.width / environment.lebar) < reach;
}

function availableStoryAction(location, x) {
  if (location !== "lapangan" || lanternStory === "inactive") return null;
  if (lanternStory === "invited") {
    return positionNear(x, nrStandingX, 125) ? "meet" : null;
  }
  if (lanternStory === "finished") {
    return positionNear(x, nrStandingX, 125) ? "profile" : null;
  }
  const slot = lanternPositions.findIndex((point, index) =>
    !hungLanterns.has(index) && positionNear(x, point, 53));
  return slot === -1 ? null : slot;
}

function updateLanternStory(location, x) {
  const action = availableStoryAction(location, x);
  storyAction.hidden = action === null;
  const label = action === "meet" ? "Temui Nara" : action === "profile" ? "Profil Nara" : "Pasang lampion";
  if (storyActionLabel.textContent !== label) storyActionLabel.textContent = label;
  const text = {
    inactive: "",
    invited: "Temui Nara di lapangan untuk membantu menyiapkan lampion.",
    hanging: `Lampion terpasang · ${hungLanterns.size} / ${lanternPositions.length}`,
    finished: "Lampion lapangan sudah menyala.",
  }[lanternStory];
  storyProgress.hidden = !text;
  if (storyProgress.textContent !== text) storyProgress.textContent = text;
}

function openLanternDialog(done) {
  pauseSideWalk(true);
  lanternLine.textContent = done
    ? "“Makasih sudah bantu. Besok aku mau lihat lampionnya pas dinyalakan lagi. Kalau sempat, mampir ya.”"
    : "“Pas sekali kamu datang! Bisa bantu pasang tiga lampion di tali itu? Aku sudah siapkan tempatnya.”";
  lanternLater.textContent = done ? "Lanjut jalan" : "Nanti dulu";
  lanternConfirm.textContent = done ? "Lihat profil" : "Bantu pasang";
  lanternConfirm.value = done ? "profile" : "help";
  lanternDialog.returnValue = "";
  lanternDialog.showModal();
}

function playLanternAction() {
  if (!playing || walkingPaused || gameScreen.hidden) return;
  const action = availableStoryAction(scene.id, player.x);
  if (action === null) return;
  if (action === "meet") {
    openLanternDialog(false);
  } else if (action === "profile") {
    pauseSideWalk(true);
    openNaraProfile();
  } else {
    hungLanterns.add(action);
    if (hungLanterns.size === lanternPositions.length) {
      lanternStory = "finished";
      openLanternDialog(true);
    }
    updateLanternStory(scene.id, player.x);
    saveShift();
  }
}

lanternDialog.addEventListener("close", () => {
  if (lanternDialog.returnValue === "profile") {
    openNaraProfile();
    return;
  }
  if (lanternDialog.returnValue === "help" && lanternStory === "invited") {
    lanternStory = "hanging";
    updateLanternStory(scene.id, player.x);
    saveShift();
  }
  pauseSideWalk(false);
  world.focus();
});
naraDialog.addEventListener("close", () => {
  if (gameScreen.hidden) return;
  pauseSideWalk(false);
  world.focus();
});
storyAction.addEventListener("click", playLanternAction);
window.addEventListener("keydown", event => {
  if (event.key.toLowerCase() !== "g" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!gameScreen.hidden && !storyAction.hidden && !walkingPaused) {
    event.preventDefault();
    playLanternAction();
  }
});
document.addEventListener("nara-served", () => {
  if (lanternStory === "inactive") lanternStory = "invited";
  updateLanternStory(scene.id, player.x);
});
function restoreLanternProgress(saved) {
  const states = ["inactive", "invited", "hanging", "finished"];
  lanternStory = states.includes(saved?.state) ? saved.state : "inactive";
  hungLanterns.clear();
  if (Array.isArray(saved?.hung)) {
    for (const index of saved.hung) {
      if (Number.isInteger(index) && index >= 0 && index < lanternPositions.length) hungLanterns.add(index);
    }
  }
  updateLanternStory(scene.id, player.x);
}

function hangingHeight(x) {
  return 322 + Math.sin((x - 170) * Math.PI / 1085) * 29;
}

function drawLanternScene(ctx, location, time) {
  if (location !== "lapangan" || lanternStory === "inactive") return;
  ctx.save();
  ctx.fillStyle = "#3b416737";
  ctx.fillRect(0, 0, environment.lebar, environment.tinggi);

  for (const x of [170, 1255]) {
    ctx.fillStyle = "#483626";
    ctx.fillRect(x - 5, 321, 10, 252);
    ctx.fillStyle = "#9e7953";
    ctx.fillRect(x - 3, 321, 3, 249);
  }
  ctx.strokeStyle = "#423226";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(170, hangingHeight(170));
  for (let x = 195; x <= 1255; x += 25) ctx.lineTo(x, hangingHeight(x));
  ctx.lineTo(1255, hangingHeight(1255));
  ctx.stroke();

  if (lanternSprite.naturalWidth) {
    lanternPositions.forEach((x, index) => {
      const lit = hungLanterns.has(index);
      const y = hangingHeight(x);
      const height = 79;
      const width = height * lanternSprite.naturalWidth / lanternSprite.naturalHeight;
      if (lit) {
        const pulse = time ? 1 + .06 * Math.sin(time / 710 + index) : 1;
        environmentLight(ctx, x, y + 43, 67, pulse);
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lit && time ? .035 * Math.sin(time / 660 + index) : 0);
      ctx.globalAlpha = lit ? 1 : .29;
      ctx.drawImage(lanternSprite, -width / 2, 0, width, height);
      ctx.restore();
    });
  }

  if (outdoorNara.naturalWidth) {
    const height = 176;
    const width = height * outdoorNara.naturalWidth / outdoorNara.naturalHeight;
    const floor = environment.garisPijak - 70;
    ellipse(ctx, "#24221e73", nrStandingX, floor, 18, 4);
    ctx.drawImage(outdoorNara, nrStandingX - width / 2, floor - height, width, height);
  }
  ctx.restore();
}

sideSceneProps = { update: updateLanternStory, draw: drawLanternScene };
