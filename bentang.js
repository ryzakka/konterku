import { timber } from "./tebang.js";
import { beforeImpact } from "./aksi.js";
import { farmArt } from "./seni.js";
import { tile, cols, rows, randomSource, center, regions } from "./wilayah.js";
import { seasonIndex } from "./musim.js";

const wood = ["#492439", "#863e28", "#bd6632", "#f5ae59"];
const slate = ["#262039", "#453353", "#72506b", "#a57581"];
const ice = ["#274673", "#497ba8", "#91c7e5", "#f0ffff"];
function rocks(art, x, y, r, p) {
  const { box, oval } = art;
  oval(x, y, r + 2, 4, "#25163466");
  for (let j = 0; j < r; j++) {
    const a = r - Math.max(0, j - Math.floor(r * 0.58)),
      b = j > r * 0.75 ? 1 : 0;
    box(x - a, y - j, 2 * a, 1, p[j === 0 ? 0 : 1]);
    box(x - a + 1, y - j, Math.floor(1.3 * a), 1, p[b + 1]);
    if (j > r * 0.38) box(x - a + 2, y - j, Math.floor(a * 0.85), 1, p[2 + b]);
  }
  box(x - 3, y - r + 1, 5, 2, p[3]);
  box(x + 3, y - Math.floor(r / 2), 2, 3, p[0]);
}
function post(art, x, y, h) {
  const { box } = art;
  box(x - 4, y - h, 9, h + 2, wood[0]);
  box(x - 3, y - h, 7, h, wood[1]);
  box(x - 2, y - h, 3, h, wood[2]);
  box(x - 5, y - h, 11, 6, wood[0]);
  box(x - 4, y - h, 9, 4, wood[3]);
  box(x - 1, y - h + 2, 3, 1, wood[1]);
}
function palm(art, x, y, mirror) {
  const { oval, box } = art;
  oval(x, y, 18, 5, "#744f3755");
  for (let i = 0; i < 43; i++) {
    const a = x + mirror * Math.floor(10 * Math.sin(i * 0.04));
    box(a - 5, y - i, 10, 1, wood[0]);
    box(a - 4, y - i, 7, 1, wood[i % 7 < 2 ? 1 : 2]);
    box(a - 3, y - i, 2, 1, wood[3]);
  }
  x += mirror * 10;
  y -= 43;
  for (let d of [-1, 1])
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 26 - j * 4; i++) {
        const a = x + i * d,
          b = y + Math.floor(i * i * 0.038 - i * (0.6 + j * 0.51)) + j * 2;
        box(a, b, 2, 8 - (i % 4), "#17403d");
        box(a, b - 1, 2, 6 - (i % 4), j === 2 ? "#489537" : "#1f8251");
        box(a, b - 1, 2, 2, j === 2 ? "#b7de43" : "#6cbc42");
      }
    }
  for (let d of [-1, 1]) {
    oval(x + 3 * d, y + 5, 4, 5, wood[0]);
    oval(x + 3 * d, y + 4, 3, 3, wood[2]);
  }
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
function lamp(art, x, y) {
  const { box } = art;
  box(x - 1, y - 14, 2, 14, "x");
  box(x - 6, y, 13, 15, "x");
  box(x - 4, y + 1, 9, 11, "o");
  box(x - 3, y + 3, 7, 8, "y");
  box(x - 1, y + 3, 3, 7, "w");
  box(x - 7, y, 15, 3, "b");
  box(x - 4, y - 2, 9, 3, "t");
}
function tunnel(art, x, y) {
  const { box } = art;
  box(x - 52, y - 61, 104, 62, "#21152f");
  for (const d of [-1, 1]) {
    post(art, x + d * 46, y, 67);
    for (let j = 0; j < 21; j++) {
      box(x + d * (j + 23) - 3, y - 55 + j, 7, 2, wood[1]);
      box(x + d * (j + 23) - 2, y - 56 + j, 5, 2, wood[2]);
    }
    lamp(art, x + d * 35, y - 44);
  }
  for (let j = 0; j < 3; j++) {
    box(x - 57, y - 67 + j * 5, 114, 6, wood[0]);
    box(x - 56, y - 66 + j * 5, 112, 3, wood[2 - (j % 2)]);
  }
  for (const d of [-1, 1]) box(x + d * 46 - 2, y - 62, 5, 5, "x");
}
function cave(ctx, map, s, art, rnd) {
  const { box, oval } = art;
  const { terrain } = map;
  const floor = s.floor;
  const stone =
    floor > 15
      ? ["#221c37", "#422c56", "#694175", "#935891"]
      : floor > 10
        ? ["#182439", "#343f5b", "#506581", "#8fa3b4"]
        : slate;
  for (let i = 0; i < terrain.length; i++) {
    if (terrain[i].kind !== "wall") continue;
    const { x, y } = center(i);
    box(x - 12, y - 12, 24, 24, stone[0]);
    for (let k = 0; k < 6; k++)
      rocks(art, x - 10 + rnd(20), y - 12 + rnd(24), 6 + rnd(7), stone);
    if (terrain[i + cols]?.kind !== "wall") {
      box(x - 12, y - 9, 24, 19, stone[1]);
      box(x - 12, y + 10, 24, 3, stone[0]);
      for (let k = 0; k < 3; k++) {
        const a = x - 12 + k * 8;
        box(a, y - 6, 1, 16, stone[0]);
        box(a + 1, y - 4, 3, rnd(11) + 1, stone[2]);
        rocks(art, a + 4, y - 4, 7, stone);
      }
      if (rnd(2))
        for (let j = 0; j < 3; j++) {
          const a = x - 10 + j * 6,
            h = rnd(12) + 7;
          box(a, y + 13 - h, 5, h, "#37204d");
          box(a + 1, y + 13 - h, 3, h, j % 2 ? "#bd66eb" : "#5ccad5");
          box(a + 2, y + 11 - h, 2, h - 3, j % 2 ? "#fca2ff" : "#98f0ff");
        }
    }
  }
  // Service track, sleepers, rails and ore cart.
  const base = 22 * tile + 12;
  for (let x = 38; x < cols * tile - 42; x += 13) {
    const y = base + Math.round(32 * Math.sin(x * 0.01));
    box(x, y - 12, 8, 27, wood[0]);
    box(x + 1, y - 11, 6, 24, wood[2]);
    box(x + 2, y - 10, 2, 22, wood[1]);
  }
  for (let x = 36; x < cols * tile - 32; x++) {
    const y = base + Math.round(32 * Math.sin(x * 0.01));
    for (const d of [-8, 8]) {
      box(x, y + d, 1, 5, "#301e37");
      box(x, y + d + 1, 1, 2, "#bf9b94");
      if (x % 13 === 2) box(x, y + d + 1, 2, 1, "x");
    }
  }
  for (let x of [184, 588, 1110]) {
    const y = base + Math.round(32 * Math.sin(x * 0.01));
    for (let a of [-11, 11]) {
      oval(x + a, y, 6, 6, "#211b35");
      oval(x + a, y - 1, 3, 3, "k");
    }
    for (let a = -14; a <= 16; a += 8)
      rocks(art, x + a, y - 21, 6 + rnd(6), stone);
    for (let j = 0; j < 18; j++) {
      const w = 21 - Math.floor(j / 4);
      box(x - w, y - 22 + j, 2 * w, 1, "#171a30");
      box(
        x - w + 2,
        y - 22 + j,
        2 * w - 4,
        1,
        j % 7 === 0 ? "#a8a2a8" : "#535172",
      );
    }
    box(x - 3, y - 19, 6, 9, "k");
  }
  for (const n of map.nodes.filter(
    (n) => n.kind === "down" || n.kind === "up",
  )) {
    const y = n.y - 17;
    tunnel(art, n.x, y);
    for (const d of [-1, 1]) glow(ctx, n.x + d * 35, y - 35, 50, "#ff852077");
  }
  for (const [i, cell] of terrain.entries()) {
    if (cell.kind !== "wall" || terrain[i + cols]?.kind !== "land" || rnd(5))
      continue;
    const { x, y } = center(i);
    post(art, x, y + 12, 32);
    lamp(art, x + 5, y - 8);
    glow(ctx, x + 6, y, 51, "#ff80216e");
  }
}
function bridge(art, x, y, vertical, i, map) {
  const { box } = art;
  const plank = (a, b, w, h, c) =>
    vertical ? box(x + b, y + a, h, w, c) : box(x + a, y + b, w, h, c);
  for (let j = -12; j < 12; j += 8) {
    plank(j, -12, 8, 24, wood[0]);
    plank(j + 1, -12, 7, 24, wood[2]);
    plank(j + 1, -12, 2, 24, wood[3]);
    plank(j + 3, -8, 1, 12, wood[1]);
  }
  const side = vertical ? 1 : cols;
  for (let d of [-1, 1])
    if (map.terrain[i + side * d]?.kind !== "bridge") {
      plank(-12, d * 10, 24, 3, wood[0]);
      plank(-12, d * 10, 24, 1, wood[3]);
      post(art, x + (vertical ? d * 11 : 0), y + (vertical ? 0 : d * 11), 13);
    }
}
export function backdrop(map, s) {
  const c = document.createElement("canvas");
  c.width = cols * tile;
  c.height = rows * tile;
  const ctx = c.getContext("2d"),
    art = farmArt(ctx),
    { box, oval, flower, woodland, bush } = art;
  const { id, terrain } = map,
    rnd = randomSource(map.seed + 34);
  const mine = id === "mine",
    shore = id === "shore",
    swamp = id === "marsh",
    ocean = id === "ocean",
    frozen = id === "lake",
    season = seasonIndex(s.day);
  const snow = frozen || (!shore && !swamp && season === 3);
  const turf = snow
    ? "#d7eeef"
    : swamp
      ? "#70ac64"
      : ["#7cca59", "#80be44", "#d0ac50"][season];
  const deep = swamp
    ? "#327d80"
    : frozen
      ? "#4b90c0"
      : ocean
        ? "#216aa5"
        : shore
          ? "#2baac1"
          : "#329bc3";
  const bridges = [];
  for (let i = 0; i < terrain.length; i++) {
    const { x, y } = center(i),
      { kind, water } = terrain[i];
    const beach = shore && y > 302 + Math.sin(x * 0.01) * 36;
    const road = kind === "trail",
      sea = kind === "water" || kind === "reef";
    const ground = mine
      ? "#51364b"
      : sea
        ? deep
        : beach
          ? "#f4ce7c"
          : road
            ? snow
              ? "#d5cdc0"
              : "#e4b861"
            : turf;
    box(x - 12, y - 12, 24, 24, ground);
    if (kind === "bridge") bridges.push(i);
    if (sea) {
      for (let j = 0; j < 7; j++)
        box(
          x - 12 + rnd(17),
          y - 12 + rnd(22),
          2 + rnd(6),
          1 + rnd(2),
          j % 2 ? "#ffffff1d" : "#00196517",
        );
      if ((swamp || water === "Kolam") && rnd(4) === 0) {
        oval(x, y, 6, 4, "#205966");
        oval(x, y - 1, 6, 3, "#78bc42");
        box(x - 3, y - 3, 3, 1, "i");
        if (rnd(3) === 0) flower(x + 1, y, "a");
      }
      if (kind === "reef") rocks(art, x, y, 12, slate);
      continue;
    }
    if (kind === "bridge") continue;
    for (let j = 0; j < 13; j++)
      box(
        x - 11 + rnd(21),
        y - 11 + rnd(22),
        1 + rnd(4),
        1 + rnd(2),
        j % 2 ? "#31072214" : "#ffeb9f30",
      );
    if (mine) {
      if (rnd(2)) {
        oval(x, y, 4 + rnd(7), 3 + rnd(3), "#3e293f");
        box(x - 3, y - 3, 6, 2, "#644251");
      }
      if (rnd(4) === 0) rocks(art, x, y, 3 + rnd(3), slate);
    } else if (beach || road) {
      if (rnd(4) === 0) {
        oval(x, y, 3, 2, "#c18c54");
        box(x - 2, y - 1, 4, 1, "#ffe8a1");
      }
      if (beach && rnd(14) === 1) {
        for (let j = 0; j < 5; j++)
          box(
            x + Math.sin(j * 1.26) * 3,
            y + Math.cos(j * 1.26) * 3,
            3,
            3,
            "#e47247",
          );
        box(x, y, 3, 3, "#fd9564");
      }
    } else if (!snow) {
      for (let j = 0; j < 4; j++) {
        const a = x + rnd(20) - 10,
          b = y + rnd(20) - 10;
        box(a, b, 5, 2, "#42834888");
        box(a + 1, b - 3, 2, 4, "#ace34e");
        box(a + 3, b - 2, 2, 3, "#559d3b");
      }
      if (rnd(4) === 1) flower(x, y, ["a", "y", "w"][rnd(3)]);
    }
  }
  if (mine) cave(ctx, map, s, art, rnd);
  // Layered banks and pale, broken surf on the water side.
  for (const [i, t] of terrain.entries()) {
    if (t.kind !== "water") continue;
    const { x, y } = center(i);
    for (const [off, dx, dy] of [
      [1, 1, 0],
      [-1, -1, 0],
      [cols, 0, 1],
      [-cols, 0, -1],
    ]) {
      const near = terrain[i + off];
      if (!near || near.water || near.kind === "bridge") continue;
      for (let k = -12; k < 12; k += 3) {
        const z = rnd(4),
          a = x + dx * 11 + k * Math.abs(dy),
          b = y + dy * 11 + k * Math.abs(dx);
        const stripe = (j, h, color) =>
          box(
            a - j * dx - (dx > 0 ? h - 1 : 0),
            b - j * dy - (dy > 0 ? h - 1 : 0),
            dx ? h : 3,
            dy ? h : 3,
            color,
          );
        stripe(0, 11 + z, shore ? "#4acecd" : "#56bddd");
        stripe(0, 6 + z, shore ? "#8ee6d4" : "#71d3e4");
        stripe(2 + z, 2, shore ? "#fff7cc" : "#afe9ec");
        stripe(0, 2 + z, shore ? "#f7dc8c" : snow ? "#98bace" : "#7b533a");
        if (!shore) stripe(-1, rnd(3) + 1, snow ? "#efffff" : "#4e943e");
      }
      if (!shore && rnd(3) === 0)
        for (let j = 0; j < 4; j++) {
          const a = x + dx * 9 + rnd(12) - 6,
            b = y + dy * 9 + rnd(6),
            h = rnd(11) + 6;
          box(a, b - h, 2, h, "#296a54");
          box(a, b - h, 1, h - 3, "#acd850");
        }
    }
  }
  // Grass creeps over trail edges, breaking up the tile outlines.
  for (const [i, t] of terrain.entries()) {
    if (t.kind !== "trail") continue;
    const { x, y } = center(i);
    for (const [offset, dx, dy] of [
      [1, 1, 0],
      [-1, -1, 0],
      [cols, 0, 1],
      [-cols, 0, -1],
    ]) {
      if (terrain[i + offset]?.kind !== "land") continue;
      for (let k = -12; k < 12; k += 3) {
        const a = x + dx * 11 + k * Math.abs(dy),
          b = y + dy * 11 + k * Math.abs(dx);
        const c = shore && y > 302 + Math.sin(x * 0.01) * 36 ? "#f4ce7c" : turf;
        const h = rnd(5);
        box(
          a - Math.max(0, h * dx),
          b - Math.max(0, h * dy),
          dx ? h + 2 : 3,
          dy ? h + 2 : 3,
          c,
        );
        if (rnd(4) === 0)
          box(a - 6 * dx, b - 6 * dy, 2, 2, snow ? "#f0ffff" : "#a89e4e");
      }
    }
  }
  if (ocean) {
    // Shallows and fans of coral around the reef.
    for (const [i, t] of terrain.entries()) {
      if (t.kind !== "water") continue;
      const { x, y } = center(i);
      const depth =
        Math.sin(x * 0.018) + Math.cos(y * 0.023) + Math.sin((x + y) * 0.022);
      if (depth < 0.65) continue;
      for (let j = 0; j < 6; j++)
        oval(
          x + rnd(28) - 14,
          y + rnd(22) - 11,
          12 + rnd(15),
          3 + rnd(6),
          "#34ffcf11",
        );
      if (depth > 1.35 && rnd(3) === 0) {
        oval(x, y, 13, 4, "#103f6855");
        const shade = rnd(2) ? "#ff9275" : "#f7c166";
        for (let j = 0; j < 5; j++) {
          const a = x + j * 4 - 8,
            h = rnd(12) + 5;
          box(a - 1, y - h, 4, h, "#644669");
          box(a, y - h, 2, h - 2, shade);
          box(a - 3, y - h + 2, 7, 3, shade);
          box(a, y - h, 2, 2, "#fff1a6");
        }
      }
    }
  }
  for (const i of bridges) {
    const { x, y } = center(i);
    bridge(
      art,
      x,
      y,
      (shore && x < 1000) || (swamp && Math.floor(y / tile) % 10 !== 2),
      i,
      map,
    );
  }
  if (shore) {
    for (const x of [276, 615, 982]) {
      oval(x, 483, 26, 7, "#a9624455");
      post(art, x, 483, 35);
      for (let j = 0; j < 10; j++) {
        const r = 5 + 2 * j;
        box(x - r, 442 + j, 2 * r, 2, "#ad4143");
        box(x - r / 2, 442 + j, r, 2, "#fff4be");
        box(x - 3, 442 + j, 6, 2, "#e65c3c");
      }
      for (let j = -2; j <= 2; j++) {
        oval(x + j * 9, 453, 5, 4, j % 2 ? "#fdf0d7" : "#eb433e");
      }
      box(x - 1, 439, 3, 4, "x");
      box(x - 14, 488, 30, 14, "#d94e38");
      box(x - 11, 488, 4, 14, "#ffefbb");
      box(x + 8, 488, 4, 14, "#ffefbb");
      oval(x + 24, 498, 8, 5, "#995635");
      oval(x + 24, 496, 8, 5, "#fef5d2");
      oval(x + 24, 496, 4, 2, "#bf7024");
      for (const d of [-1, 1]) box(x + 22, 495 + d * 3, 5, 3, "#e25b41");
    }
  }
  for (const tree of map.trees) {
    const { x, y, type } = tree;
    if (tree.kind === "tree") {
      if (map.open[tree.cell]) continue;
      ctx.save();
      ctx.translate(x, y);
      const scale = timber[tree.size].scale;
      ctx.scale(scale, scale);
      woodland(0, 0, type === 2 ? 1 : 0, "#31694577");
      ctx.restore();
      continue;
    }
    if (
      map.nodes.some(
        (n) =>
          n.kind === "gather" &&
          Math.abs(n.x - x) < 22 &&
          y > n.y &&
          y - n.y < 70,
      )
    ) {
      bush(x, y);
      continue;
    }
    if (shore && y > 265) {
      const neighbor = map.trees.find(
        (t) => t.y === y && Math.abs(x - t.x) === tile,
      );
      palm(art, x, y, neighbor ? Math.sign(x - neighbor.x) : type % 2 ? 1 : -1);
      continue;
    }
    if (!snow && type === 0) {
      bush(x, y);
      continue;
    }
    const pine = snow || type === 2;
    woodland(x, y, pine ? 1 : 0, snow ? "#a8cbd8" : "#31694577");
    if (snow || season === 2 || (season === 0 && type === 4)) {
      for (let j = 0; j < 32; j++) {
        const v = rnd(39),
          u =
            rnd(2 * (pine ? Math.floor(5 + v * 0.39) : 20)) -
            (pine ? Math.floor(5 + v * 0.39) : 20);
        const a = x + u,
          b = y - (pine ? 64 : 58) + v;
        oval(
          a,
          b,
          4,
          3,
          snow ? "#b8deee" : season === 2 ? "#ca5d32" : "#d75c94",
        );
        box(
          a - 3,
          b - 2,
          5,
          2,
          snow ? "#ffffff" : season === 2 ? "#ffa439" : "#ffbcdc",
        );
      }
    }
  }
  for (const n of map.nodes)
    if (n.kind === "gather") {
      if (n.item === "rebung")
        for (let i = 0; i < 6; i++) {
          const a = n.x + i * 6 - 14,
            b = n.y - 12 - rnd(20);
          for (let j = 0; j < 3; j++) {
            box(a, b - j * 13, 5, 12, "#215234");
            box(a + 1, b - j * 13, 3, 11, "#aeca43");
            box(a + 2, b - j * 13, 3, 3, "#638c38");
          }
        }
      if (n.item.startsWith("jamur") && !snow) {
        box(n.x - 29, n.y - 13, 30, 12, wood[0]);
        box(n.x - 28, n.y - 12, 28, 8, wood[2]);
        oval(n.x - 2, n.y - 8, 4, 6, wood[3]);
        oval(n.x - 2, n.y - 8, 2, 3, wood[1]);
      }
    }
  return c;
}
function boat(art, x, y) {
  const { box, oval } = art;
  oval(x, y + 5, 32, 9, "#122b5166");
  for (let j = 0; j < 11; j++) {
    const a = 34 - j;
    box(x - a, y - 5 + j, 2 * a, 2, wood[j % 4 === 1 ? 3 : 1]);
    box(x - a, y - 5 + j, 2, 2, "x");
    box(x + a, y - 5 + j, 2, 2, "x");
  }
  box(x - 27, y - 7, 54, 4, wood[0]);
  box(x - 24, y - 7, 48, 1, wood[3]);
  oval(x - 22, y + 2, 4, 4, "x");
  oval(x - 22, y + 2, 2, 2, "w");
}
export function drawRegion(ctx, view, s, t) {
  const { actor, map, scene, camera, route, spot } = view;
  const { width: w, height: h } = ctx.canvas,
    { x: left, y: top } = camera;
  const art = farmArt(ctx),
    { box, oval, sprite, farmer } = art;
  ctx.setTransform(1, 0, 0, 1, -left, -top);
  ctx.drawImage(scene, 0, 0);
  const mine = map.id === "mine";
  if (!mine) {
    for (let j = 0; j < 1400; j++) {
      const i = (j * 217) % map.terrain.length;
      if (map.terrain[i].kind !== "water") continue;
      const { x, y } = center(i);
      if (
        x < left - 20 ||
        x > left + w + 20 ||
        y < top - 20 ||
        y > top + h + 20
      )
        continue;
      box(
        x + Math.sin(t * 2 + j) * 7,
        y + (j % 13) - 7,
        3 + Math.floor(3 * Math.cos(t + j)),
        1,
        "#defeffbb",
      );
    }
  }
  const e = actor.effect;
  const visible =
    e?.source && beforeImpact(e, t)
      ? [...view.visible, e.source]
      : view.visible;
  for (const n of visible) {
    const { x, y } = n;
    if (x < left - 90 || x > left + w + 90 || y < top - 40 || y > top + h + 80)
      continue;
    if (n.kind === "gate") {
      if (map.id === "ocean") {
        oval(x, y, 14, 4, "#80d5e5");
        oval(x, y - 2, 12, 4, "#802d34");
        oval(x, y - 4, 11, 3, "r");
        box(x - 6, y - 6, 12, 5, "w");
      }
      art.trailSign(x, y, regions[n.to]?.[0] || "Kebun");
      continue;
    }
    if (n.kind === "tree") {
      const v = y - 10 + Math.round(Math.sin(t * 3 + x));
      oval(x, v, 9, 9, "#392137");
      oval(x, v, 8, 8, "#ffce68");
      oval(x, v, 7, 7, "#70442e");
      sprite("axe", x - 6, v - 6, 1);
      continue;
    }
    if (n.kind === "water") {
      const bob = Math.sin(t * 3 + x);
      oval(x, y, 17, 5, "#d6faff");
      oval(x, y, 15, 4, "#458faf");
      oval(x + bob * 6, y, 7, 3, "#163354");
      box(x + bob * 6 + 6, y - 3, 3, 6, "#163354");
      box(x + bob * 6 - 4, y - 2, 1, 1, "w");
      if (s.bait.id && s.bait.at === n.place) sprite("bubu", x - 30, y - 12, 2);
      else {
        box(x + 6, y - 12 + bob * 3, 3, 3, "#ddffff");
        box(x + 11, y - 19 + bob * 3, 2, 2, "w");
      }
    } else if (n.kind === "ore") {
      oval(x, y, 18, 6, "#2e153e96");
      rocks(art, x - 7, y, 10, slate);
      rocks(art, x + 6, y, 12, slate);
      sprite(n.item, x - 12, y - 26, 2);
      if (n.item !== "batu-bara") glow(ctx, x, y - 14, 19, "#9eeeff42");
    } else if (n.kind === "gather" || n.kind === "supply") {
      oval(x, y, 13, 4, "#13362066");
      sprite(n.item, x - 12, y - 23, 2);
    } else {
      oval(x, y - 3, 23, 10, "#160e2d");
      for (const d of [-1, 1]) post(art, x + d * 10, y + 1, 26);
      for (let j = 0; j < 4; j++) {
        box(x - 10, y - 4 - j * 6, 21, 4, "b");
        box(x - 10, y - 4 - j * 6, 21, 2, "s");
      }
      art.trailSign(x, y - 16, n.kind === "down" ? "Turun" : "Naik");
    }
    if (n.item || n.kind === "water") {
      const q = Math.sin(t * 4 + x);
      const a = x + 12,
        b = y - 25 + q * 3;
      if (q > -0.6) {
        box(a - 3, b, 7, 1, "l");
        box(a, b - 3, 1, 7, "w");
        box(a - 1, b - 1, 3, 3, "#fff9a2");
      }
    }
  }
  if (route.length) {
    const target = route.at(-1);
    for (let j = 0; j < route.length; j++)
      oval(route[j].x, route[j].y, 2, 1, "#ffffc5b0");
    oval(target.x, target.y, 7, 4, "#ffef94");
    oval(target.x, target.y, 5, 2, "#986832");
  }
  if (spot) {
    for (let d of [-1, 1])
      for (let j = 0; j < 6; j++)
        box(
          spot.x + d * j * 2 - 1,
          spot.y - 33 - j * 2 + Math.sin(t * 5) * 2,
          4,
          3,
          "l",
        );
  }
  if (map.id === "ocean") boat(art, actor.x, actor.y + Math.sin(t * 2));
  farmer(actor, route[0], t);
  if (s.outfit) sprite(s.outfit, actor.x - 7, actor.y - 18, 1);
  if (mine) {
    const shade = ctx.createRadialGradient(
      actor.x,
      actor.y,
      45,
      actor.x,
      actor.y,
      w * 0.78,
    );
    shade.addColorStop(0, "#22163800");
    shade.addColorStop(1, s.lit ? "#17062544" : "#150d32b0");
    ctx.fillStyle = shade;
    ctx.fillRect(left, top, w, h);
    glow(
      ctx,
      actor.x,
      actor.y - 10,
      s.lit ? 145 : 68,
      s.lit ? "#ffaf4244" : "#fbb95c2d",
    );
    for (let j = 0; j < 38; j++)
      box(
        left + ((j * 91) % w),
        top + ((j * 27 + t * 8) % h),
        1,
        2,
        "#ffcf87aa",
      );
  } else {
    if (s.hour >= 16)
      box(left, top, w, h, s.hour >= 18 ? "#1d174958" : "#ea553529");
    if (s.rain || map.id === "lake") {
      const snow = seasonIndex(s.day) === 3 || map.id === "lake";
      for (let i = 0; i < 100; i++)
        box(
          left + ((i * 123 + Math.sin(t + i) * 8 + w) % w),
          top + ((i * 47 + t * (snow ? 22 : 110)) % h),
          2,
          snow ? 2 : 6,
          "#faffffc0",
        );
    } else if (map.id === "ocean" || map.id === "shore") {
      for (let i = 0; i < 5; i++) {
        const a = left + ((i * 157 + t * 18) % (w + 32)) - 16,
          b = top + 16 + ((i * 93 + Math.sin(t + i) * 8) % (h - 32));
        if (map.id === "ocean") {
          oval(a, b, 8, 3, "#10375d77");
          box(a - 10, b - 2 + Math.sin(t * 6 + i) * 2, 4, 5, "#16446a99");
        }
        const x = left + ((i * 169 + t * 30) % (w + 40)) - 20,
          y = top + 30 + ((i * 49) % 99);
        oval(x, y + 23, 7, 2, "#28436533");
        box(x - 3, y, 7, 3, "w");
        box(x + 4, y, 3, 2, "y");
        for (const d of [-1, 1])
          for (let j = 0; j < 6; j++) {
            const z = y - Math.round(j * Math.sin(t * 4 + i));
            box(x + j * d, z, 2, 2, j < 5 ? "w" : "x");
          }
      }
    } else
      for (let i = 0; i < 6; i++) {
        const x = left + i * 101 + Math.cos(t + i) * 17,
          y = top + ((i * 77 + Math.sin(t + i) * 14 + h) % h);
        box(x, y, 2, 4, "x");
        for (let d of [-1, 1])
          box(x + d * 2, y + Math.sin(t * 10) * 2, 3, 3, i % 2 ? "y" : "w");
      }
  }
}
