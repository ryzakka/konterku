const residentClock = document.querySelector("#resident-clock");
const residentWait = document.querySelector("#resident-wait");
const residentButton = document.querySelector("#resident-action");
const residentButtonLabel = residentButton.querySelector("span");
const residentDialog = document.querySelector("#resident-dialog");
const residentPortrait = document.querySelector("#resident-portrait");
const residentTitle = document.querySelector("#resident-name");
const residentLine = document.querySelector("#resident-line");
const residentNext = document.querySelector("#resident-next");
const residentRafiAnswers = document.querySelector("#resident-rafi-answers");
const residentNaraAnswers = document.querySelector("#resident-nara-answers");
const residentNaraAffinity = document.querySelector("#resident-nara-affinity");
const residentGift = document.querySelector("#resident-gift");
const morning = 7 * 60;
const latestHour = 23 * 60;
const walkFrameWidth = 164;
const walkFrameHeight = 240;
let residentMinutes = morning;

const residentPortraitPath = number => `assets/warga/potret/${String(number).padStart(2, "0")}.webp`;
const portraitCache = new Map();
const residentWalkSheets = new Map(["rafi", "bu-tatik", "pak-hendra"].map(id => {
  const image = new Image();
  image.src = `assets/warga/jalan/${id}.webp`;
  return [id, image];
}));

function setResidentTime(minutes = morning) {
  residentMinutes = Number.isFinite(minutes) ? Math.max(morning, Math.min(latestHour, minutes)) : morning;
  const hour = Math.floor(residentMinutes / 60);
  const display = `${String(hour).padStart(2, "0")}:${String(Math.floor(residentMinutes % 60)).padStart(2, "0")}`;
  if (residentClock.textContent !== display) residentClock.textContent = display;
  residentWait.disabled = residentMinutes === latestHour;
}

function advanceResidentTime(minutes) {
  const before = residentMinutes;
  setResidentTime(before + minutes);
  if (Math.floor(before) !== Math.floor(residentMinutes)) {
    recordRafiCounterVisit(before, residentMinutes);
    passFlowerRumor(before, residentMinutes);
  }
}

function tickResidentTime(delta) {
  if (!playing || document.hidden || residentMinutes === latestHour) return;
  const before = Math.floor(residentMinutes / 15);
  advanceResidentTime(delta * 1.2);
  if (before !== Math.floor(residentMinutes / 15)) saveResidentTime();
}

function saveResidentTime() {
  if (!playing || activeSaveSlot === null) return;
  try {
    const key = `${shiftSaveKey}.${activeSaveSlot}`;
    const save = JSON.parse(localStorage.getItem(key));
    if (!save || save.character !== player.character || save.day !== gameDay) return;
    save.residentMinutes = Math.floor(residentMinutes);
    localStorage.setItem(key, JSON.stringify(save));
  } catch {
    // Keep the current time playable when browser storage is unavailable.
  }
}

residentWait.addEventListener("click", () => {
  advanceResidentTime(60);
  saveShift();
  resumeWalk(pauseMenu);
});
document.addEventListener("home:before-sleep", () => advanceResidentTime(latestHour - residentMinutes));
document.addEventListener("home:slept", () => setResidentTime());
window.addEventListener("pagehide", saveResidentTime);

function currentResidentVisit(resident, day = gameDay, time = residentMinutes) {
  const weekday = (day - 1) % 7 + 1;
  return resident.visits.find(visit => visit.days.includes(weekday) && time >= visit.from && time < visit.until);
}

function naraAtLanternField() {
  return ["invited", "hanging"].includes(lanternStory) ||
    (lanternStory === "finished" && residentMinutes >= 900 && residentMinutes < 1140);
}

function streetEncounter(visit) {
  return `street:${gameDay}:${visit.where}:${visit.from}`;
}

function portraitFor(number) {
  if (!portraitCache.has(number)) {
    const image = new Image();
    image.src = residentPortraitPath(number);
    portraitCache.set(number, image);
  }
  return portraitCache.get(number);
}

function residentsAt(location, elapsed = 0) {
  return residents.flatMap(resident => {
    if (resident.id === "nara" && naraAtLanternField()) {
      // Keep the lantern scene's sprite and open a separate conversation beside its story action.
      if (location !== "lapangan") return [];
      const visit = resident.visits.find(slot => slot.where === location);
      return naraFlowerTopicAvailable(streetEncounter(visit)) ? [{ resident, visit, x: nrStandingX, drawnByStory: true }] : [];
    }
    const visit = currentResidentVisit(resident);
    if (visit?.where !== location) return [];
    const period = visit.patrol ? elapsed / 5600 : 0;
    const progress = 1 - Math.abs(period % 2 - 1);
    const x = visit.x + (progress - .5) * (visit.patrol ?? 0);
    const left = period % 2 > 1;
    const turning = progress < .06 || progress > .94;
    const frame = elapsed && visit.patrol && !turning ? 1 + Math.floor(elapsed / 125) % 6 : 0;
    return [{ resident, visit, x, left, frame }];
  });
}

function nearestResident(location, x) {
  let closest = null;
  let reach = 122;
  for (const actor of residentsAt(location, sceneElapsed)) {
    const distance = Math.abs(worldX(actor.x) - x);
    if (distance >= reach) continue;
    closest = actor;
    reach = distance;
  }
  return closest;
}

function updateResidentAction(location, x) {
  const target = nearestResident(location, x);
  residentButton.hidden = !target;
  if (target && residentButton.dataset.resident !== target.resident.id) {
    residentButton.dataset.resident = target.resident.id;
    residentButtonLabel.textContent = `Sapa ${target.resident.name}`;
  }
}

function renderDialogueAnswers(group, choices, onSelect) {
  group.replaceChildren(...Object.entries(choices).map(([id, choice]) => {
    const button = document.createElement("button");
    button.className = "hud-button";
    button.type = "button";
    button.textContent = choice.label;
    button.addEventListener("click", () => onSelect(id, choice));
    return button;
  }));
  group.hidden = false;
}

function openResidentDialog() {
  if (!playing || walkingPaused || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  const target = nearestResident(scene.id, player.x);
  if (!target) return;
  const { resident, visit } = target;
  const encounter = streetEncounter(visit);
  const isNara = resident.id === "nara";
  const conversation = isNara ? naraFlowerConversation(encounter)
    : resident.id === "rafi" ? rafiClosingConversation(encounter) : null;
  if (isNara && scene.id === "lapangan" && conversation?.awaitingAnswer) {
    openNaraFlowerScene(encounter, conversation);
    return;
  }
  const rumorLine = resident.id === "bu-tatik" ? tatikFlowerRumorLine() : "";
  residentPortrait.src = residentPortraitPath(visit.portrait ?? resident.portrait);
  residentDialog.dataset.expression = conversation?.expression ?? "calm";
  residentDialog.returnValue = "";
  residentTitle.textContent = resident.name;
  residentLine.textContent = (conversation?.line || rumorLine) ||
    (visit.counterStop && counterRun.rafiMissedOn === gameDay ? "Oh, konternya sudah tutup. Besok deh aku mampir lagi." : visit.line ?? resident.line);
  residentRafiAnswers.hidden = true;
  residentNaraAnswers.hidden = true;
  residentNaraAffinity.hidden = true;
  residentNext.hidden = Boolean(conversation || rumorLine);
  residentGift.hidden = resident.id !== "rafi";
  if (conversation?.awaitingAnswer) {
    const renderAnswers = isNara ? renderNaraFlowerAnswers : renderRafiAnswers;
    renderAnswers(isNara ? residentNaraAnswers : residentRafiAnswers, encounter, (answer, delta) => {
      residentLine.textContent = isNara ? answer.line : answer.reaction;
      residentDialog.dataset.expression = answer.expression ?? "calm";
      if (isNara) showNaraAffinityEffect(residentNaraAffinity, delta);
      residentDialog.querySelector("[value=close]").focus();
    });
  }
  pauseSideWalk(true);
  residentDialog.showModal();
}

residentButton.addEventListener("click", openResidentDialog);
residentNext.addEventListener("click", () => {
  residentDialog.dataset.expression = "bright";
  residentLine.textContent = "Sampai ketemu lagi, ya!";
  residentNext.hidden = true;
  residentDialog.querySelector("[value=close]").focus();
});
residentDialog.addEventListener("close", () => {
  if (residentDialog.returnValue === "gift") {
    openGiftDialog("gift", { residentId: "rafi" });
    return;
  }
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
});
window.addEventListener("keydown", event => {
  if (event.key.toLowerCase() !== "q" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!residentButton.hidden) openResidentDialog();
});

function drawResidentFrame(ctx, sheet, frame, x, y, width, height, left) {
  ctx.save();
  ctx.translate(x, y);
  if (left) ctx.scale(-1, 1);
  ctx.drawImage(sheet, frame * walkFrameWidth, 0, walkFrameWidth, walkFrameHeight,
    -width / 2, -height, width, height);
  ctx.restore();
}

function drawResidentMarker(ctx, resident, visit, x, floor) {
  const portrait = portraitFor(visit.portrait ?? resident.portrait);
  const centerY = floor - 66;
  ctx.beginPath();
  ctx.arc(x, centerY, 26, 0, 2 * Math.PI);
  ctx.fillStyle = "#344c39";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#ffe6ae";
  ctx.stroke();
  if (portrait.naturalWidth) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(portrait, 58, 0, 212, 220, x - 26, centerY - 26, 52, 54);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(x, centerY + 31);
  ctx.lineTo(x, floor - 12);
  ctx.strokeStyle = "#ffe6aeaa";
  ctx.stroke();
}

function drawResidents(ctx, location) {
  if (!playing) return;
  const floor = scene.garisPijak ?? environment.garisPijak;
  const scale = scene.skalaKarakter ? scene.skalaKarakter.piksel / scene.skalaKarakter.meter : 112;
  for (const { resident, visit, x, left, frame, drawnByStory } of residentsAt(location, sceneElapsed)) {
    if (drawnByStory) continue;
    const sheet = residentWalkSheets.get(resident.id);
    if (sheet?.naturalWidth && (resident.id !== "rafi" || !visit.portrait)) {
      const height = (resident.id === "bu-tatik" ? 1.56 : 1.72) * scale;
      ellipse(ctx, "#241e1d70", x, floor + 1, height * .13, height * .032);
      drawResidentFrame(ctx, sheet, frame, x, floor + 2, height * walkFrameWidth / walkFrameHeight, height, left);
    } else if (resident.id === "nara" && outdoorNara.naturalWidth) {
      const height = 1.61 * scale;
      const width = height * outdoorNara.naturalWidth / outdoorNara.naturalHeight;
      ctx.drawImage(outdoorNara, x - width / 2, floor - height, width, height);
    } else {
      drawResidentMarker(ctx, resident, visit, x, floor);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  sideSceneProps.push({ tick: tickResidentTime, update: updateResidentAction, draw: drawResidents });
});
