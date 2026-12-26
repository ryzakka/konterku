const { execFileSync } = require("node:child_process");
const path = require("node:path");
const record = require("./rekaman.cjs");
const assert = require("node:assert/strict");
(async () => {
  const { dir, out, fps } = await record(
    "Kenanga-Animasi-Desa.mp4",
    async (page, capture) => {
      const clip = (label, n, zoom, cy = 135) =>
        capture(label, n, { zoom, offset: cy - 135 });
      const click = (selector) =>
        page.evaluate((s) => document.querySelector(s).click(), selector);
      const ticks = (n) => page.evaluate((n) => window.advanceGame(n), n);
      const move = (x, y) =>
        page.evaluate(
          ([x, y]) => {
            const c = document.querySelector("#world"),
              m = c.getContext("2d").getTransform();
            c.dispatchEvent(
              new PointerEvent("pointerdown", {
                clientX: ((x + m.e) * c.clientWidth) / c.width,
                clientY: ((y + m.f) * c.clientHeight) / c.height,
              }),
            );
          },
          [x, y],
        );
      async function setTime(hour) {
        await page.evaluate((h) => {
          const k = "kenanga.farm.v1",
            s = JSON.parse(localStorage.getItem(k));
          s.hour = h;
          localStorage.setItem(k, JSON.stringify(s));
        }, hour);
        await page.reload();
        await require("./masuk-kebun.cjs")(page);
        await page.evaluate(() => document.fonts.ready);
        await click("#travel");
        await ticks(2);
      }
      async function room(name) {
        await click("#v-map");
        await click('[aria-label="' + name + '"]');
        await ticks(118);
        assert.ok(await page.locator("body.indoors").count(), name);
        await move(210, 175);
        await ticks(8);
      }
      await page.evaluate(() => document.fonts.ready);
      await click("#travel");
      await ticks(2);
      await clip("Alun-alun", 39);
      await move(130, 221);
      await clip("Menyapa", 22);
      await click("#v-wait");
      await clip("Berangkat kerja", 60);
      await move(182, 93);
      await clip("Masuk toko", 26);
      assert.ok(await page.locator("body.indoors").count());
      await move(210, 175);
      await clip("Toko Nara", 60, 4, 110);
      await setTime(10);
      for (const [name, n] of [
        ["Bengkel Rafi", 55],
        ["Toko Ternak", 55],
        ["Pandai Besi", 75],
        ["Klinik Lila", 55],
        ["Kedai Sari", 65],
      ]) {
        await room(name);
        await clip(name, n, 5, 112);
      }
      await setTime(12.5);
      await move(245, 352);
      await ticks(20);
      await clip("Istirahat", 36, 3, 131);
      await click("#find-1");
      await ticks(12);
      await click(".talk .choices button");
      await click("#close");
      await clip("Akrab", 39, 3, 131);
      await setTime(19);
      await clip("Lampu malam", 60);
    },
  );
  // A short loop of the plaza, seed shop and forge.
  const gif = path.join(dir, "Animasi-Desa.gif");
  const montage =
    "select='between(n,28,101)+between(n,151,206)+between(n,319,389)'," +
    "setpts=N/(" +
    fps +
    "*TB),fps=12,scale=576:360:flags=neighbor,split[p][g];" +
    "[p]palettegen=stats_mode=diff[pal];[g][pal]paletteuse=dither=none:diff_mode=rectangle";
  execFileSync("ffmpeg", [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    out,
    "-filter_complex",
    montage,
    "-loop",
    "0",
    gif,
  ]);
})();
