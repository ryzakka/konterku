import { muted } from "./suara.js";
import { draw } from "./seni.js";
import { interior } from "./seni-rumah.js";
import { valley } from "./lembah.js";

const length = 6,
  count = 7,
  dissolve = 1.1;
export const duration = length * count;
const unit = (n) => Math.max(0, Math.min(1, n));
function ease(n) {
  const u = unit(n);
  return u * u * (3 - 2 * u);
}
// Keep one camera moving while the next scene comes into focus.
export function shots(elapsed) {
  const t = elapsed % duration;
  const i = Math.floor(t / length),
    age = t - i * length;
  const result = [{ i, age, alpha: 1 }];
  if (age > dissolve || !i) return result;
  result.unshift({ i: i - 1, age: age + length, alpha: 1 });
  result[1].alpha = ease(age / dissolve);
  return result;
}
function layer(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d");
}
export function sequence(canvas, state, reduced = false) {
  const screen = canvas.getContext("2d");
  const scenery = layer(384, 216),
    world = layer(448, 252),
    cabin = layer(432, 232);
  const w = canvas.width,
    h = canvas.height;
  screen.imageSmoothingEnabled = false;
  function exposure(ctx, sx, sy, scale) {
    screen.drawImage(
      ctx.canvas,
      Math.round(sx),
      Math.round(sy),
      ctx.canvas.width * scale,
      ctx.canvas.height * scale,
    );
  }
  // Render with a private clock and pose. No navigation, rewards or day changes run here.
  function shot(i, age) {
    const f = reduced ? 0.5 : ease(age / (length + dissolve)),
      t = age + length * i;
    if (i === 0 || i === 6) {
      valley(scenery, t, f, i === 6);
      exposure(scenery, 0, 0, 3);
      return;
    }
    const s = {
      ...state,
      hour: [6, 7, 15.8, 17, 18.6, 20, 21][i],
      rain: false,
    };
    if (i === 5) {
      interior(cabin, s, t, { x: 239, y: 155, left: true }, null, null, 1);
      exposure(cabin, -260 - f * 145, -134, 4);
      return;
    }
    const player = { focus: -1, village: i === 3 };
    let x, y, scale, target;
    if (i === 1) {
      x = 89 + f * 52;
      y = 104;
      scale = 3;
      Object.assign(player, { x: 148, y: 174 });
    } else if (i === 2) {
      x = 442 + f * 38;
      y = 298;
      scale = 4;
      Object.assign(player, { x: 383, y: 300 });
    } else if (i === 3) {
      x = 215 + f * 45;
      y = 236;
      scale = 3;
      Object.assign(player, {
        x: 220,
        y: 223,
        people: [
          { i: 1, x: 180, y: 231, nearby: true },
          { i: 0, x: 337 - 67 * f, y: 205, walking: true, dx: -1, dy: 0 },
        ],
      });
    } else {
      x = 94 - f * 47;
      y = 116 - f * 17;
      scale = 3;
      const p = unit((age - 0.25) / 3.9),
        q = unit((age - 4.15) / 1.16);
      Object.assign(player, {
        x: 182 - p * 155,
        y: 194 - 47 * q,
        left: true,
        back: p === 1,
      });
      if (q < 1) target = { x: 27, y: p < 1 ? 194 : 147, scenic: true };
    }
    // Snap the scene to world pixels and apply the fractional pan only on the final canvas.
    const left = Math.floor(x) - 224,
      top = Math.floor(y) - 126;
    world.setTransform(1, 0, 0, 1, -left, -top);
    draw(world, s, player, t, target);
    exposure(
      world,
      w / 2 - (x - left) * scale,
      h / 2 - (y - top) * scale,
      scale,
    );
  }
  return (elapsed) => {
    screen.save();
    const local = elapsed % duration;
    for (const { i, age, alpha } of shots(local)) {
      screen.globalAlpha = alpha;
      shot(i, age);
    }
    const fade = 1 - ease(Math.min(local, duration - local) / 0.86);
    if (fade > 0) {
      screen.globalAlpha = fade;
      screen.fillStyle = "#160f25";
      screen.fillRect(0, 0, w, h);
    }
    screen.restore();
  };
}

export function createCinema(s) {
  const dialog = document.createElement("dialog");
  dialog.id = "cinema";
  dialog.setAttribute("aria-label", "Mode Santai");
  dialog.innerHTML = `<canvas width="1152" height="648" aria-label="Sehari di Kenanga, dari fajar sampai malam"></canvas>
 <div class="cinema-controls"><button id="sound">Matikan suara</button><button id="end-cinema">Kembali ke gim</button></div>`;
  document.body.append(dialog);
  const sound = dialog.querySelector("#sound"),
    exit = dialog.querySelector("#end-cinema");
  const audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  audio.src = "assets/alam-kenanga.mp3";
  let paint,
    start,
    hiddenAt,
    timeout,
    cinemaMuted = false;
  function reveal() {
    dialog.classList.remove("quiet");
    clearTimeout(timeout);
    timeout = setTimeout(() => dialog.classList.add("quiet"), 2400);
  }
  function silence(value) {
    audio.muted = value;
    sound.textContent = value ? "Nyalakan suara" : "Matikan suara";
  }
  function play() {
    audio.play().catch(() => {
      if (dialog.open && audio.paused) silence(true);
    });
  }
  function open() {
    paint = sequence(
      dialog.querySelector("canvas"),
      s,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    start = hiddenAt = null;
    dialog.tabIndex = -1;
    dialog.showModal();
    dialog.focus();
    reveal();
    silence(muted() || cinemaMuted);
    audio.currentTime = 0;
    play();
  }
  function frame(ms) {
    if (hiddenAt !== null) return;
    start ??= ms;
    paint((ms - start) / 1000);
  }
  dialog.onclose = () => {
    if (dialog.open) return;
    audio.pause();
    clearTimeout(timeout);
    paint = null;
  };
  dialog.onpointermove = dialog.onpointerdown = dialog.onfocusin = reveal;
  dialog.onkeydown = (e) => {
    reveal();
    if (e.key.toLowerCase() === "c") {
      e.preventDefault();
      dialog.close();
    }
  };
  exit.onclick = () => dialog.close();
  sound.onclick = () => {
    cinemaMuted = !audio.muted;
    silence(cinemaMuted);
    if (audio.paused) play();
  };
  document.addEventListener("visibilitychange", () => {
    if (!dialog.open) return;
    if (document.hidden) {
      hiddenAt = performance.now();
      audio.pause();
    } else if (hiddenAt !== null) {
      if (start !== null) start += performance.now() - hiddenAt;
      hiddenAt = null;
      play();
    }
  });
  return {
    open,
    frame,
    get active() {
      return dialog.open;
    },
  };
}
