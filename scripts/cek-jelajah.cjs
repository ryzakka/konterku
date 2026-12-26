const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const tapMap = require("./ketuk-peta.cjs");
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1344, height: 840 },
      hasTouch: true,
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (e) => {
      if (!errors.length) console.log(e.stack);
      errors.push(e.message);
    });
    const tap = (selector) => page.tap(selector);
    const hit = (name) => page.getByRole("button", { name, exact: true }).tap();
    const read = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const shot = async (name) => {
      if (!process.env.PREVIEW_DIR) return;
      await page.waitForTimeout(180);
      await page.screenshot({
        path: path.join(process.env.PREVIEW_DIR, "jelajah-" + name + ".png"),
      });
    };
    async function move(name) {
      await tap("#trail-map");
      await hit(name);
      await page.waitForTimeout(220);
    }
    async function site(kind, index = 0) {
      const pt = await page.evaluate(
        async ([kind, index]) => {
          const s = JSON.parse(localStorage.getItem("kenanga.farm.v1"));
          const { makeRegion } = await import("./wilayah.js");
          const { x, y } = makeRegion(s.trip.id, s).nodes.filter(
            (n) => n.item === kind || n.kind === kind,
          )[index];
          const c = document.querySelector("#landscape"),
            t = c.getContext("2d").getTransform();
          return {
            x: ((x + t.e) * c.clientWidth) / c.width,
            y: ((y + t.f - 6) * c.clientHeight) / c.height,
          };
        },
        [kind, index],
      );
      await page.touchscreen.tap(pt.x, pt.y);
    }
    await page.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(page);
    await page.evaluate(() => document.fonts.ready);
    await tapMap(page, 107, 174);
    await page.waitForSelector("#landscape");
    assert.equal((await read()).trip.id, "forest");
    await tap("#mini");
    const rect = await page.locator(".route-info > canvas").boundingBox();
    await page.touchscreen.tap(
      rect.x + (rect.width * 30.5) / 64,
      rect.y + (rect.height * 4.5) / 44,
    );
    await page.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("kenanga.farm.v1")).trip.id === "mine",
    );
    await tap("#return-home");
    await tap("#explore");
    await hit("Laut Lepas");
    await page.getByText("Perlengkapan", { exact: true }).waitFor();
    await hit("Tutup pesan");
    await tap("#explore");
    await hit("Tambang Bara");
    await site("ore");
    await hit("Ke bengkel");
    assert.equal((await read()).trip, undefined);
    await page.evaluate(() => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      Object.assign(s.owned, { beliung: 1, bubu: 1, perahu: 1 });
      s.bag["Lilin tambang"] = { n: 1, price: 25 };
      localStorage.setItem(key, JSON.stringify(s));
    });
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await tap("#explore");
    await shot("tujuan");
    await hit("Hutan Kenanga");
    await shot("hutan");
    const start = (await read()).trip;
    await site("jamur-kuping");
    await page.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("kenanga.farm.v1")).bag["Jamur kuping"]
          ?.n === 1,
    );
    const arrival = (await read()).trip;
    assert.notEqual(arrival.point, start.point);
    await page.reload();
    await require("./masuk-kebun.cjs")(page);
    await page.waitForSelector("#landscape");
    assert.deepEqual((await read()).trip, arrival);
    await tap("#mini");
    await shot("peta");
    await tap("#route-panel .cross");
    await site("water");
    await hit("Ikan nila");
    await page.waitForSelector('#fishing[data-phase="moving"]');
    await shot("pancing");
    await require("./tarik.cjs")(page);
    assert.equal((await read()).bag["Ikan nila"].n, 1);
    await move("Sungai Bening");
    await shot("sungai");
    await move("Rawa Teratai");
    await shot("rawa");
    await move("Danau Beku");
    await shot("danau");
    await move("Laut Lepas");
    await shot("laut");
    await move("Pantai Karang");
    await shot("pantai");
    await site("water");
    await hit("Kerang pasir");
    assert.ok((await read()).bait.id);
    await tap("#use-site");
    await hit("Kerang pasir");
    assert.equal((await read()).bag["Kerang pasir"].n, 1);
    await move("Tambang Bara");
    await tap("#light");
    await shot("tambang");
    for (let i = 0; i < 2; i++) {
      await site("ore", i);
      await require("./pukul.cjs")(page);
      await page.waitForFunction(
        (n) =>
          JSON.parse(localStorage.getItem("kenanga.farm.v1")).samples[1] === n,
        i + 1,
      );
      if (!i) await shot("gali");
    }
    assert.equal(Object.keys((await read()).takenSites).length, 2);
    await site("down");
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("kenanga.farm.v1")).floor === 2,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await move("Sungai Bening");
    await shot("hp");
    const [note, tools] = await Promise.all(
      ["#exp-note", ".trail-tools"].map((s) => page.locator(s).boundingBox()),
    );
    assert.ok(note.y + note.height < tools.y);
    const point = (await read()).trip.point;
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(
      (prev) =>
        JSON.parse(localStorage.getItem("kenanga.farm.v1")).trip.point ===
        prev + 1,
      point,
    );
    await page.keyboard.press("m");
    await page.waitForSelector(".route-info > canvas");
    await tap("#route-panel .cross");
    await tap("#return-home");
    assert.equal((await read()).trip, undefined);
    assert.deepEqual(errors, []);
    console.log(
      "Jelajah lulus · 7 kawasan, perjalanan, simpan, alat, panen liar, pancing, bubu, tambang dan ponsel.",
    );
  } finally {
    await browser.close();
  }
})();
