const romanceRoutes = {
  nara: {
    start: "Kalau kamu mau, aku ingin kita lebih dekat.",
    welcome: "Aku juga mau. Nanti cari waktu jalan berdua, ya.",
    followUp: "Aku senang tiap kali kita sempat ngobrol berdua.",
    answer: "Aku juga. Sejak kenal kamu, aku jadi punya alasan lain buat mampir ke lapangan.",
  },
  rafi: {
    start: "Aku ingin kenal kamu lebih dekat, Rafi.",
    welcome: "Boleh. Aku juga sering kepikiran kamu waktu lagi di jalan.",
    followUp: "Kapan-kapan mampir buat ketemu aku, ya.",
    answer: "Mau. Besok kalau pesanan sudah beres, aku kabari kamu.",
  },
};

function romanceLevel(id) {
  return Object.hasOwn(romanceRoutes, id) ? giftProgress.residents[id].romanceUnits / 2 : 0;
}

function relationshipScore(value) {
  return `${value.toLocaleString("id-ID")} / 5`;
}

function describeRelationship(id) {
  const friendship = `Keakraban ${relationshipScore(recipientAffinity(id))}`;
  return Object.hasOwn(romanceRoutes, id)
    ? `${friendship} · Romansa ${relationshipScore(romanceLevel(id))}` : friendship;
}

function relationshipEffect(metric, delta) {
  const amount = delta ? `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")}` : "tetap";
  return { metric, delta, amount };
}

function changeFriendship(id, delta) {
  const before = recipientAffinity(id);
  const fromStory = id === "nara" ? naraStoryAffinity() : 0;
  const next = Math.max(fromStory, Math.min(5, before + delta));
  if (next !== before) giftProgress.residents[id].affinityUnits = (next - fromStory) * 2;
  return relationshipEffect("Keakraban", next - before);
}

function changeRomance(id, delta) {
  const before = romanceLevel(id);
  const next = Math.max(0, Math.min(5, before + delta));
  giftProgress.residents[id].romanceUnits = next * 2;
  return relationshipEffect("Romansa", next - before);
}

function answerSmallTalk(id, line) {
  const relationship = giftProgress.residents[id];
  const response = { line, expression: "bright" };
  if (relationship.chatDay === gameClock.day) return response;
  relationship.chatDay = gameClock.day;
  const effect = changeFriendship(id, .5);
  saveShift();
  return { ...response, effect };
}

function romanceChoice(id) {
  const route = romanceRoutes[id];
  const progress = giftProgress.residents[id];
  const level = romanceLevel(id);
  if (!route || recipientAffinity(id) < 2 || level >= 5 || progress.romanceDay === gameClock.day) return null;
  return {
    label: level ? route.followUp : route.start,
    action: () => {
      progress.romanceDay = gameClock.day;
      const effect = changeRomance(id, level ? .5 : 1);
      saveShift();
      return { line: level ? route.answer : route.welcome, expression: "bright", effect };
    },
  };
}
