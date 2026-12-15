// Cuaca tetap sama saat memuat ulang hari yang sama.
function isDrizzling(day, minutes) {
  const start = day % 2 ? 14 * 60 : 16 * 60;
  return (day % 5 === 2 || day % 7 === 5) && minutes >= start && minutes < start + 48;
}

function drawRain(ctx, cameraX, width, time) {
  if (!scene.sky.aset.startsWith("langit-") || !isDrizzling(gameClock.day,gameClock.minutes)) return;
  ctx.save();
  ctx.fillStyle = "#1c314e55";
  ctx.fillRect(cameraX,0,width,environment.tinggi);
  ctx.strokeStyle = "#e1f5ff85";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = cameraX + (i*523.61 + time*.14) % width;
    const y = (i*971.3 + time*(.72 + .07*(i%4))) % environment.tinggi;
    ctx.moveTo(x,y);
    ctx.lineTo(x+3,y+16);
  }
  ctx.stroke();
  ctx.restore();
}

// Pemandangan di luar jendela memakai warga di ruas konter dengan sudut pandang terbalik.
const counterStreet = document.querySelector("#counter-street").getContext("2d");
function windowWalkers() {
  const ctx = counterStreet;
  ctx.clearRect(0,0,960,540);
  ctx.save();
  ctx.beginPath();
  ctx.rect(368,149,308,211);
  ctx.clip();
  for (const {resident,visit,x,frame,left} of residentsAt(gang)) {
    if (Math.abs(x-1635)>520 || visit.counterStop) continue;
    const sheet = residentWalkSheet(resident.id);
    const feet = 365;
    const center = 522 - (x-1635)*.57;
    if (sheet.naturalWidth && !drawRoutine(ctx,resident.id,visit,center,feet,164,!left,frame)) {
      drawResidentFrame(ctx,sheet,frame,center,feet,124,178,!left);
    }
  }
  ctx.restore();
}

const soundToggle = document.querySelector("#suara-desa");
let villageAudio;
function enableSounds() {
  if (!soundToggle.checked || !window.AudioContext) return;
  villageAudio ??= new AudioContext();
  if (villageAudio.state === "suspended") villageAudio.resume().catch(() => {});
}
document.addEventListener("pointerdown", enableSounds, { once:true });
document.addEventListener("keydown", enableSounds, { once:true });
soundToggle.addEventListener("change",enableSounds);

function tone(from,to,duration,volume,delay = 0, type = "sine") {
  if (!soundToggle.checked || villageAudio?.state !== "running" || document.hidden) return;
  const origin = villageAudio.currentTime + delay;
  const oscillator = villageAudio.createOscillator();
  const gain = villageAudio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from,origin);
  oscillator.frequency.exponentialRampToValueAtTime(to,origin+duration);
  gain.gain.setValueAtTime(.0001,origin);
  gain.gain.exponentialRampToValueAtTime(volume,origin+duration*.2);
  gain.gain.exponentialRampToValueAtTime(.0001,origin+duration);
  oscillator.connect(gain).connect(villageAudio.destination);
  oscillator.start(origin);
  oscillator.stop(origin+duration);
}

let nextSound = 0;
let nextWindow = 0;
function villageAmbience(frame) {
  if (!counterScreen.hidden && !counterFront.hidden && frame >= nextWindow) {
    nextWindow = frame + 50;
    windowWalkers();
  }
  if (frame < nextSound || document.hidden || document.querySelector("dialog[open]") || !filmScreen.hidden) return;
  nextSound = frame + 17000 + Math.random()*8000;
  if (guestWaiting(giftProgress.social.partner) && scene.id === "rumah-pemain") {
    tone(240,120,.14,.075);
    tone(240,110,.14,.065,.25);
  } else if (gameClock.minutes < 610 && (!scene.batasJalan || scene.id === "rumah-pemain")) {
    tone(1680,2660,.16,.021);
    tone(2180,1480,.18,.023,.17);
    tone(1970,2450,.12,.015,.46);
  } else if (gameClock.minutes > 1120 && [ronda,gang].includes(scene.id)) {
    tone(520,450,.25,.03);
    tone(420,350,.27,.03,.28);
  }
}
