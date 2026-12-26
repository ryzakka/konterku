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
    const errors = [];
    p.on("pageerror", (e) => {
      if (!errors.length) console.log(e.stack);
      errors.push(e.message);
    });
    p.setDefaultTimeout(5000);
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    const hit = (name) => p.getByRole("button", { name, exact: true }).tap();
    const shot = async (name, wait = 250) => {
      await p.waitForTimeout(wait);
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/ternak-" + name + ".png",
        });
    };
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    await p.tap("#seed");
    await p.tap("section button:first-of-type");
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      s.barn = 2;
      s.herd = ["hen", "cow", "goat", "pig", "sheep", "hen", "cow", "goat"].map(
        (kind, i) => ({
          kind,
          last: 0,
          bond: 2,
          fed: i === 1 || i === 4 ? 0 : 1,
        }),
      );
      localStorage.setItem(k, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    const enter = async () => {
      await p.tap("#menu");
      await hit("Ke kandang");
      await hit("Masuk kandang");
      await p.waitForSelector("#animal-room:not([hidden])");
    };
    await enter();
    await shot("dalam", 850);
    const point = async (x, y) => {
      const [u, v] = await p.evaluate(
        ([x, y]) => {
          const c = document.querySelector("#barn-view"),
            r = c.getBoundingClientRect(),
            m = c.getContext("2d").getTransform();
          return [
            r.x + ((x + m.e) * r.width) / c.width,
            r.y + ((y + m.f) * r.height) / c.height,
          ];
        },
        [x, y],
      );
      await p.touchscreen.tap(u, v);
    };
    await point(212, 108);
    await hit("Beri makan");
    await hit("Elus");
    await shot("elus", 150);
    await hit("Perah susu");
    await shot("susu", 120);
    assert.equal((await read()).bag.Susu.n, 2);
    await hit("Tutup");
    await hit("Lepas semua");
    await shot("padang", 2900);
    const saved = await read();
    assert.equal(saved.herd[1].bond, 3);
    assert.equal(saved.hay, 11);
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await enter();
    await hit("Ke padang");
    await p.waitForTimeout(200);
    assert.deepEqual((await read()).herd, saved.herd);
    await p.keyboard.press("2");
    for (const label of ["Kenyang", "Dielus", "Diambil"])
      assert.ok(
        await p.getByRole("button", { name: label, exact: true }).isDisabled(),
      );
    await p.keyboard.press("3");
    await hit("Perah susu");
    assert.equal((await read()).bag["Susu kambing"].n, 2);
    await hit("Tutup");
    await hit("Panggil semua");
    await p.setViewportSize({ width: 390, height: 844 });
    await shot("hp", 500);
    await point(83, 209);
    await shot("rawat-hp", 1800);
    await hit("Lepas");
    await shot("padang-hp", 2500);
    await hit("Panggil semua");
    await hit("Persediaan jerami");
    await hit("Beli 10 jerami · 5 koin");
    assert.equal((await read()).hay, 21);
    assert.equal((await read()).gold, saved.gold - 5);
    for (const [key, action, product] of [
      ["1", "Ambil telur", "Telur"],
      ["4", "Cari trufel", "Trufel"],
      ["5", "Cukur wol", "Wol"],
    ]) {
      await p.keyboard.press(key);
      await hit(action);
      assert.equal((await read()).bag[product].n, 2);
    }
    await hit("Keluar");
    assert.ok((await read()).herd.every((a) => !a.outside));
    assert.deepEqual(errors, []);
    console.log(
      "Kandang, perawatan, kelima hasil ternak, padang rumput dan simpan ulang lulus.",
    );
  } finally {
    await b.close();
  }
})();
