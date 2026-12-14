const naraCloseAffinity = 3;
const naraFlowerAnswers = {
  friends: {
    label: "Bunganya buat teman, kok.",
    line: "Oh, begitu. Makasih sudah jelasin. Aku lega bisa ngomongin ini sama kamu.",
    recall: "Aku ingat kamu bilang bunganya buat teman. Aku senang kita sempat ngobrol terus terang.",
    delta: .5,
    expression: "bright",
  },
  closer: {
    label: "Aku memang lagi dekat sama Rafi.",
    line: "Oh… aku perlu waktu buat mencerna. Makasih sudah jujur sama aku.",
    recall: "Aku masih ingat kamu bilang lagi dekat sama Rafi. Aku menghargai kamu mau cerita terus terang.",
    delta: 0,
  },
  dismissive: {
    label: "Kamu kepo banget, sih.",
    line: "Aku tadi tanya baik-baik. Jawabanmu bikin aku agak sakit hati.",
    recall: "Aku masih kepikiran cara kita ngobrol soal bunga itu. Kalau nanti kita bahas lagi, aku ingin ngobrol baik-baik.",
    delta: -.5,
  },
};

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

function tatikFlowerConversation() {
  const rumor = giftProgress.flowerRumor;
  if (!rumor || rumor.discussed) return null;

  const flower = giftCatalog.find(product => product.id === rumor.flower).name.toLowerCase();
  if (rumor.heardOn === null) {
    return {
      line: `Ibu lihat kamu kasih ${flower} ke Rafi. Dia kelihatan senang dapat bunganya.`,
      choices: {
        gift: { label: "Aku senang dia suka, Bu.", line: "Iya, habis itu dia masih senyum waktu pamit dari warung.", expression: "bright" },
        noticed: { label: "Ibu sempat lihat, ya?", line: "Iya, Ibu pas lagi beresin meja di dekat kalian." },
      },
    };
  }
  return {
    line: `Ibu sempat cerita ke Nara soal ${flower} yang kamu kasih ke Rafi.`,
    choices: {
      told: { label: "Ibu cerita apa ke Nara?", line: `Ibu bilang kamu kasih ${flower} ke Rafi waktu dia mampir ke warung. Itu yang Ibu lihat.` },
      nara: { label: "Nara bilang apa, Bu?", line: "Dia sempat tanya jenis bunganya. Habis itu kami lanjut beresin kudapan." },
    },
  };
}

function restoreNaraFlowerMemory(saved) {
  if (!saved || !Object.hasOwn(naraFlowerAnswers, saved.answer) || typeof saved.encounter !== "string") return null;
  return { answer: saved.answer, encounter: saved.encounter, recalled: saved.recalled === true };
}

function naraFlowerTopicAvailable(encounter) {
  const memory = giftProgress.naraFlowerMemory;
  return flowerRumorReady() || Boolean(memory && !memory.recalled && memory.encounter !== encounter);
}

function naraFlowerConversation(encounter) {
  if (flowerRumorReady()) {
    const rumor = giftProgress.flowerRumor;
    const flower = giftCatalog.find(product => product.id === rumor.flower).name.toLowerCase();
    if (naraAffinity() >= naraCloseAffinity) {
      const opening = `Bu Tatik bilang kamu kasih ${flower} ke Rafi.`;
      const question = "Aku jadi kepikiran. Kamu lagi dekat sama dia?";
      return {
        line: `${opening} ${question}`,
        opening,
        question,
        awaitingAnswer: true,
      };
    }
    rumor.discussed = true;
    saveShift();
    return { line: `Bu Tatik cerita kamu kasih ${flower} ke Rafi. Semoga dia suka bunganya, ya.` };
  }

  const memory = giftProgress.naraFlowerMemory;
  if (!memory || memory.recalled) return null;
  const answer = naraFlowerAnswers[memory.answer];
  if (memory.encounter === encounter) return answer;
  memory.recalled = true;
  saveShift();
  return { line: answer.recall };
}

function renderNaraFlowerAnswers(group, encounter, onAnswer) {
  const rumor = giftProgress.flowerRumor;
  renderDialogueAnswers(group, naraFlowerAnswers, (id, answer) => {
    if (giftProgress.flowerRumor !== rumor || !flowerRumorReady() || naraAffinity() < naraCloseAffinity) return;
    const before = naraAffinity();
    const after = Math.min(5, before + answer.delta);
    if (after !== before) {
      // Set the effective total so a loss is visible even when gifts and story hearts already exceed five.
      giftProgress.residents.nara.affinityUnits = (after - naraStoryAffinity()) * 2;
    }
    rumor.discussed = true;
    giftProgress.naraFlowerMemory = { answer: id, encounter, recalled: false };
    group.hidden = true;
    saveShift();
    onAnswer(answer, after - before);
  });
}

function showNaraAffinityEffect(element, delta) {
  element.textContent = delta ? `Keakraban Nara ${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")}`
    : "Keakraban Nara tetap";
  element.hidden = false;
}
