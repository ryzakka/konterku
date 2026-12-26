const assert = require("node:assert/strict");
const record = require("./rekaman.cjs");

record("Kenanga-Aksi-Petani.mp4", async (page, capture, screen) => {
  await page.setViewportSize({ width: 1152, height: 720 });
  page.setDefaultTimeout(4000);
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
  const click = (selector) =>
    page.locator(selector).evaluate((el) => el.click());
  const hit = (name) =>
    page
      .getByRole("button", { name, exact: true })
      .evaluate((el) => el.click());
  const ticks = (n) => page.evaluate((n) => advanceGame(n), n);
  let canvas = "#world",
    focus = [195, 111];
  const clip = (label, n, zoom = 6) =>
    capture(label, n, { zoom, canvas, focus, caption: true });
  const tap = (x, y) =>
    page.evaluate(
      ({ canvas, x, y }) => {
        const c = document.querySelector(canvas),
          r = c.getBoundingClientRect(),
          m = c.getContext("2d").getTransform();
        c.dispatchEvent(
          new PointerEvent("pointerdown", {
            clientX: r.x + ((x + m.e) * r.width) / c.width,
            clientY: r.y + ((y + m.f) * r.height) / c.height,
          }),
        );
      },
      { canvas, x, y },
    );
  // Prepare an isolated demonstration farm. Actions below all go through the game controls.
  await click("#seed");
  await click("section button:first-of-type");
  await page.evaluate(() => {
    const k = "kenanga.farm.v1",
      s = JSON.parse(localStorage.getItem(k));
    s.barn = 2;
    s.herd = ["hen", "cow", "sheep", "goat", "pig", "bebek"].map((kind, i) => ({
      kind,
      last: 0,
      bond: 2,
      fed: i === 1 ? 0 : 1,
    }));
    s.owned.beliung = 1;
    for (let i = 0; i < 15; i++) {
      s.plots[i] =
        i === 10
          ? { block: "g" }
          : i === 14
            ? { block: "t" }
            : i === 13
              ? { block: "r" }
              : i === 11
                ? {}
                : {
                    tilled: true,
                    crop:
                      i === 12 ? "carrot" : ["tomato", "corn", "carrot"][i % 3],
                    days: 3,
                    age: 3,
                    wet: true,
                  };
    }
    localStorage.setItem(k, JSON.stringify(s));
  });
  await page.reload();
  await require("./masuk-kebun.cjs")(page);
  await page.evaluate(() => document.fonts.ready);
  await ticks(3);
  await tap(205, 134);
  await ticks(12);
  async function plot(tool, x, title, n) {
    const energy = (await read()).energy;
    await click("#" + tool);
    if (tool === "seed") await click("section button:first-of-type");
    await tap(x, 131);
    await clip(title, n);
    assert.equal((await read()).energy, energy - 1, title);
  }
  await plot("cut", 179, "Menyabit rumput", 46);
  await plot("hoe", 179, "Mencangkul", 40);
  await plot("seed", 179, "Menanam wortel", 39);
  await plot("water", 179, "Menyiram", 44);
  assert.ok((await read()).plots[10].wet);
  focus = [221, 111];
  await plot("cut", 231, "Memanen wortel", 41);
  assert.equal((await read()).bag.Wortel.n, 1);
  focus = [249, 111];
  await plot("hammer", 257, "Memecah batu", 42);
  await click("#axe");
  await tap(283, 131);
  for (let i = 0; i < 4; i++) {
    await screen(70, () =>
      page.locator('#chopping[data-aim="perfect"]').count(),
    );
    await page.keyboard.press("Space");
  }
  await screen(65);
  await ticks(6);
  assert.equal((await read()).materials.Kayu, 10);
  await click("#explore");
  await hit("Tambang Bara");
  await ticks(3);
  canvas = "#landscape";
  focus = [644, 534];
  await tap(636, 558);
  await screen(100, () => page.locator('#mining[data-aim="perfect"]').count());
  await page.keyboard.press("Space");
  await screen(42);
  await ticks(10);
  assert.equal((await read()).samples[1], 1);
  await click("#trail-map");
  await hit("Hutan Kenanga");
  await ticks(3);
  focus = [650, 485];
  await tap(636, 486);
  await clip("Memetik jamur", 50, 5);
  assert.equal((await read()).bag["Jamur kuping"].n, 1);
  await tap(852, 462);
  await ticks(80);
  await hit("Ikan nila");
  focus = [839, 465];
  await clip("Melempar kail", 42, 5);
  for (let i = 0; i < 72; i++) {
    if (await page.locator('#fishing[data-green="true"]').count()) break;
    await clip("Melempar kail", 3, 5);
  }
  assert.ok(await page.locator('#fishing[data-green="true"]').count());
  await hit("Tarik!");
  await clip("Menarik ikan", 34, 5);
  assert.equal((await read()).bag["Ikan nila"].n, 1);
  await click("#return-home");
  await click("#menu");
  await hit("Ke kandang");
  await ticks(100);
  await hit("Masuk kandang");
  await ticks(100);
  canvas = "#barn-view";
  focus = [229, 106];
  await tap(212, 108);
  await ticks(60);
  for (const name of ["Beri makan", "Elus", "Perah susu"]) {
    await hit(name);
    await clip(
      {
        "Beri makan": "Memberi makan",
        Elus: "Mengelus sapi",
        "Perah susu": "Memerah susu",
      }[name],
      44,
      5,
    );
  }
  assert.equal((await read()).bag.Susu.n, 2);
  await tap(392, 108);
  await ticks(60);
  focus = [375, 106];
  await hit("Cukur wol");
  await clip("Mencukur wol", 45, 5);
  assert.equal((await read()).bag.Wol.n, 2);
  await tap(102, 108);
  await ticks(76);
  focus = [120, 106];
  await hit("Ambil telur");
  await clip("Mengambil telur", 44, 5);
  assert.equal((await read()).bag.Telur.n, 2);
});
