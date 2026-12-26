const record = require("./rekaman.cjs");
const masuk = require("./masuk-kebun.cjs");
const { season } = require("../musim.js");

record("Kenanga-Lingkungan.mp4", async (page, capture) => {
  const tick = (n) => page.evaluate((n) => advanceGame(n), n);
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  // A private preview slot lets the same camera show several seasons.
  async function scene(day, hour, id) {
    await page.evaluate(
      ({ day, hour, id, rain }) => {
        const k = "kenanga.farm.v1",
          s = JSON.parse(localStorage.getItem(k));
        Object.assign(s, { day, hour, rain });
        if (id) s.trip = { id };
        else delete s.trip;
        localStorage.setItem(k, JSON.stringify(s));
      },
      { day, hour, id, rain: day % season(day).rain === 0 },
    );
    await page.reload();
    await masuk(page);
    await page.evaluate(() => document.fonts.ready);
    await tick(5);
  }
  const farm = (label, count, focus, zoom) =>
    capture(label, count, { focus, zoom, caption: true });
  const region = (label, count, zoom = 3, offset = 0) =>
    capture(label, count, {
      canvas: "#landscape",
      zoom,
      offset,
      caption: true,
    });
  await scene(1, 7);
  await farm("Pagi di Kebun Kenanga", 100, [126, 106], 3);
  await page.click("#menu");
  await button("Ke kolam");
  await tick(54);
  await farm("Riak kolam · Keluarga bebek", 100, [460, 299], 4);
  await scene(8, 13, "shore");
  await region("Pantai Karang · Pasang surut", 88, 3, 40);
  await scene(16, 10, "forest");
  await region("Hutan Kenanga · Angin gugur", 82, 2);
  await scene(4, 12);
  await farm("Hujan di ladang", 76, [218, 250], 3);
  await scene(5, 11, "mine");
  await tick(125);
  await region("Tambang Bara · Gerobak bijih", 103, 2.5, 0);
  await scene(22, 9);
  await farm("Salju pertama", 80, [98, 110], 3);
  await scene(2, 17);
  await page.click("#travel");
  await tick(8);
  await farm("Senja di alun-alun", 75, [240, 228], 2.5);
  await scene(9, 19);
  await farm("Malam · Cahaya kunang-kunang", 94, [114, 106], 3);
});
