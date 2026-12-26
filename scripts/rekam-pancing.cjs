const assert = require("node:assert/strict");
const record = require("./rekaman.cjs");

record("Kenanga-Memancing.mp4", async (page, _, screen) => {
  page.setDefaultTimeout(4000);
  await page.setViewportSize({ width: 1152, height: 720 });
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
  const ticks = (n) => page.evaluate((n) => advanceGame(n), n);
  const click = (s) => page.locator(s).evaluate((el) => el.click());
  const hit = (name) =>
    page
      .getByRole("button", { name, exact: true })
      .evaluate((el) => el.click());
  const tap = async (canvas, x, y) => {
    const [a, b] = await page.evaluate(
      ([s, x, y]) => {
        const c = document.querySelector(s),
          m = c.getContext("2d").getTransform();
        return [
          ((x + m.e) * c.clientWidth) / c.width,
          ((y + m.f) * c.clientHeight) / c.height,
        ];
      },
      [canvas, x, y],
    );
    await page.mouse.click(a, b);
  };
  const centered = () =>
    page.evaluate(() => {
      const zone = document
          .querySelector(".green-zone")
          .getBoundingClientRect(),
        mark = document.querySelector(".needle").getBoundingClientRect();
      return (
        document.querySelector("#fishing").dataset.phase === "moving" &&
        Math.abs(mark.x + mark.width / 2 - zone.x - zone.width / 2) <
          zone.width * 0.145
      );
    });
  const phase = () => page.locator("#fishing").getAttribute("data-phase");
  async function land(name, pulls) {
    console.log(name);
    for (let i = 1; i <= pulls; i++) {
      await screen(85, centered);
      await page.keyboard.press("Space");
      assert.equal(await phase(), i === pulls ? "caught" : "hit");
    }
    assert.equal((await read()).bag[name].n, 1);
    await screen(24);
    await ticks(5);
  }
  await page.evaluate(() => document.fonts.ready);
  await ticks(3);
  await click("#menu");
  await hit("Ke kolam");
  await ticks(84);
  await click("#rod");
  await tap("#world", 445, 286);
  await ticks(2);
  await land("Ikan nila", 1);
  // Use the next morning for a new daily catch allowance.
  await click("#day");
  await hit("Tidur sampai besok");
  await click("#explore");
  await hit("Hutan Kenanga");
  await ticks(3);
  await tap("#landscape", 852, 462);
  await ticks(55);
  await hit("Koi emas");
  console.log("Meleset");
  await screen(40);
  await page.keyboard.press("Space");
  assert.equal(await phase(), "miss");
  assert.ok(!(await read()).bag["Koi emas"]);
  await screen(23);
  await ticks(5);
  await click("#use-site");
  await hit("Koi emas");
  await land("Koi emas", 3);
});
