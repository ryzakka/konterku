import { actorSounds, playFx } from "./suara.js";
import {
  livestock,
  owned,
  slots,
  feed,
  stroke,
  graze,
  buyHay,
  takeProduce,
  harvestLabel,
} from "./ternak.js";
import { pic, paintUI } from "./antarmuka.js";
import { geometry, roomRenderer } from "./ruang.js";

export function createBarnRoom(
  state,
  { save, collect, work, sleep, ranch, panel },
) {
  const ui = document.createElement("div");
  ui.id = "animal-room";
  ui.hidden = true;
  ui.innerHTML = `
 <div class="room-head">
 <div class="wood" id="room-stats"></div>
 <b id="room-name" class="ribbon"></b>
 <div class="wood"><button id="manage">${pic("cow")}Kelola</button><button id="leave-room">Keluar</button></div>
 </div>
 <div class="room-view"><canvas id="barn-view" aria-label="Ketuk hewan untuk mendekati dan merawatnya"></canvas></div>
 <div class="room-foot">
 <div id="care-info" class="ribbon" aria-live="polite"></div>
 <div class="wood" id="care-tools"></div>
 </div>`;
  document.body.append(ui);
  const worldControls = document.querySelectorAll(
    "body > header, body > aside, body > .links, body > footer",
  );
  const $ = (q) => ui.querySelector(q);
  const canvas = $("#barn-view"),
    ctx = canvas.getContext("2d"),
    draw = roomRenderer();
  const room = {
    outside: false,
    selected: -1,
    actor: {},
    route: [],
    animals: [],
  };
  let clock = 0,
    notice = "",
    until = 0;
  const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a));
  function setNotice(message) {
    notice = message;
    until = performance.now() + 2400;
    refresh();
  }
  function reset() {
    const g = room.geo;
    room.actor = { x: g.w / 2, y: g.h - 43 };
    room.selected = -1;
    room.route = [];
    room.animals = [];
    room.effect = null;
  }
  function resize(force = false) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const geo = geometry(w, h);
    const scale = Math.min(w / geo.w, h / geo.h);
    canvas.width = Math.round(w / scale);
    canvas.height = Math.round(h / scale);
    if (force || geo.portrait !== room.geo?.portrait) {
      room.geo = geo;
      reset();
    }
  }
  const resizeObserver = new ResizeObserver(() => {
    if (!ui.hidden) {
      resize();
      refresh();
    }
  });
  resizeObserver.observe(canvas);
  function show(outside = false, departing = []) {
    worldControls.forEach((el) => (el.inert = true));
    ui.hidden = false;
    room.outside = outside;
    notice = "";
    resize(true);
    room.departing = departing;
    room.start = performance.now() / 1000;
    refresh();
  }
  function leave() {
    worldControls.forEach((el) => (el.inert = false));
    ui.hidden = true;
    room.route = [];
    room.selected = -1;
  }
  function toggle(outside, index = null) {
    if (!owned(state)) return setNotice("Beli hewan dulu lewat Kelola");
    const departing = [];
    if (outside)
      state.herd.forEach((a, i) => {
        if (a && !a.outside && (index === null || index === i))
          departing.push(i);
      });
    graze(state, outside, index);
    playFx("door", 0, 0.55);
    save();
    show(outside, departing);
    setNotice(
      outside ? "Ternak makan rumput segar" : "Ternak kembali ke kandang",
    );
  }
  function manage() {
    ranch();
  }
  function supply() {
    panel(
      "Persediaan jerami",
      `<div class="market-top"><strong>${pic("coin")}${state.gold}</strong><strong>${pic("hay")}${state.hay} jerami</strong></div><p>Sabit rumput liar untuk mendapat jerami. Satu ikat cukup untuk seekor hewan. Di padang, hewan makan rumput tanpa memakai jerami.</p>`,
      [
        [
          "Beli 10 jerami · 5 koin",
          () => {
            if (!buyHay(state)) return setNotice("Koin belum cukup");
            save();
            setNotice("+10 jerami");
          },
        ],
        ["Kembali", refresh],
      ],
    );
  }
  function act(type) {
    const index = room.selected;
    const a = state.herd[index];
    if (!a || room.route.length) return;
    let note, item;
    if (type === "feed") {
      if (!state.hay) return supply();
      if (!feed(state, index)) return;
      note = livestock[a.kind].name + " sudah kenyang";
      item = "hay";
    } else if (type === "pet") {
      if (!stroke(state, index)) return;
      note = "Keakraban · " + a.bond + " / 5 hati";
      item = "heart";
    } else {
      if (a.fed !== state.day)
        return setNotice("Beri makan atau lepas ke padang dulu");
      if (!state.energy) return sleep();
      work(() => {
        const result = takeProduce(state, index);
        if (!result) return;
        note = collect(...result, a.petted === state.day);
        item = livestock[a.kind].item;
        return note;
      });
      if (!note) return;
    }
    if (type !== "harvest") save();
    const now = performance.now() / 1000;
    const spot = room.animals[index];
    room.effect = { index, item, start: now };
    const tool =
      type === "harvest"
        ? {
            "kelinci-anggora": "brush",
            sheep: "shears",
            kerbau: "pail",
            alpaka: "shears",
            cow: "pail",
            goat: "pail",
          }[a.kind] || item
        : item;
    room.actor.effect = { x: spot.x, y: spot.y, start: now, tool, care: true };
    setNotice(note);
  }
  function refresh() {
    if (ui.hidden) return;
    const { outside, selected } = room;
    const a = state.herd[selected],
      info = livestock[a?.kind];
    $("#room-name").textContent = outside ? "Padang rumput" : "Dalam kandang";
    $("#room-stats").innerHTML =
      `<span>${pic("bolt")}${state.energy}</span><button id="stock" aria-label="Persediaan jerami">${pic("hay")}${state.hay} +</button>`;
    $("#stock").onclick = supply;
    const tools = $("#care-tools");
    tools.replaceChildren();
    function button(label, id, action, disabled = false) {
      const b = document.createElement("button");
      b.innerHTML = (id ? pic(id) : "") + label;
      b.disabled = disabled;
      b.onclick = action;
      tools.append(b);
    }
    const roaming = state.herd.filter((a) => a?.outside).length;
    const here = outside ? roaming : owned(state) - roaming;
    const status = a
      ? info.name +
        " · " +
        (selected + 1) +
        " · " +
        (a.fed === state.day ? "Kenyang" : "Lapar") +
        " · " +
        (a.bond || 0) +
        "/5 ♥"
      : !owned(state)
        ? "Beli hewan lewat Kelola"
        : here
          ? here + (outside ? " di padang" : " di kandang") + " · Ketuk hewan"
          : outside
            ? "Lepas ternak dari kandang"
            : "Semua ternak di padang";
    $("#care-info").textContent = notice || status;
    if (a) {
      const waiting = room.route.length > 0;
      button(
        a.fed === state.day ? "Kenyang" : "Beri makan",
        "hay",
        () => act("feed"),
        waiting || a.fed === state.day,
      );
      button(
        a.petted === state.day ? "Dielus" : "Elus",
        "heart",
        () => act("pet"),
        waiting || a.petted === state.day,
      );
      button(
        a.last === state.day ? "Diambil" : harvestLabel[a.kind],
        info.item,
        () => act("harvest"),
        waiting || a.last === state.day,
      );
      button(
        outside ? "Panggil" : "Lepas",
        outside ? "house" : "grass",
        () => toggle(!outside, selected),
        waiting,
      );
      button("Tutup", null, () => {
        room.selected = -1;
        notice = "";
        refresh();
      });
    } else {
      button(
        outside ? "Panggil semua" : "Lepas semua",
        outside ? "heart" : "grass",
        () => toggle(!outside),
        outside ? !roaming : roaming === owned(state),
      );
      button(
        outside ? "Ke kandang" : "Ke padang",
        outside ? "house" : "leaf",
        () => show(!outside),
      );
    }
    paintUI(ui);
  }
  document.querySelector("#menu-panel").addEventListener("close", () => {
    if (!ui.hidden) refresh();
  });
  $("#manage").onclick = manage;
  $("#leave-room").onclick = leave;
  function walk(x, y) {
    const { actor, geo } = room;
    const mid = geo.w / 2;
    x = clamp(x, 24, geo.w - 24);
    y = clamp(y, 79, geo.h - 24);
    actor.effect = null;
    room.route = [];
    if (!room.outside) {
      const rows = geo.spots
        .filter((_, i) => i % geo.cols === 0)
        .map((p) => p.y + 51);
      const nearest = (value) =>
        rows.reduce((a, b) =>
          Math.abs(b - value) < Math.abs(a - value) ? b : a,
        );
      const dest =
        Math.abs(x - mid) < 23 ? clamp(y, 91, geo.h - 24) : nearest(y);
      if (Math.abs(x - mid) < 23) x = mid;
      // Leave the stall through its opening before crossing to another row.
      const aisle = nearest(actor.y);
      const inStall = Math.abs(actor.x - mid) > 23 && actor.y < aisle - 20;
      if (inStall) room.route.push({ x: actor.x, y: aisle });
      const from = inStall ? aisle : actor.y;
      if (Math.abs(from - dest) > 1) {
        room.route.push({ x: mid, y: from }, { x: mid, y: dest });
      }
      y = dest;
    }
    room.route.push({ x, y });
  }
  function pick(i) {
    const spot = room.animals[i];
    if (!spot) return;
    notice = "";
    room.selected = i;
    const side = spot.x > room.geo.w / 2 ? -1 : 1;
    const x = spot.x + side * 40;
    walk(x, spot.y + (room.outside ? 10 : 51));
    if (!room.outside) room.route.push({ x, y: spot.y + 10 });
    refresh();
  }
  canvas.onpointerdown = (e) => {
    const rect = canvas.getBoundingClientRect(),
      { geo } = room;
    const x =
      ((e.clientX - rect.left) * canvas.width) / rect.width -
      Math.floor((canvas.width - geo.w) / 2);
    const y =
      ((e.clientY - rect.top) * canvas.height) / rect.height -
      Math.floor((canvas.height - geo.h) / 2);
    if (y > geo.h - 28 && Math.abs(x - geo.w / 2) < 29)
      return room.outside ? show() : leave();
    const hit = room.animals.find(
      (a) =>
        a &&
        Math.abs(x - a.x) < (room.outside ? 34 : 45) &&
        Math.abs(y - a.y + 8) < 39,
    );
    if (hit) return pick(hit.i);
    if (!room.outside) {
      const slot = geo.spots.findIndex(
        (a) => Math.abs(x - a.x) < 44 && Math.abs(y - a.y + 8) < 39,
      );
      if (slot !== -1 && slot < slots(state)) {
        if (state.herd[slot]?.outside)
          return setNotice("Hewan ini sedang merumput");
        return manage();
      }
    }
    room.selected = -1;
    notice = "";
    walk(x, y);
    refresh();
  };
  function keys(e) {
    if (e.key === "Escape") {
      if (room.selected !== -1) {
        room.selected = -1;
        refresh();
      } else leave();
      return;
    }
    if (e.key >= "1" && e.key <= "8" && e.key.length === 1)
      return pick(Number(e.key) - 1);
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    if (room.route.length && e.repeat) return;
    const { actor, geo } = room;
    room.selected = -1;
    notice = "";
    const y = actor.y + d[1] * 20;
    const x = d[1] && !room.outside ? geo.w / 2 : actor.x + d[0] * 30;
    walk(x, y);
    refresh();
  }
  function frame(ms) {
    const time = ms / 1000,
      dt = Math.min(0.05, time - clock);
    clock = time;
    if (!room.geo) return;
    if (notice && ms > until) {
      notice = "";
      refresh();
    }
    const { actor, geo, route, outside } = room;
    if (route.length) {
      const p = route[0],
        dx = p.x - actor.x,
        dy = p.y - actor.y,
        len = Math.hypot(dx, dy);
      const step = dt * 245;
      if (dx) actor.left = dx < 0;
      if (len <= step) {
        actor.x = p.x;
        actor.y = p.y;
        route.shift();
        if (!route.length) refresh();
      } else {
        actor.x += (dx * step) / len;
        actor.y += (dy * step) / len;
      }
    }
    room.animals = state.herd.map((a, i) => {
      if (!a || !!a.outside !== outside) return null;
      const p = geo.spots[i],
        prev = room.animals[i];
      if (!outside) return { ...p, i };
      if (i === room.selected && prev) return prev;
      const t = time * 0.56 + i * 7.1;
      const order = room.departing.indexOf(i);
      const f =
        order < 0 ? 1 : clamp((time - room.start - order * 0.1) / 1.4, 0, 1);
      return {
        i,
        x: geo.w / 2 + f * (p.x - geo.w / 2 + Math.cos(t) * 28),
        y: geo.h - 34 + f * (p.y - geo.h + 43 + Math.sin(1.5 * t) * 24),
      };
    });
    actor.back = !!route.length && route[0].y < actor.y;
    if (!route.length && room.animals[room.selected])
      actor.left = room.animals[room.selected].x < actor.x;
    actorSounds(actor, ms, route.length, !outside);
    draw(ctx, state, room, time);
  }
  return {
    get outside() {
      return room.outside;
    },
    get active() {
      return !ui.hidden;
    },
    show,
    leave,
    keys,
    frame,
  };
}
