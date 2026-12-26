const tapMap = require("./ketuk-peta.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 720 },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6000);
    const tap = (id) => page.locator(id).tap();
    const read = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const point = (x, y) => tapMap(page, x, y);
    async function clear(tool, x, y, expected) {
      await tap("#" + tool);
      await point(x, y);
      await page.locator("output").filter({ hasText: expected }).waitFor();
    }
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(page);
    const initial = await read();
    await clear("axe", 101, 261, "Gunakan Palu");
    assert.deepEqual(await read(), initial);
    await clear("hammer", 101, 261, "+1 Batu");
    await clear("axe", 127, 261, "+1 Kayu");
    await point(75, 287);
    await page.waitForFunction(() => {
      const ui = document.querySelector('#chopping[open][data-aim="hit"]');
      if (!ui) return false;
      ui.querySelector("#chop").click();
      return true;
    });
    await page.locator("#chopping").waitFor({ state: "hidden" });
    assert.equal((await read()).plots[26].block, undefined);
    await clear("cut", 49, 261, "+1 Serat");
    await clear("cut", 179, 261, "+1 Serat");
    await clear("hammer", 231, 261, "+1 Batu");
    assert.deepEqual((await read()).materials, { Kayu: 4, Batu: 2, Serat: 2 });
    await tap("#bag");
    await page.getByRole("button", { name: "Kebunku", exact: true }).tap();
    await page.getByText("Buat irigasi", { exact: false }).tap();
    await clear("hoe", 101, 261, "siap ditanami");
    await tap("#seed");
    await tap("section button:first-of-type");
    await point(101, 261);
    await page
      .locator("output")
      .filter({ hasText: "sudah tersiram" })
      .waitFor();
    await tap("#day");
    await tap("section button");
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    const s = await read();
    assert.equal(s.plots[17].age, 1);
    assert.equal(s.plots[17].wet, true);
    assert.equal(s.irrigation, true);
    assert.deepEqual(s.materials, { Kayu: 0, Batu: 0, Serat: 0 });
    await page.evaluate(() => {
      const key = "kenanga.farm.v1",
        old = JSON.parse(localStorage.getItem(key));
      old.plots = old.plots.slice(0, 15);
      delete old.irrigation;
      delete old.materials;
      localStorage.setItem(key, JSON.stringify(old));
    });
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await clear("hammer", 101, 261, "+1 Batu");
    const migrated = await read();
    assert.equal(
      migrated.plots.length,
      (await import("../lahan.js")).plotCount,
    );
    assert.deepEqual(migrated.plots.slice(0, 15), s.plots.slice(0, 15));
    await page.setViewportSize({ width: 390, height: 844 });
    await tap("#menu");
    await page.getByText("Lahan depan rumah", { exact: true }).tap();
    await page.waitForTimeout(1300);
    await clear("cut", 127, 287, "+1 Serat");
    const before = await read();
    await tap("#menu");
    await page.getByText("Kebun apel", { exact: true }).tap();
    // Tunggu hingga kamera mengikuti petani ke seberang jembatan.
    await page.waitForFunction(
      () =>
        document.querySelector("#world").getContext("2d").getTransform().e >=
        308,
    );
    await point(-204, 90);
    await page.locator("output").filter({ hasText: "Apel segar" }).waitFor();
    const after = await read();
    assert.equal(after.energy, Math.min(20, before.energy + 4));
    assert.equal(after.appleDay, after.day);
    await point(-204, 90);
    await page
      .locator("output")
      .filter({ hasText: "Apel matang lagi besok" })
      .waitFor();
    assert.equal((await read()).energy, after.energy);
    // Travel via the overview on a phone and work a tile beyond the old yard.
    await tap("#menu");
    await page.getByText("Peta lahan", { exact: true }).tap();
    const map = await page.locator("#atlas").boundingBox();
    assert.ok(Math.abs(map.width / map.height - 1550 / 1300) < 0.01);
    await page.touchscreen.tap(
      map.x + (map.width * (569 + 321)) / 1550,
      map.y + (map.height * (625 + 115)) / 1300,
    );
    await page.waitForFunction(
      () => {
        const { e, f } = document
          .querySelector("#world")
          .getContext("2d")
          .getTransform();
        return e < -400 && f < -255;
      },
      null,
      { timeout: 15000 },
    );
    const { fieldIndex } = await import("../lahan.js");
    const far = fieldIndex(621, 625);
    assert.equal((await read()).plots[far].block, "r");
    await clear("hammer", 621, 625, "+1 Batu");
    await clear("hoe", 621, 625, "siap ditanami");
    await tap("#seed");
    await tap("section button:first-of-type");
    await point(621, 625);
    await page.locator("output").filter({ hasText: "ditanam" }).waitFor();
    await clear("water", 621, 625, "Tersiram");
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    const grown = (await read()).plots[far];
    assert.equal(grown.crop, "carrot");
    assert.ok(grown.tilled && grown.wet && !grown.block);
    assert.deepEqual(errors, []);
    console.log(
      "Pembersihan, bahan, irigasi, tanam, migrasi, kebun apel dan sentuhan lulus.",
    );
  } finally {
    await browser.close();
  }
})();
