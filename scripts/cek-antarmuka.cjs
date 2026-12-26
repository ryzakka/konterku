const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await b.newPage({
      viewport: { width: 1280, height: 800 },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(page);
    const tap = (id) => page.tap(id);
    const close = () => tap("#close");
    const set = (width, height) => page.setViewportSize({ width, height });
    const shot = async (name) => {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const fits = await page.evaluate(() => {
        const modal = document.querySelector("dialog[open]");
        if (modal)
          return (
            modal.scrollWidth === modal.clientWidth &&
            modal.scrollHeight === modal.clientHeight
          );
        const bounds = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const intersects = (a, b) =>
          a.right > b.left &&
          a.left < b.right &&
          a.bottom > b.top &&
          a.top < b.bottom;
        const top = ["header", ".links", "aside"].map(bounds);
        return (
          bounds("footer").x >= 0 &&
          top.every((a, i) => top.slice(i + 1).every((b) => !intersects(a, b)))
        );
      });
      assert.ok(fits, name + " tidak muat di layar");
      if (process.env.PREVIEW_DIR)
        await page.screenshot({
          path: path.join(process.env.PREVIEW_DIR, "ui-" + name + ".png"),
        });
    };
    await tap("#day");
    await shot("istirahat");
    await close();
    await tap("#seed");
    await shot("benih");
    await tap("section button:first-of-type");
    await page.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      Object.assign(s, {
        energy: 14,
        gold: 348,
        day: 3,
        hour: 10.5,
        materials: { Kayu: 9, Batu: 5, Serat: 8 },
        bag: {
          Wortel: { n: 6, price: 18 },
          Tomat: { n: 3, price: 50 },
          Telur: { n: 2, price: 10 },
          "Ikan nila": { n: 1, price: 22 },
        },
      });
      s.friends[1].points = 4;
      s.friends[0].points = 6;
      s.friends[2].points = 2;
      localStorage.setItem(k, JSON.stringify(s));
    });
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await page.evaluate(() => document.fonts.ready);
    await shot("kebun");
    await tap("#money");
    await shot("pasar");
    await close();
    await tap("#build");
    await shot("bengkel");
    await close();
    await tap("#calendar");
    await shot("kalender");
    await close();
    await tap("#menu");
    await shot("menu");
    await close();
    await tap("#bag");
    await shot("tas");
    await page.getByText("Warga", { exact: true }).tap();
    await shot("warga");
    await close();
    await tap("#travel");
    await shot("desa");
    for (const name of ["Rafi", "Bima"]) {
      await page.getByRole("button", { name, exact: true }).tap();
      await page.waitForSelector("#close", { timeout: 12000 });
      await shot(name.toLowerCase());
      await close();
    }
    await tap("#villagers button:nth-child(2)");
    await page.waitForSelector("#close", { timeout: 12000 });
    await shot("nara");
    assert.equal(await page.locator(".words .full").count(), 4);
    await set(390, 844);
    await shot("nara-hp");
    await close();
    await tap("#travel");
    await shot("kebun-hp");
    await tap("#money");
    await shot("pasar-hp");
    await close();
    await set(844, 390);
    await shot("datar");
    await tap("#money");
    await page.getByRole("button", { name: /Beli benih Jagung/ }).tap();
    assert.equal(await page.innerText("#money span"), "340");
    assert.equal(await page.getAttribute("#seed", "aria-pressed"), "true");
    assert.deepEqual(errors, []);
    console.log(
      "Antarmuka, potret warga, indikator pertemanan dan pembelian benih lulus.",
    );
  } finally {
    await b.close();
  }
})();
