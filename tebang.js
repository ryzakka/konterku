import { gain } from "./keahlian.js";
import { impact } from "./aksi.js";

// The same variant drives the silhouette, the timing window and the wood yield.
export const timber = [
  {
    name: "Kecil",
    scale: 0.56,
    required: 1,
    wood: 3,
    period: 1.65,
    margin: 0.19,
  },
  {
    name: "Sedang",
    scale: 0.78,
    required: 2,
    wood: 5,
    period: 1.32,
    margin: 0.14,
  },
  {
    name: "Besar",
    scale: 1,
    required: 4,
    wood: 9,
    period: 1.05,
    margin: 0.105,
  },
];
export const variant = (i) => ((Math.imul(i + 7, 18413) >>> 6) ^ i) % 6;
export const treeSize = (v) => [1, 1, 2, 2, 0, 0][v];
export const fruitSize = (day, planted) =>
  day - planted < 3 ? 0 : day - planted < 7 ? 1 : 2;
export const fallTime = 0.92;

export function chopping(size, random = Math.random) {
  return {
    ...timber[size],
    size,
    random,
    time: 0,
    start: 0,
    phase: "aim",
    hits: 0,
    perfect: 0,
    misses: 0,
    pass: 1,
    marker: 0,
    center: 0.43 + random() * 0.14,
  };
}
export function grade(g) {
  if (g.phase !== "aim") return null;
  const d = Math.abs(g.marker - g.center);
  return d > g.margin ? "miss" : d <= g.margin * 0.3 ? "perfect" : "hit";
}
export function swingAxe(g) {
  if (g.phase !== "aim") return;
  g.grade = grade(g);
  g.phase = "swing";
  g.start = g.time;
}
export function chopFrame(g, dt) {
  g.time += dt;
  const age = g.time - g.start;
  if (g.phase === "aim") {
    const travel = age / g.period;
    g.pass = 1 + Math.floor(travel);
    if (g.pass > 3) {
      g.phase = "timeout";
      return;
    }
    // The pointer reverses at each end of the arc.
    g.marker = 1 - Math.abs(1 - (travel % 2));
  } else if (g.phase === "swing" && age >= impact) {
    if (g.grade === "miss") g.misses++;
    else {
      g.hits++;
      if (g.grade === "perfect") g.perfect++;
    }
    g.phase =
      g.hits === g.required ? "falling" : g.misses >= 2 ? "failed" : "recover";
  } else if (g.phase === "recover" && age >= 1.04) {
    g.center =
      g.center < 0.5 ? 0.58 + g.random() * 0.12 : 0.3 + g.random() * 0.12;
    g.start = g.time;
    g.marker = 0;
    g.pass = 1;
    g.phase = "aim";
  } else if (g.phase === "falling" && age >= impact + fallTime)
    g.phase = "felled";
}
// Charge once on completion, after the tree lands. Interrupted attempts leave the site alone.
export function settleChop(s, g, clear) {
  if (
    g.settled ||
    !s.energy ||
    !["felled", "failed", "timeout"].includes(g.phase)
  )
    return;
  g.settled = true;
  s.energy--;
  s.hour += 0.5;
  if (g.phase !== "felled")
    return (
      (g.phase === "timeout" ? "Waktu habis" : "Dua kali meleset") +
      " · −1 tenaga"
    );
  const bonus = g.perfect === g.required && !g.misses;
  const count = g.wood + Number(bonus);
  clear();
  s.materials.Kayu += count;
  gain(s, "farm", count);
  return (bonus ? "Sempurna! " : "") + "+" + count + " Kayu";
}
