const assert = require("node:assert/strict");
const record = require("./rekaman.cjs");
record("Kenanga-Menebang.mp4", async (page, _, screen) => {
  await page.setViewportSize({ width: 1152, height: 720 });
  page.setDefaultTimeout(5000);
  const ticks = (n) => page.evaluate((n) => advanceGame(n), n);
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
  const click = (s) => page.locator(s).evaluate((el) => el.click());
  const phase = (name) =>
    page.locator('#chopping[open][data-phase="' + name + '"]').count();
  const aim = (name) =>
    page.locator('#chopping[open][data-aim="' + name + '"]').count();
  await click("#seed");
  await click("section button:first-of-type");
  // A separate farm with a clear approach to two sizes of tree.
  await page.evaluate(() => {
    const k = "kenanga.farm.v1",
      s = JSON.parse(localStorage.getItem(k));
    for (let i = 15; i < 45; i++)
      s.plots[i] = [26, 28, 30].includes(i) ? { block: "t" } : {};
    localStorage.setItem(k, JSON.stringify(s));
  });
  async function load() {
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await page.evaluate(() => document.fonts.ready);
    await ticks(3);
  }
  async function fell(canvas, x, y, grades, wood) {
    console.log(canvas, x, y, wood);
    const before = await read();
    const pos = await page.evaluate(
      ([id, x, y]) => {
        const c = document.querySelector(id),
          m = c.getContext("2d").getTransform();
        return [
          ((x + m.e) * c.clientWidth) / c.width,
          ((y + m.f) * c.clientHeight) / c.height,
        ];
      },
      [canvas, x, y],
    );
    await page.mouse.click(...pos);
    await screen(80, () => phase("aim"));
    for (const [i, grade] of grades.entries()) {
      if (grade === "miss") await screen(5);
      else await screen(54, () => aim(grade));
      assert.ok(await aim(grade));
      await page.keyboard.press("Space");
      assert.ok(await phase("swing"));
      await screen(37, () => phase(i === grades.length - 1 ? "felled" : "aim"));
    }
    const s = await read();
    assert.equal(s.materials.Kayu, before.materials.Kayu + wood);
    assert.equal(s.energy, before.energy - 1);
    await screen(48);
  }
  await load();
  await click("#axe");
  await screen(18);
  await fell("#world", 75, 287, ["hit"], 3);
  await fell("#world", 127, 287, ["miss", "hit", "perfect"], 5);
  // Jump to autumn in the forest. Use the actual marked tree at the trail.
  await page.evaluate(() => {
    const k = "kenanga.farm.v1",
      s = JSON.parse(localStorage.getItem(k));
    s.day = 15;
    s.trip = { id: "forest" };
    localStorage.setItem(k, JSON.stringify(s));
  });
  await load();
  await screen(24);
  await fell("#landscape", 612, 626, Array(4).fill("perfect"), 10);
});
