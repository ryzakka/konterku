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
    const phase = () => page.locator("#fishing").getAttribute("data-phase");
    const hit = (name) => page.getByRole("button", { name, exact: true }).tap();
    const zone = () =>
      page.evaluate(() => {
        for (let i = 0; i < 100; i++) {
          tick();
          const a = document
            .querySelector(".green-zone")
            .getBoundingClientRect();
          const b = document.querySelector(".needle").getBoundingClientRect();
          if (
            document.querySelector("#fishing").dataset.phase === "moving" &&
            Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < a.width / 4
          )
            return true;
        }
        return false;
      });
    const again = async (name) => {
      await page.tap("#use-site");
      await hit(name);
      await ticks(1);
    };
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(page);
    await ticks(2);
    await page.tap("#explore");
    await hit("Hutan Kenanga");
    await ticks(4);
    const pt = await page.evaluate(() => {
      const c = document.querySelector("#landscape"),
        m = c.getContext("2d").getTransform();
      return [
        ((852 + m.e) * c.clientWidth) / c.width,
        ((462 + m.f) * c.clientHeight) / c.height,
      ];
    });
    await page.touchscreen.tap(...pt);
    await ticks(65);
    await hit("Gurami");
    const initial = await read();
    await page.keyboard.press("Space");
    assert.equal(await phase(), "waiting");
    await page.keyboard.press("Escape");
    assert.deepEqual(await read(), initial);
    await again("Koi emas");
    await ticks(170);
    assert.equal(await phase(), "timeout");
    assert.equal((await read()).energy, initial.energy - 1);
    await ticks(30);
    await again("Koi emas");
    assert.ok(await zone());
    await page.tap("#pull");
    assert.equal(await phase(), "hit");
    await page.keyboard.press("Enter");
    assert.equal(await phase(), "hit");
    await ticks(12);
    await page.touchscreen.tap(100, 150);
    assert.equal(await phase(), "miss");
    const miss = await read();
    assert.equal(miss.fish, undefined);
    assert.equal(miss.energy, initial.energy - 2);
    await ticks(30);
    await again("Koi emas");
    for (let i = 0; i < 3; i++) {
      if (i === 1) await page.setViewportSize({ width: 740, height: 360 });
      assert.ok(await zone());
      const r = await page.locator(".reel-board").boundingBox(),
        v = page.viewportSize();
      assert.ok(
        r.x >= 0 &&
          r.x + r.width <= v.width &&
          r.y >= 0 &&
          r.y + r.height <= v.height,
      );
      if (i === 0) await page.tap("#pull");
      else await page.keyboard.press(i === 1 ? "e" : "Enter");
      assert.equal(await phase(), i < 2 ? "hit" : "caught");
    }
    await page.keyboard.press("Space");
    const got = await read();
    assert.equal(got.energy, initial.energy - 3);
    assert.equal(got.hour, initial.hour + 1.5);
    assert.equal(got.fish, got.day);
    assert.equal(got.bag["Koi emas"].n, 1);
    await ticks(32);
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await ticks(2);
    assert.equal((await read()).bag["Koi emas"].n, 1);
    assert.deepEqual(errors, []);
    console.log(
      "Pancing lulus · batal, waktu habis, meleset, 3 tarikan, sentuhan, keyboard, rotasi layar dan simpan ulang.",
    );
  } finally {
    await browser.close();
  }
})();
