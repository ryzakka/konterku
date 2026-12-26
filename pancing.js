// Width and speed are fractions of the rail and rail lengths per second.
export const levels = {
  Umum: { hits: 1, width: 0.34, speed: 0.68 },
  Sedang: { hits: 2, width: 0.245, speed: 0.84 },
  Langka: { hits: 3, width: 0.17, speed: 1.02 },
};
export const windowSeconds = 5;
const wait = 1.45;
const rest = 0.46;
export function castLine(item, node, start, random = Math.random) {
  const level = levels[item.rarity];
  return {
    item,
    node,
    start,
    level,
    phase: "waiting",
    hits: 0,
    perfect: 0,
    bite: false,
    at: start + wait,
    center: 0.4 + 0.3 * random(),
    pointer: 0,
    left: windowSeconds,
  };
}

export function onTarget(c) {
  return (
    c.phase === "moving" &&
    Math.abs(c.pointer - c.center) <= c.level.width / 2 + 1e-9
  );
}

export function advance(c, now) {
  if (now < c.at || c.finished) return;
  if (c.phase === "hit" || c.phase === "waiting") {
    if (c.phase === "hit") c.center = c.nextCenter;
    c.phase = "moving";
    c.bite = true;
  }
  const elapsed = now - c.at;
  c.left = Math.max(0, windowSeconds - elapsed);
  if (c.left === 0) {
    c.phase = "timeout";
    c.finished = true;
    return;
  }
  const progress = (elapsed * c.level.speed) % 2;
  const pos = 1 - Math.abs(1 - progress);
  c.pointer = c.hits % 2 ? 1 - pos : pos;
}

// Judge exactly the frame shown on pointer down, including at low frame rates.
export function pullLine(c, now, random = Math.random) {
  if (c.phase !== "moving") return;
  if (!onTarget(c)) {
    c.phase = "miss";
    c.finished = true;
    return;
  }
  if (Math.abs(c.pointer - c.center) <= c.level.width * 0.15) c.perfect++;
  c.hits++;
  if (c.hits === c.level.hits) {
    c.phase = "caught";
    c.finished = true;
    return;
  }
  c.phase = "hit";
  c.at = now + rest;
  c.tug = now;
  // The next run approaches from the other side.
  c.nextCenter =
    c.center >= 0.5 ? 0.22 + random() * 0.16 : 0.62 + random() * 0.16;
}
