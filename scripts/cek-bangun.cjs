const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const tapMap = require("./ketuk-peta.cjs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1344, height: 840 },
      hasTouch: true,
    });
    const errs = [];
    p.setDefaultTimeout(7500);
    p.on("pageerror", (e) => {
      if (!errs.length) console.log(e.stack.slice(0, 800));
      errs.push(e.message);
    });
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    const tap = (id) => p.tap(id);
    const button = (name) => p.getByRole("button", { name, exact: true }).tap();
    const shot = async (name) => {
      await p.waitForTimeout(400);
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: process.env.PREVIEW_DIR + "/tata-" + name + ".png",
        });
    };
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    await tap("#seed");
    await tap("section button:first-of-type");
    await p.evaluate(async () => {
      const { position } = await import("/lahan.js");
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      s.gold = 470;
      s.materials = { Kayu: 55, Batu: 50, Serat: 19 };
      s.barn = 0;
      s.day = 6;
      s.plots.forEach((q, i) => {
        const [x, y] = position(i);
        if (x >= -68 && x <= 296 && y >= 222 && y <= 482) delete q.block;
        if (x >= 36 && x <= 244 && y >= 456 && y <= 482 && x !== 140)
          Object.assign(q, {
            crop: x < 140 ? "tomato" : "corn",
            days: 3,
            tilled: true,
            age: 3,
          });
      });
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#build");
    await button("Tata lahan");
    const choose = (kind) => tap('[data-kind="' + kind + '"]');
    const put = async (x, y) => {
      await tapMap(p, x, y);
      if (await p.isDisabled("#place"))
        throw Error([x, y, await p.innerText(".feedback")].join(" "));
      await tap("#place");
      if (!(await p.isDisabled("#place")))
        throw Error(await p.innerText(".feedback"));
    };
    await tapMap(p, 127, 391);
    assert.ok(await p.isDisabled("#place"));
    assert.match(await p.innerText(".feedback"), /tanaman/);
    await tapMap(p, 49, 313);
    await shot("kandang");
    await tap("#place");
    assert.equal((await read()).gold, 470);
    await button("Ya, bangun");
    assert.ok(await p.isDisabled('[data-kind="barn"]'));
    assert.equal((await read()).project, "barn");
    await choose("shed");
    await put(257, 313);
    await choose("path");
    for (let i = 0; i < 4; i++) await put(179 + i * 26, 365);
    for (let i = 0; i < 5; i++) await put(179, 235 + i * 26);
    await choose("lamp");
    await put(283, 365);
    await tap("#done");
    await tap("#day");
    await tap("section button");
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#build");
    await button("Tata lahan");
    await choose("fence");
    for (let i = 0; i < 5; i++) if (i !== 1) await put(179 + i * 26, 391);
    await choose("gate");
    await put(205, 391);
    await choose("shed");
    await tapMap(p, 257, 287);
    await shot("bangun");
    await tap("#done");
    await tapMap(p, 179, 235);
    await p.waitForTimeout(700);
    await tapMap(p, 179, 339);
    await p.waitForTimeout(1050);
    await shot("hasil");
    await tapMap(p, 248, 310);
    await p.locator("#pack.storing[open]").waitFor();
    await tap("#pack .cross");
    await tapMap(p, 113, 333);
    await button("Kelola");
    await button("Beli hewan");
    await button("Pilih Sapi");
    await button("Beli Sapi");
    await button("Slot 1 · Sapi");
    await button("Rawat · 1 tenaga");
    assert.equal((await read()).bag.Susu.n, 1);
    await tap("#close");
    await button("Keluar");
    await p.setViewportSize({ width: 390, height: 844 });
    await tap("#build");
    await button("Tata lahan");
    await choose("lamp");
    await tapMap(p, 23, 417);
    await shot("hp");
    assert.deepEqual(errs, []);
    const old = await read();
    await tap("#place");
    await choose("remove");
    await put(23, 417);
    assert.deepEqual((await read()).materials, old.materials);
    assert.equal((await read()).gold, old.gold);
    const before = await p.evaluate(
      () => document.querySelector("#world").getContext("2d").getTransform().e,
    );
    await p.mouse.move(293, 405);
    await p.mouse.down();
    await p.mouse.move(81, 390, { steps: 6 });
    await p.mouse.up();
    await p.waitForFunction(
      (x) =>
        document.querySelector("#world").getContext("2d").getTransform().e <
        x - 50,
      before,
    );
    await tap("#done");
    assert.deepEqual(errs, []);
    console.log(
      "Penempatan, biaya, kandang, akses gudang, bongkar dan kamera lulus.",
    );
  } finally {
    await b.close();
  }
})();
