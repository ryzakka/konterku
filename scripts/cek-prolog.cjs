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
    const tap = (s) => page.tap(s),
      key = (s) => page.keyboard.press(s);
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).tap();
    const room = async (x, y) => {
      const box = await page.locator(".house-scene canvas").boundingBox();
      await page.touchscreen.tap(
        box.x + (box.width * x) / 432,
        box.y + (box.height * y) / 232,
      );
      await ticks(65);
    };
    const reload = async () => {
      await page.reload();
      await tap("#resume");
      await page.waitForSelector("#axe", { state: "attached" });
      await ticks(5);
    };
    const fits = async () => {
      assert.ok(
        await page
          .locator("#cottage")
          .evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth &&
              el.scrollHeight <= el.clientHeight,
          ),
        JSON.stringify(page.viewportSize()),
      );
    };
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000");
    await tap("#new-game");
    await page.fill("#farmer-name", "Wening");
    await page.fill("#farm-name", "Delima");
    await tap("#create");
    await page.waitForSelector("#skip-intro");
    await ticks(7);
    const first = await page
      .locator(".house-scene canvas")
      .evaluate((c) => c.toDataURL());
    await ticks(15);
    assert.notEqual(
      first,
      await page.locator(".house-scene canvas").evaluate((c) => c.toDataURL()),
    );
    await tap("#story-next");
    assert.match(await page.innerText("#story-text"), /Wening/);
    await fits();
    await key("Space");
    await ticks(80);
    assert.equal((await read()).intro, 1);
    await key("Enter");
    await reload();
    assert.equal((await read()).intro, 2);
    assert.match(await page.innerText(".house-bar"), /Delima/);
    for (let i = 2; i < 6; i++) {
      await ticks(100);
      assert.equal((await read()).intro, i);
      for (const [width, height] of [
        [320, 568],
        [690, 320],
        [1024, 640],
      ]) {
        await page.setViewportSize({ width, height });
        await fits();
      }
      await tap("#story-next");
    }
    const morning = await read();
    assert.equal(morning.day, 1);
    assert.equal(morning.intro, undefined);
    assert.equal(morning.letter, "active");
    assert.equal(morning.atHome, true);
    await button("Jelajahi rumah");
    await reload();
    assert.ok(await page.isVisible("#house-tools"));
    await fits();
    await room(116, 64);
    assert.match(await page.innerText("#menu-panel"), /Cerah/);
    await tap("#close");
    await room(320, 62);
    await button("Pasang dapur");
    assert.match(await page.innerText("#menu-panel"), /Kurang/);
    await tap("#close");
    await room(386, 86);
    await button("Baju Merah muda");
    await tap("#create");
    assert.equal((await read()).profile.outfit, 5);
    await room(261, 154);
    await button("Hijau daun");
    assert.equal((await read()).rug, 1);
    await tap("#leave-house");
    await ticks(35);
    assert.equal((await read()).atHome, undefined);
    const map = require("./ketuk-peta.cjs");
    const step = async () => {
      await map(page, 179, 131);
      await ticks(60);
    };
    await step();
    await tap("#hoe");
    await step();
    await tap("#seed");
    await tap("section button:first-of-type");
    await step();
    assert.equal((await read()).letter, "active");
    await tap("#water");
    await step();
    assert.equal((await read()).letter, "ready");
    await tap("#menu");
    await button("Rumah");
    await ticks(75);
    await tap("#furniture");
    await button("Surat Kakek");
    await ticks(45);
    await button("Ambil 3 benih tomat");
    await tap("#close");
    await reload();
    assert.equal((await read()).stock.tomato, morning.stock.tomato + 3);
    await room(188, 65);
    assert.match(await page.innerText("#menu-panel"), /sudah diterima/);
    await tap("#close");
    await room(43, 95);
    await button("Tidur sampai besok");
    await ticks(60);
    assert.equal((await read()).day, 2);
    await key("Escape");
    await ticks(5);
    await key("e");
    await ticks(5);
    assert.equal((await read()).atHome, true);
    await key("Escape");
    await reload();
    assert.ok(!(await page.isVisible("#cottage")));
    assert.equal((await read()).day, 2);
    // An old slot has neither a story cursor nor a quest. The desk still works.
    await page.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      delete s.letter;
      delete s.rug;
      Object.assign(s, {
        day: 23,
        home: 2,
        gold: 55,
        materials: { Kayu: 4, Batu: 6, Serat: 0 },
        bag: { Telur: { n: 1, price: 10 } },
      });
      localStorage.setItem(key, JSON.stringify(s));
    });
    await reload();
    assert.ok(!(await page.isVisible("#cottage")));
    await tap("#menu");
    await button("Rumah");
    await ticks(75);
    await page.setViewportSize({ width: 360, height: 740 });
    await fits();
    await room(186, 65);
    assert.equal((await read()).letter, "active");
    await tap("#close");
    await room(115, 64);
    assert.match(await page.innerText("#menu-panel"), /Salju/);
    await tap("#close");
    await room(324, 68);
    await button("Pasang dapur");
    const equipped = await read();
    assert.equal(equipped.gold, 0);
    assert.equal(equipped.owned.dapur, 23);
    assert.equal(equipped.materials.Kayu + equipped.materials.Batu, 0);
    await button("Kembali ke dapur");
    await button("Telur rebus");
    assert.equal((await read()).bag["Telur rebus"].n, 1);
    assert.ok(!(await read()).bag.Telur);
    await tap("#close");
    await page.keyboard.press("ArrowLeft");
    await ticks(8);
    await key("e");
    await ticks(10);
    assert.equal(await page.innerText("#window-title"), "Dapur");
    await tap("#close");
    await key("Escape");
    await tap("#travel");
    await button("Nara");
    await ticks(160);
    assert.match(await page.innerText("#menu-panel"), /Benih wortelnya/);
    await button("Mengobrol +1 ♥");
    assert.equal((await read()).friends[1].points, 1);
    assert.deepEqual(errors, []);
    console.log(
      "Prolog, muat ulang, perabot, tugas wortel, hadiah dan tidur lulus.",
    );
  } finally {
    await browser.close();
  }
})();
