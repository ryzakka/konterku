const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage({ hasTouch: true });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const request = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) =>
        cb.name === "frame" ? ((window.paintGame = cb), 1) : request(cb);
      const Audio = window.Audio;
      window.Audio = class extends Audio {
        constructor(...args) {
          super(...args);
          window.soundtrack = this;
        }
      };
    });
    const frame = (ms) => p.evaluate((t) => paintGame(t), ms);
    const save = () =>
      p.evaluate(() => localStorage.getItem("kenanga.farm.v1"));
    const open = async () => {
      await p.tap("#menu");
      await p.getByRole("button", { name: "Mode Santai" }).tap();
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await require("./masuk-kebun.cjs")(p);
    await frame(0);
    const initial = await save();
    await open();
    await p.waitForFunction(
      () => !soundtrack.paused && soundtrack.currentTime > 0,
    );
    await p.tap("#sound");
    assert.ok(await p.evaluate(() => soundtrack.muted));
    await p.tap("#sound");
    assert.ok(await p.evaluate(() => !soundtrack.muted));
    await frame(1000);
    const images = new Set();
    for (let j = 0; j < 7; j++) {
      await frame(4000 + 6000 * j);
      images.add(
        await p.locator("#cinema canvas").evaluate((c) => c.toDataURL().length),
      );
    }
    assert.equal(images.size, 7);
    await frame(43001);
    for (const [width, height] of [
      [360, 740],
      [690, 320],
      [1280, 720],
    ]) {
      await p.setViewportSize({ width, height });
      for (const id of ["#cinema canvas", "#sound", "#end-cinema"]) {
        const r = await p.locator(id).boundingBox();
        assert.ok(
          r.x >= -1 &&
            r.y >= -1 &&
            r.x + r.width <= width + 1 &&
            r.y + r.height <= height + 1,
          id,
        );
      }
    }
    await p.tap("#end-cinema");
    await p.waitForFunction(() => soundtrack.paused);
    assert.equal(await save(), initial);
    await p.keyboard.press("c");
    await frame(44000);
    await p.waitForSelector("#cinema[open]");
    await p.keyboard.press("Escape");
    await p.waitForFunction(
      () => soundtrack.paused && !document.querySelector("#cinema").open,
    );
    await frame(45000);
    assert.equal(await save(), initial);
    await p.tap("#bag");
    await p.waitForSelector("#pack[open]");
    assert.deepEqual(errors, []);
    console.log(
      "Mode Santai lulus · 7 adegan, suara, putaran ulang, ponsel, keyboard dan simpanan.",
    );
  } finally {
    await browser.close();
  }
})();
