const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const enter = require("./masuk-kebun.cjs");
const tap = require("./ketuk-peta.cjs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const desktop = { width: 1152, height: 720 };
    const p = await browser.newPage({ viewport: desktop, hasTouch: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6000);
    await p.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (fn) =>
        fn.name === "frame" ? ((window.draw = fn), 1) : raf(fn);
      let now = 1000;
      performance.now = () => now;
      window.tick = (n) => {
        for (let i = 0; i < n; i++) draw((now += 40));
      };
    });
    const step = (n = 1) => p.evaluate((n) => tick(n), n);
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const click = (name) => p.getByRole("button", { name, exact: true }).tap();
    const press = () => p.keyboard.press("e");
    const reload = async () => {
      await p.reload();
      await enter(p);
      await step();
    };
    const checkSize = async (width, height) => {
      await p.setViewportSize({ width, height });
      await step();
      const box = await p.locator(".task-card").boundingBox();
      assert.ok(
        box.x >= 0 &&
          box.x + box.width <= width &&
          box.y >= 0 &&
          box.y + box.height <= height,
        JSON.stringify(box),
      );
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await enter(p);
    await step();
    await tap(p, 179, 131);
    await step(50);
    await press();
    await step(34);
    const before = await read();
    assert.ok(before.plots[10].tilled);
    await press();
    await step(10);
    await p.keyboard.press("Escape");
    assert.deepEqual(await read(), before);
    await press();
    await step(8);
    await checkSize(320, 690);
    await checkSize(640, 320);
    await step(13);
    assert.equal(await p.getAttribute("#rawat", "data-aim"), "hit");
    await p.tap("#task-scene");
    await step(8);
    await p.tap("#task-act");
    await p.setViewportSize(desktop);
    await step();
    await p.tap("#use-farm");
    await step(10);
    await p.keyboard.down("e");
    await step(41);
    await p.keyboard.up("e");
    await step(9);
    await press();
    await reload();
    const after = await read();
    assert.equal(after.energy, before.energy - 2);
    assert.equal(after.stock[before.seed], before.stock[before.seed] - 1);
    assert.ok(
      after.plots[10].sownWell &&
        after.plots[10].wateredWell &&
        after.plots[10].wet,
    );
    // A separate basket for the market, with no stove installed.
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      s.bag.Jagung = { n: 5, price: 32 };
      localStorage.setItem(key, JSON.stringify(s));
    });
    await reload();
    await p.setViewportSize({ width: 360, height: 740 });
    await p.tap("#money");
    await click("Pilih jumlah Jagung");
    await p.tap("#more");
    assert.match(await p.innerText("#remain"), /3 di tas/);
    await click("Jual 2 · +64 koin");
    const sale = await read();
    assert.equal(sale.bag.Jagung.n, 3);
    assert.equal(sale.gold, after.gold + 64);
    await click("Kembali ke pasar");
    await click("Masak sendiri");
    await click("Masak Jagung bakar");
    await checkSize(568, 320);
    await checkSize(320, 640);
    await p.tap("#task-act");
    await step(8);
    await p.tap(".task-close");
    assert.deepEqual(await read(), sale);
    await p.tap("#money");
    await click("Masak sendiri");
    await click("Masak Jagung bakar");
    await p.tap("#task-act");
    await step(2);
    await p.tap("#task-act");
    await step(9);
    await press();
    const meal = await read();
    assert.equal(meal.bag["Jagung bakar"].n, 1);
    assert.equal(meal.gold, sale.gold - 5);
    await p.tap("#money");
    await click("Pesanan warga");
    await click("Kirim Jagung bakar");
    await click("Kirim · +75 koin");
    await reload();
    assert.equal((await read()).gold, meal.gold + 75);
    await p.tap("#money");
    await click("Pesanan warga");
    assert.ok(
      await p
        .getByRole("button", { name: "Terkirim Jagung bakar" })
        .isDisabled(),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Perawatan, simpanan, sentuh, batal, jual sebagian, dapur dan pesanan lulus.",
    );
  } finally {
    await browser.close();
  }
})();
