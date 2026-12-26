const tapMap = require("./ketuk-peta.cjs");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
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
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4500);
    const tap = (s) => p.locator(s).tap();
    const button = (name) => p.getByRole("button", { name, exact: true }).tap();
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const sleep = async () => {
      await tap("#day");
      await button("Tidur sampai besok");
    };
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    const initial = await read();
    await tap("#build");
    await button("Bangun kandang");
    await button("Pesan pembangunan");
    assert.deepEqual(await read(), initial);
    await tap("#travel");
    for (const name of ["Rafi", "Bima", "Nara"]) {
      await button(name);
      await button("Mengobrol +1 ♥");
      assert.equal(await p.getByText("Mengobrol +1 ♥").count(), 0);
      await tap("#close");
    }
    assert.deepEqual(
      (await read()).friends.map((f) => f.points),
      [1, 1, 1, 0, 0, 0],
    );
    // Simpanan pada akhir musim dengan bahan cukup untuk empat proyek.
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      delete s.herd; // Simpanan lama dengan pasangan ternak bawaan.
      Object.assign(s, {
        day: 7,
        materials: { Kayu: 18, Batu: 9, Serat: 5 },
        gold: 420,
        bag: { Tomat: { n: 2, price: 50 } },
      });
      localStorage.setItem(k, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    const gift = async (n) => {
      await tap("#travel");
      await button("Nara");
      await button("Beri Tomat +2 ♥ (" + n + " di tas)");
      assert.equal(await p.getByText(/Beri Tomat/).count(), 0);
      await tap("#close");
      await tap("#travel");
    };
    await gift(2);
    const project = async (title) => {
      await tap("#build");
      await button(title);
      await button("Pesan pembangunan");
      await p.reload();
      await require("./masuk-kebun.cjs")(p);
      await tap("#build");
      await p.getByText("Sedang dibangun").waitFor();
      await tap("#close");
      await sleep();
    };
    await project("Bangun kandang");
    assert.equal((await read()).barn, 1);
    assert.match(await p.innerText("#calendar"), /Panas/);
    await tap("#money");
    assert.match(await p.innerText("section"), /63 koin/);
    await tap("#close");
    await gift(1);
    assert.equal((await read()).stock.tomato, 5);
    await project("Perluas kandang");
    await project("Renovasi rumah");
    await project("Bangun lantai atas");
    const s = await read();
    assert.equal(s.gold, 0);
    assert.equal(s.energy, 30);
    assert.deepEqual(s.materials, { Kayu: 0, Batu: 0, Serat: 0 });
    assert.equal(s.barn, 2);
    assert.equal(s.home, 2);
    await p.setViewportSize({ width: 1200, height: 720 });
    await tap("#menu");
    await button("Ke kandang");
    for (const [name, product] of [
      ["Slot 2 · Sapi", "Susu"],
      ["Slot 1 · Ayam", "Telur"],
    ]) {
      await button(name);
      await button("Rawat · 1 tenaga");
      assert.equal((await read()).bag[product].n, 2);
    }
    await tap("#close");
    for (let day = 12; day <= 29; day++) {
      await sleep();
      if ([15, 22, 29].includes(day)) {
        assert.equal(
          await p.innerText("#calendar"),
          { 15: "Gugur", 22: "Dingin", 29: "Semi" }[day] + " · 1/7",
        );
        if (process.env.PREVIEW_DIR) {
          await p.waitForTimeout(500);
          await p.screenshot({
            path: process.env.PREVIEW_DIR + "/" + day + ".png",
          });
        }
      }
    }
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#calendar");
    assert.match(await p.innerText("section"), /Tahun 2/);
    assert.deepEqual(errors, []);
    console.log(
      "Proyek, tenaga, ternak, warga, hadiah, pasar dan empat musim lulus.",
    );
  } finally {
    await b.close();
  }
})();
