const naraCloseAffinity = 3;

function restoreFlowerRumor(saved) {
  if (!saved || !giftCatalog.some(product => product.id === saved.flower && product.shop === "florist") ||
      !Number.isSafeInteger(saved.seenOn) || saved.seenOn < 1) return null;
  const heardOn = Number.isSafeInteger(saved.heardOn) && saved.heardOn >= saved.seenOn ? saved.heardOn : null;
  return { flower: saved.flower, seenOn: saved.seenOn, heardOn, discussed: heardOn !== null && saved.discussed === true };
}

function witnessRafiFlower(product, recipient) {
  if (recipient !== "rafi" || product.shop !== "florist") return false;
  const nearby = residentsAt(scene.id, sceneElapsed);
  const rafi = nearby.find(actor => actor.resident.id === "rafi");
  const tatik = nearby.find(actor => actor.resident.id === "bu-tatik");
  if (!rafi || !tatik || Math.abs(tatik.x - rafi.x) > 170 || !positionNear(player.x, tatik.x, 145)) return false;

  giftProgress.flowerRumor = { flower: product.id, seenOn: gameDay, heardOn: null, discussed: false };
  return true;
}

function passFlowerRumor(before, after) {
  const rumor = giftProgress.flowerRumor;
  if (!rumor || rumor.heardOn !== null) return;

  const tatik = residents.find(resident => resident.id === "bu-tatik");
  const meeting = tatik.visits.find(visit => visit.where === "lapangan");
  if (before >= meeting.from || after < meeting.from || currentResidentVisit(tatik, gameDay, meeting.from) !== meeting) return;

  const nara = residents.find(resident => resident.id === "nara");
  if (currentResidentVisit(nara, gameDay, meeting.from)?.where !== meeting.where) return;

  rumor.heardOn = gameDay;
  saveShift();
}

function flowerRumorReady() {
  const rumor = giftProgress.flowerRumor;
  return Boolean(rumor && rumor.heardOn !== null && !rumor.discussed);
}

function flowerRumorLine(id) {
  const rumor = giftProgress.flowerRumor;
  if (!rumor || rumor.discussed || (id !== "bu-tatik" && id !== "nara")) return "";

  const flower = giftCatalog.find(product => product.id === rumor.flower).name.toLowerCase();
  if (id === "bu-tatik") {
    return rumor.heardOn === null
      ? `Ibu lihat kamu kasih ${flower} ke Rafi. Dia kelihatan senang dapat bunganya.`
      : `Ibu sempat cerita ke Nara soal ${flower} yang kamu kasih ke Rafi.`;
  }
  if (!flowerRumorReady()) return "";

  rumor.discussed = true;
  saveShift();
  return naraAffinity() >= naraCloseAffinity
    ? `Bu Tatik bilang kamu kasih ${flower} ke Rafi. Aku jadi kepikiran. Kamu lagi dekat sama dia?`
    : `Bu Tatik cerita kamu kasih ${flower} ke Rafi. Semoga dia suka bunganya, ya.`;
}
