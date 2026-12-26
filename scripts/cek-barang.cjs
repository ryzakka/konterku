const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const tapMap = require("./ketuk-peta.cjs");
const path = require("node:path");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1280, height: 820 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      if (!errors.length) console.log(e.stack);
      errors.push(e.message);
    });
    p.setDefaultTimeout(6000);
    await p.goto(process.env.KONTERKU_URL || "http://127.0.0.1:3000/");
    await require("./masuk-kebun.cjs")(p);
    await p.evaluate(() => document.fonts.ready);
    const dir = process.env.PREVIEW_DIR;
    const shot = async (name) => {
      if (dir)
        await p.screenshot({ path: path.join(dir, "item-" + name + ".png") });
    };
    const tap = (s) => p.locator(s).tap();
    const hit = (name) =>
      p
        .locator(
          [
            "Katalog",
            "Pasar",
            "Resep",
            "Alam",
            "Pancing",
            "Bengkel",
            "Tambang",
          ].includes(name)
            ? ".jtabs"
            : "#journal",
        )
        .getByRole("button", { name, exact: true })
        .tap();
    const close = () => tap("#journal .cross");
    const item = (id) => tap('[data-item="' + id + '"]');
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.farm.v1")));
    const data = await p.evaluate(async () => {
      const { catalog } = await import("./barang.js"),
        { itemArt } = await import("./seni.js");
      const seen = new Map(),
        issues = [];
      for (const x of catalog) {
        const c = document.createElement("canvas");
        itemArt(c, x.id);
        const code = c.toDataURL();
        if (seen.has(code)) issues.push([x.id, seen.get(code)]);
        if (
          !c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height)
            .data.some((v) => v)
        )
          issues.push(x.id);
        seen.set(code, x.id);
      }
      return { count: seen.size, issues };
    });
    assert.deepEqual(data, { count: 290, issues: [] });
    await tap("#book");
    await hit("Pasar");
    await item("seed-stroberi");
    await hit("Beli 1");
    assert.equal((await read()).stock.stroberi, 1);
    assert.equal((await read()).gold, 100);
    await shot("pasar");
    await hit("Pakai");
    await tap("#cut");
    await tapMap(p, 179, 131);
    await p.locator("output").filter({ hasText: "Serat" }).waitFor();
    await tap("#hoe");
    await tapMap(p, 179, 131);
    await p.locator("output").filter({ hasText: "siap ditanami" }).waitFor();
    await tap("#seed");
    await p.getByRole("button", { name: /^Stroberi ×/ }).tap();
    await tapMap(p, 179, 131);
    await p.locator("output").filter({ hasText: "ditanam" }).waitFor();
    for (let i = 0; i < 3; i++) {
      await tap("#water");
      await tapMap(p, 179, 131);
      await p.locator("output").filter({ hasText: "Tersiram" }).waitFor();
      await tap("#day");
      await tap("#menu-panel section button");
    }
    await tap("#cut");
    await tapMap(p, 179, 131);
    await p.locator("output").filter({ hasText: "Stroberi" }).waitFor();
    assert.equal((await read()).bag.Stroberi.n, 1);
    await p.evaluate(async () => {
      const key = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(key));
      const { catalog } = await import("./barang.js"),
        { put } = await import("./ekonomi.js");
      for (const x of catalog)
        if (x.sell || x.cat === "Bahan") put(s, x, x.sell ? 8 : 24);
      Object.assign(s, {
        gold: 865,
        hour: 9,
        energy: 16,
        depth: 20,
        floor: 18,
        barn: 2,
      });
      s.herd = [
        "bebek",
        "puyuh",
        "kerbau",
        "kelinci-anggora",
        "alpaka",
        "goat",
        "sheep",
        "pig",
      ].map((kind) => ({ kind, last: 0, fed: s.day, bond: 2 }));
      localStorage.setItem(key, JSON.stringify(s));
    });
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    await tap("#book");
    await hit("Bengkel");
    await item("beliung");
    await hit("Buat alat");
    await item("dapur");
    await hit("Buat alat");
    await shot("bengkel");
    await hit("Resep");
    await p.selectOption('[aria-label="Kategori"]', "Masakan");
    await item("sup-labu");
    await hit("Buat 1");
    assert.equal((await read()).bag["Sup labu"].n, 9);
    await shot("resep");
    await hit("Makan +14");
    assert.equal((await read()).energy, 20);
    await hit("Tambang");
    await item("safir");
    const onSite = (name) => p.getByRole("button", { name, exact: true }).tap();
    async function reopen() {
      await tap("#return-home");
      await tap("#book");
    }
    await hit("Ke Tambang Bara");
    await onSite("Dekati Safir");
    await require("./pukul.cjs")(p);
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("kenanga.farm.v1")).samples[18] === 1,
    );
    await tap("#light");
    await shot("tambang");
    assert.ok((await read()).lit);
    await reopen();
    await hit("Pancing");
    await item("koi-emas");
    await shot("ikan");
    await item("fish");
    await hit("Ke Hutan Kenanga");
    await onSite("Dekati Kolam");
    await onSite("Ikan nila");
    await require("./tarik.cjs")(p);
    assert.equal((await read()).fish, 4);
    await reopen();
    await hit("Alam");
    await item("jamur-kuping");
    await hit("Ke Hutan Kenanga");
    await onSite("Dekati Jamur kuping");
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("kenanga.farm.v1")).bag["Jamur kuping"]
          .n === 9,
    );
    await reopen();
    await hit("Katalog");
    await p.selectOption('[aria-label="Kategori"]', "Hasil kebun");
    await item("anggur");
    await shot("tanaman");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.selectOption('[aria-label="Kategori"]', "Buah pohon");
    await item("ceri");
    await shot("buah-hp");
    await close();
    await tap("#bag");
    await tap("#pack .page-slots button:last-child");
    await tap("#pack .cells > button:first-of-type");
    await p.getByRole("button", { name: "Simpan 1", exact: true }).tap();
    await tap("#pack .cross");
    await p.setViewportSize({ width: 1280, height: 820 });
    await tap("#menu");
    await p.getByRole("button", { name: "Ke kandang", exact: true }).tap();
    await p.getByRole("button", { name: "Masuk kandang", exact: true }).tap();
    await p.waitForSelector("#barn-view");
    await p.waitForTimeout(300);
    await shot("kandang");
    await p.keyboard.press("3");
    await p.getByRole("button", { name: "Perah susu", exact: true }).tap();
    assert.equal((await read()).bag["Susu kerbau"].n, 10);
    await p.reload();
    await require("./masuk-kebun.cjs")(p);
    assert.ok((await read()).owned.beliung);
    if (dir) {
      for (let season = 0; season < 4; season++) {
        await p.evaluate(async (j) => {
          const { position } = await import("./lahan.js");
          const { catalog } = await import("./barang.js");
          const key = "kenanga.farm.v1",
            s = JSON.parse(localStorage.getItem(key));
          s.day = j * 7 + 7;
          s.hour = 9;
          s.rain = false;
          s.owned["kotak-lebah"] = 1;
          const name = ["Semi", "Panas", "Gugur", "Dingin"][j];
          const crops = catalog.filter((x) => x.days && x.season === name);
          const trees = catalog.filter((x) => x.tree && x.season === name);
          const plots = s.plots.map((plot, i) => {
            const [x, y] = position(i);
            if (y < 222 && x > 110 && x < 350) {
              const a = (x - 166) / 26;
              if (y === 66 || y === 170)
                return {
                  tilled: true,
                  planted: 1,
                  crop: trees[Math.floor(a / 2)].id,
                  days: 3,
                  age: 4,
                };
              if (y === 118 || y === 196) return { fixture: "path" };
              const z = crops[Math.floor(a / 2)];
              return {
                tilled: true,
                wet: true,
                crop: z.id,
                days: z.days,
                age: z.days,
              };
            }
            if (x >= -42 && x <= 322 && y >= 222 && y < 465) {
              let n = (x + 42) / 26;
              if (y === 222) return { fixture: n === 10 ? "gate" : "fence" };
              if (n === 10 || y === 326) return { fixture: "path" };
              if ((y === 248 || y === 378) && n < 3)
                return {
                  tilled: true,
                  crop: trees[n].id,
                  planted: 1,
                  age: 5,
                  days: 3,
                };
              const z = crops[Math.floor(n / 2) % crops.length];
              return {
                tilled: true,
                wet: n % 3 > 0,
                crop: z.id,
                days: z.days,
                age: z.days,
              };
            }
            return plot;
          });
          s.plots = plots;
          localStorage.setItem(key, JSON.stringify(s));
        }, season);
        await p.reload();
        await require("./masuk-kebun.cjs")(p);
        await p.waitForTimeout(500);
        await shot(["semi", "panas", "gugur", "dingin"][season]);
      }
      await p.evaluate(async () => {
        const { catalog } = await import("./barang.js"),
          { itemArt } = await import("./seni.js");
        const c = document.createElement("canvas");
        c.id = "sheet";
        c.width = 1800;
        c.height = 29 * 128 + 144;
        // Keep the live game HUD mounted while its animation loop is running.
        document.body.append(c);
        c.style =
          "width:auto;height:auto;position:absolute;top:0;left:0;z-index:9999";
        const ctx = c.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        function rect(a, b, w, h, color) {
          ctx.fillStyle = color;
          ctx.fillRect(a, b, w, h);
        }
        function label(a, b, text, size, color) {
          ctx.font = "600 " + size + "px Pixelify";
          ctx.fillStyle = color;
          ctx.textAlign = "center";
          ctx.fillText(text, a, b, 166);
        }
        rect(0, 0, c.width, c.height, "#533027");
        rect(8, 8, c.width - 16, c.height - 16, "#ad5e33");
        rect(18, 17, c.width - 36, 86, "#542432");
        ctx.textAlign = "left";
        ctx.font = "600 40px Pixelify";
        ctx.fillStyle = "#ffdb91";
        ctx.fillText("Kebun Kenanga    /    290 item", 46, 75);
        ctx.font = "600 23px Pixelify";
        ctx.fillStyle = "#ffdead";
        ctx.fillText(
          "Harga dalam koin    •    Beli atau buat    /    Jual dasar",
          1115,
          70,
        );
        const categories = [...new Set(catalog.map((r) => r.cat))];
        const list = [...catalog].sort(
          (a, b) => categories.indexOf(a.cat) - categories.indexOf(b.cat),
        );
        for (const [i, x] of list.entries()) {
          const left = 21 + (i % 10) * 176,
            y = 115 + Math.floor(i / 10) * 128;
          rect(left - 3, y - 3, 176, 128, "#683726");
          rect(left, y, 170, 122, "#ffdc93");
          rect(left + 2, y + 2, 166, 118, i % 2 ? "#ffe4ab" : "#ffedbe");
          const icon = document.createElement("canvas");
          itemArt(icon, x.id);
          ctx.drawImage(icon, left + 53, y + 4, 64, 64);
          label(left + 85, y + 88, x.name, 19, "#462836");
          label(
            left + 85,
            y + 111,
            (x.id === "hay" ? "5 per 10" : (x.buy ?? "–")) +
              "   /   " +
              (x.sell ?? "–"),
            17,
            "#88462c",
          );
        }
      });
      await p.setViewportSize({ width: 1800, height: 3856 });
      await shot("semua");
    }
    assert.deepEqual(errors, []);
    console.log(
      "Ikon unik, pasar musiman, panen, produksi, alam, perairan, tambang, peti dan ternak lulus.",
    );
  } finally {
    await b.close();
  }
})();
