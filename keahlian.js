export const skills = {
  farm: ["Bertani", "carrot", "Tanam, siram dan panen"],
  ranch: ["Beternak", "cow", "Beri pakan, elus dan ambil hasil"],
  fish: ["Memancing", "fish", "Tangkap ikan atau periksa bubu"],
  mine: ["Menambang", "berlian", "Pecahkan batu dan gali bijih"],
  cook: ["Memasak", "jagung-bakar", "Masak hidangan di dapur"],
};
export const maxLevel = 10;
export function progress(s, key) {
  const total = key
    ? s.skills?.[key] || 0
    : Object.keys(skills).reduce((n, k) => n + (s.skills?.[k] || 0), 0);
  let xp = total,
    level = 1,
    goal = 30;
  while (level < maxLevel && xp >= goal) {
    xp -= goal;
    level++;
    goal += 15;
  }
  return {
    total,
    level,
    xp,
    goal,
    percent: level === maxLevel ? 100 : (100 * xp) / goal,
  };
}
export function gain(s, key, amount) {
  s.skills ??= {};
  s.skills[key] = (s.skills[key] || 0) + amount;
}
export const qualities = ["Biasa", "Perak", "Emas", "Premium"];
export function quality(s, key, precise = false) {
  const score = progress(s, key).level + Number(precise);
  return score >= 9 ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0;
}
export const gradedPrice = (base, grade) =>
  Math.round(base * [1, 1.25, 1.5, 2][grade]);
// Only store the three bonus counts. A legacy stack is entirely ordinary.
export function counts(entry) {
  const rare = entry?.stars || [0, 0, 0];
  return [(entry?.n || 0) - rare[0] - rare[1] - rare[2], ...rare];
}
export function addUnits(store, key, price, n, grade = 0) {
  const entry = (store[key] ??= { n: 0, price });
  entry.n += n;
  if (grade) {
    entry.stars ??= [0, 0, 0];
    entry.stars[grade - 1] += n;
  }
}
export function portions(entry, n = entry?.n || 0, best = true) {
  const stock = counts(entry);
  const parts = [];
  for (const grade of best ? [3, 2, 1, 0] : [0, 1, 2, 3]) {
    const units = Math.min(stock[grade], n);
    if (units > 0) parts.push({ grade, units });
    n -= units;
    if (!n) break;
  }
  return parts;
}
export function valueOfStack(entry, base, n) {
  return portions(entry, n).reduce(
    (sum, { grade, units }) => sum + gradedPrice(base, grade) * units,
    0,
  );
}
export function describe(entry) {
  return portions(entry)
    .map(({ units, grade }) => qualities[grade] + " × " + units)
    .join(" · ");
}
// Spend ordinary items on recipes and gifts first. Sales and transfers take the best first.
export function removeUnits(store, key, n = 1, best = false) {
  const entry = store[key];
  if (!Number.isInteger(n) || n <= 0 || !entry || n > entry.n) return [];
  const parts = portions(entry, n, best);
  for (const { grade, units } of parts)
    if (grade) entry.stars[grade - 1] -= units;
  entry.n -= n;
  if (!entry.n) delete store[key];
  else if (!entry.stars?.some(Boolean)) delete entry.stars;
  return parts;
}
export function transferUnits(source, key, target, id, n) {
  const price = source[key]?.price;
  for (const { units, grade } of removeUnits(source, key, n, true))
    addUnits(target, id, price, units, grade);
}
