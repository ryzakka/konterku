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
    const phase = () => page.locator("#chopping").getAttribute("data-phase");
    const start = async () => {
      await page.tap("#use-site");
      await ticks(1);
      assert.equal(await phase(), "aim");
      assert.ok(
        await page
          .locator("#chopping")
          .evaluate(
            (el) =>
              el.scrollHeight <= el.clientHeight &&
              el.scrollWidth <= el.clientWidth,
          ),
      );
    };
    await page.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await require("./masuk-kebun.cjs")(page);
    await page.tap("#seed");
    await page.tap("section button:first-of-type");
    await page.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      s.day = 15;
      s.trip = { id: "forest", point: 1688 };
      s.plots[12] = { tilled: true, crop: "apel-merah", planted: 7 };
      localStorage.setItem(k, JSON.stringify(s));
    });
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await ticks(3);
    const initial = await read();
    await start();
    await page.keyboard.press("Escape");
    await page.locator("#chopping").waitFor({ state: "hidden" });
    assert.deepEqual(await read(), initial);
    await start();
    await ticks(81);
    assert.equal(await phase(), "timeout");
    await ticks(37);
    await start();
    await page.tap("#tree-view");
    await page.keyboard.press("Enter");
    await ticks(28);
    assert.equal(await phase(), "aim");
    await page.tap("#chop");
    await ticks(13);
    assert.equal(await phase(), "failed");
    await page.tap("#stop-chopping");
    const failed = await read();
    assert.equal(failed.energy, initial.energy - 2);
    assert.ok(!failed.takenSites?.["forest-0-1689"]);
    await page.setViewportSize({ width: 690, height: 320 });
    await ticks(3);
    await start();
    for (const action of [
      () => page.tap("#tree-view"),
      () => page.keyboard.press("e"),
      () => page.keyboard.press("Space"),
      () => page.tap("#chop"),
    ]) {
      await page.evaluate(() => {
        for (let i = 0; i < 50; i++) {
          tick();
          if (document.querySelector("#chopping").dataset.aim === "perfect")
            return;
        }
        throw Error("Tidak mencapai tengah zona");
      });
      await action();
      assert.equal(await phase(), "swing");
      await ticks(28);
      assert.equal((await read()).materials.Kayu, 0);
    }
    assert.equal(await phase(), "falling");
    await page.keyboard.press("Escape");
    await ticks(9);
    assert.equal(await phase(), "felled");
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await ticks(3);
    const saved = await read();
    assert.equal(saved.materials.Kayu, 10);
    assert.equal(saved.energy, initial.energy - 3);
    assert.equal(saved.takenSites["forest-0-1689"], true);
    assert.notEqual(
      await page.locator("#use-site").innerText(),
      "Tebang · Besar",
    );
    await page.setViewportSize({ width: 1152, height: 720 });
    await page.tap("#return-home");
    await ticks(3);
    await page.tap("#axe");
    const tapMap = require("./ketuk-peta.cjs");
    await tapMap(page, 231, 131);
    await ticks(35);
    await page.getByRole("button", { name: "Tebang", exact: true }).tap();
    await ticks(1);
    assert.equal(await phase(), "aim");
    await page.tap("#stop-chopping");
    assert.equal((await read()).plots[12].crop, "apel-merah");
    assert.deepEqual(errors, []);
    console.log(
      "Tebang lulus · sentuh, keyboard, batal, gagal, ulang, tumbang, simpan ulang dan konfirmasi pohon buah.",
    );
  } finally {
    await browser.close();
  }
})();
