const assert = require("node:assert/strict");
const tap = require("./ketuk-peta.cjs");
require("./video-audio.cjs")(
  "Kenanga-Panen.mp4",
  async ({ page, scene, screen, read, click, button, finish }) => {
    const e = () => page.keyboard.press("e");
    const field = () => tap(page, 179, 131);
    const game = async (kind) => {
      console.log(kind);
      await screen(75, () =>
        page.locator('#rawat[open][data-kind="' + kind + '"]').count(),
      );
      if (kind === "water" || kind === "cook") {
        await screen(22);
        await page.tap("#task-act");
      }
      await screen(82, () =>
        page.locator('#rawat[data-stage="aim"][data-aim="hit"]').count(),
      );
      await screen(3);
      await e();
      assert.equal(await page.getAttribute("#rawat", "data-stage"), "done");
      assert.match(await page.innerText("#task-bonus"), /Tepat/);
      await screen(28);
      await e();
      await screen(20);
    };
    await scene(1, 7);
    await field();
    await screen(48);
    await e();
    await screen(37);
    await click("#seed");
    await screen(21);
    await page.getByRole("button", { name: /^Jagung ×/ }).tap();
    await screen(5);
    await e();
    await game("seed");
    await page.tap("#use-farm");
    await game("water");
    for (let i = 2; i <= 4; i++) {
      await click("#day");
      if (i === 2) await screen(15);
      await button("Tidur sampai besok");
      await screen(10);
      await field();
      await screen(55);
    }
    await e();
    await game("cut");
    assert.equal((await read()).bag.Jagung.n, 3);
    await click("#money");
    await screen(28);
    await button("Masak sendiri");
    await screen(32);
    await button("Masak Jagung bakar");
    await game("cook");
    assert.equal((await read()).bag["Jagung bakar"].n, 2);
    await click("#money");
    await screen(24);
    await button("Pesanan warga");
    await screen(36);
    await button("Kirim Jagung bakar");
    await screen(26);
    await button("Kirim · +75 koin");
    await screen(45);
    assert.equal((await read()).gold, 190);
    await finish();
  },
  48,
);
