const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1344, height: 840 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    let error = false;
    p.on("pageerror", (e) => {
      if (!error) console.log(e.stack);
      error = true;
    });
    const hit = (name) => p.getByRole("button", { name, exact: true }).tap();
    const shot = async (name) => {
      await p.waitForTimeout(350);
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/peternakan-" + name + ".png",
        });
    };
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    const open = async () => {
      await p.tap("#build");
      await hit("Peternakan");
    };
    await p.tap("#travel");
    await hit("Bima");
    await hit("Peternakan");
    await shot("beli");
    await hit("Beli peternakan · 80 koin");
    await hit("Beli sekarang");
    assert.equal((await read()).gold, 40);
    await hit("Beli hewan");
    await hit("Pilih Ayam");
    await hit("Beli Ayam");
    await hit("Slot 1 · Ayam");
    await hit("Rawat · 1 tenaga");
    assert.equal((await read()).bag.Telur.n, 2);
    await p.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      s.gold = 682;
      s.materials = { Kayu: 23, Batu: 12, Serat: 6 };
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await open();
    for (const id of ["Sapi", "Kambing", "Babi"]) {
      await hit("Beli hewan");
      await hit("Pilih " + id);
      await hit("Beli " + id);
    }
    await hit("Perluas kandang");
    await hit("Pesan pembangunan");
    await p.tap("#day");
    await hit("Tidur sampai besok");
    await p.tap("#menu");
    await hit("Ke kandang");
    await hit("Slot 6 · Beli hewan");
    await shot("toko");
    await hit("Pilih Domba");
    await hit("Beli Domba");
    await hit("Slot 5 · Beli hewan");
    await hit("Pilih Sapi");
    await hit("Beli Sapi");
    await shot("slot");
    await p.tap("#close");
    await shot("halaman");
    await p.setViewportSize({ width: 390, height: 844 });
    await open();
    await shot("hp");
    await hit("Beli hewan");
    await shot("toko-hp");
    await hit("Kembali ke kandang");
    for (const slot of [
      "Slot 3 · Kambing",
      "Slot 4 · Babi",
      "Slot 6 · Domba",
    ]) {
      await hit(slot);
      await hit("Rawat · 1 tenaga");
    }
    await p.tap("#close");
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    const saved = await read();
    assert.equal(saved.herd.length, 6);
    for (const item of ["Susu kambing", "Trufel", "Wol"])
      assert.equal(saved.bag[item].n, 2);
    await p.tap("#bag");
    await hit("Trufel × 2");
    await hit("Simpan 1");
    await p.tap("#pack .cross");
    await p.tap("#money");
    await p.getByRole("button", { name: /Jual semua/ }).tap();
    const sale = await read();
    assert.equal(sale.chest.truffle.n, 1);
    assert.equal(sale.gold, saved.gold + 20 + 2 * 16 + 24 + 2 * 17);
    assert.ok(!error);
    console.log(
      "Pembelian peternakan, 5 jenis hewan, slot, perluasan, produksi, peti dan pasar lulus.",
    );
  } finally {
    await b.close();
  }
})();
