const residentButton = document.querySelector("#resident-action");
const residentButtonLabel = residentButton.querySelector("span");
const walkFrameWidth = 164;
const walkFrameHeight = 240;
const walkFootY = 234;
const walkFigureHeight = 222;
const residentTalkReach = 122;
const residentMeters = { nara: 1.61, rafi: 1.72, "bu-tatik": 1.56, "pak-hendra": 1.72,
  "pak-harun": 1.63, "bu-ratmi": 1.55, "nenek-sari": 1.54 };

const residentPortraitPath = number => `assets/warga/potret/${String(number).padStart(2, "0")}.webp`;
const portraitCache = new Map();
const residentSpriteIds = new Set(residents.map(resident => resident.id));
const residentWalkSheets = new Map();

function residentWalkSheet(id) {
  if (!residentWalkSheets.has(id) && residentSpriteIds.has(id)) {
    const image = new Image();
    image.src = `assets/warga/jalan/${id}.webp`;
    residentWalkSheets.set(id, image);
  }
  return residentWalkSheets.get(id);
}

function currentResidentVisit(resident, day = gameClock.day, time = gameClock.minutes) {
  const weekday = (day - 1) % 7 + 1;
  return resident.visits.find(visit => visit.days.includes(weekday) && time >= visit.from && time < visit.until);
}

function naraAtLanternField(time = gameClock.minutes) {
  return lanternStory !== "inactive" && time >= 900 && time < 1140;
}

function effectiveResidentVisit(resident, day = gameClock.day, time = gameClock.minutes) {
  if (playing && day === gameClock.day && residentAtCounter(resident.id)) return undefined;
  if (playing && day === gameClock.day && counterRun.freeShift) {
    const stop = waitingAtCounter(resident.id, time);
    if (stop) return stop;
    // The tutorial's 17:00 stop gives way to actual orders after the first week.
    if (resident.id === "rafi" && currentResidentVisit(resident, day, time)?.counterStop &&
        counterRun.rafiMissedOn !== day) return resident.visits.find(v => v.where === gang && v.patrol);
  }
  if (day === gameClock.day && guestWaiting(resident.id)) return;
  const meeting = socialVisit(resident.id, day, time);
  if (meeting) return meeting;
  const regular = villageVisit(resident, day, time);
  if (resident.id === "nara" && ((regular?.where === field && !regular.travel && naraAtLanternField(time)) ||
      (counterRun.promises?.story?.day === day && time >= inviteTime && time < photoEnd))) {
    const fieldVisit = resident.visits.find(visit => visit.where === "lapangan");
    return { ...fieldVisit, x: nrStandingX, patrol: 40, walkFrom: morning };
  }
  if (regular?.where === field && !regular.meet && !regular.travel && isDrizzling(day,time) && resident.id !== "nara") {
    return { ...regular, shelter:true, x:170 + resident.portrait%5 * 92, patrol:24,
      line:"Hujannya lumayan deras. Aku berteduh di pinggir lapangan dulu.",
      reply:["Sudah lama hujan?", "Baru sebentar. Biasanya cepat reda, kok."] };
  }
  return regular;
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

function residentHeight(resident, location) {
  const scale = heightInScene(location, "alya") / characterMeters.alya;
  return (residentMeters[resident.id] ?? 1.68) * scale;
}

function residentPose(resident, visit, minute = gameClock.minutes) {
  const location = environment.scenes.get(visit.where);
  const height = residentHeight(resident, location);
  if (visit.social === "date" && activeWalk()?.id === resident.id) {
    const left = player.facing === "left";
    const x = player.x / worldX(1) + (left ? 1 : -1) * height * .49;
    return { x, left, frame: input.size ? 1 + Math.floor(player.phase * 6) : 0, height };
  }
  const companion = companionPose(resident.id,visit,minute,height);
  if (companion) return companion;
  if (visit.travel) {
    const progress = Math.max(0, Math.min(1, (minute - visit.from) / (visit.until - visit.from)));
    const distance = (visit.end - visit.x) * progress;
    return { x: visit.x + distance, left: visit.end < visit.x, frame: 1 + Math.floor(Math.abs(distance) / (height * .42) * 6) % 6, height };
  }
  if (visit.fixed) return { x: visit.x, left: !!visit.left, frame: 0, height };
  if (visit.counterStop) return { x: visit.x, left: false, frame: 0, height };

  const [min, max] = location.batasJalan?.map(x => x / worldX(1)) ?? [46, location.lebar - 46];
  const center = Math.min(max, Math.max(min, visit.x));
  const radius = visit.patrol === undefined
    ? (location.batasJalan ? 32 : Math.max(63, height * .4)) : visit.patrol / 2;
  const start = Math.max(min, center - radius);
  const end = Math.min(max, center + radius);
  const distance = end - start;
  if (distance <= 0) return { x: center, left: false, frame: 0, height };

  // Keep the patrol and the stride on the game clock, including when the player leaves a scene.
  const speed = height * .5;
  const walkTime = distance / speed;
  const rest = visit.job ? 7 : 2 + resident.portrait % 5;
  const cycle = 2 * (walkTime + rest);
  const startsLeft = Math.round(visit.x / 10) % 2 === 1;
  const startPhase = startsLeft ? walkTime + rest + (end - center) / speed : (center - start) / speed;
  const elapsed = Math.max(0, minute - (visit.walkFrom ?? visit.from)) / gameMinutesPerSecond;
  const phase = (elapsed + startPhase) % cycle;
  const secondHalf = phase >= walkTime + rest;
  const legTime = secondHalf ? phase - walkTime - rest : phase;
  if (legTime >= walkTime) {
    const turned = legTime >= walkTime + rest * .6;
    return { x: secondHalf ? start : end, left: turned ? !secondHalf : secondHalf, frame: 0, height };
  }

  const traveled = legTime * speed;
  const frame = 1 + Math.floor(traveled / (height * .42) * 6) % 6;
  return { x: secondHalf ? end - traveled : start + traveled, left: secondHalf, frame, height };
}

function residentsAt(location) {
  return residents.flatMap(resident => {
    const visit = effectiveResidentVisit(resident);
    if (visit?.where !== location) return [];
    return [{ resident, visit, ...residentPose(resident, visit) }];
  });
}

let visibleNeighbors = [];
function nearestResident(location, x) {
  let closest = null;
  let bestScore = Infinity;
  visibleNeighbors = residentsAt(location);
  // Saat mengobrol, penjaga menoleh ke pengunjung di hadapannya.
  for (const guest of visibleNeighbors) {
    const call = guest.visit.call;
    if (!call) continue;
    const host = visibleNeighbors.find(a => a.resident.id === call.host);
    if (host && !host.frame && !host.visit.social) host.left = host.x > guest.x;
  }
  if (playerAtTea()) return;
  for (const actor of visibleNeighbors) {
    const distance = Math.abs(worldX(actor.x) - x);
    if (distance >= residentTalkReach) continue;
    // Keep the current prompt steady when two walkers pass at nearly the same distance.
    const score = distance + (actor.visit.travel ? 110 : 0) - (actor.resident.id === residentButton.dataset.resident ? 10 : 0);
    if (score >= bestScore) continue;
    closest = actor;
    bestScore = score;
  }
  return closest;
}

const passingLabel = document.querySelector("#passing-greeting");
let nearbySpeaker;
let lastGreeting;
const greetedResidents = new Map();

function drawPassingGreeting(time, cameraX, cameraY, viewWidth, viewHeight) {
  updateSpeechTarget(cameraX, cameraY, viewWidth, viewHeight);
  const speech = overheard(visibleNeighbors);
  const actor = speech?.speaker ?? nearbySpeaker;
  const x = actor && (actor.screenX - cameraX) / viewWidth;
  if (!actor || x < .04 || x > .96 || !playing || gameScreen.hidden) {
    passingLabel.hidden = true;
    lastGreeting = null;
    return;
  }
  const { id } = actor.resident;
  const encounter = streetEncounter(actor.visit) + (speech?.line ?? "");
  if (lastGreeting?.id !== id || lastGreeting.encounter !== encounter || lastGreeting.progress !== giftProgress) {
    const previous = greetedResidents.get(id);
    const seen = previous?.encounter === encounter && previous.record === giftProgress.residents[id];
    const honk = !seen && !speech && id === "rafi" && actor.visit.travel &&
      scene.id === gang && village.actions.tehRafi === gameClock.day-1;
    if (honk) playHonk();
    const text = honk ? "Tit, tit! Dua klakson pendek." : speech?.line ?? (seen ? "" : helloOnStreet(id, actor.visit));
    lastGreeting = { id, encounter, progress: giftProgress, until: text ? time + 3300 : 0 };
    if (text) {
      if (!speech) greetedResidents.set(id, { encounter, record: giftProgress.residents[id] });
      passingLabel.textContent = text;
    }
  }
  passingLabel.hidden = time >= lastGreeting.until;
  if (passingLabel.hidden) return;
  const top = (scene.garisPijak ?? environment.garisPijak) - actor.height;
  passingLabel.style.setProperty("--speaker-x", (x * 100) + "%");
  passingLabel.style.setProperty("--speaker-y", ((top - cameraY) / viewHeight * 100) + "%");
  passingLabel.classList.toggle("above-action", !residentButton.hidden && Math.abs(actor.x - nearbySpeaker.x) < viewWidth * .28);
}

function updateResidentAction(location, x) {
  const target = nearestResident(location, x);
  nearbySpeaker = target;
  const center = x / worldX(1);
  for (const actor of visibleNeighbors) {
    // Saat berhenti terlalu dekat, warga bergeser agar wajah keduanya terlihat.
    const gap = actor.x - center;
    const room = actor.height * .38;
    const stepAside = actor === target && !actor.visit.tea && !actor.seated && !actor.visit.travel && !input.size && Math.abs(gap) < room;
    actor.screenX = stepAside ? center + (gap < 0 ? -room : room) : actor.x;
    if (actor === target && !actor.visit.travel && !actor.frame && !actor.visit.fixed) actor.left = actor.screenX > center;
  }
  residentButton.hidden = !target;
  if (!target) delete residentButton.dataset.resident;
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
    if (choice.glyph) {
      button.lang = "ar";
      button.classList.add("letter-card");
    }
    button.addEventListener("click", () => onSelect(id, choice));
    return button;
  }));
  group.hidden = false;
}

function openResidentDialog() {
  if (!playing || walkingPaused || gameScreen.hidden || document.querySelector("dialog[open]")) return;
  const target = residentsAt(scene.id).find(actor => actor.resident.id === residentButton.dataset.resident &&
    Math.abs(worldX(actor.x) - player.x) < residentTalkReach);
  if (!target) {
    updateResidentAction(scene.id, player.x);
    return;
  }
  const { resident, visit } = target;
  if (visit.travel) {
    villageNotice(resident.name + " · “" + (resident.id === "rafi" ? "Nanti aku mampir, ya!" : visit.line) + "”");
    return;
  }
  if (resident.id === "nara" && scene.id === field && !visit.social && photoInvitation()) {
    openPhotoScene();
    return;
  }
  if (resident.id === "ustaz-ridwan") {
    openResidentCinematic(target, ridwanConversation());
    return;
  }
  const event = personalEncounter(resident.id, visit);
  if (event) {
    const stroll = visit.social === "date" && strollChoice(resident.id);
    if (stroll) event.choices = { stroll, ...event.choices };
    openResidentCinematic(target, event);
    return;
  }
  const encounter = streetEncounter(visit);
  const isNara = resident.id === "nara";
  const isRafi = resident.id === "rafi";
  const topic = isNara ? naraFlowerConversation(encounter)
    : isRafi ? rafiClosingConversation(encounter) : resident.id === "bu-tatik" ? tatikFlowerConversation() : null;
  if (topic?.awaitingAnswer) {
    openResidentCinematic(target, {
      ...topic,
      expressive: isNara,
      showRelationship: true,
      renderAnswers: topic.renderAnswers ?? ((group, onAnswer) => renderRafiAnswers(group, encounter, onAnswer)),
    });
    return;
  }
  const missedVisit = isRafi && visit.counterStop && counterRun.rafiMissedOn === gameClock.day;
  const { moment, recall } = streetMomentFor(resident.id, visit);
  const spontaneous = !topic && !missedVisit && spontaneousDate(resident.id,visit);
  const birthday = !topic && !missedVisit && birthdayWish(resident.id);
  const exchange = !topic && !missedVisit && numberChoice(resident.id);
  const local = !topic && !missedVisit && localConversation(target);
  const care = !topic && !missedVisit && !visit.counterStop && careLine(resident.id);
  const lunch = care && tatikLunch(resident.id);
  const personal = !topic && !missedVisit && localMemory(resident.id);
  const memory = !topic && !visit.counterStop && isCandidate(resident.id) && eveningMemory(resident.id);
  const news = topic || visit.counterStop || memory || recall ? null : recentNews(resident.id);
  const greeting = missedVisit ? "Oh, konternya sudah tutup. Besok deh aku mampir lagi." :
    memory || recall || (local?.priority && local.line) || personal || news?.[1] || local?.line || visit.line || resident.line;
  const [label, line] = (missedVisit || topic ? null : visit.reply ?? resident.reply)
    ?? ["Makasih sudah cerita.", "Sama-sama. Sampai ketemu lagi, ya!"];
  const romance = missedVisit || topic ? null : romanceChoice(resident.id);
  const discussion = !missedVisit && !topic && isCandidate(resident.id) &&
    (romanceLevel(resident.id) || loveRecord(resident.id).ex || giftProgress.social.partner === resident.id);
  const personality = missedVisit || topic ? null : residentPersonalities[resident.id];
  const personalReply = personality && {
    label: personality.question,
    action: () => {
      const story = recipientAffinity(resident.id) >= 2 ? personality.familiar : personality.reply;
      return answerSmallTalk(resident.id, story, personality.expression);
    },
  };
  const reply = missedVisit || topic ? { label, line, expression: "bright" }
    : { label, action: () => answerSmallTalk(resident.id, line) };
  openResidentCinematic(target, {
    ...topic,
    expressive: Boolean(romance || discussion || (isNara && topic?.expression)),
    showRelationship: true,
    line: topic?.line ?? (care ? care+" "+greeting : greeting),
    choices: topic?.choices ?? {
      ...(birthday ? {birthday} : {}),
      ...(lunch ? { lunch } : {}),
      ...(spontaneous ? {spontaneous} : {}),
      ...local?.choices,
      ...(news ? { news: { label: news[2], action: () => discussNews(resident.id, news[3]) } } : {}),
      ...(moment ? { moment: { label: moment.label, moment } } : {}),
      ...(!local && !news && !memory && !personal ? { reply } : {}),
      ...(personalReply && !local ? { personal: personalReply } : {}),
      ...(exchange ? { exchange } : {}),
      ...(romance ? { romance } : {}),
      ...(discussion ? { together: { label: "Tentang kita…", next: () => relationshipMenu(resident.id) } } : {}),
      leave: {
        label: player.character === "arga" ? "Aku jalan dulu, ya." : "Aku pamit dulu, ya.",
        line: personality?.farewell ?? "Hati-hati di jalan!",
      },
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
    -width / 2, -height * walkFootY / walkFrameHeight, width, height);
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

function drawResidents(ctx, location, front = false) {
  if (!playing) return;
  const floor = scene.garisPijak ?? environment.garisPijak;
  for (const { resident, visit, screenX: x, left, frame, height, seated } of visibleNeighbors) {
    const customer = Boolean(shopInfo[location] && !visit.job);
    if (customer !== front) continue;
    const feet = customer ? floor+35 : floor;
    const sheet = residentWalkSheet(resident.id);
    if (sheet?.naturalWidth) {
      const scale = height / walkFigureHeight;
      ellipse(ctx, "#241e1d70", x, feet + 1, height * .13, height * .032);
      if (seated && drawSeatedGuest(ctx,resident.id,x,floor,height)) continue;
      if (!drawRoutine(ctx, resident.id, visit, x, floor, height, left, frame)) {
        drawResidentFrame(ctx, sheet, frame, x, feet, walkFrameWidth * scale, walkFrameHeight * scale, left);
      }
    } else {
      drawResidentMarker(ctx, resident, visit, x, feet);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  sideSceneProps.push({
    update: updateResidentAction,
    draw: (ctx,location) => drawResidents(ctx,location),
    front: (ctx,location) => { if (shopInfo[location]) drawResidents(ctx,location,true); },
    overlay: drawPassingGreeting,
  });
});
