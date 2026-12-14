const naraFlowerReplies = {
  friendly: {
    friends: {
      label: "Bunganya buat teman, kok.",
      line: "Manis juga. Lain kali kalau mau bungkus buat teman, aku bisa bantu pilih kertasnya.",
      recall: "Kalau kapan-kapan mau cari bunga buat teman lagi, mampir ke kios, ya.",
      delta: .5,
      expression: "bright",
    },
    closer: {
      label: "Aku memang lagi dekat sama Rafi.",
      line: "Oh, semoga kalian bisa cari waktu ketemu lagi. Rafi sering lewat sini, kok.",
      recall: "Rafi sempat lewat tadi. Aku jadi ingat obrolan kita soal bunga.",
      delta: 0,
      expression: "terkejut",
    },
    dismissive: {
      label: "Aku mau simpan ceritanya sendiri.",
      line: "Boleh. Aku cuma penasaran karena Bu Tatik cerita soal bunganya.",
      recall: "Waktu itu kamu ingin simpan cerita soal bunga sendiri. Tenang, aku ingat.",
      delta: 0,
    },
  },
  romantic: {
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
      expression: "terkejut",
    },
    dismissive: {
      label: "Kamu kepo banget, sih.",
      line: "Aku tadi tanya baik-baik. Jawabanmu bikin aku agak sakit hati.",
      recall: "Aku masih kepikiran cara kita ngobrol soal bunga itu. Kalau nanti kita bahas lagi, aku ingin ngobrol baik-baik.",
      delta: -.5,
      expression: "cemberut",
    },
  },
};

function restoreFlowerRumors(saved) {
  const records = Array.isArray(saved?.flowerRumors) ? saved.flowerRumors : [saved?.flowerRumor];
  return records.flatMap(record => {
    if (!record || record.discussed || !giftCatalog.some(product => product.id === record.flower && product.shop === "florist") ||
        !Number.isSafeInteger(record.seenOn) || record.seenOn < 1) return [];
    const heardOn = Number.isSafeInteger(record.heardOn) && record.heardOn >= record.seenOn ? record.heardOn : null;
    return [{
      flower: record.flower, seenOn: record.seenOn, seenAt: validGameMinutes(record.seenAt), seenWhere: record.seenWhere ?? null,
      heardOn, heardAt: heardOn === null ? null : validGameMinutes(record.heardAt ?? 900),
      heardWhere: heardOn === null ? null : record.heardWhere ?? "lapangan",
      romantic: record.romantic === true,
      tatikNote: ["seen", "told"].includes(record.tatikNote) ? record.tatikNote : null,
    }];
  });
}

function witnessRafiFlower(product, recipient) {
  if (recipient !== "rafi" || product.shop !== "florist" || gameScreen.hidden) return false;
  const nearby = residentsAt(scene.id);
  const rafi = nearby.find(actor => actor.resident.id === "rafi");
  const tatik = nearby.find(actor => actor.resident.id === "bu-tatik");
  if (!rafi || !tatik || Math.abs(tatik.x - rafi.x) > 170 ||
      !positionNear(player.x, rafi.x, 175) || !positionNear(player.x, tatik.x, 145)) return false;

  giftProgress.flowerRumors.push({
    flower: product.id, seenOn: gameClock.day, seenAt: Math.floor(gameClock.minutes), seenWhere: scene.id,
    heardOn: null, heardAt: null, heardWhere: null, romantic: false, tatikNote: null,
  });
  return true;
}

function passFlowerRumor(before, after) {
  const pending = giftProgress.flowerRumors.filter(rumor => rumor.heardOn === null);
  if (!pending.length) return false;
  const tatik = residents.find(resident => resident.id === "bu-tatik");
  const nara = residents.find(resident => resident.id === "nara");
  const day = gameClock.day;

  for (let minute = Math.floor(before) + 1; minute <= Math.floor(after); minute++) {
    const tatikVisit = effectiveResidentVisit(tatik, day, minute);
    const naraVisit = effectiveResidentVisit(nara, day, minute);
    if (!tatikVisit || naraVisit?.where !== tatikVisit.where) continue;
    const tatikPose = residentPose(tatik, tatikVisit, minute);
    const naraPose = residentPose(nara, naraVisit, minute);
    if (Math.abs(tatikPose.x - naraPose.x) > 150) continue;

    const witnessed = pending.filter(rumor => rumor.seenOn < day || (rumor.seenOn === day && rumor.seenAt < minute));
    if (!witnessed.length) continue;
    for (const rumor of witnessed) {
      Object.assign(rumor, { heardOn: day, heardAt: minute, heardWhere: tatikVisit.where, romantic: romanceLevel("nara") > 0 });
    }
    return true;
  }
  return false;
}

function flowerName(rumor) {
  return giftCatalog.find(product => product.id === rumor.flower).name.toLowerCase();
}

function tatikFlowerConversation() {
  const rumor = giftProgress.flowerRumors.find(record =>
    record.tatikNote !== (record.heardOn === null ? "seen" : "told"));
  if (!rumor) return null;
  const flower = flowerName(rumor);
  const stage = rumor.heardOn === null ? "seen" : "told";
  const reply = (label, line) => ({
    label,
    action: () => {
      rumor.tatikNote = stage;
      saveShift();
      return { line };
    },
  });
  if (stage === "seen") {
    const place = environment.scenes.get(rumor.seenWhere)?.nama;
    return {
      line: `Ibu lihat kamu kasih ${flower} ke Rafi. Dia kelihatan senang dapat bunganya.`,
      choices: {
        gift: reply("Aku senang dia suka, Bu.", "Iya, dia masih senyum setelah terima bunganya."),
        noticed: reply("Ibu sempat lihat, ya?", place
          ? `Iya, Ibu ada di dekat kalian di ${place} waktu itu.` : "Iya, Ibu ada di dekat kalian waktu itu."),
      },
    };
  }
  const place = environment.scenes.get(rumor.heardWhere)?.nama;
  return {
    line: `Ibu sempat ketemu Nara dan cerita soal ${flower} yang kamu kasih ke Rafi.`,
    choices: {
      told: reply("Ibu cerita apa ke Nara?", `Ibu bilang kamu kasih ${flower} ke Rafi. Itu yang Ibu lihat.`),
      nara: reply("Nara bilang apa, Bu?", place
        ? `Ibu ketemu dia di ${place} sekitar pukul ${formatGameTime(rumor.heardAt)}. Dia sempat tanya jenis bunganya.`
        : "Dia sempat tanya jenis bunganya."),
    },
  };
}

function restoreNaraFlowerMemory(saved) {
  const tone = saved?.tone === "friendly" ? "friendly" : "romantic";
  if (!saved || !Object.hasOwn(naraFlowerReplies[tone], saved.answer) || typeof saved.encounter !== "string") return null;
  return { tone, answer: saved.answer, encounter: saved.encounter, recalled: saved.recalled === true };
}

function naraFlowerConversation(encounter) {
  const memory = giftProgress.naraFlowerMemory;
  if (memory && !memory.recalled) {
    const answer = naraFlowerReplies[memory.tone][memory.answer];
    if (memory.encounter === encounter) return answer;
    memory.recalled = true;
    saveShift();
    return { line: answer.recall };
  }

  const rumor = giftProgress.flowerRumors.find(record => record.heardOn !== null);
  if (!rumor) return null;
  const opening = `Bu Tatik bilang kamu kasih ${flowerName(rumor)} ke Rafi.`;
  const question = rumor.romantic ? "Aku jadi kepikiran. Kamu lagi dekat sama dia?"
    : "Apa ada acara khusus, atau kamu lagi ingin kasih hadiah saja?";
  return {
    line: `${opening} ${question}`, opening, question, awaitingAnswer: true,
    expression: rumor.romantic ? "cemberut" : "calm",
    renderAnswers: (group, onAnswer) => renderNaraFlowerAnswers(group, encounter, rumor, onAnswer),
  };
}

function renderNaraFlowerAnswers(group, encounter, rumor, onAnswer) {
  const tone = rumor.romantic ? "romantic" : "friendly";
  renderDialogueAnswers(group, naraFlowerReplies[tone], (id, answer) => {
    const index = giftProgress.flowerRumors.indexOf(rumor);
    if (index < 0 || rumor.heardOn === null) return;
    const effect = rumor.romantic ? changeRomance("nara", answer.delta) : changeFriendship("nara", answer.delta);
    giftProgress.flowerRumors.splice(index, 1);
    giftProgress.naraFlowerMemory = { tone, answer: id, encounter, recalled: false };
    group.hidden = true;
    saveShift();
    onAnswer({ ...answer, effect });
  });
}
