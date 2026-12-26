const assert = require("node:assert/strict");
const tap = require("./ketuk-peta.cjs");
require("./video-audio.cjs")(
  "Kenanga-Cuaca.mp4",
  async ({ page, scene, screen, read, click, button, finish }) => {
    const waitHour = async (length = 0) => {
      await click("#sky");
      if (length) await screen(length);
      await button("Tunggu 1 jam");
    };
    await scene(1, 6, false, (s) => {
      for (let i = 15; i < 45; i++) s.plots[i] = i === 26 ? { block: "t" } : {};
      return s;
    });
    await screen(34);
    await waitHour(30);
    await screen(35);
    await tap(page, 75, 287);
    await screen(69);
    assert.equal(await page.textContent("#use-farm"), "Tebang pohon");
    await page.keyboard.press("e");
    const chop = (attr) => page.locator("#chopping[open]" + attr).count();
    await screen(90, () => chop('[data-aim="hit"]'));
    await page.keyboard.press("e");
    await screen(60, () => chop('[data-phase="felled"]'));
    await screen(46);
    assert.ok((await read()).materials.Kayu >= 3);
    await finish();
    await scene(4, 8, true);
    await screen(26);
    await tap(page, 445, 286);
    await screen(61);
    assert.equal(await page.textContent("#use-farm"), "Pancing");
    await page.tap("#use-farm");
    await screen(90, () =>
      page.evaluate(() => {
        const z = document.querySelector(".green-zone").getBoundingClientRect(),
          m = document.querySelector(".needle").getBoundingClientRect();
        return (
          document.querySelector("#fishing").dataset.phase === "moving" &&
          Math.abs(m.x + m.width / 2 - z.x - z.width / 2) < z.width * 0.15
        );
      }),
    );
    await page.keyboard.press("e");
    await screen(44);
    assert.ok((await read()).bag["Ikan nila"]);
    await waitHour(26);
    await screen(52);
    await finish();
    await scene(4, 12);
    await screen(66);
    await click("#menu");
    await button("Lahan depan rumah");
    await screen(80);
    await finish();
    await scene(4, 17);
    await screen(46);
    await waitHour();
    await screen(35);
    await waitHour();
    await screen(53);
    await click("#travel");
    await screen(62);
    await finish();
  },
);
