// All working land shares one grid. The first 95 indices belong to v1 saves.
export const tile = 26;
export const field = { left: -68, top: 14, cols: 47, rows: 42 };
export const pond = [
  [450, 290, 87, 60],
  [511, 322, 69, 58],
  [426, 332, 55, 37],
  [544, 286, 42, 33],
  [774, 932, 76, 51],
  [815, 913, 44, 35],
  [734, 917, 42, 32],
];
export const inPond = (x, y) =>
  pond.some(([cx, cy, w, h]) => ((x - cx) / w) ** 2 + ((y - cy) / h) ** 2 <= 1);
const positions = [];
const grid = new Int16Array(field.cols * field.rows).fill(-1);
function add(col, row) {
  const k = row * field.cols + col;
  if (grid[k] !== -1) return;
  grid[k] = positions.length;
  positions.push([field.left + tile * col, field.top + tile * row]);
}
for (let i = 0; i < 15; i++) add(9 + (i % 5), 2 + Math.floor(i / 5));
for (let i = 0; i < 80; i++) add(4 + (i % 10), 9 + Math.floor(i / 10));
for (let row = 0; row < field.rows; row++) {
  for (let col = 0; col < field.cols; col++) {
    if (row < 8 && !(col >= 9 && col < 15 && row >= 2) && col < 27) continue;
    if (
      Math.min(col, field.cols - 1 - col) +
        Math.min(row, field.rows - 1 - row) <
      3
    )
      continue;
    const x = field.left + col * tile + 13,
      y = field.top + row * tile + 13;
    // Leave room for the banks and the fishing pier.
    if (
      pond.some(
        ([a, b, w, h]) =>
          ((x - a) / (w + 28)) ** 2 + ((y - b) / (h + 28)) ** 2 < 1,
      )
    )
      continue;
    if (x >= 320 && x < 411 && Math.abs(y - 300) < 36) continue;
    add(col, row);
  }
}
export const plotCount = positions.length;
export const position = (i) => positions[i];
export function fieldIndex(x, y) {
  const col = Math.floor((x - field.left) / tile),
    row = Math.floor((y - field.top) / tile);
  return col >= 0 && col < field.cols && row >= 0 && row < field.rows
    ? grid[row * field.cols + col]
    : -1;
}

export const blocks = {
  g: ["Rumput", "cut", "Serat", 1],
  r: ["Batu", "hammer", "Batu", 1],
  l: ["Kayu", "axe", "Kayu", 1],
  t: ["Pohon", "axe"],
};
const yard = [
  "g.rl.g.r.g",
  ".t.g.r.lg.",
  "lg..tg...r",
  ".rgl..rg.t",
  "g..r.l.t.g",
  ".tg.gr..l.",
  "rl..g.t.rg",
  "g.gr.lg..r",
].join("");
// Reproducible patches of undergrowth, rock outcrops and groves.
// Leave breaks for walking and a clear route to the pier from the north.
function overgrowth(i) {
  if (i >= 15 && i < 95) return yard[i - 15];
  const [x, y] = position(i);
  if (
    (x < 322 && (y === 196 || y === 170)) ||
    (y === 222 && x < 348) ||
    (x === 296 && y < 482)
  )
    return ".";
  if (i < 15) return "gl.rg.rgltg.gl."[i];
  let seed = Math.imul(i + 137, 2654435761) >>> 0;
  // Mix neighbouring indices before sampling so debris doesn't form stripes.
  seed ^= seed >>> 16;
  seed = Math.imul(seed, 0x45d9f3b);
  seed ^= seed >>> 16;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const patch = Math.sin(x / 54 + Math.cos(y / 61)) + Math.sin(y / 42 + x / 93);
  // Meandering gaps let the farmer reach the interior from several sides.
  const lane = Math.floor((y - 14) / tile);
  const bend = Math.floor(2 * Math.sin(lane / 4));
  if (
    Math.abs(x - (582 + bend * 26)) <=
      (Math.floor(2 * Math.sin((lane - 1) / 4)) === bend ? 0 : 26) &&
    y > 423
  )
    return ".";
  if (Math.abs(y - (610 + 26 * Math.floor(2 * Math.cos(x / 112)))) <= 19)
    return ".";
  const grassland = [
    [185, 565, 92],
    [386, 738, 91],
    [838, 368, 105],
    [1022, 603, 78],
    [696, 103, 80],
    [505, 978, 89],
  ].some(([a, b, r]) => Math.hypot(x - a, y - b) < r + random() * 28);
  if (grassland && random() < 0.88) return "g";
  const density = 0.56 + 0.105 * patch;
  if (random() > density) return ".";
  const n = random();
  if (Math.hypot(x - 957, y - 790) < 154 || Math.hypot(x - 250, y - 886) < 108)
    return n < 0.72 ? "r" : "g";
  if (patch > 1.16) return n < 0.81 ? "g" : n < 0.91 ? "t" : "l";
  return n < 0.32 ? "g" : n < 0.56 ? "r" : n < 0.77 ? "l" : "t";
}
export function expand(state) {
  state.materials ??= { Kayu: 0, Batu: 0, Serat: 0 };
  while (state.plots.length < plotCount) {
    const type = overgrowth(state.plots.length);
    const p = type === "." ? {} : { block: type };
    if (state.rain || state.irrigation) p.wet = true;
    state.plots.push(p);
  }
}
export const solidFixture = (kind) =>
  ["barn", "shed", "fence", "lamp"].includes(kind);
