import { multiplier } from "./perkakas.js";
import { playFx } from "./suara.js";
import {
  levels,
  windowSeconds,
  castLine,
  onTarget,
  advance,
  pullLine,
} from "./pancing.js";
import { catchError, finishFishing } from "./ekonomi.js";
import { pic, paintUI } from "./antarmuka.js";

export const hookLabel = (item) =>
  item.rarity + " · " + levels[item.rarity].hits + " tarikan";

export function fishingGame(state, save) {
  const panel = document.createElement("dialog");
  panel.id = "fishing";
  panel.setAttribute("aria-labelledby", "catch-title");
  panel.setAttribute("aria-describedby", "catch-hint");
  panel.innerHTML = `<div class="reel-board wood">
 <div class="reel-heading">
   <div class="species"></div>
   <span class="rarity"></span>
   <span class="progress"></span>
   <button type="button" id="reel-cancel" aria-label="Batalkan pancing" title="Batalkan (Esc)">✕</button>
 </div>
 <div class="rail" aria-hidden="true">
   <div class="green-zone"></div><div class="needle"></div>
 </div>
 <div class="reel-foot"><div><div role="status" id="catch-hint"></div>
 <div class="countdown"><div></div></div></div>
 <button id="pull" autofocus>${pic("rod")}Tarik!</button>
 </div></div>`;
  document.body.append(panel);
  const get = (s) => panel.querySelector(s);
  const cancel = get("#reel-cancel"),
    button = get("#pull"),
    bar = get(".countdown div"),
    zone = get(".green-zone"),
    needle = get(".needle");
  let cast, actor, notify, closeAt, hiddenAt;
  document.addEventListener("visibilitychange", () => {
    if (!cast || cast.finished) return;
    if (document.hidden) hiddenAt = now();
    else if (hiddenAt !== undefined) {
      const pause = now() - hiddenAt;
      cast.at += pause;
      cast.start += pause;
      if (cast.tug !== undefined) cast.tug += pause;
      hiddenAt = undefined;
    }
  });
  const now = () => performance.now() / 1000;
  function begin(player, node, item, message) {
    if (panel.open) return;
    const error = catchError(state, item);
    if (error || !state.energy)
      return message(error || "Tenaga habis · istirahat dulu");
    hiddenAt = undefined;
    actor = player;
    notify = message;
    actor.left = node.x < actor.x;
    actor.effect = null;
    cast = actor.cast = castLine(item, node, now());
    cast.level = {
      ...cast.level,
      width: cast.level.width * multiplier(state, "rod"),
    };
    get(".species").innerHTML =
      pic(item.id) + '<strong id="catch-title">' + item.name + "</strong>";
    get(".rarity").textContent = item.rarity;
    panel.dataset.rarity = item.rarity;
    panel.dataset.phase = "";
    paintUI(panel);
    render();
    panel.showModal();
    panel.focus();
  }
  function close() {
    if (!cast) return;
    actor.cast = null;
    cast = null;
    panel.close();
  }
  function cancelCast() {
    if (!cast) return;
    if (!cast.finished) notify("Pancing diangkat · tenaga tetap");
    close();
  }
  function finish(time) {
    const { node, item, phase } = cast;
    const result = finishFishing(
      state,
      item,
      phase,
      cast.perfect === cast.hits,
    );
    actor.cast = null;
    actor.effect = {
      x: node.x,
      y: node.y,
      start: time,
      tool: "rod",
      item: phase === "caught" ? item.id : null,
    };
    closeAt = time + 1.05;
    save();
    notify(result);
  }
  function render() {
    const c = cast,
      phase = c.phase,
      green = onTarget(c);
    if (panel.dataset.phase !== phase) {
      panel.dataset.phase = phase;
      playFx(
        {
          waiting: "cast",
          moving: "bite",
          hit: "splash",
          miss: "splash",
          timeout: "splash",
          caught: "splash",
        }[phase],
      );
      if (phase === "caught") playFx("reward", 0.18, 0.65);
      get(".progress").textContent = c.hits + " / " + c.level.hits;
      get("#catch-hint").textContent = {
        waiting: "Tunggu ikan menyambar…",
        moving: matchMedia("(pointer: coarse)").matches
          ? "Ketuk saat jarum di hijau!"
          : "Tarik di zona hijau · Spasi",
        hit: "Tepat! Siap lagi…",
        miss: "Meleset! Ikan lolos.",
        timeout: "Waktu habis! Ikan lolos.",
        caught:
          c.perfect === c.hits
            ? "Sempurna! +1 " + c.item.name
            : "Dapat! +1 " + c.item.name,
      }[phase];
      zone.style.left = (c.center - c.level.width / 2) * 100 + "%";
      zone.style.width = c.level.width * 100 + "%";
      button.disabled = phase !== "moving";
      cancel.setAttribute(
        "aria-label",
        c.finished ? "Tutup hasil" : "Batalkan pancing",
      );
    }
    panel.dataset.green = String(green);
    needle.style.left = 100 * c.pointer + "%";
    bar.style.transform = "scaleX(" + c.left / windowSeconds + ")";
  }
  function frame(ms) {
    if (!cast || document.hidden) return;
    const time = ms / 1000;
    if (cast.finished) {
      if (time >= closeAt) close();
      return;
    }
    advance(cast, time);
    if (cast.finished) finish(time);
    render();
  }
  function pull() {
    if (cast?.phase !== "moving") return;
    const time = now();
    pullLine(cast, time);
    if (cast.finished) finish(time);
    render();
  }
  panel.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary || cancel.contains(e.target)) return;
    e.preventDefault();
    pull();
  };
  // Assistive technologies can activate the button without a pointer event.
  button.onclick = (e) => {
    if (e.detail === 0) pull();
  };
  cancel.onclick = cancelCast;
  panel.oncancel = (e) => {
    e.preventDefault();
    cancelCast();
  };
  function keys(e) {
    const k = e.key.toLowerCase();
    if (k === "escape") {
      e.preventDefault();
      cancelCast();
      return;
    }
    if ([" ", "enter", "e"].includes(k)) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.target === cancel && k !== "e") cancelCast();
      else pull();
    }
  }
  return {
    begin,
    frame,
    keys,
    get active() {
      return panel.open;
    },
  };
}
