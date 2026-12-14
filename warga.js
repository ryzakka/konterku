const residentButton = document.querySelector("#resident-action");
const residentButtonLabel = residentButton.querySelector("span");
const walkFrameWidth = 164;
const walkFrameHeight = 240;

const residentPortraitPath = number => `assets/warga/potret/${String(number).padStart(2, "0")}.webp`;
const portraitCache = new Map();
const residentWalkSheets = new Map(["rafi", "bu-tatik", "pak-hendra"].map(id => {
  const image = new Image();
  image.src = `assets/warga/jalan/${id}.webp`;
  return [id, image];
}));

function currentResidentVisit(resident, day = gameClock.day, time = gameClock.minutes) {
  const weekday = (day - 1) % 7 + 1;
  return resident.visits.find(visit => visit.days.includes(weekday) && time >= visit.from && time < visit.until);
}

function naraAtLanternField() {
  return ["invited", "hanging"].includes(lanternStory) ||
    (lanternStory === "finished" && gameClock.minutes >= 900 && gameClock.minutes < 1140);
}

function streetEncounter(visit) {
  return `street:${gameClock.day}:${visit.where}:${visit.from}`;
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
      return [{ resident, visit, x: nrStandingX, drawnByStory: true }];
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
  const isRafi = resident.id === "rafi";
  const topic = isNara ? naraFlowerConversation(encounter)
    : isRafi ? rafiClosingConversation(encounter) : resident.id === "bu-tatik" ? tatikFlowerConversation() : null;
  if (topic?.awaitingAnswer) {
    const renderAnswers = isNara ? renderNaraFlowerAnswers : renderRafiAnswers;
    openResidentCinematic(target, {
      ...topic,
      renderAnswers: (group, onAnswer) => renderAnswers(group, encounter, onAnswer),
    });
    return;
  }
  const missedVisit = visit.counterStop && counterRun.rafiMissedOn === gameClock.day;
  const greeting = missedVisit ? "Oh, konternya sudah tutup. Besok deh aku mampir lagi." : visit.line ?? resident.line;
  const [label, line] = (missedVisit || topic ? null : visit.reply ?? resident.reply)
    ?? ["Makasih sudah cerita.", "Sama-sama. Sampai ketemu lagi, ya!"];
  openResidentCinematic(target, {
    ...topic,
    line: topic?.line ?? greeting,
    choices: topic?.choices ?? {
      reply: { label, line, expression: "bright" },
      leave: { label: "Aku pamit dulu, ya.", line: "Hati-hati di jalan!" },
    },
  });
}

residentButton.addEventListener("click", openResidentDialog);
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
  sideSceneProps.push({ update: updateResidentAction, draw: drawResidents });
});
