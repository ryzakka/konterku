// A short, optional exchange lives next to the request. The order itself
// stays unchanged, including when the player leaves to fetch something.
const counterConversation = document.querySelector("#counter-conversation");
const counterTalkEffect = document.querySelector("#counter-conversation-effect");
let counterChat;

const counterRecalls = {
  break: "Waktu itu bilang mau istirahat. Sempat, kan?",
  busy: "Masih seramai waktu kita ngobrol terakhir kali?",
  meal: "Kali ini sudah sempat makan?",
  walk: "Jadi jalan-jalan sehabis tutup waktu itu?",
  care: "Senang waktu itu kamu mau dengar ceritaku.",
  flirt: "Aku masih senyum kalau ingat obrolan kita di sini.",
};

function counterOpening(id) {
  const record = giftProgress.residents[id];
  const social = giftProgress.social;
  if (isCandidate(id)) {
    const p = loveRecord(id);
    if (p.issue) return "Kalau ada waktu, boleh kita bicara sebentar?";
    if (p.ex) return "Hai. Boleh belanja sebentar?";
    if (social.date?.id === id) {
      const slot = meetingSlot(social.date);
      return `Ingat janji kita ${slot.day === gameClock.day ? "nanti" : "besok"} jam ${formatGameTime(slot.from)}, ya.`;
    }
    if (social.partner === id && p.lastDate > 0 && p.lastDate === gameClock.day - 1) {
      return "Aku masih kepikiran kencan kita semalam.";
    }
    if (social.partner === id) return gameClock.minutes < 720 ? "Pagi, sayang. Sudah sarapan?" : "Kangen. Sekalian mampir, deh.";
  }
  if (record.counterMemory && record.counterDay < gameClock.day && record.counterDay >= gameClock.day - 5) {
    return counterRecalls[record.counterMemory];
  }
  if (record.counterDay === gameClock.day) return "";
  if (isCandidate(id) && canCourt(id) && romanceLevel(id) >= 2) return "Tadi lewat sini, terus pengin lihat kamu.";
  if (recipientAffinity(id) >= 2) return gameClock.minutes < 660 ? "Pagi! Sudah buka dari tadi?" :
    gameClock.minutes >= 1080 ? "Syukurlah masih buka!" : "Senang ketemu lagi!";
  return "";
}

function counterThanks(order, product) {
  const id = order.portrait ?? order.id;
  if (order.alternative) {
    if (product.id === order.alternative) return order.alternativeThanks;
    const effect = changeFriendship(id, .5);
    if (effect.delta) document.querySelector("#receipt-message").textContent =
      `Rekomendasi cocok · ${effect.metric} ${order.name} ${effect.amount}`;
    return order.thanks;
  }
  if (counterResidents.get(id).guest) return order.thanks;
  const social = giftProgress.social;
  if (social.date?.id === id) return `Makasih! Sampai ketemu di ${loveStories[id].place.name}, ya.`;
  if (social.partner === id && !loveRecord(id).issue) {
    return gameClock.minutes < 1020 ? "Makasih, sayang. Jangan lupa istirahat, ya." : "Makasih! Kabari aku kalau sudah sampai kost.";
  }
  return order.thanks;
}

function counterSmallTalk(id) {
  const person = residentPersonalities[id];
  const time = gameClock.minutes;
  const personal = {
    label: person.question,
    reply: recipientAffinity(id) >= 2 ? person.familiar : person.reply,
    memory: "care",
  };
  const early = time < 660;
  const late = time >= 1020;
  const casual = early ? [
    ["Sudah sarapan?", "Baru sempat minum. Habis ini cari sarapan, deh. Kamu juga jangan telat makan.", "meal"],
    ["Kelihatannya buru-buru, ya?", "Iya, masih ada urusan sebelum siang. Untung kontermu sudah buka!", "busy"],
  ] : late ? [
    ["Aku mau jalan sebentar setelah tutup.", "Enak tuh, angin malam di lapangan lagi adem. Hati-hati, ya.", "walk"],
    ["Aku pengin cepat pulang hari ini.", "Pantas kelihatan lelah. Selesai ini, istirahat dulu saja.", "break"],
  ] : [
    ["Aku belum sempat makan siang.", "Mampir ke warung dulu, yuk. Jaga konter sambil lapar itu berat.", "meal"],
    ["Hari ini aku lagi sibuk banget.", "Semoga ramai terus. Tapi sempatkan duduk sebentar juga, ya.", "busy"],
  ];
  const [label, reply, memory] = casual[(gameClock.day + counterResidents.get(id).portrait) % 2];
  return [personal, { label, reply, memory }];
}

function resetCounterConversation() {
  counterChat = null;
  counterConversation.replaceChildren();
  counterConversation.hidden = true;
  counterTalkEffect.hidden = true;
  customerMessage.parentElement.scrollTop = 0;
}

function updateCounterConversation(shopping) {
  counterConversation.hidden = !shopping || !counterConversation.childElementCount;
  if (!shopping) counterTalkEffect.hidden = true;
}

function greetAtCounter(order) {
  const id = order.portrait ?? order.id;
  if (needsReply(order)) return renderVisitChoices(order);
  if (counterResidents.get(id).guest) {
    customerLine.textContent = "“"+counterOrderText(order)+"”";
    return;
  }
  if (id === "rafi" && renderRafiAtCounter(order)) return;
  if (id === "nara" && renderNaraFlowerLine(order)) return;
  const greeting = careLine(id) || counterOpening(id) || (isRegular(id) ? "Mampir lagi, nih!" : "");
  customerLine.textContent = `“${greeting ? greeting + " " : ""}${counterOrderText(order)}”`;
  counterChat = { order, id };
  showCounterTopics();
}

function showCounterTopics() {
  const { order, id } = counterChat;
  const record = giftProgress.residents[id];
  const p = isCandidate(id) && loveRecord(id);
  const topics = {};
  const lunch = tatikLunch(id);
  if (lunch) topics.lunch = {label:lunch.label,action:()=>{
    const reply = lunch.action();
    customerLine.textContent = "“"+reply.line+" "+counterOrderText(order)+"”";
    showCounterTopics();
  }};
  if (order.question && !counterChat.advised) topics.advice = { label: order.question, action: () => {
    counterChat.advised = true;
    customerLine.textContent = `“${order.clue} ${counterOrderText(order)}”`;
    showCounterTopics();
  } };
  if (p?.issue && p.pauseUntil <= gameClock.day) {
    topics.resolve = { label: "Ada yang mengganjal?", action: () => {
      const conflict = conflictConversation(id);
      const { repair, space } = conflict.choices;
      askAtCounter(conflict.line, { repair, space });
    } };
  } else if (!p?.issue && (!p || p.pauseUntil <= gameClock.day) && record.counterDay !== gameClock.day) {
    topics.talk = { label: "Ngobrol sebentar", action: () => {
      const choices = {};
      for (const { label, reply, memory } of counterSmallTalk(id)) {
        choices[memory] = { label, action: () => answerSmallTalk(id, reply) };
      }
      const exchange = numberChoice(id);
      if (exchange) choices.exchange = exchange;
      const flirt = romanceChoice(id);
      if (flirt) choices.flirt = flirt;
      askAtCounter("Ada yang mau kamu tanyakan sebelum aku pergi?", choices);
    } };
  }
  if (Object.keys(topics).length) {
    renderDialogueAnswers(counterConversation, topics, (_, topic) => topic.action());
  } else {
    counterConversation.replaceChildren();
    counterConversation.hidden = true;
  }
}

function askAtCounter(question, choices) {
  const { id, order } = counterChat;
  customerLine.textContent = `“${question}”`;
  counterTalkEffect.hidden = true;
  renderDialogueAnswers(counterConversation, { ...choices, back: { label: "Kembali ke pesanan" } }, (key, choice) => {
    if (!counterChat || currentOrder() !== order || customerMoment !== "standing") return;
    if (key !== "back") {
      const record = giftProgress.residents[id];
      record.counterDay = gameClock.day;
      record.counterMemory = Object.hasOwn(counterRecalls, key) ? key : null;
      const result = choice.action();
      customerLine.textContent = `“${result.line}”`;
      if (result.effect) {
        counterTalkEffect.textContent = result.effect.metric + (result.effect.delta > 0 ? " ↑" : result.effect.delta < 0 ? " ↓" : "");
        counterTalkEffect.hidden = false;
      }
      counterScreen.dataset.naraExpression = result.expression === "merona" ? "bright" : result.expression;
      saveShift();
      renderDialogueAnswers(counterConversation, { back: { label: "Lihat pesanan" } }, restoreRequest);
      customerLine.focus({ preventScroll: true });
      return;
    }
    restoreRequest();
  });
  function restoreRequest() {
    customerLine.textContent = `“${counterChat.advised ? order.clue + " " : ""}${counterOrderText(order)}”`;
    counterTalkEffect.hidden = true;
    showCounterTopics();
  }
  customerMessage.parentElement.scrollTop = 0;
  counterConversation.querySelector("button").focus({ preventScroll: true });
}
