const world = document.querySelector("#world");
const context = world.getContext("2d");
const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const startingPosition = { x: 425, y: 748 };
const walkSpeed = 156;
const settleDuration = 85;

const mapWidth = 1536;
const mapHeight = 1024;
const walkable = [
  [171, 257, 239, 758],  // West lane
  [195, 258, 1246, 293], // North lane
  [1188, 268, 1248, 758], // East lane
  [196, 715, 1234, 766], // South lane
  [716, 745, 785, 917],  // Passage to the main road
  [221, 510, 1101, 537], // Shortcut between the houses
  [1080, 248, 1107, 531], // Shortcut bend and north junction
  [1074, 190, 1115, 269], // Court gate
  [981, 103, 1350, 205], // Court
];
const places = [
  { name: "Konter Pulsa", x: 425, y: 749, radius: 38,
    description: "Kontermu ada di dekat mulut gang. Dari sini kamu bisa belok ke warung atau mengikuti jalan ke pos ronda." },
  { name: "Warung Bu Tatik", x: 196, y: 519, radius: 34,
    description: "Bu Tatik biasanya sudah buka sebelum konter. Tepat di seberang warung ada gang sempit yang tembus ke lapangan." },
  { name: "Kios Bunga Nara", x: 380, y: 276, radius: 37,
    description: "Ember bunga berjajar di tepi jalan. Nara biasa merangkai pesanan di sini sebelum membantu dekorasi acara warga di lapangan." },
  { name: "Lapangan", x: 1094, y: 190, radius: 43,
    description: "Pagi dipakai senam, sore dipakai main bola. Dari pintu lapangan kamu bisa pulang lewat gang pintas atau memutar lewat pos ronda." },
  { name: "Pos Ronda", x: 1223, y: 600, radius: 39,
    description: "Pos Pak Seno ada di bawah pohon mangga. Rafi kadang duduk di bangku sini sepulang narik." },
  { name: "Gang Pintas", x: 711, y: 523, radius: 37,
    description: "Jalur ini menghubungkan warung dengan lapangan. Ikuti garis kuning di antara rumah, lalu belok ke utara di ujungnya." },
];

const characterButtons = [...document.querySelectorAll("[data-character]")];
const directionButtons = [...document.querySelectorAll("[data-move]")];
const movement = document.querySelector("#movement");
const playerName = document.querySelector("#player-name");
const area = document.querySelector("#area");
const download = document.querySelector("#download");
const mapToggle = document.querySelector("#map-toggle");
const inspect = document.querySelector("#inspect");
const dialog = document.querySelector("#place-dialog");
const placeList = document.querySelector("#places");
const visitedCount = document.querySelector("#visited-count");
const placeRows = places.map(place => {
  const row = document.createElement("li");
  const label = document.createElement("span");
  const status = document.createElement("span");
  label.textContent = place.name;
  status.className = "visited";
  row.append(label, status);
  placeList.append(row);
  return { row, status };
});

const activeInputs = new Map();
const visited = new Set();
const player = {
  ...startingPosition,
  character: "alya",
  direction: "down",
  phase: 0,
  settledAt: 0,
};
const camera = { x: 0, y: 0 };
let nearby = -1;
let overview = false;
let ready = false;

function spriteSheet(character) {
  const sheet = document.createElement("canvas");
  const width = 330;
  const height = 512;
  const frames = [idle, ...walk];
  sheet.width = width * frames.length;
  sheet.height = height * 4;
  const ctx = sheet.getContext("2d");
  ["up", "down", "left", "right"].forEach((direction, row) => {
    frames.forEach((pose, column) => {
      drawSprite(ctx, character, direction, pose, (column + .5) * width, row * height + 499, 475);
    });
  });
  return sheet.toDataURL("image/png");
}

download.addEventListener("click", event => {
  if (!ready) {
    event.preventDefault();
    return;
  }
  download.href = spriteSheet(player.character);
  download.download = `konterku-${player.character}-sprite.png`;
});

function setFacing(direction) {
  if (player.direction === direction) return;
  player.phase = 0;
  player.settledAt = 0;
  player.direction = direction;
}

function releaseInputs() {
  activeInputs.clear();
  for (const button of directionButtons) button.removeAttribute("data-active");
}

function reset() {
  releaseInputs();
  Object.assign(player, startingPosition, { direction: "down", phase: 0, settledAt: 0 });
  followPlayer(1);
}

function toggleMap() {
  overview = !overview;
  mapToggle.setAttribute("aria-pressed", overview);
  mapToggle.firstChild.textContent = overview ? "Perbesar tampilan " : "Lihat denah ";
}

function checkNearby() {
  const index = places.findIndex(place => Math.hypot(place.x - player.x, place.y - player.y) <= place.radius);
  if (index === nearby) return;
  nearby = index;
  const place = places[index];
  area.textContent = place ? place.name : "Jalur komplek";
  inspect.hidden = !place;
  if (place) inspect.querySelector("span").textContent = `Singgah · ${place.name}`;
  placeRows.forEach(({ row }, position) => { row.dataset.nearby = position === index; });
}

function openPlace() {
  const place = places[nearby];
  if (!ready || !place || dialog.open) return;
  releaseInputs();
  visited.add(nearby);
  placeRows[nearby].status.textContent = "✓ Singgah";
  visitedCount.textContent = `${visited.size} / ${places.length} disinggahi`;
  document.querySelector("#place-name").textContent = place.name;
  document.querySelector("#place-description").textContent = place.description;
  dialog.showModal();
}

mapToggle.addEventListener("click", toggleMap);
inspect.addEventListener("click", openPlace);
document.querySelector("#reset").addEventListener("click", reset);
for (const button of characterButtons) {
  button.addEventListener("click", () => {
    if (player.character === button.dataset.character) return;
    player.character = button.dataset.character;
    playerName.textContent = names[player.character];
    for (const item of characterButtons) item.setAttribute("aria-pressed", item === button);
    reset();
  });
}

const keys = {
  ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
};
window.addEventListener("keydown", event => {
  if (dialog.open || event.ctrlKey || event.metaKey || event.altKey ||
      event.target.matches("input, textarea, select, [contenteditable]")) return;
  const key = event.key.toLowerCase();
  const direction = keys[event.key] ?? keys[key];
  if (direction) {
    event.preventDefault();
    if (!event.repeat) activeInputs.set(event.code, direction);
  } else if (!event.repeat && key === "e") {
    openPlace();
  } else if (!event.repeat && key === "p") {
    toggleMap();
  }
});
window.addEventListener("keyup", event => activeInputs.delete(event.code));
window.addEventListener("blur", releaseInputs);
for (const button of directionButtons) {
  button.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    activeInputs.set(event.pointerId, button.dataset.move);
    button.dataset.active = "true";
  });
  const release = event => {
    activeInputs.delete(event.pointerId);
    button.removeAttribute("data-active");
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("click", event => {
    if (event.detail === 0) {
      setFacing(button.dataset.move);
      movePlayer(directions[button.dataset.move], 12);
    }
  });
}

function movePlayer(vector, distance) {
  const x = player.x + vector.x * distance;
  const y = player.y + vector.y * distance;
  if (!walkable.some(([left, top, right, bottom]) =>
    x >= left && x <= right && y >= top && y <= bottom)) return 0;
  player.x = x;
  player.y = y;
  return distance;
}

function followPlayer(weight) {
  const width = 790;
  const height = width * world.height / world.width;
  const x = Math.max(0, Math.min(mapWidth - width, player.x - width / 2));
  const y = Math.max(0, Math.min(mapHeight - height, player.y - height / 2));
  camera.x += (x - camera.x) * weight;
  camera.y += (y - camera.y) * weight;
}

function drawScene(pose) {
  const zoom = world.width / (overview ? mapWidth : 790);
  context.setTransform(zoom, 0, 0, zoom, overview ? 0 : -camera.x * zoom, overview ? 0 : -camera.y * zoom);
  context.drawImage(images.komplek, 0, 0, mapWidth, mapHeight);
  for (const [index, place] of places.entries()) {
    if (!overview && index !== nearby) continue;
    ellipse(context, "#182820c8", place.x, place.y, 10, 5);
    ellipse(context, index === nearby ? "#f9d486" : "#d9bd82", place.x, place.y, 6, 3);
  }
  const height = 61;
  ellipse(context, "#22272085", player.x + 1, player.y + 1, 9, 3);
  drawSprite(context, player.character, player.direction, pose, player.x, player.y, height);
  if (overview) {
    ellipse(context, "#203327d9", player.x, player.y - height - 10, 9, 9);
    ellipse(context, "#ffe09a", player.x, player.y - height - 10, 5, 5);
  }
  context.resetTransform();
}

let previousTime;
function animate(time) {
  const delta = Math.min((time - (previousTime ?? time)) / 1000, .04);
  previousTime = time;
  const direction = [...activeInputs.values()].at(-1);
  if (direction) setFacing(direction);
  const distance = direction ? movePlayer(directions[direction], walkSpeed * delta) : 0;
  let pose = idle;
  if (distance) {
    const strideLength = directions[direction].x ? 46 : 38;
    player.phase = (player.phase + distance / strideLength) % 1;
    player.settledAt = time + settleDuration;
    pose = walk[Math.floor(player.phase * walk.length)];
  } else if (time < player.settledAt) {
    pose = player.phase < .5 ? walk[1] : walk[4];
  } else {
    player.phase = 0;
  }

  const status = `${distance ? "Berjalan" : "Diam"} · ${labels[player.direction]}`;
  if (movement.textContent !== status) movement.textContent = status;
  checkNearby();
  followPlayer(1 - Math.exp(-10 * delta));
  drawScene(pose);
  requestAnimationFrame(animate);
}

Promise.all(Object.values(images).map(image => image.decode()))
  .then(() => {
    ready = true;
    followPlayer(1);
    requestAnimationFrame(animate);
  })
  .catch(() => { movement.textContent = "Aset gagal dimuat"; });
