const assert = require("node:assert/strict");
const tap = require("./ketuk-peta.cjs");
require("./video-audio.cjs")(
  "Kenanga-Profil.mp4",
  async ({ page, scene, screen, read, button, click, finish }) => {
    // A demonstration save, close to both the next farming and the next overall level.
    await scene(3, 8, false, (s) => {
      s.profile.name = "Laras";
      s.skills = { farm: 200, ranch: 43, fish: 60, mine: 61, cook: 33 };
      s.ranks = { water: 3, hoe: 1, axe: 2, rod: 1 };
      s.gold = 815;
      s.bag = {
        Berlian: { n: 1, price: 155 },
        "Batangan perak": { n: 3, price: 82 },
        Susu: { n: 2, price: 18, stars: [2, 0, 0] },
        Salmon: { n: 1, price: 72, stars: [0, 0, 1] },
      };
      for (let i = 0; i < 15; i++)
        s.plots[i] = {
          tilled: true,
          crop: i % 5 === 0 ? "corn" : "carrot",
          age: i % 5 === 0 ? 3 : 1,
          days: i % 5 === 0 ? 3 : 2,
          wet: false,
        };
      s.plots[10].sownWell = s.plots[10].wateredWell = true;
      return s;
    });
    await screen(24);
    await click("#xp");
    await screen(50);
    await click("#close");
    await tap(page, 179, 131);
    await screen(32);
    assert.equal((await read()).skills.farm, 216);
    assert.equal(await page.locator("#exp-notice").isVisible(), true);
    await screen(53);
    await click("#bag");
    await screen(18);
    await page.locator('#pack [data-id="corn"]').tap();
    await screen(46);
    await click("#pack .cross");
    await page.keyboard.press("p");
    await screen(43);
    await button("Upgrade alat");
    await screen(39);
    await button("Penyiram");
    await screen(48);
    await button("Tempa Mithril");
    await screen(74);
    assert.equal((await read()).ranks.water, 4);
    await click("#close");
    await click("#water");
    await screen(15);
    await tap(page, 231, 105);
    await screen(58);
    const s = await read();
    assert.equal(s.plots.slice(0, 15).filter((x) => x.wet).length, 9);
    assert.equal(s.gold, 335);
    await click("#money");
    await screen(35);
    await button("Pilih jumlah Jagung");
    await screen(24);
    await click("#more");
    await screen(36);
    await button("Jual 2 · +96 koin");
    await screen(44);
    assert.equal((await read()).gold, 431);
    await finish();
  },
  38,
);
