const assert = require("node:assert/strict");
const tap = require("./ketuk-peta.cjs");
require("./video-audio.cjs")(
  "Kenanga-Suara.mp4",
  async ({ page, scene, screen, read, click, button, finish }) => {
    await scene(1, 7);
    await screen(27);
    for (const tool of ["cut", "hoe", "seed", "water"]) {
      if (tool !== "cut") await click("#" + tool);
      if (tool === "seed") await click("section button:first-of-type");
      await tap(page, 179, 131);
      await screen(tool === "cut" ? 56 : 41);
    }
    assert.ok((await read()).plots.some((p) => p.crop && p.wet));
    await screen(13);
    await finish();
    await scene(8, 12);
    await screen(22);
    await click("#menu");
    await button("Ke kolam");
    await screen(64);
    await click("#rod");
    await tap(page, 445, 286);
    await screen(105, () =>
      page.evaluate(() => {
        const z = document.querySelector(".green-zone").getBoundingClientRect(),
          m = document.querySelector(".needle").getBoundingClientRect();
        return (
          document.querySelector("#fishing").dataset.phase === "moving" &&
          Math.abs(m.x + m.width / 2 - z.x - z.width / 2) < z.width * 0.15
        );
      }),
    );
    await page.keyboard.press("Space");
    await screen(47);
    assert.ok((await read()).bag["Ikan nila"]);
    await page.keyboard.press("v");
    await screen(43);
    await finish();
    await scene(17, 17.5);
    await screen(39);
    await click("#travel");
    await screen(46);
    await tap(page, 130, 221);
    await screen(38);
    await click("#find-1");
    await screen(83);
    await finish();
    await scene(24, 18, true);
    await screen(37);
    await click("#menu");
    await button("Rumah");
    await screen(67);
    const room = await page.locator(".house-scene canvas").boundingBox();
    await page.mouse.click(
      room.x + (room.width * 275) / 432,
      room.y + (room.height * 118) / 232,
    );
    await screen(104);
    await finish();
  },
);
