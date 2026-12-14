const rafiClosingQuestion = "Kemarin aku sempat mampir, tapi konternya sudah tutup. Tumben, kenapa tutup lebih awal?";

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
  if (counterRun.rafiMissedOn === gameDay - 1) return { line: rafiClosingQuestion, awaitingAnswer: true };

  const memory = counterRun.rafiMemory;
  if (!memory || memory.recalled) return null;
  const answer = rafiClosingAnswers[memory.answer];
  if (memory.encounter === encounter) return { line: answer.reaction, expression: answer.expression };

  memory.recalled = true;
  saveShift();
  return { line: answer.recall };
}

function renderRafiAnswers(group, encounter, onAnswer) {
  group.replaceChildren(...Object.entries(rafiClosingAnswers).map(([id, answer]) => {
    const button = document.createElement("button");
    button.className = "hud-button";
    button.type = "button";
    button.textContent = answer.label;
    button.addEventListener("click", () => {
      if (counterRun.rafiMissedOn !== gameDay - 1) return;
      counterRun.rafiMemory = { answer: id, encounter, recalled: false };
      counterRun.rafiMissedOn = null;
      group.hidden = true;
      onAnswer(answer);
      saveShift();
    });
    return button;
  }));
  group.hidden = false;
}
