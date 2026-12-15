const candidates = Object.keys(loveStories);
const isCandidate = id => Object.hasOwn(loveStories, id);
const isGiftRecipient = id => isCandidate(id) || ["rafi", "bu-tatik"].includes(id);
const loveRecord = id => giftProgress.social.people[id];
const personName = id => counterResidents.get(id).name;

// Keep old saves' affinity and romance units in residents. A full meter alone
// never implies consent to a relationship or a date.
function restoreSocial(saved) {
  const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const partner = isCandidate(saved?.partner) ? saved.partner : null;
  const people = {};
  for (const id of candidates) {
    const old = saved?.people?.[id];
    const issue = ["missed", "jealous", "hurt"].includes(old?.issue) ? old.issue : null;
    const mail = ["invite", "confess", "visit", "miss", "missed", "cancel", "after", "hurt", "repaired", "partner", "ex", "decline", "jealous"].includes(old?.mail)
      ? old.mail : null;
    people[id] = {
      engaged: partner===id && old?.engaged<=gameClock.day ? count(old.engaged) : 0,
      married: partner===id && old?.married<=gameClock.day ? count(old.married) : 0,
      dates: count(old?.dates), lastDate: count(old?.lastDate), contact: count(old?.contact),
      mail, sent: count(old?.sent), unread: Boolean(mail && old?.unread),
      ex: partner !== id && old?.ex === true, pauseUntil: count(old?.pauseUntil),
      issue, rival: isGiftRecipient(old?.rival) ? old.rival : null,
      source: counterResidents.has(old?.source) ? old.source : null,
      detail: old?.detail === true, introduced: old?.introduced === true,
      favoriteKnown: old?.favoriteKnown === true,
      evening: count(old?.evening?.day) && old.evening.day <= gameClock.day &&
        ([0, 1, null].includes(old.evening.choice) ||
          (Number.isSafeInteger(old.evening.choice) && old.evening.choice >= 2 &&
            old.evening.choice < eveningStories[id]?.recall.length))
        ? { day: old.evening.day, choice: old.evening.choice } : null,
    };
  }
  const restoreSlot = slot => isCandidate(slot?.id) && count(slot.day) >= gameClock.day &&
    slot.day <= gameClock.day + 1 ? { id: slot.id, day: slot.day } : null;
  const rumors = Array.isArray(saved?.rumors) ? saved.rumors.filter(r =>
    isCandidate(r?.to) && counterResidents.has(r.by) && isGiftRecipient(r.about) &&
    count(r.day) && r.day >= gameClock.day - 6 && Number.isFinite(r.at)).slice(-26) : [];
  const guest = partner && saved?.guest?.id === partner && saved.guest.day === gameClock.day
    ? { id: partner, day: gameClock.day } : null;
  return { people, partner, guest, date: restoreSlot(saved?.date), visit: restoreSlot(saved?.visit), rumors };
}

function loveStage(id) {
  const p = loveRecord(id);
  if (p.ex) return "Mantan";
  if (giftProgress.social.partner === id) {
    const stage = p.married ? "Menikah" : p.engaged ? "Bertunangan" : "Pacaran";
    return stage + (p.issue ? " · Renggang" : "");
  }
  if (p.issue) return "Renggang";
  if (p.dates && romanceLevel(id) >= 2.5) return "PDKT";
  if (romanceLevel(id) >= 2) return "Kasmaran";
  if (romanceLevel(id)) return "Tertarik";
  return recipientAffinity(id) >= 2 ? "Akrab" : recipientAffinity(id) ? "Kenal" : "Asing";
}

function canCourt(id) {
  const p = loveRecord(id);
  const { partner } = giftProgress.social;
  return (!partner || partner === id) && !p.ex && !p.issue && p.pauseUntil <= gameClock.day;
}

function writeLoveMail(id, mail, unread = true) {
  Object.assign(loveRecord(id), { mail, sent: gameClock.day, unread });
}

// These gaps sit between the evening sales. Respect the candidate's regular shift.
function meetingSlot({ id, day }, dropIn = false) {
  const visits = counterResidents.get(id).visits.filter(v => v.days.includes((day - 1) % 7 + 1));
  const [from, until] = privateHours(visits);
  const place = dropIn ? { where: gang, x: 1560, name: "depan konter" } : loveStories[id].place;
  return { ...place, from, until, day, id, patrol: 0, social: dropIn ? "visit" : "date" };
}

function meetingLabel(slot) {
  return `Hari ${slot.day} · ${formatGameTime(slot.from)}–${formatGameTime(slot.until)} · ${slot.name}`;
}

function socialVisit(id, day, time) {
  const social = giftProgress.social;
  const date = social.date?.id === id;
  const plan = date ? social.date : social.visit;
  if (plan?.id !== id || plan.day !== day) return;
  const slot = meetingSlot(plan, !date);
  if (time >= slot.from && time < slot.until) return slot;
}

function bookDate(id, day) {
  const s = giftProgress.social;
  if (!isCandidate(id) || s.date || !canCourt(id) || recipientAffinity(id) < 2 ||
      ![gameClock.day, gameClock.day + 1].includes(day) ||
      (day === gameClock.day && gameClock.minutes >= meetingSlot({ id, day }).until)) return false;
  giftProgress.residents[id].number = true;
  s.date = { id, day };
  if (s.visit?.id === id || s.visit?.day === day) s.visit = null;
  const p = loveRecord(id);
  p.mail = null;
  p.unread = false;
  p.contact = gameClock.day;
  if (!romanceLevel(id)) changeRomance(id, 1);
  return true;
}

function cancelDate() {
  const s = giftProgress.social;
  const { id } = s.date;
  s.date = null;
  writeLoveMail(id, "cancel", false);
}

function morningLetters() {
  const s = giftProgress.social;
  s.visit = null;
  s.guest = null;
  if (s.date?.day === gameClock.day) return;
  // Rotate interested senders, keeping at most one unsolicited visit per day.
  const possible = candidates.filter(id => {
    const p = loveRecord(id);
    const threshold = romanceLevel(id) ? 2 : 1.5 + loveStories[id].datesNeeded * .5;
    return hasNumber(id) && canCourt(id) && recipientAffinity(id) >= threshold &&
      (!p.sent || p.sent <= gameClock.day - 2) && (!p.unread || gameClock.day - p.sent >= 4);
  }).sort((a, b) => loveRecord(a).sent - loveRecord(b).sent ||
    romanceLevel(b) - romanceLevel(a) || recipientAffinity(b) - recipientAffinity(a));
  const id = possible[0];
  if (!id) return;
  const p = loveRecord(id);
  const quiet = gameClock.day - Math.max(p.contact, giftProgress.residents[id].chatDay, giftProgress.residents[id].lastDay);
  if (readyToCommit(id) && p.mail !== "confess") {
    s.visit = { id, day: gameClock.day };
    writeLoveMail(id, "confess");
  } else if (romanceLevel(id) && quiet >= 3 && p.mail !== "miss") {
    writeLoveMail(id, "miss");
  } else if ((romanceLevel(id) && !p.dates && !p.sent) || p.mail === "miss") {
    s.visit = { id, day: gameClock.day };
    writeLoveMail(id, "visit");
  } else {
    writeLoveMail(id, "invite");
  }
}

function relationshipTrouble(id, issue, rival = null, source = null) {
  const s = giftProgress.social;
  if (s.date?.id === id) s.date = null;
  if (s.visit?.id === id) s.visit = null;
  Object.assign(loveRecord(id), { issue, rival, source });
  writeLoveMail(id, issue);
  return changeRomance(id, -.5);
}

function advanceSocialTime(before, after) {
  const s = giftProgress.social;
  let changed = passGiftTalk(before, after);
  for (const key of ["date", "visit"]) {
    const plan = s[key];
    if (!plan || plan.day !== gameClock.day) continue;
    const slot = meetingSlot(plan, key === "visit");
    if (before < slot.from && after >= slot.from) changed = true;
    if (after < slot.until) continue;
    s[key] = null;
    if (key === "date") relationshipTrouble(plan.id, "missed");
    else writeLoveMail(plan.id, "miss");
    changed = true;
  }
  return changed;
}

// Only flowers seen up close can start a rumor. Nara's original Rafi story
// has its own witness and answer history, so it must not fire twice.
function seeGift(product, recipient) {
  if (product.shop !== "florist" || gameScreen.hidden) return "";
  const actors = residentsAt(scene.id);
  const receiver = actors.find(a => a.resident.id === recipient);
  if (!receiver || !positionNear(player.x, receiver.x, 175)) return "";
  const nearby = actors.filter(a => a !== receiver && Math.abs(a.x - receiver.x) <= 170 &&
    positionNear(player.x, a.x, 145)).map(a => a.resident.id);
  const witness = nearby.includes("bu-tatik") ? "bu-tatik" : nearby.find(isCandidate);
  const s = giftProgress.social;
  let noticed = "";
  for (const id of candidates) {
    if (id === recipient || (recipient === "rafi" && id === "nara") || !canCourt(id) ||
        (s.partner !== id && romanceLevel(id) < 2)) continue;
    if (nearby.includes(id)) {
      relationshipTrouble(id, "jealous", recipient);
      noticed = ` ${personName(id)} melihat kalian.`;
    } else if (witness) {
      s.rumors = s.rumors.filter(r => r.to !== id);
      s.rumors.push({ to: id, by: witness, about: recipient, day: gameClock.day, at: Math.floor(gameClock.minutes) });
      noticed ||= ` ${personName(witness)} memperhatikan bungamu.`;
    }
  }
  return noticed;
}

function passGiftTalk(before, after) {
  const s = giftProgress.social;
  const day = gameClock.day;
  const size = s.rumors.length;
  if (!size) return false;
  s.rumors = s.rumors.filter(r => {
    if (day - r.day > 6 || !canCourt(r.to)) return false;
    const a = counterResidents.get(r.by), b = counterResidents.get(r.to);
    for (let t = Math.floor(before) + 1; t <= after; t++) {
      if (r.day === day && t <= r.at) continue;
      const av = effectiveResidentVisit(a, day, t), bv = effectiveResidentVisit(b, day, t);
      if (!av || av.where !== bv?.where) continue;
      if (Math.abs(residentPose(a, av, t).x - residentPose(b, bv, t).x) > 150) continue;
      relationshipTrouble(r.to, "jealous", r.about, r.by);
      return false;
    }
    return true;
  });
  return size !== s.rumors.length;
}

function loveReply(id, line, expression = "merona", effect) {
  loveRecord(id).contact = gameClock.day;
  saveShift();
  return { line, expression, effect };
}

function milestoneChoice(id) {
  const p=loveRecord(id);
  if (giftProgress.social.partner!==id || !canCourt(id) || p.married || p.engaged===gameClock.day ||
      romanceLevel(id)<5 || p.dates<loveStories[id].datesNeeded+1) return;
  const wedding=Boolean(p.engaged);
  return {label:wedding ? "Aku siap mengucap janji kita…" : "Ada yang ingin kutanyakan…",next:()=>({
    line:wedding ? "Keluarga kita sudah di sini. Sebelum kita maju bersama, kamu masih yakin?" :
      (p.detail ? loveStories[id].memory : loveStories[id].confession)+" Kamu kelihatan gugup. Ada apa?",
    choices:{
      yes:{label:wedding ? "Iya. Aku memilihmu sebagai teman hidupku." : "Maukah kamu menikah denganku?",action:()=>{
        const s=giftProgress.social;
        if (s.date?.id!==id || !milestoneChoice(id) || Boolean(p.engaged)!==wedding)
          return {line:"Kita bicarakan di kencan berikutnya, ya."};
        if (wedding) p.married=gameClock.day;
        else p.engaged=gameClock.day;
        s.date=null;
        p.lastDate=gameClock.day;
        p.dates++;
        writeLoveMail(id,"after",false);
        return loveReply(id,wedding ?
          "Aku juga memilihmu. Dengar, semuanya bersorak! Yuk, kita potong tumpeng pertama bersama." :
          "Iya, aku mau! Ajak aku berkencan lagi saat kamu siap. Kita buat hajatan kecil di tempat kita biasa bertemu.");
      }},
      wait:{label:"Kita nikmati kencan ini dulu, ya.",next:()=>dateConversation(id)},
    },
  })};
}
function dateConversation(id) {
  const p = loveRecord(id);
  const story = loveStories[id];
  const chapter = p.dates;
  const milestone = milestoneChoice(id);
  const callbacks = [story.confession, romanceRoutes[id].answer, p.detail ? story.memory : story.scene];
  const line = !chapter ? story.scene : chapter >= 2 ? callbacks[(chapter - 2) % callbacks.length] :
    p.detail ? story.memory : "Malam itu kamu memilih mendengarkan. Sekarang gantian aku yang ingin dengar ceritamu.";
  function finish(detail) {
    giftProgress.social.date = null;
    p.dates++;
    p.lastDate = gameClock.day;
    if (!chapter) p.detail = detail;
    writeLoveMail(id, "after", false);
    let reply;
    if (!chapter) reply = detail ? story.response : "Makasih sudah mendengarkan. Jarang aku bisa cerita setenang ini.";
    else if (!detail) reply = "Kita bisa duduk di sini sebentar lagi. Aku senang kamu merasa nyaman.";
    else if (chapter === 1) reply = "Aku suka saat kita bisa ngobrol sampai lupa waktu. Temui aku lagi besok, ya.";
    else reply = "Makasih sudah mempercayaiku. Aku mau dengar sampai selesai.";
    return loveReply(id, reply, "merona", changeRomance(id, detail ? 1 : .5));
  }
  return {
    line, expressive: true, showRelationship: true, expression: "merona",
    choices: {
      ...(milestone ? { milestone } : {}),
      detail: { label: !chapter ? story.gesture : "Aku juga ingin cerita sesuatu yang kusimpan selama ini.", action: () => finish(true) },
      listen: { label: !chapter ? "Aku mau dengar ceritamu dulu." : "Boleh kita nikmati suasananya sebentar?", action: () => finish(false) },
      later: { label: "Tunggu sebentar, aku segera kembali.", close: true },
    },
  };
}

function separateChoice(id) {
  return { label: "Aku mau membicarakan perpisahan…", next: () => ({
    line: "Kamu yakin ingin mengakhiri hubungan kita?",
    choices: {
      stay: { label: "Aku masih ingin berusaha.", line: "Aku juga. Kita bicarakan pelan-pelan, ya." },
      end: { label: loveRecord(id).married ? "Iya. Kita berpisah baik-baik." : "Iya. Kita putus baik-baik.", action: () => {
        const s = giftProgress.social;
        s.partner = null;
        s.date = s.visit = null;
        s.rumors = [];
        Object.assign(loveRecord(id), { married:0, engaged:0, ex: true, issue: null, pauseUntil: gameClock.day + 2, introduced: false, evening: null });
        writeLoveMail(id, "ex", false);
        return loveReply(id, "Aku mengerti. Terima kasih untuk waktu kita. Aku perlu sendiri dulu.", "cemberut", changeRomance(id, -2));
      } },
    },
  }) };
}

function troubleLine(id) {
  const { issue, source, rival } = loveRecord(id);
  if (issue === "missed") return "Aku menunggu sampai waktunya habis. Kenapa kamu nggak datang atau kasih kabar?";
  if (issue === "jealous" && rival) {
    const heard = source ? `${personName(source)} bilang` : "Aku lihat";
    return `${heard} kamu kasih bunga ke ${personName(rival)}. Aku cemburu. Boleh kita bicara?`;
  }
  return "Aku masih sakit hati soal obrolan kita. Apa kita bisa saling mendengarkan kali ini?";
}

function conflictConversation(id) {
  const p = loveRecord(id);
  const jealous = p.issue === "jealous";
  return {
    line: troubleLine(id), expressive: true, showRelationship: true, expression: "cemberut",
    choices: {
      repair: { label: jealous ? "Itu hadiah untuk teman. Makasih sudah mau cerita." :
        p.issue === "missed" ? "Maaf aku bikin kamu menunggu. Lain kali aku kabari dulu." : "Maaf aku mengabaikan perasaanmu.",
        action: () => {
          p.issue = null;
          writeLoveMail(id, "repaired", false);
          return loveReply(id, "Aku lega kita bisa bicara. Yuk, kita coba lagi pelan-pelan.", "merona", changeRomance(id, .5));
        } },
      space: { label: "Aku perlu waktu. Kita bicara lagi besok.", action: () => {
        p.pauseUntil = gameClock.day + 1;
        return loveReply(id, "Baik. Aku juga perlu waktu buat menenangkan diri.", "calm");
      } },
      ...(jealous ? { dismiss: { label: "Itu bukan urusanmu.", action: () => {
        p.issue = "hurt";
        p.pauseUntil = gameClock.day + 1;
        writeLoveMail(id, "hurt", false);
        return loveReply(id, "Aku cuma ingin didengar. Besok saja kita bicara lagi.", "cemberut", changeRomance(id, -.5));
      } } } : {}),
      ...(giftProgress.social.partner === id ? { separate: separateChoice(id) } : {}),
    },
  };
}

function readyToCommit(id) {
  const s = giftProgress.social;
  return !s.partner && (!s.date || s.date.id === id) && canCourt(id) && recipientAffinity(id) >= 2 &&
    loveRecord(id).dates >= loveStories[id].datesNeeded && romanceLevel(id) >= 3;
}

function commitToPartner(id, response) {
  const s = giftProgress.social;
  s.partner = id;
  s.visit = null;
  loveRecord(id).ex = false;
  for (const other of candidates) {
    const p = loveRecord(other);
    if (other !== id && ["invite", "visit", "confess", "miss"].includes(p.mail)) {
      p.mail = null;
      p.unread = false;
    }
  }
  writeLoveMail(id, "partner", false);
  return loveReply(id, response, "merona", changeRomance(id, 1));
}

function personalEncounter(id, visit) {
  if (!isCandidate(id)) return;
  const p = loveRecord(id);
  if (p.issue && p.pauseUntil <= gameClock.day) return conflictConversation(id);
  if (visit.social === "date") return dateConversation(id);
  if (visit.social === "visit") {
    if (p.mail === "confess" && readyToCommit(id)) {
      return {
        line: `${loveStories[id].confession} Mau jadi pacarku?`, expressive: true, showRelationship: true, expression: "merona",
        choices: {
          yes: { label: "Iya, aku juga sayang kamu.", action: () =>
            commitToPartner(id, "Aku senang sekali. Boleh aku genggam tanganmu sebentar?") },
          wait: { label: "Aku belum siap. Beri aku waktu, ya.", action: () => {
            giftProgress.social.visit = null;
            p.pauseUntil = gameClock.day + 2;
            writeLoveMail(id, "decline", false);
            return loveReply(id, "Tentu. Terima kasih sudah jujur. Aku nggak akan mendesakmu.", "calm");
          } },
        },
      };
    }
    return {
      line: "Aku sengaja mampir buat ketemu kamu. Punya waktu sebentar?", expressive: true, showRelationship: true,
      choices: {
        stay: { label: "Tentu. Aku juga kangen.", action: () => {
          giftProgress.social.visit = null;
          writeLoveMail(id, "after", false);
          return loveReply(id, romanceRoutes[id].answer, "merona", changeRomance(id, .5));
        } },
        busy: { label: "Hari ini aku sibuk, maaf ya.", action: () => {
          giftProgress.social.visit = null;
          writeLoveMail(id, "decline", false);
          return loveReply(id, "Nggak apa-apa. Jangan lupa istirahat, ya.", "calm");
        } },
      },
    };
  }
}

function relationshipMenu(id) {
  const s = giftProgress.social;
  const p = loveRecord(id);
  const partner = s.partner === id;
  const choices = {};
  if (p.ex && !s.partner && !s.date && gameClock.day >= p.pauseUntil) {
    choices.reunite = { label: "Aku masih sayang. Mau balikan?", action: () =>
      commitToPartner(id, "Aku juga masih sayang. Kita mulai lagi dan lebih sering bicara, ya.") };
  }
  if (canCourt(id) && romanceLevel(id) && recipientAffinity(id) >= 2) {
    if (readyToCommit(id)) {
      choices.confess = { label: "Aku sayang kamu. Mau jadi pacarku?", action: () =>
        commitToPartner(id, `${loveStories[id].confession} Iya, aku mau jadi pacarmu.`) };
    }
    if (!s.date) {
      const tomorrow = gameClock.day + 1;
      const slot = meetingSlot({ id, day: tomorrow });
      choices.date = { label: `Besok mau ${slot.plan} bareng?`, action: () => {
        bookDate(id, tomorrow);
        return loveReply(id, `Mau! Aku tunggu di ${slot.name} jam ${formatGameTime(slot.from)}. Kita tukar nomor, ya, biar bisa saling kabari.`);
      } };
    }
    const talk = romanceDiscussion(id);
    if (!p.introduced) choices.introduce = { ...talk.introduce, action: () => {
      p.introduced = true;
      return loveReply(id, talk.introduce.line, talk.introduce.expression);
    } };
    choices.slow = { ...talk.takeTime, action: () => {
      p.pauseUntil = gameClock.day + 2;
      if (s.date?.id === id) cancelDate();
      if (s.visit?.id === id) s.visit = null;
      return loveReply(id, talk.takeTime.line, talk.takeTime.expression);
    } };
  }
  if (partner) choices.separate = separateChoice(id);
  choices.exit = { label: "Kita ngobrol lagi nanti.", close: true };
  const line = partner && p.married ? "Sudah "+(gameClock.day-p.married+1)+" hari sejak kita mengucap janji. Aku masih ingat tepuk tangan mereka." :
    partner && p.engaged ? "Kalau kita berdua siap, kita bisa mengucap janji di kencan berikutnya." :
    partner ? "Aku senang kita punya waktu berdua. Ada yang ingin kamu ceritakan?"
    : p.ex ? "Sudah lama kita nggak bicara seperti ini." : p.dates ? "Aku masih ingat waktu kita pergi berdua." : "Ada yang mau kamu bilang?";
  return { line, choices };
}
