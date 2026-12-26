import { fieldIndex, position, blocks, inPond, tile } from "./lahan.js";
import { home, forestSign } from "./peta.js";
import { byId } from "./barang.js";
import { treeReady } from "./ekonomi.js";

export function plotAction(s, index) {
  const plot = s.plots[index];
  if (!plot || plot.fixture) return;
  if (plot.block) {
    const name = {
      t: "Tebang pohon",
      r: "Pecah batu",
      g: "Sabit rumput",
      l: "Belah kayu",
    }[plot.block];
    return { tool: blocks[plot.block][1], name };
  }
  if (!plot.tilled) return { tool: "hoe", name: "Cangkul" };
  if (!plot.crop) return { tool: "seed", name: "Tanam benih" };
  if (byId[plot.crop]?.tree) {
    if (treeReady(s, plot)) return { tool: "cut", name: "Petik buah" };
    return;
  }
  if (plot.age >= plot.days) return { tool: "cut", name: "Panen" };
  if (!plot.wet) return { tool: "water", name: "Siram" };
}

// Search only the five-by-five patch around the farmer. An object deliberately
// approached by touch or keyboard wins over a different, slightly nearer tile.
export function nearbyAction(s, p, tool, focus = -1) {
  const distance = (x, y) => Math.hypot(p.x - x, p.y - y);
  if (distance(home.x - 19, home.y + 36) < 40)
    return { name: "Masuk rumah", x: home.x, y: home.y };
  if (distance(forestSign.x, forestSign.y) < 27)
    return { name: "Ke hutan", x: forestSign.x, y: forestSign.y };
  for (const [x, y] of [
    [381, 300],
    [772, 868],
  ]) {
    if (distance(x, y) < 48)
      return { name: "Pancing", tool: "rod", x: x + 36, y: y + 22 };
  }
  for (const [dx, dy] of [
    [24, 0],
    [-24, 0],
    [0, 24],
    [0, -24],
  ]) {
    if (inPond(p.x + dx, p.y + dy))
      return { name: "Pancing", tool: "rod", x: p.x + dx, y: p.y + dy };
  }
  let best,
    score = Infinity;
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const index = fieldIndex(p.x + i * tile, p.y + j * tile);
      const act = plotAction(s, index);
      if (!act) continue;
      const [a, b] = position(index),
        x = a + 13,
        y = b + 13,
        d = distance(x, y);
      if (d > 46 || (act.tool === "hoe" && index !== focus && d > 23)) continue;
      const rank =
        index === focus
          ? -100
          : d + (act.tool === tool ? 0 : 10) + (act.tool === "hoe" ? 22 : 0);
      if (rank < score) {
        best = { ...act, x, y, index };
        score = rank;
      }
    }
  return best;
}
