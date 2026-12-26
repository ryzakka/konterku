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
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(page);
    const tap = (s) => page.locator(s).tap();
    const step = async (x, y, result) => {
      await tapMap(page, x, y);
      await page.locator("output").filter({ hasText: result }).waitFor();
    };
    const sleep = async () => {
      await tap("#day");
      await tap("section button");
    };
    await step(179, 131, "+1 Serat");
    await tap("#hoe");
    await step(179, 131, "siap ditanami");
    await tap("#seed");
    await tap("section button:first-of-type");
    await step(179, 131, "ditanam");
    await tap("#water");
    await step(179, 131, "Tersiram");
    await sleep();
    await step(179, 131, "Tersiram");
    await sleep();
    await tap("#cut");
    await step(179, 131, "Wortel");
    await tap("#menu");
    await page.getByText("Ke kandang", { exact: true }).tap();
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).tap();
    await button("Beli peternakan · 80 koin");
    await button("Beli sekarang");
    await button("Beli hewan");
    await button("Pilih Ayam");
    await button("Beli Ayam");
    await button("Slot 1 · Ayam");
    await button("Rawat · 1 tenaga");
    await tap("#close");
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await tap("#menu");
    await button("Ke kolam");
    await page.waitForTimeout(1500);
    await tap("#rod");
    await tapMap(page, 445, 286);
    await require("./tarik.cjs")(page);
    await page.locator("output").filter({ hasText: "Ikan nila" }).waitFor();
    await tap("#bag");
    await page.getByRole("button", { name: "Pasar", exact: true }).tap();
    await page.getByRole("button", { name: /^Jual semua/ }).tap();
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    assert.equal(await page.innerText("#money span"), "85");
    assert.match(await page.innerText("#day span"), /Hari 3/);
    await page.setViewportSize({ width: 390, height: 844 });
    await tap("#menu");
    await tap("section button:nth-of-type(2)");
    await button("Slot 1 · Ayam");
    await page.getByText(/Sudah dirawat/).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Siklus kebun, ternak, kolam, pasar, simpanan dan kontrol sentuh lulus.",
    );
  } finally {
    await browser.close();
  }
})();
