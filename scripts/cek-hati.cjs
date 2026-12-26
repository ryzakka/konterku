const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const enter = require("./masuk-kebun.cjs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.stack));
    p.setDefaultTimeout(18000);
    const hit = (name) => p.getByRole("button", { name, exact: true }).tap();
    const shot = async (id) => {
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/hati-" + id + ".png",
        });
    };
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const close = () => p.tap("#close");
    const load = async () => {
      await p.reload();
      await enter(p);
    };
    const see = async () => {
      await p.tap("#travel");
      await p.tap("#find-0");
      await hit("Cerita & hati");
    };
    const complete = async (first, last) => {
      await hit(first);
      await hit("Lanjut");
      await hit(last);
    };
    const rest = async () => {
      await p.tap("#day");
      await hit("Tidur sampai besok");
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await enter(p);
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      s.day = 12;
      s.hour = 8;
      s.friends[0].points = 1;
      s.gold = 360;
      s.bag = { Jagung: { n: 1, price: 32 } };
      localStorage.setItem(k, JSON.stringify(s));
    });
    await load();
    await p.tap("#calendar");
    await shot("tanggal");
    await hit("Relasi warga");
    await shot("warga");
    await hit("Temui Rafi");
    await hit("Beri Jagung +4 ♥ (1 di tas)");
    await hit("Cerita & hati");
    await hit("Rayakan ulang tahun");
    await close();
    assert.equal((await read()).friends[0].wish, undefined);
    await seeFromVillage();
    await complete("Rayakan ulang tahun", "Tiup lilin bersama");
    assert.equal((await read()).friends[0].points, 6);
    await hit("Cerita · Ukiran di bangku tua");
    await hit("Lanjut");
    for (const [width, height] of [
      [320, 568],
      [667, 375],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await shot("cerita-" + width);
      assert.ok(
        await p
          .locator("#menu-panel")
          .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
      );
    }
    await hit("Ukir sehelai daun");
    await complete("Ungkapkan perasaan", "Mulai berpacaran");
    await hit("Ajak kencan");
    await complete("Kebun bunga", "Selesaikan kencan");
    await complete("Cerita · Kenangan kita", "Simpan kenangan");
    assert.equal(
      await p.getByRole("button", { name: "Ajak kencan" }).count(),
      0,
    );
    await load();
    assert.equal((await read()).bond.dates, 1);
    await rest();
    await see();
    await hit("Ajak kencan");
    await complete("Dermaga senja", "Selesaikan kencan");
    await hit("Lamar Rafi");
    await hit("Beli Cincin kecubung · 360");
    await hit("Lamar dengan Cincin kecubung");
    await close();
    assert.equal((await read()).bag["Cincin kecubung"].n, 1);
    await seeFromVillage();
    await hit("Lamar Rafi");
    await complete("Lamar dengan Cincin kecubung", "Berikan cincin");
    assert.deepEqual((await read()).bag, {});
    assert.equal((await read()).gold, 0);
    await close();
    await rest();
    await see();
    await complete("Hadiri pernikahan", "Ya, menikah");
    assert.equal((await read()).bond.married, 14);
    await close();
    await rest();
    await rest();
    await p.tap("#travel");
    await p.tap("#find-0");
    await p.waitForSelector("#cottage:not([hidden])");
    await family();
    await hit("Adopsi anak");
    await p.fill("#child-name", "<a>");
    assert.ok(await p.getByRole("button", { name: "Lanjut" }).isDisabled());
    await p.fill("#child-name", "Arum");
    await complete("Lanjut", "Sambut anak");
    await hit("Gendong anak");
    await load();
    await family();
    await shot("keluarga");
    assert.equal((await read()).bond.child.care, 1);
    assert.equal(
      await p.getByRole("button", { name: "Gendong anak" }).count(),
      0,
    );
    await hit("Sapa Rafi");
    assert.match(
      await p.locator(".words .line").innerText(),
      /dua cangkir kayu/,
    );
    await hit("Mengobrol +1 ♥");
    await close();
    await p.tap("#leave-house");
    await p.waitForSelector("#cottage[hidden]", { state: "attached" });
    await p.tap("#calendar");
    await hit("Relasi warga");
    assert.match(
      await p.locator('[data-resident="0"]').innerText(),
      /Sudah ngobrol/,
    );
    await shot("setelah-nikah");
    assert.deepEqual(errors, []);
    console.log(
      "Hati, cerita, kencan, lamaran, nikah, rumah, anak, layar sentuh dan muat ulang lulus.",
    );
    async function seeFromVillage() {
      if (await p.isVisible("#v-out")) await p.tap("#v-out");
      await p.tap("#find-0");
      await hit("Cerita & hati");
    }
    async function family() {
      await p.tap("#furniture");
      await hit("Keluarga");
    }
  } finally {
    await b.close();
  }
})();
