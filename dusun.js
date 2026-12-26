import { weatherAt } from "./cuaca.js";
import { residents, capacity } from "./kampung.js";
import { byId, catalog } from "./barang.js";
import { pic, face } from "./antarmuka.js";
import { villageBounds, route, plaza } from "./peta.js";
import {
  buildings,
  places,
  porch,
  currentTask,
  onDuty,
  schedule,
  hourLabel,
  clinic,
  smelt,
  meal,
} from "./jadwal-desa.js";
import { drawInterior } from "./warna-desa.js";
import { farmArt, draw } from "./seni.js";

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const spot = (task) => (task.room ? porch(places[task.room]) : task);
const $ = (q) => document.querySelector(q);
export const services = [
  "Bengkel",
  "Pasar",
  "Peternakan",
  "Perawatan",
  "Tempa logam",
  "Menu kedai",
];
export function village(s, p, api) {
  const {
    panel,
    go,
    save,
    say,
    conversation,
    market,
    ranch,
    construction,
    book,
    stop,
    hud,
    resize,
  } = api;
  const bar = $("#villagers"),
    walkers = [];
  let time = 0,
    last = 0,
    meeting = -1;
  function button(id, title, content, fn) {
    const b = document.createElement("button");
    b.id = id;
    b.innerHTML = content;
    b.setAttribute("aria-label", title);
    b.title = title;
    b.onclick = fn;
    bar.append(b);
    return b;
  }
  residents.forEach((r, i) =>
    button("find-" + i, r.name, face(i) + "<span>" + r.name + "</span>", () =>
      visit(i),
    ),
  );
  button("v-map", "Peta desa", pic("leaf") + "Peta", atlas);
  button("v-plan", "Jadwal warga", pic("date") + "Jadwal", directory);
  button("v-wait", "Tunggu satu jam", "+1 jam", wait);
  button("v-act", "Interaksi", "", use);
  button("v-out", "Keluar", "Keluar", exit);
  function sync() {
    const room = places[p.room];
    document.body.classList.toggle("in-town", !!p.village);
    document.body.classList.toggle("indoors", !!room);
    $("#v-act").hidden = !room;
    $("#v-out").hidden = !room;
    $("#v-wait").disabled = s.hour >= 23;
    $("#v-act").textContent = room?.home
      ? "Cari " + residents[room.owner].name
      : "Meja layanan";
    $("#v-act").setAttribute("aria-label", $("#v-act").textContent);
    hud();
  }
  function reset() {
    delete p.room;
    delete p.changedAt;
    delete p.reaction;
    delete p.greeted;
    p.people = [];
    meeting = -1;
    walkers.length = 0;
    last = 0;
    resize();
    sync();
  }
  function hint() {
    if (!p.room) return "Desa Kenanga · Ketuk bangunan atau warga";
    const b = places[p.room],
      d = currentTask(s, b.owner);
    if (walkers[b.owner]?.path.length)
      return b.name + " · " + residents[b.owner].name + " dalam perjalanan";
    return (
      b.name +
      " · " +
      (p.room === d.room
        ? d.action
        : residents[b.owner].name + " di " + d.place)
    );
  }
  function exit() {
    if (!p.room) return;
    stop();
    p.changedAt = time;
    Object.assign(p, porch(places[p.room]));
    delete p.room;
    p.back = false;
    p.people = [];
    resize();
    sync();
  }
  function enter(b, after) {
    stop();
    p.changedAt = time;
    Object.assign(p, {
      people: [],
      room: b.id,
      x: 210,
      y: 215,
      back: true,
      left: false,
    });
    resize();
    sync();
    after?.();
  }
  function visitDoor(b, after) {
    if (p.room === b.id) return after?.();
    exit();
    const { x, y } = porch(b);
    go(x, y, () => enter(b, after));
  }
  function visit(i) {
    const job = currentTask(s, i),
      w = walkers[i];
    if (job.room === "farmhouse") return api.returnHome();
    if (w?.path.length) {
      exit();
      meeting = i;
      return go(w.point.x, w.point.y + 14, () => {
        meeting = -1;
        conversation(i);
      });
    }
    if (job.action === "Tidur")
      return visitDoor(places[job.room], () =>
        say(residents[i].name + " sudah tidur · Kembali besok pagi"),
      );
    if (job.room) {
      const b = places[job.room];
      return visitDoor(b, () =>
        go(b.home ? 145 : 210, b.home ? 186 : 173, () => conversation(i)),
      );
    }
    exit();
    go(job.x, job.y + 19, () => conversation(i));
  }
  function canServe(i) {
    return !walkers[i]?.path.length && (onDuty(s, i) || (i < 3 && s.hour < 8));
  }
  function service(i) {
    if (!canServe(i)) return timetable(i);
    if (i === 0) return construction();
    if (i === 1) return market();
    if (i === 2) return ranch();
    const act = (fn) => () => {
      const result = fn();
      save();
      sync();
      say(result);
    };
    if (i === 3)
      return panel(
        "Klinik Lila",
        '<div class="sheet resident">' +
          face(i) +
          "<span>Tenaga " +
          s.energy +
          "/" +
          capacity(s) +
          "<br>Perawatan memulihkan seluruh tenaga dalam 30 menit.</span></div>",
        [["Berobat · 15 koin", act(() => clinic(s))]],
        { icons: ["heart"] },
      );
    if (i === 4) {
      const metals = catalog.filter(
        (x) => x.cat === "Leburan" && x.station === "Tungku",
      );
      const actions = metals.map((x) => [
        x.name,
        act(() => smelt(s, x.id)),
        pic(x.id) +
          "<span>" +
          x.name +
          "<small>" +
          Object.entries(x.materials)
            .map(([name, n]) => name + " × " + n)
            .join(" · ") +
          "</small></span>",
      ]);
      actions.push(["Upgrade alat", api.smith]);
      actions.push(["Buat beliung", () => book("Bengkel", "beliung")]);
      return panel(
        "Pandai Besi",
        "Jati meminjamkan tungku. Biaya lebur 5 koin per barang. Bawa bahan di tas.",
        actions,
        { kind: "metal" },
      );
    }
    const dishes = ["telur-rebus", "teh-madu", "sup-labu"].map(
      (id) => byId[id],
    );
    panel(
      "Kedai Sari",
      "Masakan yang dibeli masuk ke tas dan bisa dibawa saat jelajah.",
      dishes.map((x) => [
        x.name,
        act(() => meal(s, x.id)),
        pic(x.id) +
          x.name +
          " · +" +
          x.energy +
          " tenaga · " +
          (x.sell + 5) +
          " koin",
      ]),
    );
  }
  function use() {
    if (!p.room) {
      const near = p.people.find((n) => distance(n, p) < 46);
      if (near) return visit(near.i);
      const building = buildings.find((b) => distance(porch(b), p) < 60);
      if (building) return visitDoor(building);
      return atlas();
    }
    const b = places[p.room];
    if (b.home)
      return currentTask(s, b.owner).room === b.id
        ? visit(b.owner)
        : timetable(b.owner);
    go(210, 173, () => {
      if (!onDuty(s, b.owner)) return timetable(b.owner);
      if (walkers[b.owner]?.path.length)
        return say(residents[b.owner].name + " sedang berjalan ke sini");
      service(b.owner);
    });
  }
  function interact(x, y) {
    const person = p.people.find(
      (n) => Math.abs(x - n.x) <= 17 && y >= n.y - 48 && y <= n.y + 5,
    );
    if (person) return visit(person.i);
    if (p.room) {
      if (y >= 236 && Math.abs(x - 210) < 41) return go(210, 235, exit);
      if (y < 157 && x > 118 && x < 302) return use();
      if (x < 27 || x > 394 || y < 25 || y > 250) return;
      return go(x, y);
    }
    const b = buildings.find(
      (a) =>
        (Math.abs(a.x - x) <= 75 && y > a.y - 127 && y <= a.y + 14) ||
        (Math.abs(a.x + 46 - x) < 46 && y > a.y && y < a.y + 40),
    );
    if (b) return visitDoor(b);
    const bounds = villageBounds;
    go(
      Math.max(bounds.left, Math.min(x, bounds.right)),
      Math.max(bounds.top, Math.min(y, bounds.bottom)),
    );
  }
  function wait() {
    if (s.hour >= 23) return;
    stop();
    s.hour = Math.min(23, s.hour + 1);
    save();
    sync();
    say("Sekarang " + hourLabel(s.hour));
  }
  function directory() {
    panel(
      "Jadwal warga",
      '<div class="ribbon">' +
        hourLabel(s.hour) +
        " · " +
        weatherAt(s.day, s.hour) +
        " · Pilih warga untuk melihat kegiatannya.</div>",
      residents.map((r, i) => {
        const task = currentTask(s, i);
        return [
          "Jadwal " + r.name,
          () => timetable(i),
          face(i) +
            "<span>" +
            r.name +
            " · " +
            r.job +
            "<small>" +
            task.place +
            " · " +
            task.action +
            "</small></span>",
        ];
      }),
      { kind: "locals" },
    );
  }
  function timetable(i) {
    const r = residents[i],
      task = currentTask(s, i);
    panel(
      "Jadwal " + r.name,
      '<div class="resident sheet">' +
        face(i) +
        "<div>" +
        r.job +
        " · " +
        hourLabel(s.hour) +
        "<br>" +
        task.action +
        " di " +
        task.place +
        "</div></div>" +
        schedule(s, i)
          .filter((t) => t.from > 0)
          .map(
            (t) =>
              '<div class="shift ' +
              (task.from === t.from ? "present" : "") +
              '"><b>' +
              hourLabel(t.from) +
              "</b><span>" +
              t.place +
              "</span><span>" +
              t.action +
              "</span></div>",
          )
          .join(""),
      [
        ["Temui " + r.name, () => visit(i)],
        ["Semua warga", directory],
      ],
      { kind: "shifts", icons: ["chat", "date"] },
    );
  }
  function atlas() {
    panel(
      "Peta desa",
      '<canvas id="village-atlas" width="1460" height="1120" aria-label="Peta semua bangunan"></canvas><div class="hint">Ketuk bangunan untuk masuk · Titik merah menunjukkan posisimu.</div>',
      [
        ...buildings.map((b) => [
          b.name,
          () => visitDoor(b),
          pic(b.icon) + b.name,
        ]),
        [
          "Alun-alun",
          () => {
            exit();
            go(plaza.x, 230);
          },
        ],
      ],
      { kind: "atlas-town" },
    );
    const c = $("#village-atlas"),
      ctx = c.getContext("2d"),
      left = -414,
      top = -339;
    const pos = p.room ? porch(places[p.room]) : p;
    ctx.translate(-left, -top);
    draw(ctx, s, { ...p, ...pos, people: [] }, time, null);
    ctx.font = "600 29px Pixelify,monospace";
    ctx.textAlign = "center";
    for (const b of buildings) {
      const width = ctx.measureText(b.name).width + 24;
      ctx.fillStyle = "#422434";
      ctx.fillRect(b.x - width / 2, b.y + 35, width, 38);
      ctx.fillStyle = "#fff4bf";
      ctx.fillText(b.name, b.x, b.y + 63);
    }
    for (const [r, color] of [
      [17, "white"],
      [12, "#ee3939"],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    c.onclick = (e) => {
      const rect = c.getBoundingClientRect(),
        x = left + ((e.clientX - rect.left) * c.width) / rect.width,
        y = top + ((e.clientY - rect.top) * c.height) / rect.height;
      $("#menu-panel").close();
      const b = buildings.find(
        (a) => Math.abs(a.x - x) < 109 && y >= a.y - 137 && y < a.y + 84,
      );
      if (b) visitDoor(b);
      else {
        exit();
        go(x, y);
      }
    };
  }
  function step(ms, moving) {
    time = ms / 1000;
    const dt = last ? Math.min(0.09, time - last) : 0;
    last = time;
    const pause = !!document.querySelector("dialog[open]") || document.hidden;
    if (!pause && p.greeted) {
      p.reaction = time;
      delete p.greeted;
    }
    if (!moving) meeting = -1;
    $("#v-wait").disabled = s.hour >= 23;
    p.people = [];
    for (const i of residents.keys()) {
      const task = currentTask(s, i);
      if (task.room === "farmhouse") {
        walkers[i] = null;
        continue;
      }
      const w = (walkers[i] ??= { task, path: [], point: { ...spot(task) } });
      if (w.task.from !== task.from || w.task.room !== task.room) {
        if (w.task.room !== task.room || !task.room) {
          const from = w.path.length ? w.point : spot(w.task),
            to = spot(task);
          w.point = { x: from.x, y: from.y };
          w.path =
            route({ ...w.point, village: true }, to.x, to.y, s.plots) || [];
        }
        w.task = task;
      }
      if (!pause && w.path.length && meeting !== i) {
        let remaining = dt * 125;
        while (remaining > 0 && w.path.length) {
          const dest = w.path[0],
            d = distance(w.point, dest);
          if (d <= remaining) {
            remaining -= d;
            w.point = w.path.shift();
            if (!w.path.length && p.room) hud();
          } else {
            w.point.x += ((dest.x - w.point.x) * remaining) / d;
            w.point.y += ((dest.y - w.point.y) * remaining) / d;
            remaining = 0;
          }
        }
      }
      const walking = !!w.path.length,
        room = walking ? null : task.room;
      if ((p.room || null) !== room) continue;
      const next = w.path[0];
      const dx = walking ? Math.sign(next.x - w.point.x) : 0,
        dy = walking ? Math.sign(next.y - w.point.y) : 0;
      const point = walking
        ? w.point
        : task.action === "Tidur"
          ? { x: 76, y: 130 }
          : room
            ? places[room].home
              ? { x: 135, y: 119 }
              : { x: 184, y: 114 }
            : { x: task.x, y: task.y };
      p.people.push({
        ...point,
        i,
        room,
        walking,
        dx,
        dy,
        nearby: distance(p, point) < 78,
        action: task.action,
      });
    }
  }
  function inside(ctx, target) {
    const { width, height } = ctx.canvas;
    const x = Math.round(
        width >= 420
          ? 210 - width / 2
          : Math.max(0, Math.min(420 - width, p.x - width / 2)),
      ),
      y = Math.round(135 - height / 2);
    ctx.setTransform(1, 0, 0, 1, -x, -y);
    drawInterior(ctx, farmArt(ctx), s, p, time, target);
    return [x, y];
  }
  function keys(e) {
    const k = e.key.toLowerCase();
    if (k === "m") atlas();
    else if (k === "t") directory();
    else if (k === "escape" && p.room) exit();
    else if (["e", "enter", " "].includes(k)) {
      e.preventDefault();
      if (!e.repeat) use();
    } else return false;
    return true;
  }
  return {
    hint,
    reset,
    visit,
    canServe,
    service,
    interact,
    step,
    inside,
    keys,
    atlas,
    directory,
    timetable,
  };
}
