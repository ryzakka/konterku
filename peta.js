import { pasture, barnSize } from "./ternak.js";
import { tile, fieldIndex, solidFixture, position, inPond } from "./lahan.js";
import { buildings, roomBlocked } from "./jadwal-desa.js";

// Coordinates refer to the ground beneath a sprite, including the farmer's feet.
export const farmBounds = { left: -282, right: 1188, top: -78, bottom: 1145 };
export const villageBounds = {
  left: -395,
  right: 1020,
  top: -330,
  bottom: 760,
};
export const forestSign = { x: 107, y: 196 };
export const home = { x: 46, y: 122 };
export const plaza = { x: 240, y: 291 };
export const apples = [
  [-252, 102],
  [-204, 115],
  [-251, 189],
  [-218, 252],
  [-249, 321],
];
export const bridgeY = 183;
export const riverX = (y) =>
  Math.round(-138 + 17 * Math.sin(y / 49) + 7 * Math.cos(y / 20));
export const riverWidth = (y) => Math.round(27 + 5 * Math.sin(y / 37));
export const inPen = (x, y) =>
  x >= pasture.x &&
  x < pasture.x + barnSize.w * tile &&
  y >= pasture.y &&
  y < pasture.y + barnSize.h * tile;
export function houseAt(x, y, village) {
  if (!village)
    return Math.abs(x - home.x) < 74 && y <= home.y + 6 && y > home.y - 114;
  return buildings.some(
    (r) => Math.abs(r.x - x) < 74 && y <= r.y + 6 && y > r.y - 114,
  );
}
export const farmTrees = [
  [-62, 89],
  [-35, 111],
  [130, 33],
  [153, 7],
  [332, 73],
  [344, 4],
  [601, 80],
  [603, 137],
  [604, -15],
  [730, -15],
  [852, -25],
  [1110, -17],
  [1150, 31],
  [-40, 1107],
  [1170, 1105],
  [-249, 570],
  [-213, 745],
  [-243, 914],
  [170, -32],
  [286, -40],
  [92, -44],
  [364, -45],
  [-248, 406],
];
export const villageTrees = [
  [-362, 127],
  [-135, 124],
  [-121, 81],
  [74, 114],
  [330, 126],
  [544, 105],
  [765, 121],
  [971, 111],
  [-351, -166],
  [-47, -129],
  [381, -161],
  [820, -125],
  [920, -226],
  [-338, 323],
  [-310, 351],
  [-116, 318],
  [-71, 349],
  [55, 376],
  [440, 355],
  [486, 330],
  [719, 354],
  [846, 310],
  [910, 346],
  [-324, 520],
  [-58, 540],
  [20, 489],
  [146, 536],
  [449, 520],
  [563, 505],
  [907, 521],
  [-229, 726],
  [10, 707],
  [316, 735],
  [581, 703],
  [851, 712],
];
const trunks = [...farmTrees, ...apples];
// Each section spans a whole number of 16-pixel rails. Leave the gates open.
export const farmFences = [
  [-275, 360, 6],
  [-40, 143, 3],
  [53, 143, 5],
  [159, 51, 10],
];
export const villageFences = [
  ...buildings.flatMap((r) => [
    [r.x - 80, r.y + 30, 3],
    [r.x + 32, r.y + 30, 3],
  ]),
  [-299, 362, 9],
  [680, 364, 9],
];
export function blocked(x, y, village, plots) {
  const bounds = village ? villageBounds : farmBounds;
  if (
    x < bounds.left ||
    x > bounds.right ||
    y < bounds.top ||
    y > bounds.bottom
  )
    return true;
  if (houseAt(x, y, village)) return true;
  if (village) {
    if (((x - plaza.x) / 43) ** 2 + ((y - plaza.y) / 23) ** 2 < 1) return true;
  } else {
    if (
      Math.abs(x - riverX(y)) <= riverWidth(y) + 2 &&
      Math.abs(y - bridgeY) > 14
    )
      return true;
    if (inPond(x, y) && !(x < 398 && Math.abs(y - 300) < 10)) return true;
    if (inPen(x, y)) return true;
    const plot = plots[fieldIndex(x, y)];
    if (plot?.block || solidFixture(plot?.fixture)) return true;
  }
  if (
    (village ? villageFences : farmFences).some(
      ([a, b, n]) => y >= b - 8 && y < b && x >= a - 4 && x <= a + n * 16 + 4,
    )
  )
    return true;
  return (village ? villageTrees : trunks).some(
    ([a, b]) => Math.abs(a - x) < 10 && Math.abs(b - y) < 6,
  );
}

// Search in 8-pixel steps so paths fit through the gaps between 26-pixel tiles.
export function route(player, x, y, plots, obstacle = -1) {
  const solid = (a, b) =>
    player.room
      ? roomBlocked(player.room, a, b)
      : blocked(a, b, player.village, plots);
  if (
    obstacle < 0 &&
    Math.hypot(x - player.x, y - player.y) < 6 &&
    !solid(x, y)
  )
    return [{ x, y }];
  const step = 8,
    originX = Math.round(player.x),
    originY = Math.round(player.y);
  const queue = [{ x: originX, y: originY }],
    visited = new Set([(originX + 400) * 2048 + originY]);
  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  let best = null,
    distance = Infinity;
  const goalBlocked = solid(x, y);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < distance) {
      best = p;
      distance = d;
    }
    if (obstacle !== -1) {
      const [a, b] = position(obstacle);
      if (
        (Math.abs(p.x - a - 13) <= 12 && Math.abs(p.y - b - 13) <= 23) ||
        (Math.abs(p.x - a - 13) <= 23 && Math.abs(p.y - b - 13) <= 12)
      ) {
        best = p;
        break;
      }
    } else if (d < 6 || (goalBlocked && d <= 10)) break;
    for (const [dx, dy] of directions) {
      const a = p.x + dx * step,
        b = p.y + dy * step,
        key = (a + 400) * 2048 + b;
      if (visited.has(key)) continue;
      if (dx && dy && (solid(a, p.y) || solid(p.x, b))) continue;
      visited.add(key);
      if (!solid(a, b)) queue.push({ x: a, y: b, prev: p });
    }
  }
  if (obstacle !== -1 && Math.hypot(best.x - x, best.y - y) > 27) return null;
  if (!goalBlocked && obstacle === -1 && distance > 9) return null;
  const path = [];
  if (!goalBlocked) path.push({ x, y });
  for (let p = best; p.prev; p = p.prev) {
    const last = path.at(-1);
    if (
      !last ||
      (last.x - p.x) * (p.y - p.prev.y) !== (last.y - p.y) * (p.x - p.prev.x)
    )
      path.push({ x: p.x, y: p.y });
  }
  return path.length ? path.reverse() : [{ x: best.x, y: best.y }];
}
