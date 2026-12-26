const assert = require("node:assert/strict");
const record = require("./rekaman.cjs");

record("Kenanga-Menambang.mp4", async (page, _, screen) => {
  await page.setViewportSize({ width: 1152, height: 720 });
  page.setDefaultTimeout(5000);
  const click = (s) => page.locator(s).evaluate((el) => el.click());
  await click("#seed");
  await click("section button:first-of-type");
  const ticks = (n) => page.evaluate((n) => advanceGame(n), n);
  const phase = (name) =>
    page.locator('#mining[open][data-phase="' + name + '"]').count();
  // Skip travel between floors in a separate save. The swings use the visible ring.
  async function mine(floor, id, grades) {
    const node = await page.evaluate(
      async ([floor, id]) => {
        const k = "kenanga.farm.v1",
          s = JSON.parse(localStorage.getItem(k));
        s.owned.beliung = 1;
        s.depth = s.floor = floor;
        const { makeRegion } = await import("./wilayah.js");
        const map = makeRegion("mine", s);
        const node = map.nodes.find(
          (n) => n.item === id && map.open[n.cell - 3],
        );
        s.trip = { id: "mine", point: node.cell - 3 };
        localStorage.setItem(k, JSON.stringify(s));
        return node;
      },
      [floor, id],
    );
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await page.evaluate(() => document.fonts.ready);
    await ticks(3);
    console.log(floor, id);
    await screen(16);
    const xy = await page.evaluate(({ x, y }) => {
      const c = document.querySelector("#landscape"),
        m = c.getContext("2d").getTransform();
      return [
        ((x + m.e) * c.clientWidth) / c.width,
        ((y - 7 + m.f) * c.clientHeight) / c.height,
      ];
    }, node);
    await page.mouse.click(...xy);
    await screen(40, () => phase("aim"));
    assert.equal(await page.locator("#mining .strike-item canvas").count(), 1);
    const name = await page.locator("#mining-name").innerText();
    for (const [i, grade] of grades.entries()) {
      if (grade === "miss") await screen(4);
      else
        await screen(50, () =>
          page.locator('#mining[data-aim="' + grade + '"]').count(),
        );
      await page.keyboard.press("Space");
      assert.ok(await phase("swing"));
      await screen(30, () => phase(i === grades.length - 1 ? "broken" : "aim"));
    }
    const s = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("kenanga.farm.v1")),
    );
    assert.equal(s.bag[name].n, grades.every((x) => x === "perfect") ? 2 : 1);
    await screen(33);
    await ticks(3);
    await screen(14);
  }
  await mine(1, "tanah-liat", ["hit"]);
  await mine(8, "batu-giok", ["miss", "hit", "perfect"]);
  await mine(20, "berlian", Array(4).fill("perfect"));
});
