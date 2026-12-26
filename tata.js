import { playFx } from "./suara.js";
import { catalog, inspectSite, cost, moving, place } from "./bangun.js";
import { field, tile } from "./lahan.js";
import { resources, paintUI, pic } from "./antarmuka.js";
import { siteIcon } from "./seni.js";

export function editor(world, state, player, save, close) {
  const ui = document.createElement("div");
  ui.id = "layout";
  ui.hidden = true;
  ui.innerHTML = `
 <div class="design-top">
 <div class="wood"><strong>${pic("hammer")}Tata lahan</strong><button id="done">Selesai</button></div>
 <div class="wood" id="balance"></div>
 </div>
 <div class="design-bottom">
 <div class="design-info wood">
 <span class="quote"></span>
 <span class="feedback" role="status"></span>
 <button id="place">Pasang</button>
 </div>
 <div class="wood" id="palette"></div>
 </div>`;
  document.body.append(ui);
  const $ = (selector) => ui.querySelector(selector);
  const confirm = $("#place");
  const palette = $("#palette");
  let armed = false,
    kind,
    plan,
    drag,
    locked = false;
  const camera = { x: 0, y: 0 };
  const hint = "Ketuk lokasi · Geser untuk menjelajah";
  function choose(id) {
    armed = false;
    kind = id;
    plan = null;
    locked = false;
    for (const b of palette.children) {
      b.setAttribute("aria-pressed", b.dataset.kind === kind);
      b.disabled =
        b.dataset.kind === "barn" && !!(state.barn || state.project === "barn");
      if (b.disabled) b.title = "Kandang permanen";
    }
    const { w = 1, h = 1, name } = catalog[kind];
    const price = cost(state, kind)
      .map((n, i) => (n ? pic(["coin", "log", "rock", "grass"][i]) + n : ""))
      .join("");
    $(".quote").innerHTML =
      `<b>${name} · ${w}×${h}</b><span>${price || (kind === "remove" ? "Bahan kembali" : "Pindah gratis")}</span>`;
    confirm.textContent =
      kind === "remove"
        ? "Bongkar"
        : moving(state, kind)
          ? "Pindah"
          : kind === "barn"
            ? "Bangun"
            : "Pasang";
    const m = state.materials;
    $("#balance").innerHTML = resources(state.gold, m.Kayu, m.Batu, m.Serat);
    paintUI(ui);
    message(hint);
  }
  function message(text) {
    const info = $(".feedback");
    info.textContent = text;
    info.classList.toggle("bad", !!(plan?.error || plan?.short));
    confirm.disabled = !plan || !!plan.error || plan.short;
  }
  for (const [id, item] of Object.entries(catalog)) {
    const b = document.createElement("button");
    b.dataset.kind = id;
    const c = document.createElement("canvas");
    siteIcon(c, id);
    b.append(c, item.name);
    b.onclick = () => choose(id);
    palette.append(b);
  }
  function point(x, y) {
    const { w = 1, h = 1 } = catalog[kind];
    const a =
      field.left +
      (Math.floor((x - field.left) / tile) - Math.floor(w / 2)) * tile;
    const b =
      field.top +
      (Math.floor((y - field.top) / tile) - Math.floor(h / 2)) * tile;
    if (plan?.x === a && plan.y === b) return;
    if (armed) {
      armed = false;
      confirm.textContent = "Bangun";
    }
    plan = inspectSite(state, player, kind, a, b);
    message(
      plan.error ||
        (plan.short
          ? "Koin atau bahan belum cukup"
          : kind === "barn" && !state.barn
            ? "Lokasi cocok · Selesai besok"
            : kind === "remove"
              ? "Kembalikan biaya pemasangan"
              : "Lokasi cocok"),
    );
  }
  function finish() {
    ui.hidden = true;
    document.body.classList.remove("designing");
    plan = drag = null;
    close();
  }
  function apply() {
    if (confirm.disabled) return;
    if (kind === "barn" && !armed) {
      armed = true;
      locked = true;
      confirm.textContent = "Ya, bangun";
      message("Lokasi permanen. Bangun di sini?");
      return;
    }
    const error = place(state, player, kind, plan.x, plan.y);
    if (error) {
      plan.error = error;
      message(error);
      return;
    }
    playFx(kind === "remove" ? "axe" : "hammer", 0, 0.68);
    save();
    const note =
      kind === "remove"
        ? "Dibongkar · Biaya kembali"
        : kind === "barn" && !state.barn
          ? "Kandang selesai besok pagi"
          : catalog[kind].name + " terpasang";
    choose(kind === "barn" ? "path" : kind);
    message(note);
  }
  confirm.onclick = apply;
  $("#done").onclick = finish;
  function pointer(e) {
    const { e: dx, f: dy } = world.getContext("2d").getTransform();
    point(
      (e.clientX * world.width) / world.clientWidth - dx,
      (e.clientY * world.height) / world.clientHeight - dy,
    );
  }
  world.addEventListener("pointerdown", (e) => {
    if (ui.hidden || !e.isPrimary) return;
    world.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, origin: { ...camera }, moved: false };
  });
  world.addEventListener("pointermove", (e) => {
    if (ui.hidden || !e.isPrimary) return;
    if (!drag) {
      if (!locked && e.pointerType === "mouse") pointer(e);
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 6 && !drag.moved) return;
    drag.moved = true;
    camera.x = drag.origin.x - (dx * world.width) / world.clientWidth;
    camera.y = drag.origin.y - (dy * world.height) / world.clientHeight;
    if (plan) {
      plan = null;
      locked = false;
      message(hint);
    }
  });
  world.addEventListener("pointerup", (e) => {
    if (!drag || !e.isPrimary) return;
    if (!drag.moved) {
      pointer(e);
      locked = true;
      // Keep the entire footprint above the palette, including on small screens.
      const lower =
        ($(".design-bottom").getBoundingClientRect().top * world.height) /
        world.clientHeight;
      const upper =
        ($(".design-top").getBoundingClientRect().bottom * world.height) /
        world.clientHeight;
      const y = plan.y + world.getContext("2d").getTransform().f;
      if (y + plan.h * 26 + 14 > lower)
        camera.y += y + plan.h * 26 + 14 - lower;
      else if (y < upper) camera.y += y - upper;
    }
    drag = null;
  });
  world.addEventListener("pointercancel", () => {
    drag = null;
  });
  world.addEventListener("pointerleave", () => {
    if (!ui.hidden && !locked && !drag) {
      plan = null;
      message(hint);
    }
  });
  return {
    get active() {
      return !ui.hidden;
    },
    camera,
    get plan() {
      return plan;
    },
    open(id) {
      document.body.classList.add("designing");
      ui.hidden = false;
      camera.x = player.x;
      camera.y = player.y + (player.y <= 209 ? 136 : 26);
      choose(id);
    },
    key(e) {
      if (e.key === "Escape") finish();
      if (e.key === "Enter" && e.target === document.body) apply();
      const move = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      }[e.key];
      if (move) {
        e.preventDefault();
        const { w = 1, h = 1 } = catalog[kind];
        const x = plan ? plan.x + Math.floor(w / 2) * tile + 13 : camera.x;
        const y = plan ? plan.y + Math.floor(h / 2) * tile + 13 : camera.y;
        point(x + move[0] * tile, y + move[1] * tile);
        locked = true;
        if (Math.abs(x - camera.x) > world.width * 0.3) camera.x = x;
        if (Math.abs(y - camera.y) > world.height * 0.2) camera.y = y;
      }
    },
  };
}
