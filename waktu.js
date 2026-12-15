const morning = 6 * 60 + 30;
const latestHour = 23 * 60;
const gameMinutesPerSecond = 1.2;
const gameClock = { day: 1, minutes: morning };
const gameDayLabels = document.querySelectorAll("[data-game-day]");
const gameTimeLabels = document.querySelectorAll("[data-game-time]");
const residentWait = document.querySelector("#resident-wait");
const litCounter = document.querySelector("#counter-screen");
const fullGameClock = Boolean(document.querySelector("#game-screen"));
let lastClockFrame;

function validGameDay(day) {
  return Number.isSafeInteger(day) && day > 0 ? day : 1;
}

function validGameMinutes(minutes) {
  return Number.isFinite(minutes) ? Math.max(morning, Math.min(latestHour, minutes)) : morning;
}

function formatGameTime(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = Math.floor(minutes % 60);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function renderGameTime() {
  const label = formatGameTime(gameClock.minutes);
  if (litCounter) {
    const hour = gameClock.minutes / 60;
    const light = hour < 10 ? "morning" : hour < 16 ? "day" : hour < 18 ? "sunset" : "night";
    if (litCounter.dataset.light !== light) litCounter.dataset.light = light;
  }
  for (const element of gameTimeLabels) element.textContent = label;
  if (residentWait) residentWait.disabled = gameClock.minutes === latestHour;
}

function setGameTime(day, minutes = morning) {
  gameClock.day = validGameDay(day);
  gameClock.minutes = validGameMinutes(minutes);
  for (const element of gameDayLabels) element.textContent = `Hari ${gameClock.day}`;
  renderGameTime();
}

function advanceGameTime(minutes) {
  const before = gameClock.minutes;
  const after = Math.min(latestHour, before + minutes);
  gameClock.minutes = after;
  if (Math.floor(before) === Math.floor(after)) return false;
  renderGameTime();
  const rafiVisited = recordRafiCounterVisit(before, after);
  const visitsChanged = processIndependentVisits(before, after);
  const promiseChanged = settlePromiseTime(before, after);
  const rumorPassed = passFlowerRumor(before, after);
  const socialChanged = advanceSocialTime(before, after);
  const replies = deliverPings(after);
  const villageChanged = advanceVillage(before, after);
  refreshWaitingBusinessCustomer();
  return villageChanged || replies || socialChanged || rafiVisited || visitsChanged || promiseChanged || rumorPassed || Math.floor(before / 15) !== Math.floor(after / 15);
}

function tickGameClock(frame) {
  const elapsed = Math.min((frame - (lastClockFrame ?? frame)) / 1000, .04);
  lastClockFrame = frame;
  if (!fullGameClock || !playing || document.hidden || gameClock.minutes === latestHour ||
      ((counterRun.freeShift || counterRun.week?.guides) && !counterScreen.hidden && ["arriving", "standing"].includes(customerMoment)) ||
      (walkingPaused && counterScreen.hidden) || document.querySelector(
        "dialog[open], #counter-screen:not([hidden]) :is(#counter-rafi-answers, #counter-nara-answers):not([hidden])")) return;
  if (advanceGameTime(elapsed * gameMinutesPerSecond)) saveShift({ background: true });
}

function sleepUntilMorning() {
  const yesterday = gameClock.day;
  // Process the rest of the day before committing one complete morning save.
  if (fullGameClock) advanceGameTime(latestHour - gameClock.minutes);
  setGameTime(yesterday + 1);
  if (fullGameClock) {
    startCounterMorning(yesterday);
    for (const record of Object.values(giftProgress.residents)) record.ping = null;
    morningLetters();
    updateGiftBag();
    saveShift();
  }
}

if (residentWait) {
  residentWait.addEventListener("click", () => {
    const target = gameClock.minutes + 60;
    advanceGameTime(pauseForInvitation(target) ? inviteTime - gameClock.minutes : 60);
    saveShift();
    resumeWalk(pauseMenu);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) saveShift({ background: true });
  });
  window.addEventListener("pagehide", () => saveShift({ background: true }));
}
