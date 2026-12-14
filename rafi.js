function recordRafiCounterVisit(before, after) {
  if (counterRun.closedOn !== gameClock.day || counterRun.rafiMissedOn === gameClock.day) return;
  const scheduled = counterRun.week ? activeBusinessShift()?.orders.find(order => order.portrait === "rafi") : null;
  const rafi = residents.find(resident => resident.id === "rafi");
  const stop = rafi.visits.find(visit => visit.counterStop);
  const start = counterRun.week ? scheduled?.from
    : currentResidentVisit(rafi, gameClock.day, stop.from) === stop ? stop.from : undefined;
  if (before < start && after >= start) {
    counterRun.rafiMissedOn = gameClock.day;
    return true;
  }
}

const rafiClosingOpening = "Kemarin aku sempat mampir, tapi konternya sudah tutup.";
const rafiClosingQuestion = "Tumben, kenapa tutup lebih awal?";

const rafiClosingAnswers = {
  rest: {
    label: "Aku butuh istirahat",
    reaction: "Oh, pantes. Istirahat dulu kalau capek. Aku bisa mampir lain kali.",
    recall: "Gimana, sudah cukup istirahat? Waktu itu kamu bilang lagi capek.",
    expression: "bright",
  },
  urgent: {
    label: "Ada urusan mendadak",
    reaction: "Wah, semoga urusannya sudah beres. Aku cuma mau memastikan kamu baik-baik saja.",
    recall: "Urusan yang mendadak itu sudah beres? Waktu itu kamu bilang harus buru-buru pergi.",
    expression: "calm",
  },
  neighbors: {
    label: "Aku bantu warga di lapangan",
    reaction: "Oh, lagi bantu di lapangan toh. Pantesan aku nggak ketemu kamu di konter.",
    recall: "Kamu sempat cerita bantu warga di lapangan. Kalau ada kegiatan lagi, kabarin aku, ya.",
    expression: "bright",
  },
};

function restoreRafiMemory(saved) {
  if (!saved || !Object.hasOwn(rafiClosingAnswers, saved.answer) || typeof saved.encounter !== "string") return null;
  return { answer: saved.answer, encounter: saved.encounter, recalled: saved.recalled === true };
}

function rafiClosingConversation(encounter) {
  if (counterRun.rafiMissedOn === gameClock.day - 1) {
    const cable = counterRun.promises?.story?.outcome === "missed" &&
      counterRun.promises.story.day + Number(counterRun.promises.story.postponed) === counterRun.rafiMissedOn;
    const opening = cable ? "Kemarin aku menunggu di depan konter buat ambil kabel. Akhirnya aku beli di tempat lain." : rafiClosingOpening;
    const question = cable ? "Ada apa kemarin? Lain kali kabari dulu, ya." : rafiClosingQuestion;
    return {
      line: `${opening} ${question}`,
      opening, question,
      awaitingAnswer: true,
    };
  }

  const memory = counterRun.rafiMemory;
  if (!memory || memory.recalled) return null;
  const answer = rafiClosingAnswers[memory.answer];
  if (memory.encounter === encounter) return { line: answer.reaction, expression: answer.expression };

  memory.recalled = true;
  saveShift();
  return { line: answer.recall };
}

function renderRafiAnswers(group, encounter, onAnswer) {
  renderDialogueAnswers(group, rafiClosingAnswers, (id, answer) => {
    if (counterRun.rafiMissedOn !== gameClock.day - 1) return;
    counterRun.rafiMemory = { answer: id, encounter, recalled: false };
    counterRun.rafiMissedOn = null;
    group.hidden = true;
    onAnswer(answer);
    saveShift();
  });
}
