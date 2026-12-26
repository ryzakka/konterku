import { multiplier } from "./perkakas.js";
import { playFx } from "./suara.js";
import { accuracy, beginMining, advanceMining, swing } from "./tambang.js";
import { mineScene } from "./batu.js";
import { paintUI, pic } from "./antarmuka.js";

import { chopping, grade, swingAxe, chopFrame, settleChop } from "./tebang.js";
import { treeScene } from "./pohon.js";
import { seasonIndex } from "./musim.js";

function miningRound(state) {
  const g = beginMining(state.floor, state.lit);
  g.margin *= multiplier(state, "hammer");
  return g;
}
export function miningGame(state) {
  const ui = strikeDialog({
    id: "mining",
    view: "ore-view",
    button: "strike",
    tool: "beliung",
    label: "Pukul!",
    hint: "Pukul saat cincin emas di hijau",
    success: "Tepat! Batu mulai retak.",
    accuracy,
    swing,
    advance: advanceMining,
  });
  return {
    get active() {
      return ui.active;
    },
    frame: ui.frame,
    begin(item, commit) {
      ui.begin(
        miningRound(state),
        item.id,
        item.name,
        item.rarity,
        (state.lit ? pic("lilin-tambang") : "") + "Lantai " + state.floor,
        (canvas) => mineScene(canvas, state.floor, item),
        commit,
      );
    },
  };
}
export function choppingGame(state, save) {
  const ui = strikeDialog({
    id: "chopping",
    view: "tree-view",
    button: "chop",
    tool: "axe",
    label: "Ayun!",
    hint: "Ayun saat jarum di zona hijau",
    success: "Tepat! Takikan makin dalam.",
    accuracy: grade,
    swing: swingAxe,
    advance: chopFrame,
  });
  return {
    get active() {
      return ui.active;
    },
    frame: ui.frame,
    begin(size, clear, notify, fruit) {
      if (!state.energy) return notify("Tenaga habis");
      const g = chopping(size);
      g.margin *= multiplier(state, "axe");
      ui.begin(
        g,
        fruit?.id || "axe",
        fruit?.name || "Pohon",
        g.name,
        pic("log") + g.wood + " Kayu",
        (canvas) => treeScene(canvas, size, seasonIndex(state.day), fruit?.id),
        (game) => {
          const result = settleChop(state, game, clear);
          save();
          notify(result);
          return result;
        },
      );
    },
  };
}
// Both tools judge the last displayed frame, including on touchscreens.
function strikeDialog({
  id,
  view,
  button,
  tool,
  label,
  hint,
  success,
  accuracy,
  swing,
  advance,
}) {
  const dialog = document.createElement("dialog");
  dialog.id = id;
  dialog.className = "strike-dialog";
  dialog.setAttribute("aria-labelledby", id + "-name");
  dialog.setAttribute("aria-describedby", id + "-hint");
  dialog.innerHTML = `<div class="strike-card wood">
   <div class="strike-head">
     <div class="strike-item"></div><div class="strike-detail"></div>
     <button id="stop-${id}" class="strike-stop" title="Batal (Esc)" aria-label="Batal">✕</button>
   </div>
   <canvas width="320" height="150" class="strike-view" id="${view}" aria-label="${hint}"></canvas>
   <div class="strike-actions"><div>
     <div class="strike-stats"><span class="strike-hits"></span><span class="strike-tries"></span></div>
     <div class="strike-hint" id="${id}-hint" role="status"></div>
   </div>
   <button class="strike-button" id="${button}">${pic(tool)} ${label}</button></div>
 </div>`;
  document.body.append(dialog);
  const get = (s) => dialog.querySelector(s);
  const stop = get(".strike-stop"),
    strike = get(".strike-button"),
    canvas = get(".strike-view");
  let game, draw, complete, last, result;
  function begin(round, icon, name, subtitle, detail, scene, commit) {
    if (dialog.open) return;
    game = round;
    complete = commit;
    last = null;
    result = null;
    get(".strike-item").innerHTML =
      pic(icon) +
      '<div><strong id="' +
      id +
      '-name">' +
      name +
      "</strong><small>" +
      subtitle +
      "</small></div>";
    get(".strike-detail").innerHTML = detail;
    paintUI(dialog);
    draw = scene(canvas);
    dialog.dataset.phase = "";
    dialog.showModal();
    dialog.focus();
    render();
  }
  function close() {
    if (!game || ["swing", "falling"].includes(game.phase)) return;
    dialog.close();
    game = draw = complete = null;
  }
  function render() {
    const g = game,
      phase = g.phase;
    draw(g);
    dialog.dataset.aim = accuracy(g) || "";
    if (
      dialog.dataset.phase === phase &&
      Number(dialog.dataset.pass) === g.pass
    )
      return;
    dialog.dataset.phase = phase;
    dialog.dataset.pass = g.pass;
    strike.disabled = phase !== "aim";
    stop.disabled = ["swing", "falling"].includes(phase);
    stop.setAttribute("aria-label", result ? "Tutup hasil" : "Batal");
    get(".strike-hits").innerHTML =
      Array.from(
        { length: g.required },
        (_, i) => '<i class="' + (i < g.hits ? "cracked" : "") + '"></i>',
      ).join("") +
      " " +
      g.hits +
      " / " +
      g.required;
    get(".strike-tries").textContent = result
      ? ""
      : g.misses
        ? "Sisa 1 kesempatan"
        : "Putaran " + g.pass + " / 3";
    get(".strike-hint").textContent =
      result ||
      (phase === "aim"
        ? g.pass === 3
          ? "Putaran terakhir!"
          : hint
        : phase === "falling"
          ? "Pohon tumbang!"
          : phase === "swing"
            ? "Mengayun…"
            : {
                hit: success,
                perfect: "Sempurna!",
                miss: "Meleset! Coba lagi.",
              }[g.grade]);
  }
  function frame(ms) {
    if (!game || document.hidden) return;
    const phase = game.phase;
    advance(game, last === null ? 0 : Math.max(0, (ms - last) / 1000));
    last = ms;
    if (phase === "swing" && phase !== game.phase && game.grade !== "miss") {
      playFx(tool === "axe" ? "axe" : "hammer");
      if (game.phase === "falling") playFx("fall", 0.08);
      if (game.phase === "broken") playFx("ore", 0.14);
    }
    if (
      ["broken", "felled", "failed", "timeout"].includes(game.phase) &&
      !result
    ) {
      result = complete(game);
      game.end = game.time + 1.42;
    }
    if (result && game.time >= game.end) return close();
    render();
  }
  document.addEventListener("visibilitychange", () => {
    last = null;
  });
  function hit() {
    if (game?.phase !== "aim") return;
    swing(game);
    playFx("swing", 0, 0.7);
    render();
  }
  dialog.onpointerdown = (e) => {
    if (
      e.button !== 0 ||
      !e.isPrimary ||
      !(strike.contains(e.target) || e.target === canvas)
    )
      return;
    e.preventDefault();
    hit();
  };
  strike.onclick = (e) => {
    if (!e.detail) hit();
  };
  dialog.onkeydown = (e) => {
    e.stopPropagation();
    if ([" ", "enter", "e"].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (!e.repeat) {
        if (e.target === stop && e.key.toLowerCase() !== "e") close();
        else hit();
      }
    }
  };
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  stop.onclick = close;
  return {
    begin,
    frame,
    get active() {
      return dialog.open;
    },
  };
}
