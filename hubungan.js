import { removeUnits } from "./keahlian.js";
import { capacity } from "./musim.js";

export const birthdays = [12, 3, 17, 6, 25, 21];
export const birthday = (day, i) => (day - 1) % 28 === birthdays[i] - 1;
export const rings = ["Cincin kecubung", "Cincin rubi"];
export const venues = ["Kebun bunga", "Dermaga senja", "Malam lampion"];
export const birthdayBonus = (s, i) => (birthday(s.day, i) ? 2 : 0);
export function addHearts(s, i, n) {
  const f = s.friends[i],
    before = f.points;
  f.points = Math.min(10, before + n);
  if (before < 5 && f.points >= 5) {
    s.stock.tomato = (s.stock.tomato || 0) + 3;
    return true;
  }
  return false;
}
export function status(s, i) {
  if (s.bond?.i === i)
    return s.bond.married
      ? "Menikah"
      : s.bond.engaged
        ? "Bertunangan"
        : "Berpacaran";
  const f = s.friends[i];
  return f.points >= 8
    ? "Sahabat"
    : f.points >= 5
      ? "Teman dekat"
      : f.points >= 3
        ? "Teman"
        : "Kenalan";
}
export const atHome = (s, i) =>
  s.bond?.i === i &&
  !!s.bond.married &&
  (s.hour < 7 || s.hour >= (i === 5 ? 20 : 19));
export const grown = (s) => s.bond?.child && s.day - s.bond.child.arrived >= 3;
export function familyDay(s) {
  const b = s.bond;
  if (!b?.married) return;
  if (
    b.child &&
    s.day > b.child.arrived &&
    (s.day - b.child.arrived) % 28 === 0
  )
    return "Ulang tahun " + b.child.name;
  if (s.day > b.married && (s.day - b.married) % 28 === 0)
    return "Hari jadi pernikahan";
}
export function nextStep(s, i) {
  const f = s.friends[i],
    b = s.bond;
  if (f.points < 3) return "Buka cerita pertama di 3 hati";
  if (f.memory == null) return "Cerita pertama siap";
  if (b?.i === i && b.married)
    return b.child
      ? "Kunjungi keluarga di rumah"
      : s.day - b.married >= 2
        ? "Bicarakan adopsi di rumah"
        : "Adopsi mulai hari " + (b.married + 2);
  if (b?.i === i && b.engaged)
    return s.day > b.engaged ? "Upacara siap" : "Upacara mulai besok";
  if (f.points >= 8 && !f.promise) return "Cerita kedua siap";
  if (b && b.i !== i) return "Jalur persahabatan";
  if (!b)
    return f.points >= 5 ? "Bisa mulai berpacaran" : "Berpacaran mulai 5 hati";
  if (b.dates < 2) return "Kencan " + b.dates + "/2 · Satu kali sehari";
  if (f.points < 10) return "Lamaran di 10 hati";
  return "Siapkan cincin untuk melamar";
}
export function allowed(s, i, action) {
  const f = s.friends[i],
    b = s.bond;
  if (!f) return false;
  const mine = b?.i === i;
  switch (action) {
    case "birthday":
      return birthday(s.day, i) && f.wish !== s.day;
    case "memory":
      return f.points >= 3 && f.memory == null;
    case "promise":
      return f.points >= 8 && f.memory != null && !f.promise;
    case "court":
      return !b && f.points >= 5 && f.memory != null;
    case "date":
      return mine && !b.engaged && b.lastDate !== s.day && s.hour <= 20;
    case "part":
      return mine && !b.engaged && !b.married;
    case "propose":
      return (
        mine &&
        !b.engaged &&
        !b.married &&
        b.dates >= 2 &&
        f.points === 10 &&
        !!f.promise
      );
    case "wedding":
      return mine && !!b.engaged && s.day > b.engaged && !b.married;
    case "adopt":
      return (
        mine && !!s.atHome && atHome(s, i) && !b.child && s.day >= b.married + 2
      );
    case "play":
      return mine && !!s.atHome && !!b.child && b.child.played !== s.day;
    case "meal":
      return (
        mine &&
        !!s.atHome &&
        atHome(s, i) &&
        b.meal !== s.day &&
        s.energy < capacity(s)
      );
    default:
      return false;
  }
}
// Story previews are free. Apply the effect only on the final choice.
export function commitBond(s, i, action, value) {
  if (!allowed(s, i, action)) return false;
  const f = s.friends[i],
    b = s.bond;
  switch (action) {
    case "birthday":
      f.wish = s.day;
      addHearts(s, i, 1);
      break;
    case "memory":
      if (![0, 1].includes(value)) return false;
      f.memory = value;
      break;
    case "promise":
      f.promise = s.day;
      break;
    case "court":
      s.bond = { i, since: s.day, dates: 0, lastDate: f.lastDate || 0 };
      break;
    case "date":
      if (!Number.isInteger(value) || !venues[value]) return false;
      b.dates++;
      b.spot = value;
      b.lastDate = f.lastDate = s.day;
      s.hour += 1;
      addHearts(s, i, 2);
      break;
    case "part":
      delete s.bond;
      break;
    case "propose":
      if (!rings.includes(value) || !s.bag[value]?.n) return false;
      removeUnits(s.bag, value);
      b.ring = value;
      b.engaged = s.day;
      break;
    case "wedding":
      b.married = s.day;
      delete b.engaged;
      break;
    case "adopt": {
      const name = typeof value === "string" ? value.trim() : "";
      if (!name || name.length > 16 || /[<>]/.test(name)) return false;
      b.child = { name, arrived: s.day, care: 0 };
      break;
    }
    case "play":
      b.child.played = s.day;
      b.child.care = Math.min(10, b.child.care + 1);
      break;
    case "meal":
      b.meal = s.day;
      s.energy = Math.min(capacity(s), s.energy + 4);
      break;
  }
  return true;
}
