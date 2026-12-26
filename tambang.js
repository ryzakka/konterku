import { impact } from "./aksi.js";

// 48 deposits per floor. Use a separate shuffle so paths and saved cell IDs stay stable.
export function deposits(ores, floor, rand) {
  const pool = [];
  function fill(rarity, count) {
    const group = ores.filter((x) => x.rarity === rarity);
    for (let i = 0; i < count; i++) pool.push(group[i % group.length]);
  }
  const special = floor === 20 ? 3 : 0;
  const rare = floor < 6 ? 0 : 4 + 2 * (floor - 6);
  const common = floor <= 5 ? 46 - 2 * floor : floor <= 10 ? 34 - rare : 6;
  fill("Umum", common);
  fill("Sedang", 48 - common - rare);
  fill("Langka", rare - special);
  fill("Istimewa", special);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
export function difficulty(floor, lit = false) {
  const depth = (floor - 1) / 19;
  return {
    required: floor === 20 ? 4 : floor > 12 ? 3 : floor > 5 ? 2 : 1,
    period: 1.85 - 0.79 * depth,
    margin: (8.5 - 4.1 * depth) * (lit ? 1.3 : 1),
  };
}
export function beginMining(floor, lit, random = Math.random) {
  return {
    ...difficulty(floor, lit),
    floor,
    lit,
    random,
    hits: 0,
    misses: 0,
    perfect: 0,
    phase: "aim",
    time: 0,
    start: 0,
    radius: 60,
    center: 28 + 8 * random(),
    pass: 1,
  };
}
export function accuracy(game) {
  if (game.phase !== "aim") return null;
  const distance = Math.abs(game.radius - game.center);
  if (distance > game.margin) return "miss";
  return distance <= game.margin * 0.32 ? "perfect" : "hit";
}
export function swing(game) {
  if (game.phase !== "aim") return;
  game.grade = accuracy(game);
  game.phase = "swing";
  game.start = game.time;
}
// The controller supplies visible time only. Judge the displayed ring and
// apply the result when the animated pick actually strikes the rock.
export function advanceMining(game, dt) {
  game.time += dt;
  const age = game.time - game.start;
  if (game.phase === "aim") {
    game.pass = 1 + Math.floor(age / game.period);
    if (game.pass > 3) {
      game.phase = "timeout";
      return;
    }
    game.radius = 60 - 52 * ((age % game.period) / game.period);
  } else if (game.phase === "swing" && age >= impact) {
    if (game.grade === "miss") game.misses++;
    else {
      game.hits++;
      if (game.grade === "perfect") game.perfect++;
    }
    if (game.hits === game.required) game.phase = "broken";
    else if (game.misses === 2) game.phase = "failed";
    else game.phase = "recovery";
  } else if (game.phase === "recovery" && age >= 1.06) {
    game.start = game.time;
    game.center =
      game.center >= 32 ? 25 + 5 * game.random() : 34 + 5 * game.random();
    game.phase = "aim";
    game.pass = 1;
    game.radius = 60;
  }
}
