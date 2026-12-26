const record = require("./rekaman.cjs");
const assert = require("node:assert/strict");
const tapMap = require("./ketuk-peta.cjs");
record(
  "Kenanga-Prolog.mp4",
  async (page, _, screen) => {
    await page.setViewportSize({ width: 1024, height: 640 });
    page.setDefaultTimeout(5000);
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const click = (s) => page.click(s);
    const state = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const room = async (x, y) => {
      const r = await page.locator(".house-scene canvas").boundingBox();
      await page.mouse.click(
        r.x + (r.width * x) / 432,
        r.y + (r.height * y) / 232,
      );
    };
    await click("#new-game");
    await page.fill("#farmer-name", "Rani");
    await page.fill("#farm-name", "Melati");
    await button("Rambut berikutnya");
    await button("Rambut berikutnya");
    await button("Baju Merah muda");
    await click("#create");
    await page.waitForSelector("#skip-intro");
    await page.evaluate(() => document.fonts.ready);
    for (const [i, frames] of [110, 85, 116, 98, 103, 138].entries()) {
      console.log("Adegan", i);
      await screen(frames);
      assert.equal((await state()).intro, i);
      await page.keyboard.press("Space");
    }
    await screen(53);
    await button("Jelajahi rumah");
    await screen(28);
    await room(116, 64);
    await screen(54);
    await click("#close");
    await room(262, 162);
    await screen(44);
    await button("Hijau daun");
    await screen(28);
    await room(331, 77);
    await screen(56);
    await click("#close");
    await click("#leave-house");
    await screen(49);
    assert.ok(!(await state()).atHome);
    const act = async (n) => {
      await tapMap(page, 179, 131);
      await screen(n);
    };
    await act(44);
    await click("#hoe");
    await act(24);
    await click("#seed");
    await screen(14);
    await click("section button:first-of-type");
    await act(26);
    await click("#water");
    await act(47);
    assert.equal((await state()).letter, "ready");
    await tapMap(page, 30, 92);
    await screen(35);
    assert.ok((await state()).atHome);
    await room(185, 67);
    await screen(48);
    await button("Ambil 3 benih tomat");
    await screen(31);
    await click("#close");
    await room(45, 106);
    await screen(43);
    await button("Tidur sampai besok");
    await screen(80);
    assert.equal((await state()).day, 2);
  },
  { enter: false, hasTouch: true },
);
