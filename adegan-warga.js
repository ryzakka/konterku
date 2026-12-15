const residentCinematic = document.querySelector("#resident-cinematic");
const cinematicTitle = document.querySelector("#cinematic-name");
const cinematicLine = document.querySelector("#cinematic-line");
const cinematicAnswers = document.querySelector("#cinematic-answers");
const cinematicNext = document.querySelector("#cinematic-next");
const cinematicNextLabel = cinematicNext.querySelector("span");
const cinematicGift = document.querySelector("#cinematic-gift");
const cinematicAffinity = document.querySelector("#cinematic-affinity");
const cinematicAffinityLabel = document.querySelector("#cinematic-affinity-label");
const cinematicAffinityValue = document.querySelector("#cinematic-affinity-value");
const cinematicRelationship = document.querySelector("#cinematic-relationship");
const cinematicLocation = document.querySelector("#cinematic-location");
const cinematicSheet = document.querySelector("#cinematic-sheet");
const cinematicReaction = document.querySelector("#cinematic-reaction");

const cinematicPortraits = {
  15: "assets/ui/adegan-warga/potret-15.webp",
  16: "assets/ui/adegan-warga/potret-16.webp",
  17: "assets/konter/rafi.webp",
  24: "assets/konter/nara.webp",
  74: "assets/ui/adegan-warga/potret-74.webp",
  75: "assets/konter/bu-tatik.webp",
};
const cinematicExpressions = ["merona", "cemberut", "terkejut"];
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
  drawSideForeground(ctx, environment, location, 0, cameraX, viewWidth);
}

new ResizeObserver(drawCinematicLocation).observe(residentCinematic);

function preloadCinematicReactions(id) {
  return Object.fromEntries(cinematicExpressions.map(expression => {
    const portrait = new Image();
    portrait.src = `assets/warga/ekspresi/${id}/${expression}.webp`;
    return [expression, portrait.decode().then(() => portrait.src, () => null)];
  }));
}

function setCinematicExpression(expression = "calm") {
  residentCinematic.dataset.expression = expression;
  const active = cinematic;
  const reaction = active.reactions?.[expression];
  if (!reaction) {
    delete residentCinematic.dataset.reaction;
    return;
  }

  reaction.then(src => {
    if (cinematic !== active || !residentCinematic.open || residentCinematic.dataset.expression !== expression) return;
    if (!src) {
      delete residentCinematic.dataset.reaction;
      return;
    }
    cinematicReaction.src = src;
    residentCinematic.dataset.reaction = expression;
  });
}

function openResidentCinematic({ resident, visit, x }, conversation) {
  const isNara = resident.id === "nara";
  const naraField = isNara && scene.id === "lapangan";
  const hasOpening = Boolean(conversation.opening);
  const reactions = conversation.expressive ? preloadCinematicReactions(resident.id) : null;
  cinematic = { resident: resident.id, conversation, reactions, x, location: scene };
  residentCinematic.dataset.resident = resident.id;
  residentCinematic.dataset.backdrop = naraField ? "nara-field" : "location";
  delete residentCinematic.dataset.reaction;
  const meeting = document.querySelector("#cinematic-meeting");
  meeting.hidden = !visit?.social;
  if (visit?.social) {
    const title = visit.social === "evening" ? "Waktu berdua" : visit.social === "date" ? `Kencan ke-${loveRecord(resident.id).dates + 1}` : "Mampir ke konter";
    meeting.textContent = `${title} · ${formatGameTime(gameClock.minutes)}
${visit.name}`;
  }
  residentCinematic.toggleAttribute("data-meeting", !meeting.hidden);
  cinematicTitle.textContent = resident.name;
  const visitScene = cinematic;
  // Keep the same outfit when swapping from the greeting to a reaction portrait.
  const portrait = reactions ? resident.portrait : visit?.portrait ?? resident.portrait;
  cinematicSheet.hidden = true;
  cinematicSheet.src = cinematicPortraits[portrait] ?? residentPortraitPath(portrait);
  cinematicSheet.decode().then(() => {
    if (cinematic === visitScene) cinematicSheet.hidden = false;
  }, () => {});
  cinematicLocation.hidden = naraField;
  cinematicLine.textContent = conversation.opening ?? conversation.line;
  cinematicAnswers.setAttribute("aria-label", `Jawab ${resident.name}`);
  cinematicAnswers.hidden = true;
  cinematicAffinity.hidden = true;
  cinematicRelationship.hidden = !conversation.showRelationship;
  if (conversation.showRelationship) cinematicRelationship.textContent = describeRelationship(resident.id);
  cinematicGift.hidden = !isGiftRecipient(resident.id) || Boolean(visit?.social || visit?.travel || conversation.awaitingAnswer ||
    (isCandidate(resident.id) && loveRecord(resident.id).issue));
  cinematicNext.hidden = !hasOpening;

  pauseSideWalk(true);
  residentCinematic.showModal();
  setCinematicExpression(conversation.expression);
  drawCinematicLocation();
  if (hasOpening) {
    residentCinematic.dataset.beat = "opening";
    cinematicNextLabel.textContent = "Lanjut";
    cinematicNext.focus({ preventScroll: true });
  } else {
    showCinematicAnswers();
  }
}

function showCinematicReaction(answer) {
  residentCinematic.dataset.beat = "reaction";
  setCinematicExpression(answer.expression);
  cinematicLine.textContent = answer.line ?? answer.reaction;
  cinematicAnswers.hidden = true;
  cinematicLine.parentElement.scrollTop = 0;
  if (!cinematicRelationship.hidden) cinematicRelationship.textContent = describeRelationship(cinematic.resident);
  if (answer.effect) {
    const { metric, amount, delta } = answer.effect;
    cinematicAffinity.dataset.direction = delta > 0 ? "up" : delta < 0 ? "down" : "steady";
    cinematicAffinity.dataset.metric = metric;
    cinematicAffinityLabel.textContent = metric;
    cinematicAffinityValue.textContent = delta > 0 ? "↑" : delta < 0 ? "↓" : "·";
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
    conversation.renderAnswers(cinematicAnswers, showCinematicReaction);
  } else {
    renderDialogueAnswers(cinematicAnswers, conversation.choices, (_id, answer) => {
      if (answer.moment) startResidentMoment(answer.moment);
      else if (answer.close) closeCinematic(answer.action);
      else if (answer.next) {
        cinematic.conversation = answer.next();
        cinematicLine.textContent = cinematic.conversation.line;
        showCinematicAnswers();
      }
      else showCinematicReaction(answer.action ? answer.action() : answer);
    });
  }
  cinematicLine.parentElement.scrollTop = 0;
  if (conversation.examples) {
    const row = document.createElement("div");
    row.className = "letter-samples";
    for (const [glyph,name] of conversation.examples) {
      const card = document.createElement("span");
      const symbol = document.createElement("b");
      symbol.lang = "ar";
      symbol.textContent = glyph;
      card.append(symbol,name);
      row.append(card);
    }
    cinematicAnswers.prepend(row);
  }
  cinematicAnswers.querySelector("button").focus({ preventScroll: true });
}

function closeCinematic(afterClose) {
  cinematic.afterClose = afterClose;
  residentCinematic.close();
}

cinematicNext.addEventListener("click", () => {
  if (residentCinematic.dataset.beat === "opening") showCinematicAnswers();
  else if (residentCinematic.dataset.beat === "moment") advanceResidentMoment();
  else if (residentCinematic.dataset.beat === "still") showEveningStill(cinematic, cinematic.moment.nextStill);
  else closeCinematic();
});

cinematicGift.addEventListener("click", () => {
  const residentId = cinematic.resident;
  closeCinematic(() => openGiftDialog("gift", { residentId }));
});
document.querySelector("#cinematic-exit").addEventListener("click", () => closeCinematic());
residentCinematic.addEventListener("close", () => {
  const afterClose = cinematic.afterClose;
  cinematic.moment?.music?.pause();
  delete residentCinematic.dataset.still;
  delete residentCinematic.dataset.stillDimmed;
  residentCinematic.querySelector(".cinematic-still")?.remove();
  delete residentCinematic.dataset.moment;
  cinematicSheet.parentElement.querySelector(".moment-sheet")?.remove();
  cinematic = null;
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
  afterClose?.();
});

// Muat hanya lembar milik adegan yang dipilih. Potret lama tetap terlihat
// sampai gambar berikutnya siap, termasuk pada koneksi lambat.
function startResidentMoment(story) {
  const privateVisit = story === eveningStories[cinematic.resident];
  if (privateVisit && (cinematic.location.id !== "rumah-pemain" || eveningInvitation(cinematic.resident) !== story)) {
    closeCinematic();
    return;
  }
  cinematicGift.hidden = true;
  if (privateVisit && !story.beats) {
    cinematic.moment = { story, choice: 0 };
    return showEveningStill(cinematic, 0);
  }
  const sheets = new Map();
  for (const [name] of story.beats) {
    if (sheets.has(name)) continue;
    const image = new Image();
    image.src = `assets/warga/momen/${name}.webp`;
    sheets.set(name, image.decode().then(() => image, () => null));
  }
  cinematic.moment = { story, sheets, step: 0, privateVisit };
  if (story.music && soundToggle.checked) {
    const music = new Audio(story.music);
    cinematic.moment.music = music;
    music.volume = .42;
    music.play().catch(() => {}); // Dialog tetap berjalan jika suara diblokir.
  }
  advanceResidentMoment();
}

async function advanceResidentMoment() {
  const active = cinematic;
  const state = active.moment;
  const { step, story, sheets } = state;
  if (story.encore && state.choice === 0 && step === (story.encoreAt ?? story.beats.length)) {
    return showEveningStill(active, 0);
  }
  const [name, frame, text] = story.beats[step];
  residentCinematic.dataset.beat = "loading";
  cinematicAnswers.hidden = true;
  cinematicNext.hidden = true;
  const image = await sheets.get(name);
  if (cinematic !== active || !residentCinematic.open) return;

  if (step === story.fadeAt && !motionPreference.matches) {
    const stage = residentCinematic.querySelector(".cinematic-stage");
    await stage.animate([{ opacity: 1 }, { opacity: 0 }], 350).finished;
    if (cinematic !== active || !residentCinematic.open) return;
    stage.animate([{ opacity: 0 }, { opacity: 1 }], 450);
  }
  if (image) {
    image.className = "moment-sheet";
    image.alt = "";
    image.dataset.frame = frame;
    image.dataset.sheet = name;
    cinematicSheet.parentElement.querySelector(".moment-sheet")?.remove();
    cinematicSheet.parentElement.append(image);
    residentCinematic.dataset.moment = name;
  } else {
    delete residentCinematic.dataset.moment;
  }

  const line = Array.isArray(text) ? text[state.choice] : text;
  cinematicLine.textContent = line;
  cinematicLine.parentElement.scrollTop = 0;
  state.step++;
  if (step === story.askAt) {
    residentCinematic.dataset.beat = "question";
    const choices = story.answers.map(label => ({ label }));
    renderDialogueAnswers(cinematicAnswers, choices, key => {
      state.choice = Number(key);
      advanceResidentMoment();
    });
    cinematicAnswers.querySelector("button").focus({ preventScroll: true });
  } else if (state.step === story.beats.length && !(story.encore && state.choice === 0)) {
    if (state.privateVisit) {
      recordEvening(active.resident, state.choice);
      showCinematicReaction({ line });
    } else {
      showCinematicReaction(finishStreetMoment(active.resident, state.choice, line));
    }
  } else {
    residentCinematic.dataset.beat = "moment";
    cinematicNextLabel.textContent = "Lanjut";
    cinematicNext.hidden = false;
    cinematicNext.focus({ preventScroll: true });
  }
}

// Ilustrasi penuh hanya diunduh saat pemain memilih melanjutkan kunjungan.
async function showEveningStill(active, index) {
  const { story, choice } = active.moment;
  const part = story.encore[index];
  const stage = residentCinematic.querySelector(".cinematic-stage");
  const current = () => cinematic === active && residentCinematic.open;
  residentCinematic.dataset.beat = "loading";
  cinematicNext.hidden = cinematicAnswers.hidden = true;
  const image = new Image();
  image.className = "cinematic-still";
  image.alt = "";
  image.src = `assets/cerita/${active.resident}/${part.art}.webp`;
  const ready = await image.decode().then(() => true, () => false);
  if (!current()) return;
  const last = part.end || index === story.encore.length - 1;
  if (part.lightsOff && active.moment.music) {
    const music = active.moment.music;
    const start = performance.now();
    const volume = music.volume;
    function fade(now) {
      if (!current() || music.paused) return;
      const remaining = Math.max(0, 1 - (now - start) / 650);
      music.volume = volume * remaining;
      if (remaining) requestAnimationFrame(fade);
      else music.pause();
    }
    requestAnimationFrame(fade);
  }
  if (ready) {
    if (part.lightsOff && !motionPreference.matches) {
      residentCinematic.dataset.beat = "fade";
      await stage.animate([{opacity:1}, {opacity:0, offset:.7}, {opacity:0}], 920).finished;
      if (!current()) return;
    }
    stage.querySelector(".cinematic-still")?.remove();
    stage.append(image);
    residentCinematic.dataset.still = part.art;
    if (part.lightsOff) residentCinematic.dataset.stillDimmed = "";
    if (!motionPreference.matches) {
      (part.lightsOff ? stage : image).animate([{opacity:0}, {opacity:1}], part.lightsOff ? 780 : 420);
    }
  }
  cinematicRelationship.hidden = true;
  function finish(outcome, line) {
    recordEvening(active.resident, outcome);
    showCinematicReaction({ line });
  }
  if (last) {
    tone(95, 48, .18, .065);
    tone(81, 46, .15, .042, .22);
    finish(active.moment.outcome ?? 2, part.line);
    return;
  }
  cinematicLine.textContent = part.line;
  cinematicLine.parentElement.scrollTop = 0;
  if (part.next) {
    active.moment.nextStill = index + 1;
    residentCinematic.dataset.beat = "still";
    cinematicNextLabel.textContent = part.next;
    cinematicNext.hidden = false;
    cinematicNext.focus({ preventScroll:true });
    return;
  }
  residentCinematic.dataset.beat = "question";
  renderDialogueAnswers(cinematicAnswers, { yes:{ label:part.yes }, no:{ label:part.no } }, key => {
    if (!current() || residentCinematic.dataset.beat !== "question") return;
    if (key === "yes") {
      if (part.outcome != null) active.moment.outcome = part.outcome;
      showEveningStill(active, index + 1);
    } else if (part.alternate) {
      active.moment.outcome = part.alternateOutcome;
      const target = story.encore.findIndex(beat => (beat.id ?? beat.art) === part.alternate);
      showEveningStill(active, target);
    } else finish(part.alternateOutcome ?? choice, part.reply);
  });
  cinematicAnswers.querySelector("button").focus({ preventScroll:true });
}
