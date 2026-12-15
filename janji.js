// One physical unit can be set aside at a time. Stock changes only at the cashier.
const inviteTime = 16 * 60 + 20;
const leaveBy = 16 * 60 + 50;
const photoTime = 17 * 60;
const photoEnd = photoTime + 30;
const pickupMorning = 8 * 60;

function restorePromises(saved, day) {
  const story = saved?.story;
  const booking = saved?.booking;
  const visit = readIndependentId(booking?.id);
  const validStory = Number.isSafeInteger(story?.day) && story.day > 0 && story.day <= day;
  const validBooking = visit && visit.day >= day && visit.day <= day + 1 &&
    (visit.key !== "titipan" || validStory) &&
    counterNeeds[visit.key].product && !counterNeeds[visit.key].agentPhone &&
    ["offer", "held", "done", "missed", "cancelled", "declined", "expired"].includes(booking.state);
  return {
    story: validStory ? {
      day: story.day, postponed: story.postponed === true, late: story.late === true,
      outcome: ["done", "missed", "cancelled", "declined", "expired"].includes(story.outcome) ? story.outcome : null,
      photo: ["melati", "pita", "hana"].includes(story.photo) ? story.photo : null,
      print: ["lebar", "dekat"].includes(story.print) ? story.print : null,
    } : null,
    booking: validBooking ? { id: booking.id, state: booking.state } : null,
  };
}

function promisedOrder() {
  const booking = counterRun.promises?.booking;
  if (!booking) return null;
  const { day, from, key } = readIndependentId(booking.id);
  return { ...independentOrder(day, from, key), day, key, state: booking.state };
}

function replaceDayOrders(orders) {
  counterRun.freeShift.orders = orders.sort((a, b) => a.from - b.from);
  counterRun.queue.splice(counterRun.week.startIndex + weekOrders.length, Infinity, ...orders);
}

function schedulePromises() {
  if (!counterRun.freeShift) return;
  const { day, minutes } = gameClock;
  const promises = counterRun.promises;
  const { story } = promises;
  const { orders } = counterRun.freeShift;
  const booked = promisedOrder();
  if (booked?.day === day && booked.state === "held" && !orders.some(o => o.id === booked.id)) {
    // The rescheduled pickup takes priority over incidental shoppers and Rafi's route.
    replaceDayOrders([...orders.filter(o => o.who !== booked.who && o.companion !== booked.who &&
      (o.until <= booked.from || o.from >= booked.until)), independentOrder(day, booked.from, booked.key)]);
  }
  if (story?.day === day - 1 && story.outcome === "done" && !story.postponed &&
      !orders.some(o => o.id === independentOrder(day,510,"rujukan").id)) {
    replaceDayOrders([...orders.filter(o=>o.who!=="dimas" && (o.until<=510 || o.from>=535)), independentOrder(day, 510, "rujukan")]);
  }
  if (booked && booked.day >= day) return;
  promises.booking = null;
  if (!story && minutes < photoTime && orders.some(o => !o.encounter && o.who === "rafi" && o.from === photoTime)) {
    promises.story = { day, outcome: null, photo: null, print: null, postponed: false };
    promises.booking = { id: independentOrder(day, photoTime, "titipan").id, state: "offer" };
  } else if (story && day > story.day + 1) {
    // Later requests come from actual afternoon shoppers. The lampion story plays once.
    const request = orders.find(o => !o.agentPhone && !o.warranty && !o.alternative && !o.encounter && !o.extra && !o.companion && !counterResidents.get(o.who).guest && o.from >= 720 && minutes < o.from);
    if (request) promises.booking = { id: request.id, state: "offer" };
  }
}

function reservedSlot() {
  if (counterRun.promises?.booking?.state !== "held") return -1;
  const { product } = promisedOrder();
  return counterRun.displays.findIndex(stack => stack?.id === product);
}

function pickupLabel(order) {
  return `${order.name} · ${order.day > gameClock.day ? "Besok " : ""}${formatGameTime(order.from)}`;
}

function lastReservedUnit(productId) {
  const order = promisedOrder();
  return order?.state === "held" && order.product === productId &&
    counterRun.displays.reduce((n, stack) => n + (stack?.id === productId ? stack.quantity : 0), 0) <= 1;
}

function acceptBooking() {
  const order = promisedOrder();
  if (order?.state !== "offer" || gameClock.minutes >= order.from ||
      !counterRun.displays.some(stack => stack?.id === order.product)) return false;
  if (order.key === "titipan") {
    const orders = counterRun.freeShift.orders.map(item => item.from === order.from
      ? independentOrder(order.day, order.from, order.key) : item);
    replaceDayOrders(orders);
  }
  counterRun.promises.booking.state = "held";
  return true;
}

function finishBooking(status) {
  const order = promisedOrder();
  if (!order || !["held", "offer"].includes(order.state)) return;
  counterRun.promises.booking.state = status;
  if (order.key === "titipan") {
    counterRun.promises.story.outcome = status;
    if (status === "missed") counterRun.rafiMissedOn = gameClock.day;
  }
  if (status === "done") changeFriendship(order.who, .5);
  if (status === "missed") {
    changeFriendship(order.who, -.5);
    reviewService(-3);
  }
}

function cancelBooking() {
  const order = promisedOrder();
  if (order?.state !== "held") return;
  if (order.day === gameClock.day) {
    replaceDayOrders(counterRun.freeShift.orders.filter(item => item.id !== order.id));
  }
  finishBooking("cancelled");
}

function postponeCable() {
  const order = promisedOrder();
  if (order?.key !== "titipan" || order.state !== "held" || order.from !== photoTime ||
      gameClock.minutes >= photoTime || gameClock.minutes < inviteTime) return false;
  if (!photoInvitation()) {
    counterRun.promises.story.late = true;
    return false;
  }
  replaceDayOrders(counterRun.freeShift.orders.filter(item => item.id !== order.id));
  counterRun.promises.story.postponed = true;
  counterRun.promises.booking.id = independentOrder(gameClock.day + 1, pickupMorning, "titipan").id;
  return true;
}

function settlePromiseTime(before, after) {
  if (!counterRun.promises) return false;
  const { story } = counterRun.promises;
  const order = promisedOrder();
  let changed = false;
  if (order?.day === gameClock.day) {
    if (order.state === "offer" && after >= order.from) {
      finishBooking("expired");
      changed = true;
    } else if (order.state === "held" && (after >= order.until || counterRun.week.skipped.includes(order.id))) {
      finishBooking("missed");
      changed = true;
    }
  }
  if (story?.day === gameClock.day) {
    if (before < inviteTime && after >= inviteTime) changed = true;
    if (before < leaveBy + 1 && after >= leaveBy + 1) changed = true;
    if (!story.photo && after >= photoEnd) {
      story.photo = "hana";
      changed = true;
    }
  }
  if (changed && !shelfView.hidden) updateShelf();
  return changed;
}

function photoInvitation() {
  const story = counterRun.promises?.story;
  return story?.day === gameClock.day && !story.photo && gameClock.minutes >= inviteTime && gameClock.minutes < leaveBy + 1;
}

function promiseReminder() {
  const order = promisedOrder();
  if (photoInvitation()) return "Nara · Foto di lapangan pukul 17.00. Datang sebelum 16.50.";
  if (order?.state === "held") return `Titipan ${pickupLabel(order)} · ${independentItem(order)}`;
  if (order?.state === "offer") return `Pesan dari ${order.name} · Titip ${independentItem(order)}`;
  const story = counterRun.promises?.story;
  if (story?.day === gameClock.day - 1 && story.photo && !story.print) return "Nara · Pilih foto lampion untuk dicetak di Pesan.";
  return "";
}

function promisedPhotoConversation() {
  if (!photoInvitation()) return;
  const pending = promisedOrder()?.state === "held" && !counterRun.promises.story.postponed;
  const capture = photo => {
    if (!photoInvitation()) return { line: "Cahayanya sudah berubah. Besok kita coba lagi, ya." };
    counterRun.promises.story.photo = photo;
    const effect = changeFriendship("nara", .5);
    advanceGameTime(photoEnd - gameClock.minutes);
    saveShift();
    return {
      expression: "bright", effect,
      line: photo === "melati" ? "Wanginya sampai sini. Nenek dulu selalu menyelipkan melati di simpulnya. Makasih sudah menemani aku."
        : "Pas! Pitanya ikut tertiup angin waktu kupotret. Nenek pasti suka. Besok bantu pilih yang mau dicetak, ya?",
    };
  };
  return {
    expressive: true, showRelationship: true,
    line: "Aku mau kirim foto lampion ke Nenek. Bantu pegang talinya sampai pukul 17.30, ya?" +
      (pending ? " Kalau tetap di sini, kamu akan melewatkan janji dengan Rafi." : ""),
    choices: {
      jasmine: { label: "Selipkan melati di simpulnya", action: () => capture("melati") },
      ribbon: { label: "Renggangkan tali agar pitanya berkibar", action: () => capture("pita") },
      leave: { label: "Tunggu, aku perlu cek pesan dulu", close: true, action: openMessages },
    },
  };
}

function openPhotoScene() {
  openResidentCinematic({ resident: lanternResident, x: nrStandingX }, promisedPhotoConversation());
}

function pauseForInvitation(target) {
  return counterRun.promises?.story?.day === gameClock.day &&
    counterRun.promises.booking?.state === "held" && gameClock.minutes < inviteTime && target > inviteTime;
}
