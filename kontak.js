// Hanya nomor yang diberikan sendiri. Nomor transaksi tetap milik konter.
function hasNumber(id) {
  return giftProgress.residents[id]?.number === true;
}

function numberChoice(id) {
  if ((!isCandidate(id) && !["rafi", "bu-tatik"].includes(id)) || hasNumber(id)) return;
  if (loveRecord(id)?.issue || loveRecord(id)?.pauseUntil > gameClock.day) return;
  return {
    label: id === "bu-tatik" ? "Boleh simpan nomor Ibu?" : "Boleh kita tukar nomor?",
    action() {
      giftProgress.residents[id].number = true;
      saveShift();
      return { line: id === "bu-tatik" ? "Boleh. Kirim pesan saja kalau mau tahu Ibu lagi di mana, ya." :
        "Boleh! Aku sudah simpan nomormu. Kalau aku lagi sibuk, mungkin agak lama balasnya, ya.", expression: "bright" };
    },
  };
}

function restorePing(ping) {
  if (ping?.day !== gameClock.day || !Number.isInteger(ping.at) || ping.at < morning || ping.at > latestHour) return null;
  return { day: ping.day, at: ping.at, unread: Boolean(ping.unread),
    text: typeof ping.text === "string" ? ping.text.slice(0, 175) : "" };
}

function askWhere(id) {
  if (!hasNumber(id)) return;
  const record = giftProgress.residents[id];
  if (record.ping && (!record.ping.text || gameClock.minutes < record.ping.at + 45)) return;
  const delay = 3 + (counterResidents.get(id).portrait + gameClock.day) % 7;
  record.ping = { day: gameClock.day, at: Math.min(latestHour, Math.ceil(gameClock.minutes + delay)), text: "", unread: false };
  deliverPings(gameClock.minutes);
  saveShift();
}

function deliverPings(until) {
  let changed = false;
  for (const resident of residents) {
    const { id } = resident;
    const ping = giftProgress.residents[id].ping;
    if (!ping || ping.text || ping.day !== gameClock.day || ping.at > until) continue;
    const visit = effectiveResidentVisit(resident, ping.day, ping.at);
    const busy = loveRecord(id)?.pauseUntil > ping.day || loveRecord(id)?.issue;
    if (busy) ping.text = "Aku butuh waktu sendiri dulu. Nanti kita bicara, ya.";
    else if (!visit) ping.text = "Lagi ada urusan. Nanti kita ketemu di luar, ya.";
    else if (visit.travel) ping.text = "Masih di jalan, menuju " + environment.scenes.get(visit.to).nama + ".";
    else if (visit.job) ping.text = "Lagi jaga di " + visit.job + ". Mampir kalau lewat, ya.";
    else ping.text = "Aku di " + environment.scenes.get(visit.where).nama + ". Kalau sempat, sini!";
    ping.unread = true;
    changed = true;
  }
  return changed;
}

function guestWaiting(id) {
  const guest = giftProgress.social.guest;
  return Boolean(id && guest?.id === id && guest.day === gameClock.day && eveningInvitation(id));
}
