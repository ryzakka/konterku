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

function openResidentCinematic({ resident, visit, x }, encounter, conversation, greeting) {
  cinematic = { resident: resident.id, encounter, conversation, x, location: scene };
  const isNara = resident.id === "nara";
  const hasOpening = Boolean(conversation?.awaitingAnswer);
  residentCinematic.returnValue = "";
  residentCinematic.dataset.resident = resident.id;
  residentCinematic.dataset.beat = hasOpening ? "opening" : conversation ? "line" : "greeting";
  residentCinematic.dataset.expression = conversation?.expression ?? "calm";
  cinematicTitle.textContent = resident.name;
  const visitScene = cinematic;
  cinematicSheet.hidden = true;
  cinematicSheet.src = cinematicPortraits[visit.portrait ?? resident.portrait];
  cinematicSheet.decode().then(() => {
    if (cinematic === visitScene) cinematicSheet.hidden = false;
  }, () => {});
  cinematicWorried.hidden = !isNara;
  cinematicLocation.hidden = isNara;
  cinematicLine.textContent = conversation?.opening ?? conversation?.line ?? greeting;
  cinematicAnswers.setAttribute("aria-label", `Jawab ${resident.name}`);
  cinematicAnswers.hidden = true;
  cinematicAffinity.hidden = true;
  cinematicGift.hidden = resident.id !== "rafi";
  cinematicNextLabel.textContent = hasOpening ? "Lanjut" : conversation ? "Selesai" : "Balas sapaan";
  cinematicNext.hidden = false;

  pauseSideWalk(true);
  residentCinematic.showModal();
  drawCinematicLocation();
  if (conversation?.choices) showCinematicAnswers();
  else cinematicNext.focus({ preventScroll: true });
}

function showCinematicReaction(answer, delta) {
  residentCinematic.dataset.beat = "reaction";
  residentCinematic.dataset.expression = answer.expression ?? (cinematic.resident === "nara" ? "worried" : "calm");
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
  residentCinematic.dataset.beat = "question";
  cinematicNext.hidden = true;
  if (cinematic.conversation.choices) {
    renderDialogueAnswers(cinematicAnswers, cinematic.conversation.choices, (_id, answer) => showCinematicReaction(answer));
  } else {
    cinematicLine.textContent = cinematic.conversation.question;
    if (cinematic.resident === "nara") {
      residentCinematic.dataset.expression = "worried";
      renderNaraFlowerAnswers(cinematicAnswers, cinematic.encounter, showCinematicReaction);
    } else {
      renderRafiAnswers(cinematicAnswers, cinematic.encounter, showCinematicReaction);
    }
  }
  cinematicAnswers.querySelector("button").focus({ preventScroll: true });
}

cinematicNext.addEventListener("click", () => {
  switch (residentCinematic.dataset.beat) {
    case "opening": showCinematicAnswers(); break;
    case "greeting": showCinematicReaction({ line: "Sampai ketemu lagi, ya!", expression: "bright" }); break;
    case "line":
    case "reaction": residentCinematic.close(); break;
  }
});

cinematicGift.addEventListener("click", () => residentCinematic.close("gift"));
document.querySelector("#cinematic-exit").addEventListener("click", () => residentCinematic.close());
residentCinematic.addEventListener("close", () => {
  cinematic = null;
  if (residentCinematic.returnValue === "gift") {
    openGiftDialog("gift", { residentId: "rafi" });
    return;
  }
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
});
