const world = document.querySelector("#world");
const context = world.getContext("2d");
const worldWidth = world.width;
const expandedView = world.closest(".game-viewport");
let viewAspect = worldWidth / world.height;

if (expandedView) {
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const density = Math.min(devicePixelRatio, 2, 4096 / Math.max(width, height));
    viewAspect = width / height;
    world.width = Math.round(width * density);
    world.height = Math.round(height * density);
  }).observe(expandedView);
}
const movement = document.querySelector("#movement");
const playerName = document.querySelector("#player-name");
const characterButtons = [...document.querySelectorAll("[data-character]")];
const turnButtons = [...document.querySelectorAll("[data-turn]")];
const directionButtons = [...document.querySelectorAll("[data-move]")];
const shortcut = document.querySelector("#shortcut");
const shortcutLabel = shortcut.querySelector("span");
const counterEntry = document.querySelector("#counter-entry");
const homeDialog = document.querySelector("#home-interaction");
const homeTitle = homeDialog.querySelector("h2");
const homeText = homeDialog.querySelector("p");
const homeForm = homeDialog.querySelector("form");
const ambient = document.querySelector("#ambient");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
ambient.checked = !motionPreference.matches;
const input = new Map();
const keys = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
const turnDuration = 152;
const centerStart = 32;
const centerEnd = 116;
const walkSpeed = 160;
const characterMeters = { alya: 1.62, arga: 1.74 };
const player = { character: "alya", x: 474, facing: "left", phase: 0, settleAt: 0 };
let turn = null;
let turnPose = "down";
let queuedFacing = null;
const route = ["depan-konter", "pos-ronda", "lapangan", "kios-bunga-nara", "warung-bu-tatik"];
const mallInteriors = ["mall-koridor", "mall-bioskop"];
const routeLists = [...document.querySelectorAll(".side-route")];
let environment;
let scene;
let fadeStarted = 0;
let sceneElapsed = 0;
let walkingPaused = false;
const sideSceneProps = [];
const sideActions = {};

function worldX(stageX) {
  return stageX * worldWidth / environment.lebar;
}

function doorPosition(sceneId, destinationId) {
  const door = environment.scenes.get(sceneId).pintu?.find(entry => entry.id === destinationId);
  return door ? worldX(door.x) : undefined;
}

function showScene(id, from = 0, time = 0, entryX) {
  scene = environment.scenes.get(id);
  player.x = entryX ?? (from < 0 ? worldX(scene.lebar) - 64 : from > 0 ? 64 : worldX(scene.titikAwal ?? 711));
  fadeStarted = time;
  sceneElapsed = 0;
  document.querySelector("#scene-name").textContent = scene.nama;
  document.querySelector("#scene-intro").textContent = scene.suasana;
  for (const list of routeLists) {
    for (const row of list.children) row.dataset.active = row.dataset.scene === id;
  }
  for (const button of directionButtons) {
    const destinationLabel = button.querySelector("[data-destination]");
    if (!destinationLabel) continue;
    const next = neighboringScene(button.dataset.move === "left" ? -1 : 1);
    destinationLabel.textContent = scene.arahJalan?.[button.dataset.move] ?? (next ? environment.scenes.get(next).nama : "Ujung jalan");
  }
  updateExitButton();
  for (const props of sideSceneProps) props.update?.(scene.id, player.x);
}

function nearbyExit() {
  if (fullGameClock && typeof villageExit === "function" && playing) {
    const activity = villageExit();
    if (activity) return activity;
  }
  if (scene?.pintu) {
    const stageX = player.x * environment.lebar / worldWidth;
    return scene.pintu.find(door =>
      (fullGameClock || door.id !== "rumah-rina") && (!door.action || sideActions[door.action]) && Math.abs(stageX - door.x) <= door.radius) ?? null;
  }
  if (scene?.id === "rumah-pemain") {
    if (player.x < 143) return { id: "depan-konter", direction: 1, label: "Keluar ke gang" };
    if (player.x >= 416 && player.x <= 543) return { action: "catatan", label: "Baca catatan" };
    if (player.x >= 175 && player.x <= 358) return { action: "tidur", label: "Tidur" };
    if (player.x >= 700) return { action: "mandi", label: "Mandi" };
    return null;
  }
  if (scene?.id === "pos-ronda" && player.x < 185) {
    return { id: "depan-konter", direction: -1, label: "Kembali ke Gang Konter" };
  }
  if (player.x < 300 || player.x > 660) return null;
  switch (scene?.id) {
    case "gang-pintas": return { id: "depan-konter", direction: -1, label: "Kembali ke Gang Konter" };
    case "warung-bu-tatik": return { id: "gang-pintas", direction: 1, label: "Lewat gang pintas" };
    case "lapangan": return { id: "gang-pintas", direction: -1, label: "Lewat gang pintas" };
    default: return null;
  }
}

function updateExitButton() {
  const exit = nearbyExit();
  shortcut.hidden = !exit;
  if (exit && shortcutLabel.textContent !== exit.label) {
    shortcutLabel.textContent = exit.label;
    if (fullGameClock) {
      const icon = exit.price || exit.label.includes("Rp") ? "belanja" : exit.action === "desa" ? "dialog" : "keluar";
      shortcut.querySelector("img").src = "assets/ui/icons/24/" + icon + ".png";
    }
  }
  if (counterEntry) {
    const counter = scene?.konter;
    counterEntry.hidden = !counter || Math.abs(player.x - worldX(counter.x)) > worldX(counter.radius);
  }
}

function takeExit() {
  if (walkingPaused) return;
  const exit = nearbyExit();
  if (!exit) return;
  if (exit.id === "rumah-rina" && (!fullGameClock || !invitedInside())) return;
  if (exit.action === "catatan") {
    homeTitle.textContent = "Catatan di meja";
    homeText.textContent = fullGameClock ? morningNote() : "Periksa stok, rapikan etalase, dan ingat tutup konter sebelum pulang.";
    pauseSideWalk(true);
    homeDialog.showModal();
    return;
  }
  if (exit.action) {
    if (sideActions[exit.action]) sideActions[exit.action](exit);
    else playHomeTransition(exit.action);
    return;
  }
  showScene(exit.id, exit.direction, performance.now(), exit.entryX ?? doorPosition(exit.id, scene.id));
  world.focus({ preventScroll: true });
  player.facing = exit.direction === 1 ? "right" : "left";
  player.phase = 0;
  turn = null;
  queuedFacing = null;
  releaseInput();
  if (fullGameClock) saveShift();
}

function neighboringScene(step) {
  if (scene.batasJalan) return null;
  if (scene.id === "depan-konter" && step > 0) return "jalan-besar";
  if (scene.id === "jalan-besar") return step < 0 ? "depan-konter" : "jalan-melati";
  if (scene.id === "jalan-melati") return step < 0 ? "jalan-besar" : null;
  if (scene.id === "gang-pintas") {
    return step < 0 ? "warung-bu-tatik" : "lapangan";
  }
  return route[(route.indexOf(scene.id) + step + route.length) % route.length];
}

function walkToNeighbor(step, time) {
  const next = neighboringScene(step);
  if (!next) return;
  showScene(next, step, time, doorPosition(next, scene.id));
}

function heightInScene(location, character) {
  const reference = location.skalaKarakter;
  return reference ? characterMeters[character] * reference.piksel / reference.meter : 190;
}

function releaseInput() {
  input.clear();
  for (const button of directionButtons) button.removeAttribute("data-active");
}

function pauseSideWalk(paused) {
  walkingPaused = paused;
  releaseInput();
  queuedFacing = null;
  turn = null;
  previousTime = undefined;
}

function reset() {
  releaseInput();
  Object.assign(player, { x: 474, facing: "left", phase: 0, settleAt: 0 });
  turn = null;
  queuedFacing = null;
  if (environment) showScene("depan-konter");
}

function press(source, direction) {
  input.set(source, direction);
  queuedFacing = direction;
}

bindWalkControls(directionButtons, input, press, () => {
  releaseInput();
  queuedFacing = null;
}, () => walkingPaused);
window.addEventListener("keydown", event => {
  if (walkingPaused) return;
  if (event.key.toLowerCase() === "e" && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    takeExit();
    return;
  }
  const direction = keys[event.key] ?? keys[event.key.toLowerCase()];
  if (!direction || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (!event.repeat) press(event.code, direction);
});
window.addEventListener("keyup", event => input.delete(event.code));

for (const button of directionButtons) {
  const direction = button.dataset.move;
  button.addEventListener("click", event => {
    if (!walkingPaused && event.detail === 0) queuedFacing = direction;
  });
}

for (const button of characterButtons) {
  button.addEventListener("click", () => {
    if (player.character === button.dataset.character) return;
    player.character = button.dataset.character;
    playerName.textContent = names[player.character];
    for (const choice of characterButtons) choice.setAttribute("aria-pressed", choice === button);
    reset();
  });
}

for (const button of turnButtons) {
  button.addEventListener("click", () => {
    turnPose = button.dataset.turn;
    for (const choice of turnButtons) choice.setAttribute("aria-pressed", choice === button);
  });
}
document.querySelector("#reset")?.addEventListener("click", reset);
shortcut.addEventListener("click", takeExit);
function finishHomeInteraction() {
  homeDialog.close();
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
}

function closeHomeInteraction(event) {
  event.preventDefault();
  if (!homeDialog.hasAttribute("data-transition")) finishHomeInteraction();
}

homeDialog.addEventListener("cancel", closeHomeInteraction);
homeForm.addEventListener("submit", closeHomeInteraction);

async function fadeHomeScreen(from, to) {
  if (motionPreference.matches) return;
  await homeDialog.animate([{ opacity: from }, { opacity: to }], {
    duration: 320, easing: "ease-in-out",
  }).finished;
}

async function playHomeTransition(action) {
  const sleeping = action === "tidur";
  pauseSideWalk(true);
  homeForm.hidden = true;
  homeDialog.dataset.transition = action;
  homeTitle.textContent = sleeping ? "Tidur…" : "Mandi…";
  homeText.textContent = "";
  homeDialog.showModal();
  await fadeHomeScreen(0, 1);

  if (sleeping) {
    sleepUntilMorning();
    homeTitle.textContent = `Hari ${gameClock.day}`;
    homeText.textContent = formatGameTime(gameClock.minutes);
  } else {
    if (fullGameClock) {
      advanceGameTime(10);
      benefit(village.life,"mandi");
      saveShift();
    }
    homeTitle.textContent = "Selesai mandi";
    if (fullGameClock) homeText.textContent = "Badan segar lagi.";
  }

  await new Promise(resolve => setTimeout(resolve, 650));
  await fadeHomeScreen(1, 0);
  finishHomeInteraction();
  delete homeDialog.dataset.transition;
  homeForm.hidden = false;
}

function updateTurn(time, requested) {
  if (turn && time - turn.started >= turnDuration) {
    player.facing = turn.to;
    turn = null;
  }
  if (!turn && requested && requested !== player.facing) {
    turn = { started: time, from: player.facing, to: requested, middle: turnPose };
    player.phase = 0;
    player.settleAt = 0;
  }
  if (!turn) {
    queuedFacing = null;
    return null;
  }

  const elapsed = time - turn.started;
  // Once the destination profile is visible, finish this turn before starting another.
  if (elapsed < centerEnd) {
    if (requested) turn.to = requested;
    queuedFacing = null;
  }
  if (elapsed < centerStart) return turn.from;
  if (elapsed < centerEnd) return turn.middle;
  return turn.to;
}

let previousTime;
function animate(time) {
  tickGameClock(time);
  if (fullGameClock && playing) villageAmbience(time);
  if (walkingPaused) {
    requestAnimationFrame(animate);
    return;
  }
  const delta = Math.min((time - (previousTime ?? time)) / 1000, .04);
  previousTime = time;
  if (ambient.checked && !expandedView?.closest("[hidden]")) sceneElapsed += delta * 1000;
  const held = [...input.values()].at(-1);
  const requested = queuedFacing ?? held;
  const turning = updateTurn(time, requested);

  let pose = idle;
  const facing = turning ?? player.facing;
  let activity = turning ? "Berbalik" : "Diam";
  if (!turning && held === player.facing) {
    const step = held === "right" ? 1 : -1;
    const [minX, maxX] = scene.batasJalan ?? [40, worldX(scene.lebar) - 40];
    const nextX = Math.max(minX, Math.min(maxX,
      player.x + step * walkSpeed * delta));
    const distance = Math.abs(player.x - nextX);
    if (distance > 0) {
      player.x = nextX;
      const stride = 87 * heightInScene(scene, player.character) / 190;
      player.phase = (player.phase + distance / stride) % 1;
      player.settleAt = time + 80;
      pose = walk[Math.floor(player.phase * walk.length)];
      activity = "Berjalan";
    }
    if ((step < 0 && nextX === minX) || (step > 0 && nextX === maxX)) {
      walkToNeighbor(step, time);
    }
  }
  if (activity === "Diam") {
    if (time < player.settleAt) pose = player.phase < .5 ? walk[1] : walk[4];
    else player.phase = 0;
  }
  const faceLabel = facing === "down" ? "Depan" : facing === "up" ? "Belakang" : labels[facing];
  const status = `${activity} · ${faceLabel}`;
  if (movement.textContent !== status) movement.textContent = status;

  updateExitButton();
  for (const props of sideSceneProps) props.update?.(scene.id, player.x);
  const scale = worldWidth / environment.lebar;
  const zoom = scene.zoom ?? 1.12;
  const viewWidth = Math.min(scene.lebar, viewAspect * environment.tinggi) / zoom;
  const viewHeight = viewWidth / viewAspect;
  if (fullGameClock && requested) seatedPlayer = null;
  const sitting = fullGameClock && playerAtTea();
  const focusX = sitting ? (teaSeat.x + seatX) / 2 : player.x / scale;
  const cameraX = Math.max(0, Math.min(scene.lebar - viewWidth, focusX - viewWidth / 2));
  const cameraY = (environment.tinggi - viewHeight) * .72;
  const ambientTime = ambient.checked ? time : 0;
  context.save();
  context.scale(world.width / viewWidth, world.height / viewHeight);
  context.translate(-cameraX, -cameraY);
  drawSideBackground(context, environment, scene, cameraX, viewWidth, ambientTime);
  drawSideAnimals(context, environment, scene, cameraX, viewWidth, ambient.checked ? sceneElapsed : 0);
  for (const props of sideSceneProps) props.draw?.(context, scene.id, ambientTime);
  const x = player.x / scale;
  const characterHeight = heightInScene(scene, player.character);
  const groundY = scene.garisPijak ?? environment.garisPijak;
  ellipse(context, "#241e1d70", x, groundY + 1, characterHeight * .126, characterHeight * .032);
  const shop = fullGameClock && shopInfo[scene.id];
  if (!shop && !(sitting && drawSeatedGuest(context,player.character,x,groundY,characterHeight))) {
    drawSprite(context, player.character, facing, pose, x, groundY, characterHeight);
  }
  drawSideForeground(context, environment, scene, ambientTime, cameraX, viewWidth);
  for (const props of sideSceneProps) props.front?.(context, scene.id, ambientTime);
  if (shop) drawSprite(context, player.character, facing, pose, x, groundY + 35, characterHeight * 1.12);
  if (fullGameClock) drawRain(context, cameraX, viewWidth, ambientTime);
  context.restore();
  for (const props of sideSceneProps) props.overlay?.(time, cameraX, cameraY, viewWidth, viewHeight);
  const fade = fadeStarted ? Math.max(0, 1 - (time - fadeStarted) / 230) : 0;
  if (!motionPreference.matches && fade) {
    context.fillStyle = `rgba(16,25,20,${fade * .72})`;
    context.fillRect(0, 0, world.width, world.height);
  }
  requestAnimationFrame(animate);
}

Promise.all([loadSideEnvironment(), ...Object.values(images).map(image => image.decode())])
  .then(([loaded]) => {
    environment = loaded;
    [[...route, "kios-bunga-interior", "gang-pintas", "rumah-pemain"], ["jalan-besar", "jalan-melati", "roti-kenanga", ...mallInteriors]].forEach((ids, index) => {
      const list = routeLists[index];
      if (!list) return;
      for (const id of ids) {
        const item = document.createElement("li");
        item.dataset.scene = id;
        item.textContent = environment.scenes.get(id).nama;
        list.append(item);
      }
    });
    showScene("depan-konter");
    document.dispatchEvent(new Event("sidewalkready"));
    requestAnimationFrame(animate);
  })
  .catch(() => {
    movement.textContent = "Aset gagal dimuat";
    document.dispatchEvent(new Event("sidewalkerror"));
  });
