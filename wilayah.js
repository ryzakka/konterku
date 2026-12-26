import { treeSize } from "./tebang.js";
import { deposits } from "./tambang.js";
import { catalog } from "./barang.js";
import { available } from "./ekonomi.js";

export const tile = 24,
  cols = 64,
  rows = 44;
export const regions = {
  forest: ["Hutan Kenanga", "leaf", "Kolam, bambu & bahan liar"],
  river: ["Sungai Bening", "rod", "Hulu sungai & sawah"],
  shore: ["Pantai Karang", "kerang-pasir", "Pasir putih, dermaga & muara"],
  mine: ["Tambang Bara", "beliung", "20 lantai batuan & permata"],
  marsh: ["Rawa Teratai", "bunga-liar", "Titian kayu & ikan rawa"],
  lake: ["Danau Beku", "ikan-es", "Mata air & gua es"],
  ocean: ["Laut Lepas", "perahu", "Berlayar dengan perahu"],
};
const locations = {
  Kolam: "forest",
  Sungai: "river",
  "Sungai hulu": "river",
  Sawah: "river",
  Pantai: "shore",
  Muara: "shore",
  Rawa: "marsh",
  "Danau beku": "lake",
  "Laut lepas": "ocean",
};
const sites = {
  "jamur-kuping": ["forest", 26, 20],
  rebung: ["forest", 36, 25],
  "daun-teh": ["forest", 14, 11],
  jahe: ["river", 36, 24],
  "rumput-laut": ["shore", 26, 24],
  "bunga-liar": ["forest", 26, 24],
  "jamur-tiram": ["forest", 25, 21],
  kastanya: ["forest", 12, 30],
  "getah-pinus": ["forest", 38, 25],
  mint: ["lake", 24, 22],
  "jamur-salju": ["lake", 12, 8],
  "buah-beri-liar": ["forest", 35, 25],
};
export const regionFor = (x) =>
  x.low ? "mine" : x.place ? locations[x.place] : sites[x.id]?.[0];
const links = {
  forest: ["mine", "river", "shore", "farm"],
  river: ["lake", "marsh", "shore", "forest"],
  shore: ["forest", "ocean", "river", "marsh"],
  marsh: ["river", "shore", "forest"],
  mine: ["forest"],
  lake: ["river", "forest"],
  ocean: ["shore"],
};
export function randomSource(seed) {
  let v = seed;
  return (max) => {
    v = (v * 16807) % 2147483647;
    return Math.floor((max * v) / 2147483647);
  };
}
export const center = (i) => ({
  x: ((i % cols) + 0.5) * tile,
  y: (Math.floor(i / cols) + 0.5) * tile,
});
export const cell = (x, y) =>
  Math.floor(y / tile) * cols + Math.floor(x / tile);
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const around = [1, -1, cols, -cols];
function flood(map, from) {
  const parents = new Int32Array(cols * rows).fill(-1),
    queue = [from];
  parents[from] = from;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    for (const n of around) {
      const j = i + n;
      if (map.open[j] && parents[j] < 0) {
        parents[j] = i;
        queue.push(j);
      }
    }
  }
  return { parents, queue };
}
export function routeTo(map, actor, dest, reach = 0) {
  const start = cell(actor.x, actor.y),
    { parents, queue } = flood(map, start);
  let shortest = Infinity,
    goal = start;
  for (const i of queue) {
    const d = distance(center(i), dest);
    if (d <= reach) {
      goal = i;
      break;
    }
    if (d < shortest) {
      goal = i;
      shortest = d;
    }
  }
  const path = [];
  for (let i = goal; i !== start; i = parents[i]) path.push(center(i));
  return path.reverse();
}
export function makeRegion(id, s) {
  const mine = id === "mine",
    ocean = id === "ocean";
  const seed =
    1471 + Object.keys(regions).indexOf(id) * 71 + (mine ? s.floor * 919 : 0);
  const rand = randomSource(seed);
  const open = new Uint8Array(cols * rows),
    terrain = [],
    trees = [],
    nodes = [];
  const map = { id, seed, terrain, open, trees, nodes };
  const caves = Array.from({ length: 38 }, () => [
    rand(60) + 2,
    rand(40) + 2,
    rand(4) + 2,
    rand(3) + 2,
  ]);
  const oval = (x, y, cx, cy, w, h) =>
    ((x - cx) / w) ** 2 + ((y - cy) / h) ** 2 < 1;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x,
        border = Math.min(x, y, cols - x - 1, rows - y - 1);
      let kind = "land",
        water;
      const bends = Math.round(Math.sin(y * 0.28) * 3 + Math.cos(y * 0.51));
      const across = Math.round(Math.sin(x * 0.31) * 2);
      const road =
        Math.abs(x - 30 - bends) <= 1 || Math.abs(y - 22 - across) <= 1;
      if (mine) {
        const clear =
          (Math.abs(x - 30) < 10 && Math.abs(y - 22) < 5) ||
          x === 30 ||
          y === 22;
        if (
          border < 2 + rand(2) ||
          (y === 16 && x > 20 && x < 41) ||
          (!clear && caves.some(([a, b, r, h]) => oval(x, y, a, b, r, h)))
        )
          kind = "wall";
      } else if (ocean) {
        water = "Laut lepas";
        if (
          border < 1 ||
          [
            [9, 8],
            [53, 30],
            [41, 16],
            [21, 29],
            [12, 36],
            [47, 7],
          ].some(([a, b]) => oval(x, y, a, b, 3, 2))
        ) {
          kind = "reef";
          water = null;
        }
      } else {
        if (road) kind = "trail";
        if (id === "river") {
          if (Math.abs(x - 35 - bends) <= 3)
            water = y < 14 ? "Sungai hulu" : "Sungai";
          if (x > 6 && x < 23 && y > 25 && y < 36 && x % 6 && y % 5)
            water = "Sawah";
          if (water && [8, 21, 22, 37].includes(y)) kind = "bridge";
          if (y === 21 || y === 22) {
            if (Math.abs(x - 35) <= 4) {
              water = "Sungai";
              kind = "bridge";
            }
          }
        } else if (id === "forest") {
          if (oval(x, y, 40, 16, 7, 5) || oval(x, y, 12, 32, 6, 4))
            water = "Kolam";
        } else if (id === "shore") {
          if (y >= 27 + across || (x > 46 + bends && y > 6))
            water = x > 44 && y < 32 ? "Muara" : "Pantai";
          if (
            (x >= 32 && x <= 34 && y >= 25 && y < 34) ||
            (x >= 44 && x <= 52 && y === 16)
          )
            kind = "bridge";
          if (y > 13 + across && kind === "trail") kind = "land";
        } else if (id === "lake") {
          if (oval(x, y, 39, 22, 10, 7) || oval(x, y, 42, 13, 5, 6))
            water = "Danau beku";
          if (water && y === 22 && x <= 35) kind = "bridge";
        } else if (id === "marsh") {
          if (Math.cos(x * 0.23) + Math.sin(y * 0.36) < 1.05) water = "Rawa";
          if (water && (x % 12 === 6 || y % 10 === 2 || y === 21))
            kind = "bridge";
        }
      }
      if (water && kind !== "bridge") kind = "water";
      const rock = kind === "wall" || kind === "reef";
      terrain[i] = { kind, water };
      open[i] = Number(border > 0 && !rock && (ocean || kind !== "water"));
      if (["land", "trail"].includes(kind) && !mine) {
        const near =
          oval(x, y, 30, 22, 4, 3) ||
          (id === "forest" &&
            ((x >= 25 && x <= 27 && y >= 20 && y <= 22) ||
              (x >= 33 && x <= 37 && y >= 19 && y <= 22))) ||
          (id === "shore" &&
            [11, 25, 40].some(
              (cx) => Math.abs(x - cx) < 2 && y >= 18 && y <= 22,
            ));
        const density =
          id === "forest"
            ? 15
            : id === "shore"
              ? y < 14
                ? 13
                : y < 24
                  ? 3
                  : 0
              : id === "lake"
                ? 8
                : 7;
        if (
          kind !== "trail" &&
          ((border < 2 && density) ||
            rand(100) < density ||
            (id === "shore" && y === 23 && [22, 23, 35, 39].includes(x))) &&
          !near
        ) {
          trees.push({ ...center(i), type: rand(6) });
          open[i] = 0;
        }
      }
    }
  let start = (id === "shore" ? 24 : 22) * cols + 30;
  if (!open[start])
    start = open.findIndex(
      (v, i) => v && distance(center(i), center(22 * cols + 30)) < tile * 4,
    );
  const { queue } = flood(map, start);
  const reachable = new Set(queue);
  for (let i = 0; i < open.length; i++) if (!reachable.has(i)) open[i] = 0;
  map.spawn = center(start);
  function add(kind, x, y, extra = {}, choices = queue) {
    const dest = center(y * cols + x);
    let chosen,
      nearest = Infinity;
    for (const i of choices) {
      const pos = center(i),
        score = distance(dest, pos);
      if (
        score >= nearest ||
        distance(pos, map.spawn) < tile * 1.55 ||
        nodes.some((n) => distance(n, pos) < tile * 1.8)
      )
        continue;
      chosen = i;
      nearest = score;
    }
    if (chosen == null) throw Error("Lokasi tidak terjangkau " + kind);
    nodes.push({ kind, ...center(chosen), cell: chosen, ...extra });
  }
  if (mine) {
    add("down", 36, 19);
    add("up", 24, 19);
    const ores = catalog.filter((x) => x.low <= s.floor && x.high >= s.floor);
    const pool = deposits(ores, s.floor, randomSource(seed + 827));
    const pads = [
      [26, 23],
      [33, 19],
      [36, 24],
      [29, 18],
      [23, 25],
      [39, 21],
    ];
    for (let j = 0; j < 48; j++) {
      let [a, b] = pads[j] || [rand(56) + 4, rand(36) + 4];
      const x = pool[j];
      add("ore", a, b, { item: x.id });
    }
  } else {
    for (const [key, [area, a, b]] of Object.entries(sites)) {
      if (
        area === id &&
        available(
          s,
          catalog.find((x) => x.id === key),
        )
      )
        add("gather", a, b, { item: key });
    }
    const spots = {
      forest: [
        ["Kolam", 35, 19],
        ["Kolam", 11, 29],
      ],
      river: [
        ["Sungai", 34, 24],
        ["Sungai", 37, 17],
        ["Sungai hulu", 35, 8],
        ["Sawah", 20, 27],
      ],
      shore: [
        ["Pantai", 31, 28],
        ["Pantai", 14, 26],
        ["Muara", 49, 16],
      ],
      marsh: [
        ["Rawa", 34, 23],
        ["Rawa", 18, 11],
        ["Rawa", 46, 32],
      ],
      lake: [
        ["Danau beku", 34, 21],
        ["Danau beku", 43, 28],
      ],
      ocean: [
        ["Laut lepas", 35, 22],
        ["Laut lepas", 14, 24],
        ["Laut lepas", 50, 15],
      ],
    }[id];
    for (const [place, a, b] of spots) {
      const options = terrain.flatMap((t, i) =>
        t.kind === "water" &&
        t.water === place &&
        (ocean ? open[i] : around.some((n) => open[i + n]))
          ? [i]
          : [],
      );
      add("water", a, b, { place }, options);
    }
  }
  const ends = mine
    ? [[30, 37]]
    : ocean
      ? [[24, 22]]
      : id === "shore"
        ? [
            [30, 4],
            [33, 33],
            [49, 12],
            [6, 21],
          ]
        : [
            [30, 4],
            [59, 22],
            [30, 39],
            [5, 22],
          ];
  links[id].forEach((to, j) => add("gate", ...ends[j], { to }));
  if (!mine && !ocean) {
    // Fallen branches, stones and tufts can be collected again after sleeping.
    const shade = new Set(
      trees.flatMap((t) => [cell(t.x, t.y) - cols, cell(t.x, t.y) - 2 * cols]),
    );
    const banks = queue.filter(
      (i) => terrain[i].kind === "land" && !shade.has(i),
    );
    const types =
      id === "forest"
        ? ["log", "grass", "log", "rock"]
        : id === "shore" || id === "lake"
          ? ["rock", "log"]
          : ["grass", "rock", "log"];
    for (let j = 0; j < (id === "forest" ? 27 : 13); j++)
      add(
        "supply",
        rand(cols - 6) + 3,
        rand(rows - 6) + 3,
        { item: types[j % types.length] },
        banks,
      );
  }
  // Offer reachable trunks in the forest interior. Keep a clear view of other sites.
  if (id === "forest") {
    for (const tree of trees) {
      const { x, y, type } = tree,
        i = cell(x, y);
      if (
        !type ||
        x < 2 * tile ||
        y < 3 * tile ||
        x > (cols - 2) * tile ||
        y > (rows - 2) * tile ||
        !around.some((delta) => reachable.has(i + delta)) ||
        nodes.some(
          (n) =>
            distance(tree, n) < tile * 1.9 ||
            (Math.abs(x - n.x) < tile && y > n.y && y - n.y < 70),
        )
      )
        continue;
      Object.assign(tree, { kind: "tree", cell: i, size: treeSize(type) });
      nodes.push(tree);
      if (s.takenSites?.["forest-0-" + i]) open[i] = 1;
    }
  }
  return map;
}
