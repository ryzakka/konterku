// Record actual UI interactions and render the game's Web Audio graph on
// the same fixed clock as the frames, even on machines without audio hardware.
const record = require("./rekaman.cjs");
const enter = require("./masuk-kebun.cjs");

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");
const rate = 32000;
function offline({ rate, seconds }) {
  window.AudioContext = class {
    constructor() {
      const ctx = (window.bus = new OfflineAudioContext(
        2,
        rate * seconds,
        rate,
      ));
      Object.defineProperty(ctx, "currentTime", {
        get: () => Math.max(0, (performance.now() - 1000) / 1000),
      });
      const create = ctx.createBufferSource.bind(ctx);
      window.loops = window.decoded = 0;
      const decode = ctx.decodeAudioData.bind(ctx);
      ctx.decodeAudioData = async (data) => {
        const audio = await decode(data);
        window.decoded++;
        return audio;
      };
      ctx.createBufferSource = () => {
        const src = create(),
          start = src.start.bind(src);
        src.start = (...args) => {
          if (src.loop) window.loops++;
          start(...args);
        };
        return src;
      };
      ctx.resume = async () => {};
      return ctx;
    }
  };
}
async function samples() {
  const buf = await bus.startRendering(),
    n = Math.round(bus.currentTime * buf.sampleRate);
  const pcm = new Int16Array(n * 2);
  for (let c = 0; c < 2; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < n; i++) {
      const fade = Math.min(1, (n - i) / (0.36 * buf.sampleRate));
      pcm[i * 2 + c] = Math.round(
        32767 * fade * Math.max(-1, Math.min(1, data[i])),
      );
    }
  }
  const bytes = new Uint8Array(pcm.buffer);
  let text = "";
  for (let i = 0; i < bytes.length; i += 16384)
    text += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return btoa(text);
}
module.exports = async function audioVideo(filename, sequence, seconds = 16) {
  const dir = process.env.PREVIEW_DIR || "pratinjau";
  fs.mkdirSync(dir, { recursive: true });
  const tmp = (process.env.PREVIEW_DIR = fs.mkdtempSync(
    path.join(os.tmpdir(), "kenanga-"),
  ));
  const pcm = path.join(tmp, "mix.pcm");
  const { out } = await record(
    "video.mp4",
    async (page, _, screen) => {
      page.setDefaultTimeout(5000);
      await page.setViewportSize({ width: 1152, height: 720 });
      await page.addInitScript(offline, { rate, seconds });
      const click = (selector) =>
        page.locator(selector).evaluate((el) => el.click());
      const button = (name) =>
        page
          .getByRole("button", { name, exact: true })
          .evaluate((el) => el.click());
      const read = () =>
        page.evaluate(() =>
          JSON.parse(localStorage.getItem("kenanga.farm.v1")),
        );
      const original = await read();
      async function scene(day, hour, rain = false, prepare = (s) => s) {
        console.log("Hari", day);
        await page.evaluate(
          (s) => localStorage.setItem("kenanga.farm.v1", JSON.stringify(s)),
          prepare(structuredClone({ ...original, day, hour, rain })),
        );
        await page.reload();
        await enter(page);
        await page.evaluate(() => {
          gameFrame(1000);
          return document.fonts.ready;
        });
        await page.waitForFunction(
          ({ n, extra }) => loops === n && decoded === n + 1 + extra,
          {
            n: rain ? 2 : 3,
            extra:
              require("../cuaca.js").weatherAt(day, hour) === "Badai" ? 1 : 0,
          },
        );
      }
      async function finish() {
        const data = Buffer.from(await page.evaluate(samples), "base64");
        assert.ok(
          data.length > rate * 4 * 2 &&
            data.length <= rate * 4 * seconds &&
            data.some((x) => x),
        );
        fs.appendFileSync(pcm, data);
      }
      await sequence({ page, scene, screen, read, click, button, finish });
    },
    { hasTouch: true, crf: 19 },
  );
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    out,
    "-f",
    "s16le",
    "-ar",
    String(rate),
    "-ac",
    "2",
    "-i",
    pcm,
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-movflags",
    "+faststart",
    "-shortest",
    path.join(dir, filename),
  ]);
  fs.rmSync(tmp, { recursive: true });
};
