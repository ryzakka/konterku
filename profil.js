import { skills, progress, maxLevel, qualities, quality } from "./keahlian.js";
import {
  toolNames,
  rank,
  metals,
  benefit,
  quote,
  upgrade,
} from "./perkakas.js";
import { pic, starRow } from "./antarmuka.js";
import { portrait } from "./seni.js";
import { named } from "./barang.js";
import { playFx } from "./suara.js";

const amount = (p) => (p.level === maxLevel ? "MAKS" : p.xp + " / " + p.goal);
const meter = (p) =>
  '<div class="xp-track" role="meter" aria-label="EXP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
  Math.round(p.percent) +
  '"><div style="width:' +
  p.percent +
  '%"></div></div>';
const skillKeys = Object.keys(skills);
function medal(p) {
  return '<div class="crest">' + starRow(2) + "<b>" + p.level + "</b></div>";
}
function card(id, lv) {
  return (
    '<div class="tool-card" data-metal="' +
    lv +
    '">' +
    pic(id) +
    "<span>" +
    toolNames[id] +
    "<small>" +
    metals[lv] +
    "</small></span></div>"
  );
}
export function career(s, panel, save) {
  const get = (id) => document.getElementById(id);
  const hud = get("xp"),
    popup = document.createElement("div");
  popup.id = "exp-notice";
  if (popup.showPopover) popup.setAttribute("popover", "manual");
  else popup.hidden = true;
  popup.setAttribute("role", "status");
  document.body.append(popup);
  let previous = progress(s),
    totals = snapshot(),
    event;
  function snapshot() {
    return skillKeys.map((k) => progress(s, k));
  }
  function refresh() {
    hud.innerHTML =
      "<span>Lv. " +
      previous.level +
      "</span>" +
      meter(previous) +
      "<span>" +
      amount(previous) +
      "</span>";
    for (const id of Object.keys(toolNames)) {
      const button = get(id);
      if (button && rank(s, id)) {
        button.dataset.rank = rank(s, id);
        button.title =
          toolNames[id] +
          " " +
          metals[rank(s, id)] +
          " · " +
          benefit(id, rank(s, id));
      }
    }
  }
  function announce(title, text, big) {
    event = { start: performance.now(), big, duration: big ? 2600 : 1200 };
    popup.className = big ? "level-event" : "gain-event";
    popup.innerHTML =
      (big ? '<div class="rays"></div>' + starRow(2) : "") +
      "<strong>" +
      title +
      "</strong><small>" +
      text +
      "</small>";
    if (big) {
      const rays = popup.querySelector(".rays");
      for (let i = 0; i < 22; i++) rays.append(document.createElement("i"));
      playFx("reward", 0, 0.9);
      playFx("coin", 0.25, 0.55);
    }
    if (!popup.showPopover) popup.hidden = false;
    else if (!popup.matches(":popover-open")) popup.showPopover();
  }
  function frame(ms) {
    if (!event) return;
    const t = Math.max(0, (ms - event.start) / event.duration);
    if (t >= 1) {
      if (popup.hidePopover) popup.hidePopover();
      else popup.hidden = true;
      event = null;
      return;
    }
    const entry = Math.min(t * 8, 1),
      exit = Math.max(0, (t - 0.8) * 5);
    popup.style.opacity = Math.min(1, entry * 2, 1 - exit);
    popup.style.transform =
      "translate(-50%," +
      (-18 * (1 - entry) - exit * 12) +
      "px) scale(" +
      (1 - 0.32 * (1 - entry) + 0.09 * Math.sin(entry * Math.PI)) +
      ")";
    if (!event.big) return;
    const rays = popup.firstElementChild.children;
    for (let i = 0; i < rays.length; i++) {
      const angle = i * 2.4,
        r = 0.35 + 0.65 * Math.min(t * 3, 1);
      rays[i].style.transform =
        "translate(" +
        Math.cos(angle) * r * 10 +
        "em," +
        (Math.sin(angle) * r * 2.8 + t * 1.6 - 0.8) +
        "em) scale(" +
        (1 + Math.sin(i + 23 * t) * 0.63) +
        ")";
    }
  }
  function sync() {
    const p = progress(s);
    if (p.total === previous.total) return;
    const next = snapshot();
    const i = next.findIndex((v, i) => v.total > totals[i].total);
    if (i >= 0) {
      const skill = skills[skillKeys[i]][0];
      const farmer = p.level > previous.level,
        up = next[i].level > totals[i].level;
      const label = skill + (up ? " Lv. " + next[i].level : "");
      const gain = "+" + (p.total - previous.total) + " EXP";
      if (farmer || up)
        announce(
          farmer ? "Petani naik ke Lv. " + p.level : label + "!",
          farmer ? label + " · " + gain : "Keahlian naik · " + gain,
          true,
        );
      else announce(gain, skill, false);
    }
    previous = p;
    totals = next;
    refresh();
  }
  function profile() {
    const p = progress(s);
    const rows = skillKeys.map((k) => {
      const [name, icon, info] = skills[k],
        v = progress(s, k);
      return (
        '<div class="skill-row" title="' +
        info +
        '">' +
        pic(icon) +
        '<div><div class="skill-label">' +
        name +
        " <b>Lv. " +
        v.level +
        "</b><small>" +
        amount(v) +
        " EXP</small></div>" +
        meter(v) +
        "</div></div>"
      );
    });
    panel(
      "Profil petani",
      '<div class="career-body"><div class="skill-identity"><canvas id="portrait-skill"></canvas><div><strong id="farmer-skill"></strong><small id="farm-skill"></small><div class="farmer-level">' +
        medal(p) +
        "<div>Level petani" +
        meter(p) +
        "<small>" +
        amount(p) +
        ' EXP</small></div></div></div></div><div class="skill-list">' +
        rows.join("") +
        '</div></div><div class="quality-strip">' +
        [1, 2, 3]
          .map(
            (n) =>
              "<div>" +
              starRow(n) +
              qualities[n] +
              "<small>+" +
              [0, 25, 50, 100][n] +
              "% harga jual</small></div>",
          )
          .join("") +
        "</div>",
      [
        ["Panduan mutu", guide, pic("journal") + "Panduan mutu"],
        ["Upgrade alat", smith, pic("hammer") + "Upgrade alat"],
      ],
      { kind: "career" },
    );
    portrait(get("portrait-skill"));
    get("farmer-skill").textContent = s.profile.name;
    get("farm-skill").textContent = "Kebun " + s.profile.farm;
  }
  function guide() {
    const rows = skillKeys
      .map((k) => {
        const [name, id, desc] = skills[k],
          level = quality(s, k);
        return (
          '<div class="skill-row">' +
          pic(id) +
          "<div>" +
          name +
          "<small>" +
          desc +
          "</small></div><b>" +
          starRow(level) +
          qualities[level] +
          "</b></div>"
        );
      })
      .join("");
    panel(
      "Mutu hasil",
      '<div class="skill-list">' +
        rows +
        "</div><p>Setiap EXP juga menaikkan level petani. Mutu dasar mengikuti level keahlian. Perak mulai Lv. 3, emas Lv. 6, premium Lv. 9.</p><p>Raih mutu satu level lebih awal dengan tanam dan siram tepat, panen tepat, mengelus ternak sebelum mengambil hasil, tarikan atau pukulan sempurna, dan memasak tepat.</p><small>Penjualan dan transfer mengutamakan mutu terbaik. Resep dan hadiah memakai mutu biasa dahulu.</small>",
      [["Profil petani", profile]],
      { kind: "career-guide" },
    );
  }
  function smith() {
    const choices = Object.keys(toolNames).map((id) => {
      const lv = rank(s, id);
      return [
        toolNames[id],
        () => detail(id),
        card(id, lv) +
          '<div class="tool-effect">' +
          benefit(id, lv) +
          '<div class="pips">' +
          [1, 2, 3, 4]
            .map((n) => '<i class="' + (lv >= n ? "lit" : "") + '"></i>')
            .join("") +
          "</div></div>",
      ];
    });
    panel(
      "Upgrade alat",
      '<div class="forge-top">' +
        pic("hammer") +
        " Pandai Besi Jati <b>" +
        pic("coin") +
        s.gold +
        '</b></div><div class="metal-path">' +
        metals.join(" › ") +
        "</div>",
      [...choices, ["Profil petani", profile]],
      { kind: "smith" },
    );
  }
  function detail(id) {
    const q = quote(s, id),
      lv = rank(s, id);
    const current = card(id, lv);
    if (!q)
      return panel(
        "Tingkat maksimal",
        current + "<p>" + benefit(id, lv) + "</p>",
        [["Kembali", smith]],
      );
    const costs = [{ name: "Koin", n: q.fee, have: s.gold }, ...q.parts].map(
      ({ name, n, have }) =>
        '<div class="part">' +
        pic(name === "Koin" ? "coin" : named[name].id) +
        name +
        '<b class="' +
        (n > have ? "lack" : "") +
        '">' +
        have +
        " / " +
        n +
        "</b></div>",
    );
    const body =
      '<div class="forge-pair">' +
      current +
      "<b>›</b>" +
      card(id, lv + 1) +
      '</div><div class="forge-perk">' +
      benefit(id, lv) +
      " → " +
      benefit(id, lv + 1) +
      "</div>" +
      costs.join("") +
      (q.can ? "" : "<p>Lengkapi bahan di tas dan koin terlebih dahulu.</p>");
    panel(
      "Tempa alat",
      body,
      [
        [
          q.can ? "Tempa " + metals[lv + 1] : "Belum cukup",
          () => {
            if (!upgrade(s, id, lv)) return detail(id);
            save();
            refresh();
            smith();
            announce(
              toolNames[id] + " " + metals[lv + 1],
              benefit(id, lv + 1),
              true,
            );
          },
        ],
        ["Kembali", smith],
      ],
      { kind: "forge" },
    );
    get("menu-panel").querySelector(".choices button").disabled = !q.can;
  }
  hud.onclick = profile;
  get("avatar").onclick = profile;
  return { sync, profile, smith, frame, refresh };
}
