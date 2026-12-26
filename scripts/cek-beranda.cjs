const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      hasTouch: true,
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = (s) => p.tap(s);
    const button = (name) => p.getByRole("button", { name, exact: true }).tap();
    const save = (slot = 1) =>
      p.evaluate(
        (n) =>
          JSON.parse(
            localStorage.getItem("kenanga.farm.v1" + (n === 1 ? "" : "." + n)),
          ),
        slot,
      );
    const shot = async (name) => {
      await p.evaluate(() => document.fonts.ready);
      if (process.env.PREVIEW_DIR)
        await p.screenshot({
          path: path.join(process.env.PREVIEW_DIR, name + ".png"),
        });
    };
    const fits = async () =>
      assert.ok(
        await p
          .locator("#welcome")
          .evaluate(
            (el) =>
              el.scrollWidth === el.clientWidth &&
              el.scrollHeight === el.clientHeight,
          ),
        JSON.stringify(p.viewportSize()),
      );
    const fill = async (name, farm) => {
      await p.fill("#farmer-name", name);
      await p.fill("#farm-name", farm);
    };
    const enter = async () => {
      await tap("#create");
      await p.waitForSelector("#axe", { state: "attached" });
      if (await p.isVisible("#skip-intro")) await tap("#skip-intro");
    };
    const home = async () => {
      await tap("#menu");
      await button("Beranda");
      await p.waitForSelector("#resume");
    };
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await p.waitForSelector("#new-game");
    assert.equal(await p.locator("#resume").count(), 0);
    await shot("Beranda");
    await tap("#how-to");
    await p.keyboard.press("Escape");
    await tap("#new-game");
    await tap("#shuffle");
    await tap(".go-back");
    assert.equal(await save(), null);
    await tap("#new-game");
    await fill("  ", "Kenanga");
    await tap("#create");
    assert.equal(await save(), null);
    await fill("Rani", "Melati");
    await button("Rambut berikutnya");
    await button("Rambut berikutnya");
    await button("Aksesori sebelumnya");
    await button("Aksesori sebelumnya");
    await button("Baju Merah muda");
    await button("Warna rambut Hitam");
    await button("Kulit Persik");
    const image = (s) => p.locator(s).evaluate((c) => c.toDataURL());
    const front = await image("#look");
    await button("Putar kanan");
    assert.notEqual(await image("#look"), front);
    await button("Putar kiri");
    await shot("Buat-Petani");
    for (const [width, height] of [
      [690, 320],
      [320, 568],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await fits();
    }
    await shot("Buat-Petani-HP");
    await enter();
    assert.equal(await image("#avatar"), front);
    const original = await save();
    assert.deepEqual(original.profile, {
      name: "Rani",
      farm: "Melati",
      skin: 2,
      hair: 1,
      style: 2,
      hat: 3,
      outfit: 5,
    });
    await tap("#bag");
    assert.equal(await image("#pack .portrait"), front);
    assert.equal(await p.innerText(".farmer-name"), "Rani");
    await tap("#pack .cross");
    await home();
    await shot("Beranda-HP");
    await tap("#resume");
    await tap("#menu");
    await button("Ubah Petani");
    await fill("Baru", "Batal");
    await p.keyboard.press("Escape");
    assert.deepEqual((await save()).profile, original.profile);
    await tap("#menu");
    await button("Ubah Petani");
    await button("Aksesori berikutnya");
    await enter();
    assert.equal((await save()).profile.hat, 4);
    assert.notEqual(await image("#avatar"), front);
    await home();
    for (const [name, farm] of [
      ["Sari", "Bambu"],
      ["Danu", "Cemara"],
    ]) {
      await tap("#new-game");
      await fill(name, farm);
      await enter();
      await home();
    }
    const snapshots = await Promise.all([1, 2, 3].map(save));
    await tap("#new-game");
    await tap(".save-slot:nth-child(2)");
    await fill("Raka", "Lembah");
    await tap("#create");
    await p.waitForSelector("#replace-save");
    await tap(".go-back");
    await tap(".go-back");
    assert.deepEqual(await Promise.all([1, 2, 3].map(save)), snapshots);
    await tap("#resume");
    await fits();
    await shot("Pilih-Kebun");
    await tap(".save-slot:nth-child(2)");
    await tap("#menu");
    assert.equal(await p.innerText("#window-title"), "Kebun Bambu");
    await tap("#close");
    await home();
    await tap("#new-game");
    await tap(".save-slot:nth-child(2)");
    await fill("Raka", "Lembah");
    await tap("#create");
    await tap("#replace-save");
    await p.waitForSelector("#axe", { state: "attached" });
    if (await p.isVisible("#skip-intro")) await tap("#skip-intro");
    assert.equal((await save(2)).profile.name, "Raka");
    assert.deepEqual(await save(1), snapshots[0]);
    assert.deepEqual(await save(3), snapshots[2]);
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        legacy = JSON.parse(localStorage.getItem(k));
      legacy.gold = 888;
      delete legacy.profile;
      localStorage.setItem(k, JSON.stringify(legacy));
    });
    await p.reload();
    await tap("#resume");
    await tap(".save-slot:first-child");
    await tap("#menu");
    await button("Ubah Petani");
    await fill("Tara", "Kenanga");
    await enter();
    assert.equal((await save()).gold, 888);
    assert.equal((await save()).profile.name, "Tara");
    assert.deepEqual(errors, []);
    console.log(
      "Beranda lulus · nama, rotasi, potret, edit, tiga slot, konfirmasi, simpanan lama, desktop dan ponsel.",
    );
  } finally {
    await browser.close();
  }
})();
