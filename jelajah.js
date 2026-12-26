import { timeText, weatherAt } from "./cuaca.js";
import { trackingCamera } from "./kamera.js";
import { actorSounds } from "./suara.js";
import { timber } from "./tebang.js";
import { miningGame } from "./ayunan.js";
import { finishMining } from "./ekonomi.js";
import { hookLabel } from "./kail.js";
import { catalog, byId } from "./barang.js";
import {
  available,
  catchError,
  clock,
  expedition,
  quantity,
  useGear,
  eat,
} from "./ekonomi.js";
import { date } from "./musim.js";
import { paintUI, pic } from "./antarmuka.js";
import {
  makeRegion,
  regionFor,
  regions,
  routeTo,
  tile,
  cols,
  cell,
  center,
  distance,
} from "./wilayah.js";
import { backdrop, drawRegion, drawPlants } from "./bentang.js";

const clamp = (v, max) => Math.max(0, Math.min(v, max));
const near = (points, p) =>
  points.reduce(
    (a, b) => (!a || distance(p, b) < distance(p, a) ? b : a),
    null,
  );
const nodeTitle = (n) =>
  n.kind === "tree"
    ? "Pohon " + timber[n.size].name
    : n.item
      ? byId[n.item].name
      : n.place ||
        {
          up: "Tangga naik",
          down: "Tangga turun",
          gate: regions[n.to]?.[0] || "Kebun",
        }[n.kind];
export function explorer(s, { save, book, stop, line, axe }) {
  const ui = document.createElement("div");
  ui.hidden = true;
  ui.id = "trek";
  ui.innerHTML = `
 <canvas id="landscape" aria-label="Ketuk tanah untuk berjalan atau ketuk benda untuk mendekat"></canvas>
 <div class="trail-head"><div id="exp-time" class="wood"></div><div class="wood"><button id="trail-map">${pic("leaf")}Peta</button><button id="return-home">Pulang</button></div></div>
 <div class="trail-name"></div>
 <div class="trail-foot"><div class="wood trail-tools"><button id="food">${pic("bag")}Bekal</button><button id="light"></button></div>
 <div class="trail-task"><div id="exp-note" role="status"></div><button id="use-site"></button></div>
 <button class="wood" id="mini" aria-label="Perbesar peta"><canvas width="160" height="110"></canvas></button></div>`;
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "route-title");
  dialog.id = "route-panel";
  document.body.append(ui, dialog);
  paintUI(ui);
  const $ = (q) => ui.querySelector(q),
    canvas = $("#landscape"),
    ctx = canvas.getContext("2d");
  const mini = $("#mini canvas");
  const controls = document.querySelectorAll(
    "body > header,body > aside,body > .links,body > footer,#book,#explore",
  );
  const mining = miningGame(s);
  const follow = trackingCamera();
  const v = { route: [], camera: { x: 0, y: 0 } };
  let message = "",
    expires = 0,
    last = 0,
    lastStatus = "",
    lastCell = -1;
  function choice(title, info, actions) {
    dialog.innerHTML =
      '<div class="board"><div class="plaque"><h2 id="route-title">' +
      title +
      '</h2></div><button class="cross" aria-label="Tutup">✕</button><div class="route-info">' +
      info +
      '</div><div class="route-list"></div></div>';
    dialog.querySelector(".cross").onclick = () => dialog.close();
    for (const [label, icon, fn, sub] of actions) {
      const b = document.createElement("button");
      b.disabled = !fn;
      b.innerHTML =
        (icon ? pic(icon) : "") +
        "<span>" +
        label +
        (sub ? "<small>" + sub + "</small>" : "") +
        "</span>";
      b.setAttribute("aria-label", label);
      b.onclick = () => {
        dialog.close();
        fn();
      };
      dialog.querySelector(".route-list").append(b);
    }
    paintUI(dialog);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function mainMap() {
    const options = Object.entries(regions).map(([k, [title, icon, desc]]) => [
      title,
      icon,
      () => enter(k),
      k === "ocean" && !s.owned.perahu ? "Butuh perahu" : desc,
    ]);
    if (!ui.hidden) options.push(["Kebun", "house", leave, "Pulang ke rumah"]);
    choice(
      "Jelajah",
      date(s.day) +
        " · Pilih tujuan. Ketuk petak untuk berjalan atau ikuti papan penunjuk jalan.",
      options,
    );
  }
  function need(id) {
    const x = byId[id];
    choice(
      "Perlengkapan",
      "Butuh " +
        x.name.toLowerCase() +
        ". Buat di bengkel seharga " +
        x.buy +
        " koin dan bahan.",
      [
        [
          "Ke bengkel",
          "hammer",
          () => {
            leave();
            book("Bengkel", id);
          },
        ],
        ["Tutup pesan", "leaf", () => {}],
      ],
    );
  }
  function notify(text, seconds = 3) {
    message = text;
    expires = performance.now() + 1000 * seconds;
    status();
  }
  function remember() {
    const { map, actor } = v;
    s.trip = { id: map.id, point: cell(actor.x, actor.y) };
    save();
  }
  function leave() {
    ui.hidden = true;
    v.scene = null;
    v.route = [];
    v.spot = null;
    controls.forEach((el) => (el.inert = false));
    delete s.trip;
    save();
  }
  function resize() {
    const scale = Math.max(
      innerWidth / 770,
      innerHeight / 590,
      Math.min(
        innerWidth / 318,
        Math.max(innerWidth / 586, innerHeight / 361),
        innerHeight / 260,
      ),
    );
    canvas.width = Math.round(innerWidth / scale);
    canvas.height = Math.round(innerHeight / scale);
  }
  function siteKey(n) {
    return [v.map.id, v.map.id === "mine" ? s.floor : 0, n.cell].join("-");
  }
  function refresh() {
    v.visible = v.map.nodes.filter((n) =>
      n.kind === "gather"
        ? s.found[n.item] !== s.day
        : !s.takenSites?.[siteKey(n)],
    );
    lastCell = -1;
    lastStatus = "";
  }
  function enter(id, focus, point) {
    if (id === "farm") return leave();
    if (id === "ocean" && !s.owned.perahu) return need("perahu");
    stop();
    controls.forEach((el) => (el.inert = true));
    const map = makeRegion(id, s);
    const actor =
      point != null && map.open[point] ? center(point) : { ...map.spawn };
    Object.assign(v, {
      map,
      scene: backdrop(map, s),
      actor,
      route: [],
      bank: null,

      spot: null,
    });
    ui.hidden = false;
    resize();
    refresh();
    remember();
    const mark =
      focus &&
      near(
        v.visible.filter(
          (n) => n.item === focus.id || (n.place && n.place === focus.place),
        ),
        actor,
      );
    notify(
      mark
        ? "Tujuan · " + nodeTitle(mark)
        : id === "mine"
          ? "Ketuk batuan untuk menambang"
          : id === "forest"
            ? "Ketuk tanda kapak untuk menebang"
            : "Ketuk tanah atau penanda berkilau",
    );
    if (mark) {
      v.guide = mark;
      showMap(mark);
    } else v.guide = null;
  }
  function travelTo(x) {
    if (x.low && s.depth >= x.low && (s.floor < x.low || s.floor > x.high)) {
      s.floor = x.low;
      s.lit = false;
    }
    enter(regionFor(x), x);
    if (x.low && s.depth < x.low)
      notify("Buka lantai " + x.low + " lewat tangga turun", 5);
  }
  function mapDraw(c) {
    const m = c.getContext("2d"),
      scale = c.width / v.scene.width;
    m.drawImage(v.scene, 0, 0, c.width, c.height);
    m.save();
    m.scale(scale, c.height / v.scene.height);
    drawPlants(m, v.scene);
    m.restore();
    m.fillStyle = "#1a193a35";
    m.fillRect(0, 0, c.width, c.height);
    const dot = (p, color, r) => {
      const x = Math.round(p.x * scale),
        y = Math.round(p.y * scale);
      m.fillStyle = "#2c1b32";
      m.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2);
      m.fillStyle = color;
      m.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (const n of v.visible)
      dot(
        n,
        {
          gate: "#fffade",
          water: "#50f7ff",
          gather: "#fff46b",
          supply: "#f1c361",
          tree: "#ff9933",
          ore: "#f5cf80",
        }[n.kind] || "#8df283",
        Math.ceil(
          (n.kind === "ore" || n.kind === "supply" || n.kind === "tree"
            ? 9
            : 18) * scale,
        ),
      );
    if (c !== mini) {
      m.font = "600 16px Pixelify, monospace";
      m.textAlign = "center";
      for (const n of v.visible) {
        if (!["gate", "up", "down"].includes(n.kind)) continue;
        const name = nodeTitle(n),
          half = Math.ceil(m.measureText(name).width / 2) + 6;
        const x = Math.max(half, Math.min(c.width - half, n.x * scale)),
          y = n.y * scale;
        m.fillStyle = "#422032";
        m.fillRect(x - half, y - 34, 2 * half, 23);
        m.fillStyle = "#fff5c4";
        m.fillText(name, x, y - 17);
      }
    }
    if (v.guide) dot(v.guide, "#ff8517", Math.ceil(23 * scale));
    dot(v.actor, "#ff383a", Math.ceil(18 * scale) + 1);
  }
  function showMap(mark) {
    const actions = [["Pindah area", "leaf", mainMap]];
    if (mark)
      actions.unshift([
        "Dekati " + nodeTitle(mark),
        mark.item || "rod",
        () => walk(mark, mark),
      ]);
    choice(
      regions[v.map.id][0],
      '<canvas width="640" height="440"></canvas><small>Merah · kamu &nbsp; Jingga · pohon &nbsp; Kuning · bahan &nbsp; Biru · air &nbsp; Hijau · tangga &nbsp; Putih · jalan keluar</small>Ketuk peta untuk menuju lokasi.',
      actions,
    );
    const c = dialog.querySelector("canvas");
    mapDraw(c);
    c.onclick = (e) => {
      const r = c.getBoundingClientRect(),
        p = {
          x: ((e.clientX - r.left) * v.scene.width) / r.width,
          y: ((e.clientY - r.top) * v.scene.height) / r.height,
        };
      const gate = v.visible.find(
        (n) =>
          ["gate", "up", "down"].includes(n.kind) &&
          n.y - p.y > 24 &&
          n.y - p.y < 82 &&
          Math.abs(n.x - p.x) < nodeTitle(n).length * 10 + 12,
      );
      const node = near(v.visible, p);
      dialog.close();
      if (gate) walk(gate, gate);
      else if (node && distance(p, node) < 46) walk(node, node);
      else walk(p);
    };
  }
  function actionButton(n) {
    if (!n) return "Lihat peta";
    if (n.kind === "tree") return "Tebang · " + timber[n.size].name;
    if (n.kind === "water") return "Pancing · " + n.place;
    if (n.kind === "gate") return "Ke " + nodeTitle(n);
    if (n.kind === "up")
      return s.floor === 1 ? "Keluar tambang" : "Naik · Lt. " + (s.floor - 1);
    if (n.kind === "down")
      return s.floor < 20 ? "Turun · Lt. " + (s.floor + 1) : "Dasar tambang";
    return (n.kind === "ore" ? "Gali " : "Ambil ") + nodeTitle(n);
  }
  function closest() {
    if (v.bank) return v.bank;
    const n = near(v.visible, v.actor);
    if (n && distance(n, v.actor) <= tile * 2.35) return n;
    if (v.map.id === "ocean") return null;
    const i = cell(v.actor.x, v.actor.y);
    for (const offset of [1, -1, cols, -cols]) {
      const water = v.map.terrain[i + offset];
      if (
        water?.kind === "water" &&
        distance(v.actor, center(i + offset)) <= tile * 1.56
      )
        return { ...center(i + offset), kind: "water", place: water.water };
    }
    return null;
  }
  function status() {
    if (ui.hidden) return;
    const mine = v.map.id === "mine",
      button = $("#use-site");
    const focus = v.spot || closest();
    const info =
      message ||
      (v.spot
        ? "Menuju " + nodeTitle(v.spot)
        : mine
          ? "Kedalaman " +
            s.depth +
            "/20 · " +
            Math.min(2, s.samples[s.floor] || 0) +
            "/2 batu"
          : date(s.day) + " · " + weatherAt(s.day, s.hour));
    const label = actionButton(focus),
      busy = !!v.route.length;
    const token = [
      info,
      label,
      busy,
      s.energy,
      s.hour,
      s.lit,
      v.map.id,
      s.floor,
    ].join("/");
    if (token === lastStatus) return;
    lastStatus = token;
    $("#exp-time").innerHTML =
      pic(s.rain ? "rain" : s.hour >= 18 ? "moon" : "sun") +
      timeText(s.hour) +
      pic("bolt") +
      s.energy;
    $(".trail-name").textContent =
      regions[v.map.id][0] + (mine ? " · Lt. " + s.floor : "");
    $("#light").innerHTML = mine
      ? pic("lilin-tambang") + (s.lit ? "Terang" : "Lilin")
      : pic("date") + "+1 jam";
    $("#light").disabled = mine ? s.lit : s.hour >= 23;
    $("#exp-note").textContent = info;
    button.textContent = label;
    button.disabled = busy;
    paintUI($("#exp-time"));
    paintUI($("#light"));
  }
  function walk(dest, node = null) {
    v.actor.effect = null;
    message = "";
    v.bank = null;
    v.spot = node;
    const reach = node ? tile * 1.56 : 0;
    v.route = routeTo(v.map, v.actor, dest, reach);
    if (node && distance(v.route.at(-1) || v.actor, node) > reach + 1) {
      v.route = [];
      v.spot = null;
      return notify("Jalan terhalang");
    }
    if (!v.route.length && node) arrive();
    status();
  }
  function arrive() {
    const n = v.spot;
    v.spot = null;
    v.guide = null;
    remember();
    if (!n) return;
    v.actor.left = n.x < v.actor.x;
    v.actor.back = n.y < v.actor.y - 8;
    if (n.kind === "gate") return enter(n.to);
    if (n.kind === "up" || n.kind === "down") {
      const next = s.floor + (n.kind === "down" ? 1 : -1);
      if (next === 0) return enter("forest");
      if (next > 20) return notify("Lantai terdalam");
      if (next > s.depth)
        return notify("Tambang dua batu untuk membuka tangga");
      s.floor = next;
      s.lit = false;
      return enter("mine");
    }
    if (n.kind === "water") {
      v.bank = n;
      return fishing(n);
    }
    if (n.kind === "tree") {
      const key = siteKey(n);
      if (s.takenSites?.[key]) return;
      if (!s.energy) return notify("Tenaga habis · buka Bekal");
      axe.begin(
        n.size,
        () => {
          s.takenSites ??= {};
          s.takenSites[key] = true;
          v.map.open[n.cell] = 1;
          v.scene = backdrop(v.map, s);
          refresh();
        },
        (text) => notify(text, 4),
      );
      return;
    }
    if (n.kind === "ore") {
      if (!s.owned.beliung) return need("beliung");
      if (!s.energy) return notify("Tenaga habis · buka Bekal");
      const item = byId[n.item],
        key = siteKey(n);
      if (s.takenSites?.[key]) return;
      mining.begin(item, (game) => {
        const depth = s.depth;
        const text = finishMining(s, item, key, game);
        if (!text) return "Batu tidak tersedia";
        refresh();
        remember();
        const result =
          text + (s.depth > depth ? " · Lantai " + s.depth + " terbuka" : "");
        notify(result, 4);
        return result;
      });
      return;
    }
    resolve(n, byId[n.item]);
  }
  function resolve(n, x) {
    const before = s.energy,
      at = performance.now() / 1000;
    const result = expedition(s, x);
    if (before > s.energy || result.startsWith("Bubu dipasang")) {
      if (n.kind === "supply") {
        s.takenSites ??= {};
        s.takenSites[siteKey(n)] = true;
      }
      const tool = x.place
        ? "bubu"
        : { log: "axe", rock: "hammer" }[x.id] || "gather";
      v.actor.effect = {
        x: n.x,
        y: n.y,
        start: at,
        tool,
        source: n.kind === "water" ? null : n,
        item: result.startsWith("+") ? x.id : null,
      };
      refresh();
    }
    remember();
    notify(result);
  }
  function fishing(n) {
    const here = catalog.filter((x) => x.place === n.place && available(s, x));
    const actions = here.map((x) => {
      const trap = x.cat === "Hasil bubu",
        err = catchError(s, x);
      const fn =
        trap && !s.owned.bubu
          ? () => need("bubu")
          : err
            ? null
            : () => {
                if (!s.energy) return notify("Tenaga habis · buka Bekal");
                if (trap) return resolve(n, x);
                line.begin(v.actor, n, x, notify);
              };
      return [
        x.name,
        x.id,
        fn,
        (trap
          ? s.bait.id === x.id
            ? "Periksa bubu"
            : "Pasang bubu"
          : "Kail") +
          " · " +
          (err || (trap ? x.rarity : hookLabel(x))),
      ];
    });
    if (s.hour < 23)
      actions.push([
        "Tunggu 1 jam",
        "date",
        () => {
          s.hour++;
          remember();
          status();
          fishing(n);
        },
      ]);
    choice(
      n.place,
      date(s.day) +
        " · " +
        clock(s) +
        " · " +
        (here.length
          ? "Kail · Tarik saat jarum di hijau. Sekali memancing perlu 1 tenaga dan 30 menit."
          : "Belum ada tangkapan musim ini."),
      actions,
    );
  }
  function use() {
    if (v.route.length) return;
    const n = closest();
    if (n) walk(n, n);
    else showMap();
  }
  function food() {
    const opts = catalog
      .filter((x) => x.energy && quantity(s, x))
      .map((x) => [
        x.name + " × " + quantity(s, x),
        x.id,
        () => {
          const txt = eat(s, x);
          remember();
          notify(txt);
        },
        "+" + x.energy + " tenaga",
      ]);
    choice(
      "Bekal",
      opts.length
        ? "Pilih makanan di tas."
        : "Belum membawa makanan. Istirahat di rumah untuk memulihkan tenaga.",
      [...opts, ["Pulang", "house", leave]],
    );
  }
  $("#return-home").onclick = leave;
  $("#food").onclick = food;
  $("#trail-map").onclick = mainMap;
  $("#mini").onclick = () => showMap();
  $("#use-site").onclick = use;
  $("#light").onclick = () => {
    if (v.map.id === "mine")
      notify(
        quantity(s, byId["lilin-tambang"])
          ? useGear(s, byId["lilin-tambang"])
          : "Bawa lilin tambang dari bengkel",
      );
    else {
      s.hour++;
      notify("Menunggu satu jam");
    }
    remember();
  };
  canvas.onpointerdown = (e) => {
    const r = canvas.getBoundingClientRect();
    const p = {
      x: v.camera.x + ((e.clientX - r.left) * canvas.width) / r.width,
      y: v.camera.y + ((e.clientY - r.top) * canvas.height) / r.height,
    };
    const n = near(v.visible, { x: p.x, y: p.y + 9 });
    if (
      n &&
      Math.abs(n.x - p.x) <
        (n.kind === "gate" ? nodeTitle(n).length * 3.5 + 9 : 22) &&
      p.y > n.y - (n.kind === "gate" || !n.item ? 45 : 30) &&
      p.y < n.y + 14
    )
      return walk(n, n);
    const i = cell(p.x, p.y),
      t = v.map.terrain[i];
    if (t?.kind === "water" && v.map.id !== "ocean") {
      const path = routeTo(v.map, v.actor, p, tile * 1.55);
      const edge = path.at(-1) || v.actor;
      const water = near(
        v.map.terrain.flatMap((a, j) =>
          a.kind === "water" && a.water === t.water ? [center(j)] : [],
        ),
        edge,
      );
      const mark = near(
        v.visible.filter((a) => a.place === t.water),
        p,
      );
      if (distance(edge, water) > tile * 1.56 && mark) return walk(mark, mark);
      return walk(water, { ...water, kind: "water", place: t.water });
    }
    walk(p);
  };
  function keys(e) {
    if (dialog.open || ui.hidden) return;
    const k = e.key.toLowerCase();
    if (["enter", " ", "e"].includes(k)) {
      e.preventDefault();
      if (!e.repeat) use();
      return;
    }
    if (e.key === "Escape") return leave();
    if (k === "m") return showMap();
    if (k === "i") return food();
    const step = {
      arrowup: -cols,
      w: -cols,
      arrowdown: cols,
      s: cols,
      arrowleft: -1,
      a: -1,
      arrowright: 1,
      d: 1,
    }[k];
    if (!step) return;
    e.preventDefault();
    if (e.repeat && v.route.length) return;
    const dest = cell(v.actor.x, v.actor.y) + step;
    if (v.map.open[dest]) walk(center(dest));
  }
  function frame(ms) {
    mining.frame(ms);
    const time = ms / 1000,
      dt = Math.min(0.05, time - last);
    last = time;
    if (!dialog.open && v.route.length) {
      const goal = v.route[0],
        a = v.actor,
        dx = goal.x - a.x,
        dy = goal.y - a.y,
        len = Math.hypot(dx, dy),
        step = dt * 198;
      if (dx) a.left = dx < 0;
      a.back = dy < 0;
      if (len <= step) {
        Object.assign(a, goal);
        v.route.shift();
        if (!v.route.length) arrive();
      } else {
        a.x += (step * dx) / len;
        a.y += (step * dy) / len;
      }
    }
    if (ui.hidden) return;
    if (ms > expires) message = "";
    [v.camera.x, v.camera.y] = follow(
      clamp(v.actor.x - canvas.width / 2, v.scene.width - canvas.width),
      clamp(v.actor.y - canvas.height / 2, v.scene.height - canvas.height),
      ms,
      v.map,
    );
    const idx = cell(v.actor.x, v.actor.y);
    if (lastCell !== idx) {
      mapDraw(mini);
      lastCell = idx;
    }
    status();
    actorSounds(
      v.actor,
      ms,
      v.route.length && !dialog.open,
      v.map.id === "mine",
    );
    drawRegion(ctx, v, s, time);
  }
  window.addEventListener("resize", () => {
    if (!ui.hidden) resize();
  });
  if (s.trip && Object.hasOwn(regions, s.trip.id))
    enter(s.trip.id, null, s.trip.point);
  return {
    get active() {
      return !ui.hidden;
    },
    frame,
    mainMap,
    travelTo,
    toForest: () => enter("forest"),
    keys,
    get panelOpen() {
      return dialog.open || mining.active;
    },
  };
}
