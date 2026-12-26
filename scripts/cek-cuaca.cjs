const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const enter = require("./masuk-kebun.cjs");
const tap = require("./ketuk-peta.cjs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1152, height: 720 },
      hasTouch: true,
    });
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (fn) =>
        fn.name === "frame" ? ((window.draw = fn), 1) : raf(fn);
      let now = 1000;
      performance.now = () => now;
      window.tick = (n, gap) => {
        for (let i = 0; i < n; i++) draw((now += gap));
      };
      const play = AudioBufferSourceNode.prototype.start;
      window.rolls = [];
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (!this.loop && Math.abs(this.buffer.duration - 5) < 0.1)
          rolls.push(performance.now());
        return play.call(this, ...args);
      };
    });
    const advance = (n = 1, dt = 40) =>
      p.evaluate(([n, dt]) => tick(n, dt), [n, dt]);
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const action = async (name) => {
      assert.equal(await p.innerText("#use-farm"), name);
      await p.tap("#use-farm");
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await enter(p);
    await advance();
    await p.tap("#sky");
    await advance(16, 1000);
    assert.equal((await read()).hour, 7);
    await p.tap("#close");
    await advance(10, 1000);
    assert.equal(await p.innerText("#day"), "Hari 1 · 07:10");
    await tap(p, 445, 286);
    await advance(70);
    await action("Pancing");
    await advance();
    assert.ok(await p.isVisible("#fishing"));
    await p.keyboard.press("Escape");
    await advance(5);
    await p.keyboard.press("e");
    await advance();
    assert.ok(await p.isVisible("#fishing"));
    await p.keyboard.press("Escape");
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      for (let i = 15; i < 45; i++) s.plots[i] = i === 26 ? { block: "t" } : {};
      Object.assign(s, { day: 4, hour: 12 });
      localStorage.setItem(k, JSON.stringify(s));
    });
    await p.reload();
    await enter(p);
    await advance();
    await p.waitForFunction(() =>
      performance
        .getEntriesByType("resource")
        .some((r) => r.name.endsWith("/guntur.mp3")),
    );
    await tap(p, 75, 287);
    await advance(70);
    assert.match(await p.innerText("#sky"), /Badai/);
    assert.deepEqual(await p.evaluate(() => rolls.length), 1);
    await p.keyboard.press("e");
    await advance(8);
    assert.ok(await p.isVisible("#chopping"));
    await p.keyboard.press("Escape");
    await advance(5);
    await action("Tebang pohon");
    await advance(8);
    assert.ok(await p.isVisible("#chopping"));
    await p.keyboard.press("Escape");
    await advance();
    assert.equal((await read()).energy, 20);
    for (const w of [320, 360, 390, 768]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.tap("#sky");
      await p.getByText("Langit hari ini", { exact: true }).waitFor();
      await p.tap("#close");
    }
    assert.deepEqual(errors, []);
    console.log(
      "Cuaca lulus · jam dan jeda, guntur, prakiraan, E, tombol, kolam dan pohon.",
    );
  } finally {
    await browser.close();
  }
})();
