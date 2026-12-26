// Jalankan terhadap hasil build lokal dengan Playwright dan Chromium.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function check(browser) {
  const page = await browser.newPage({
    viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true, reducedMotion:"reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const tap = selector => page.locator(selector).tap();
  const saves = () => page.evaluate(() => Object.entries(localStorage).sort());
  const home = async () => {
    await tap("#pause");
    await tap("#return-title");
  };
  await page.goto("http://127.0.0.1:3000/klasik.html", { waitUntil:"domcontentloaded" });

  for (const [slot, hero] of [[1,"alya"], [2,"arga"]]) {
    await tap("#open-saves");
    await tap('[data-slot="' + slot + '"]');
    await tap('[data-character="' + hero + '"]');
    await tap("#start");
    await home();
  }
  const before = await saves();
  assert.equal(before.filter(([key]) => key.startsWith("konterku.shift.")).length, 2);

  for (let i = 0; i < 4; i++) await tap("#game-version");
  assert.equal(await page.isVisible("#trial-menu"), false);
  await tap("#game-version");
  await page.selectOption("#trial-place", "mall-bioskop");
  await page.fill("#trial-day", "7");
  await page.fill("#trial-time", "19:00");
  await tap("#trial-start");
  assert.deepEqual(await page.evaluate(() => [scene.id, gameClock.day, activeSaveSlot]), ["mall-bioskop", 7, null]);

  for (const [scenario, speaker] of [["closed","rafi"], ["flowers","nara"]]) {
    await tap("#pause");
    await tap("#change-trial");
    await page.selectOption("#trial-scene", scenario);
    await tap("#trial-start");
    assert.equal(await page.evaluate(() => cinematic.resident), speaker);
    await tap("#cinematic-next");
    assert.equal(await page.locator("#cinematic-answers button").count(), 3);
    await tap("#cinematic-answers button:first-child");
    await tap("#cinematic-next");
  }
  await page.evaluate(() => sleepUntilMorning());
  await home();
  assert.deepEqual(await saves(), before);
  await page.reload({ waitUntil:"domcontentloaded" });
  await tap("#open-saves");
  await tap('[data-slot="1"]');
  await tap("#pause");
  assert.equal(await page.isVisible("#change-trial"), false);
  assert.deepEqual(await page.evaluate(() => [player.character, gameClock.day, activeSaveSlot]), ["alya", 1, 1]);
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH });
  try {
    await check(browser);
    console.log("Uji coba terpisah dari kedua slot.");
  } finally {
    await browser.close();
  }
})();
