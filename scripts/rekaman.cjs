// Record the canvas alone or include HTML controls on a fixed game clock.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const fps = 24;
module.exports = async function record(
  file,
  sequence,
  { enter = true, hasTouch = false, crf = 14, audio } = {},
) {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const dir = process.env.PREVIEW_DIR || "pratinjau";
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, file);
  const enc = spawn(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      String(fps),
      "-c:v",
      "png",
      "-i",
      "-",
      ...(audio
        ? ["-i", audio, "-c:a", "aac", "-b:a", "128k", "-shortest"]
        : ["-an"]),
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-crf",
      String(crf),
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      out,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = once(enc, "close");
  try {
    const page = await b.newPage({
      hasTouch,
      viewport: { width: 1280, height: 800 },
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e.stack);
    });
    await page.addInitScript((fps) => {
      const request = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => {
        if (cb.name !== "frame") return request(cb);
        window.gameFrame = cb;
        return 1;
      };
      let now = 1000;
      performance.now = () => now;
      window.advanceGame = (count = 1) => {
        for (let j = 0; j < count; j++) window.gameFrame((now += 1000 / fps));
      };
    }, fps);
    await page.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    if (enter) await require("./masuk-kebun.cjs")(page);
    let frames = 0;
    async function writeFrame(png) {
      if (!enc.stdin.write(png)) await once(enc.stdin, "drain");
      frames++;
    }
    // Use browser screenshots for minigames with HTML controls over the canvas.
    async function screen(n, until) {
      for (let i = 0; i < n; i++) {
        await page.evaluate(() => window.advanceGame());
        await writeFrame(await page.screenshot());
        if (until && (await until())) return;
      }
      assert.ok(!until, "Target belum terjangkau");
    }
    async function capture(
      label,
      n,
      {
        zoom = 2,
        canvas = "#world",
        focus,
        caption = false,
        offset = 0,
        native = false,
      } = {},
    ) {
      console.log(label, frames / fps);
      const checks = new Set();
      for (let j = 0; j < n; j++) {
        const uri = await page.evaluate(
          ({ zoom, canvas, focus, offset, label, caption, native }) => {
            window.advanceGame();
            if (
              document.querySelector("dialog[open]:not(#fishing)") &&
              !document.querySelector(canvas).closest("dialog[open]")
            )
              throw Error(
                "Tutup dialog " +
                  document.querySelector("dialog[open] h2")?.textContent,
              );
            const c = document.querySelector(canvas);
            if (native) return c.toDataURL("image/png").split(",")[1];
            const frame = (window.film ??= document.createElement("canvas"));
            if (frame.width !== 1152) {
              frame.width = 1152;
              frame.height = 720;
            }
            const ctx = frame.getContext("2d");
            ctx.imageSmoothingEnabled = false;
            const w = frame.width / zoom,
              h = frame.height / zoom;
            const m = c.getContext("2d").getTransform();
            const x = focus ? m.e + focus[0] - w / 2 : (c.width - w) / 2;
            const y = focus
              ? m.f + focus[1] - h / 2
              : (c.height - h) / 2 + offset;
            const clamp = (n, max) => Math.min(max, Math.max(0, Math.round(n)));
            ctx.drawImage(
              c,
              clamp(x, c.width - w),
              clamp(y, c.height - h),
              w,
              h,
              0,
              0,
              frame.width,
              frame.height,
            );
            if (caption) {
              ctx.font = "600 32px Pixelify, monospace";
              const width = Math.ceil(ctx.measureText(label).width) + 56;
              const band = (x, y, w, h, color) => {
                ctx.fillStyle = color;
                ctx.fillRect(x, y, w, h);
              };
              band(33, 628, width - 8, 66, "#371c2e");
              band(28, 633, width + 2, 56, "#371c2e");
              band(33, 634, width - 8, 54, "#e59954");
              band(38, 639, width - 18, 44, "#78392e");
              band(38, 639, width - 18, 4, "#ac5231");
              ctx.fillStyle = "#fff0bb";
              ctx.fillText(label, 56, 672);
            }
            return frame.toDataURL("image/png").split(",")[1];
          },
          { zoom, canvas, focus, offset, label, caption, native },
        );
        const png = Buffer.from(uri, "base64");
        checks.add(png.length);
        await writeFrame(png);
      }
      assert.ok(checks.size >= 3, label + " diam");
    }
    await sequence(page, capture, screen);
    assert.deepEqual(errors, []);
    console.log(frames + " frames");
  } finally {
    enc.stdin.end();
    await b.close();
    const [code] = await done;
    assert.equal(code, 0);
  }
  return { dir, out, fps };
};
