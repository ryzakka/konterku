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
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.stack));
    p.setDefaultTimeout(9000);
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const reload = async () => {
      await p.reload();
      await enter(p);
    };
    const hit = (name) => p.getByRole("button", { name, exact: true }).tap();
    const close = () => p.tap("#close");
    const shot = async (id) => {
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/profil-" + id + ".png",
        });
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await enter(p);
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      delete s.skills;
      delete s.ranks;
      s.materials.Kayu = 3;
      s.materials.Batu = 2;
      localStorage.setItem(key, JSON.stringify(s));
    });
    await reload();
    assert.match(await p.innerText("#xp"), /Lv. 1/);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [667, 375],
      [1152, 720],
    ]) {
      await p.setViewportSize({ width, height });
      await shot("hud-" + width);
      await p.tap("#xp");
      await shot("petani-" + width);
      assert.equal(await p.locator(".skill-row").count(), 5);
      const check = async () =>
        assert.ok(
          await p
            .locator("#menu-panel")
            .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          "lebar " + width,
        );
      await check();
      await hit("Upgrade alat");
      await check();
      await shot("alat-" + width);
      await hit("Penyiram");
      await check();
      if (width === 1152) {
        await hit("Tempa Tembaga");
        assert.equal((await read()).gold, 65);
        await hit("Penyiram");
        assert.ok(
          await p.getByRole("button", { name: "Belum cukup" }).isDisabled(),
        );
      }
      await close();
    }
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      s.skills = { farm: 24 };
      s.plots[10] = {
        tilled: true,
        crop: "corn",
        age: 3,
        days: 3,
        sownWell: true,
        wateredWell: true,
      };
      for (let i = 5; i <= 7; i++)
        s.plots[i] = { tilled: true, crop: "carrot", days: 2, age: 0 };
      localStorage.setItem(key, JSON.stringify(s));
    });
    await reload();
    assert.equal(await p.getAttribute("#water", "data-rank"), "1");
    await tap(p, 179, 131);
    await p.waitForSelector("#exp-notice.level-event");
    assert.match(await p.innerText("#exp-notice"), /Lv. 2/);
    assert.deepEqual((await read()).bag.Jagung.stars, [2, 0, 0]);
    await p.tap("#water");
    await tap(p, 205, 105);
    await p.waitForFunction(
      () => JSON.parse(localStorage.getItem("kenanga.farm.v1")).plots[6].wet,
    );
    const result = await read();
    assert.ok(result.plots.slice(5, 8).every((a) => a.wet));
    assert.equal(result.skills.farm, 45);
    await p.tap("#bag");
    await hit("Jagung × 2");
    await hit("Simpan 1");
    assert.deepEqual((await read()).chest.corn.stars, [1, 0, 0]);
    await reload();
    await p.keyboard.press("p");
    assert.match(await p.innerText(".skill-list"), /15 \/ 45/);
    await close();
    await p.tap("#money");
    await hit("Jual semua +40");
    assert.equal((await read()).gold, 105);
    assert.deepEqual((await read()).chest.corn.stars, [1, 0, 0]);
    assert.deepEqual(errors, []);
    console.log(
      "Profil, ukuran layar, tempa, bonus alat, naik level, mutu, peti, jual dan muat ulang lulus.",
    );
  } finally {
    await browser.close();
  }
})();
