const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const tapMap = require("./ketuk-peta.cjs");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const p = await browser.newPage({
    viewport: { width: 1344, height: 840 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    if (!errors.length) console.log(e.stack);
    errors.push(e.message);
  });
  p.setDefaultTimeout(12000);
  const tap = (q) => p.tap(q),
    hit = (name) => p.getByRole("button", { name, exact: true }).tap();
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
  const shot = async (name) => {
    await p.waitForTimeout(320);
    if (process.env.PREVIEW_DIR)
      await p.screenshot({
        path: path.join(process.env.PREVIEW_DIR, "kampung-" + name + ".png"),
      });
  };
  async function door(name) {
    await tap("#v-map");
    await hit(name);
    await p.locator("body.indoors output").filter({ hasText: name }).waitFor();
  }
  const leave = () => tap("#v-out");
  const room = () => p.waitForSelector("body.indoors");
  try {
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    await p.evaluate(() => document.fonts.ready);
    await tap("#travel");
    await shot("alun-alun");
    await tap("#v-map");
    await shot("peta");
    await tap("#close");
    await tapMap(p, 181, 94);
    await room();
    await tap("#v-act");
    await hit("Temui Nara");
    await p.waitForSelector(".talk");
    assert.ok(
      await p
        .locator(".words")
        .innerText()
        .then((t) => t.includes("Menata lapak")),
    );
    await tap("#close");
    await tap("#v-wait");
    await p.waitForTimeout(1400);
    await door("Toko Benih");
    await shot("toko");
    await tapMap(p, 210, 133);
    await p.waitForSelector(".market");
    await tap("#close");
    await tap("#v-plan");
    await shot("warga");
    await hit("Jadwal Lila");
    await shot("jadwal");
    await hit("Temui Lila");
    await p.waitForSelector(".talk");
    await shot("obrolan");
    await hit("Mengobrol +1 ♥");
    assert.equal((await read()).friends[3].points, 1);
    await tap("#close");
    await leave();
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      Object.assign(s, { energy: 5, hour: 9 });
      s.bag["Bijih besi"] = { n: 3, price: 12 };
      s.bag["Batu bara"] = { n: 1, price: 8 };
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#travel");
    await door("Klinik Lila");
    await shot("klinik");
    await tap("#v-act");
    await hit("Berobat · 15 koin");
    assert.equal((await read()).energy, 20);
    assert.equal((await read()).gold, 105);
    await leave();
    await door("Pandai Besi");
    await shot("besi");
    await tap("#v-act");
    await hit("Batangan besi");
    const forged = await read();
    assert.equal(forged.gold, 100);
    assert.equal(forged.bag["Batangan besi"].n, 1);
    assert.ok(!forged.owned.tungku);
    await leave();
    await door("Bengkel Rafi");
    await shot("bengkel");
    await leave();
    await door("Toko Ternak");
    await shot("ternak");
    await leave();
    await door("Kedai Sari");
    await shot("kedai");
    await tap("#v-act");
    await hit("Telur rebus");
    assert.equal((await read()).bag["Telur rebus"].n, 1);
    await leave();
    await p.setViewportSize({ width: 390, height: 844 });
    await tap("#v-map");
    await shot("peta-hp");
    await tap("#close");
    await tap("#v-plan");
    await hit("Jadwal Sari");
    await shot("jadwal-hp");
    await tap("#close");
    await tap("#travel");
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      s.hour = 19;
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#travel");
    await tap("#find-1");
    await p.waitForSelector(".talk");
    await tap("#close");
    await shot("rumah-hp");
    await p.setViewportSize({ width: 1344, height: 840 });
    await shot("rumah");
    await tapMap(p, 210, 246);
    await p.waitForSelector("body:not(.indoors)");
    await shot("senja");
    await tap("#travel");
    await p.waitForSelector("#bag");
    assert.deepEqual(errors, []);
    console.log(
      "Desa lulus · peta, jam buka, jadwal, layanan, hadiah pertemanan, rumah dan ponsel.",
    );
  } catch (e) {
    await p.screenshot({ path: "/tmp/desa-error.png" });
    throw e;
  } finally {
    await browser.close();
  }
})();
