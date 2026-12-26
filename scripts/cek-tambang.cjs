// Test real touch and keyboard inputs on a fixed animation clock.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => {
        if (cb.name !== "frame") return raf(cb);
        window.drawGame = cb;
        return 1;
      };
      let ms = 1000;
      performance.now = () => ms;
      window.tick = (n = 1) => {
        for (let i = 0; i < n; i++) drawGame((ms += 40));
      };
    });
    const ticks = (n) => page.evaluate((n) => tick(n), n);
    const read = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const phase = () => page.locator("#mining").getAttribute("data-phase");
    const start = async () => {
      await page.tap("#use-site");
      await ticks(1);
      assert.equal(await phase(), "aim");
      assert.equal(await page.locator("#mining-name").textContent(), "Berlian");
    };
    await page.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await require("./masuk-kebun.cjs")(page);
    await page.tap("#seed");
    await page.tap("section button:first-of-type");
    const site = await page.evaluate(async () => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      const { makeRegion } = await import("./wilayah.js");
      s.floor = s.depth = 20;
      s.owned.beliung = 1;
      const map = makeRegion("mine", s);
      const n = map.nodes.find(
        (n) => n.item === "berlian" && map.open[n.cell - 1],
      );
      s.trip = { id: "mine", point: n.cell - 1 };
      localStorage.setItem(k, JSON.stringify(s));
      return "mine-20-" + n.cell;
    });
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await ticks(3);
    const initial = await read();
    await start();
    await page.keyboard.press("Escape");
    await page.locator("#mining").waitFor({ state: "hidden" });
    assert.deepEqual(await read(), initial);
    await start();
    await ticks(82);
    assert.equal(await phase(), "timeout");
    assert.equal((await read()).energy, initial.energy - 1);
    await ticks(38);
    await start();
    await page.tap("#strike");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    assert.equal(await phase(), "swing");
    await ticks(28);
    assert.equal(await phase(), "aim");
    await page.tap("#ore-view");
    await ticks(13);
    assert.equal(await phase(), "failed");
    const failed = await read();
    assert.equal(failed.energy, initial.energy - 2);
    assert.ok(!failed.takenSites?.[site] && !failed.samples[20]);
    await page.tap("#stop-mining");
    await page.setViewportSize({ width: 690, height: 320 });
    await ticks(3);
    await start();
    assert.ok(
      await page
        .locator("#mining")
        .evaluate((el) => el.scrollHeight <= el.clientHeight),
    );
    for (const action of [
      () => page.tap("#ore-view"),
      () => page.keyboard.press("e"),
      () => page.keyboard.press("Space"),
      () => page.tap("#strike"),
    ]) {
      await page.evaluate(() => {
        for (let i = 0; i < 50; i++) {
          tick();
          if (document.querySelector("#mining").dataset.aim === "perfect")
            return;
        }
        throw Error("Pusat sasaran tidak terjangkau");
      });
      await action();
      assert.equal(await phase(), "swing");
      await ticks(11);
      assert.ok(!(await read()).bag.Berlian);
      await ticks(17);
    }
    assert.equal(await phase(), "broken");
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await ticks(3);
    const saved = await read();
    assert.equal(saved.bag.Berlian.n, 2);
    assert.equal(saved.energy, initial.energy - 3);
    assert.equal(saved.samples[20], 1);
    assert.equal(saved.takenSites[site], true);
    assert.notEqual(
      await page.locator("#use-site").innerText(),
      "Gali Berlian",
    );
    assert.deepEqual(errors, []);
    console.log(
      "Tambang lulus · batal, waktu habis, meleset, percobaan ulang, sentuhan, papan ketik, hasil ganda dan simpanan.",
    );
  } finally {
    await browser.close();
  }
})();
