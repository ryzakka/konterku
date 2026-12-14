const residentCinematic = document.querySelector("#resident-cinematic");
const cinematicTitle = document.querySelector("#cinematic-name");
const cinematicLine = document.querySelector("#cinematic-line");
const cinematicAnswers = document.querySelector("#cinematic-answers");
const cinematicNext = document.querySelector("#cinematic-next");
const cinematicNextLabel = cinematicNext.querySelector("span");
const cinematicGift = document.querySelector("#cinematic-gift");
const cinematicAffinity = document.querySelector("#cinematic-affinity");
const cinematicAffinityValue = document.querySelector("#cinematic-affinity-value");
const cinematicLocation = document.querySelector("#cinematic-location");
const cinematicSheet = document.querySelector("#cinematic-sheet");
const cinematicWorried = document.querySelector(".cinematic-worried");

const cinematicPortraits = {
  15: "assets/ui/adegan-warga/potret-15.webp",
  16: "assets/ui/adegan-warga/potret-16.webp",
  17: "assets/konter/rafi.webp",
  24: "assets/konter/nara.webp",
  74: "assets/ui/adegan-warga/potret-74.webp",
  75: "assets/konter/bu-tatik.webp",
};
let cinematic;

function drawCinematicLocation() {
  if (!residentCinematic.open || cinematicLocation.hidden) return;
  const width = residentCinematic.clientWidth;
  const height = residentCinematic.clientHeight;
  if (!width || !height) return;

  const location = cinematic.location;
  const aspect = width / height;
  const viewHeight = Math.min(environment.tinggi, location.lebar / aspect) * .94;
  const viewWidth = viewHeight * aspect;
  const ground = location.garisPijak ?? environment.garisPijak;
  const cameraX = Math.max(0, Math.min(location.lebar - viewWidth, cinematic.x - viewWidth / 2));
  const cameraY = Math.max(0, Math.min(environment.tinggi - viewHeight, ground - viewHeight * .82));
  const density = Math.min(devicePixelRatio, 1920 / Math.max(width, height));
  cinematicLocation.width = Math.round(width * density);
  cinematicLocation.height = Math.round(height * density);
  const ctx = cinematicLocation.getContext("2d");
  ctx.scale(cinematicLocation.width / viewWidth, cinematicLocation.height / viewHeight);
  ctx.translate(-cameraX, -cameraY);
  drawSideBackground(ctx, environment, location, cameraX, viewWidth, 0);
  drawSideForeground(ctx, environment, location, 0);
}

new ResizeObserver(drawCinematicLocation).observe(residentCinematic);

function openResidentCinematic({ resident, visit, x }, conversation) {
  const isNara = resident.id === "nara";
  const naraField = isNara && scene.id === "lapangan";
  const hasOpening = Boolean(conversation.opening);
  cinematic = { resident: resident.id, conversation, x, location: scene };
  residentCinematic.dataset.resident = resident.id;
  residentCinematic.dataset.backdrop = naraField ? "nara-field" : "location";
  residentCinematic.dataset.expression = conversation.expression ?? "calm";
  cinematicTitle.textContent = resident.name;
  const visitScene = cinematic;
  const portrait = visit?.portrait ?? resident.portrait;
  cinematicSheet.hidden = true;
  cinematicSheet.src = cinematicPortraits[portrait] ?? residentPortraitPath(portrait);
  cinematicSheet.decode().then(() => {
    if (cinematic === visitScene) cinematicSheet.hidden = false;
  }, () => {});
  cinematicWorried.hidden = !isNara;
  cinematicLocation.hidden = naraField;
  cinematicLine.textContent = conversation.opening ?? conversation.line;
  cinematicAnswers.setAttribute("aria-label", `Jawab ${resident.name}`);
  cinematicAnswers.hidden = true;
  cinematicAffinity.hidden = true;
  cinematicGift.hidden = resident.id !== "rafi";
  cinematicNext.hidden = !hasOpening;

  pauseSideWalk(true);
  residentCinematic.showModal();
  drawCinematicLocation();
  if (hasOpening) {
    residentCinematic.dataset.beat = "opening";
    cinematicNextLabel.textContent = "Lanjut";
    cinematicNext.focus({ preventScroll: true });
  } else {
    showCinematicAnswers();
  }
}

function showCinematicReaction(answer, delta) {
  residentCinematic.dataset.beat = "reaction";
  residentCinematic.dataset.expression = answer.expression ?? (delta === undefined ? "calm" : "worried");
  cinematicLine.textContent = answer.line ?? answer.reaction;
  cinematicAnswers.hidden = true;
  if (delta !== undefined) {
    cinematicAffinity.dataset.direction = delta > 0 ? "up" : delta < 0 ? "down" : "steady";
    cinematicAffinityValue.textContent = delta ? `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")}` : "tetap";
    cinematicAffinity.hidden = false;
  }
  cinematicNextLabel.textContent = "Selesai";
  cinematicNext.hidden = false;
  cinematicNext.focus({ preventScroll: true });
}

function showCinematicAnswers() {
  const { conversation } = cinematic;
  residentCinematic.dataset.beat = "question";
  cinematicNext.hidden = true;
  if (conversation.renderAnswers) {
    cinematicLine.textContent = conversation.question;
    if (cinematic.resident === "nara") residentCinematic.dataset.expression = "worried";
    conversation.renderAnswers(cinematicAnswers, showCinematicReaction);
  } else {
    renderDialogueAnswers(cinematicAnswers, conversation.choices, (_id, answer) => {
      if (answer.close) closeCinematic(answer.action);
      else showCinematicReaction(answer.action ? answer.action() : answer);
    });
  }
  cinematicAnswers.querySelector("button").focus({ preventScroll: true });
}

function closeCinematic(afterClose) {
  cinematic.afterClose = afterClose;
  residentCinematic.close();
}

cinematicNext.addEventListener("click", () => {
  if (residentCinematic.dataset.beat === "opening") showCinematicAnswers();
  else closeCinematic();
});

cinematicGift.addEventListener("click", () => closeCinematic(() => openGiftDialog("gift", { residentId: "rafi" })));
document.querySelector("#cinematic-exit").addEventListener("click", () => closeCinematic());
residentCinematic.addEventListener("close", () => {
  const afterClose = cinematic.afterClose;
  cinematic = null;
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
  afterClose?.();
});
