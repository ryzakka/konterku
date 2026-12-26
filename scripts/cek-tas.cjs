const tapMap = require("./ketuk-peta.cjs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1200, height: 720 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = (s) => p.locator(s).tap();
    const action = (name) =>
      p.locator("#pack").getByRole("button", { name, exact: true }).tap();
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    // Resume a legacy garden with two mature corn plants.
    await tap("#seed");
    await tap("section button:first-of-type");
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        state = JSON.parse(localStorage.getItem(key));
      state.plots = Array.from({ length: 15 }, (_, i) =>
        i < 2 ? { crop: "corn", age: 3, days: 3, tilled: true } : {},
      );
      localStorage.setItem(key, JSON.stringify(state));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    for (const [x, y, result] of [
      [186, 79, "Jagung"],
      [212, 79, "Jagung"],
      [49, 261, "Serat"],
    ]) {
      if (x === 49) {
        await tap("#menu");
        await p.getByText("Lahan depan rumah", { exact: true }).tap();
        await p.waitForTimeout(1700);
      }
      if (x === 212) await tap("#cut");
      await tapMap(p, x, y);
      // The proximity hint can already name the next corn plant before the
      // farmer reaches it. Wait for each harvest before opening the menu.
      if (result === "Jagung")
        await p.waitForFunction(
          (n) =>
            JSON.parse(localStorage.getItem("kenanga.farm.v1")).bag.Jagung
              ?.n === n,
          x === 186 ? 1 : 2,
        );
      await p.locator("output").filter({ hasText: result }).waitFor();
    }
    await p.keyboard.press("i");
    await action("Jagung × 2");
    await action("Simpan 1");
    await action("Serat × 1");
    await action("Simpan 1");
    await action("Benih Wortel × 6");
    await action("Simpan semua");
    const before = await read();
    assert.equal(before.stock.carrot, 0);
    assert.equal(before.bag.Jagung.n, 1);
    assert.equal(before.materials.Serat, 0);
    assert.equal(before.chest.grass.n, 1);
    assert.equal(before.chest["seed-carrot"].n, 6);
    assert.equal(before.chest.corn.n, 1);
    await action("Pasar");
    await p.getByText(/Jual semua/).tap();
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    assert.deepEqual((await read()).chest, before.chest);
    assert.deepEqual((await read()).bag, {});
    assert.equal((await read()).gold, before.gold + 32);
    await tap("#bag");
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [1280, 800],
    ]) {
      await p.setViewportSize({ width, height });
      for (const mode of ["bag", "chest"]) {
        await tap("[data-mode=" + mode + "]");
        assert.equal(
          await p
            .locator("#pack")
            .evaluate(
              (el) =>
                el.scrollWidth === el.clientWidth &&
                el.scrollHeight === el.clientHeight,
            ),
          true,
          "ukuran " + width + " " + mode,
        );
      }
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await action("Benih Wortel × 6");
    await action("Ambil 1");
    await action("Ambil semua");
    await action("Jagung × 1");
    await action("Ambil 1");
    await action("Serat × 1");
    await action("Ambil 1");
    const after = await read();
    assert.deepEqual(after.chest, {});
    assert.equal(after.stock.carrot, 6);
    assert.equal(after.materials.Serat, 1);
    assert.deepEqual(after.bag.Jagung, { n: 1, price: 32 });
    await tap("[data-mode=bag]");
    await action("Benih Tomat × 2");
    await action("Pakai");
    assert.equal((await read()).seed, "tomato");
    await tap("#bag");
    await action("Kapak");
    await action("Pakai");
    assert.equal(await p.getAttribute("#axe", "aria-pressed"), "true");
    await tap("#bag");
    await p.keyboard.press("Escape");
    await p.locator("#pack").waitFor({ state: "hidden" });
    assert.deepEqual(errors, []);
    console.log(
      "Tas, peti, penjualan, muat ulang, alat, benih dan ukuran layar lulus.",
    );
  } finally {
    await browser.close();
  }
})();
