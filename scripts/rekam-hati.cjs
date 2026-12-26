const assert = require("node:assert/strict");
require("./video-audio.cjs")(
  "Kenanga-Hati.mp4",
  async ({ page, scene, screen, read, button, click, finish }) => {
    // Only the initial save is prepared. Every milestone and day change uses the game UI.
    await scene(3, 7, false, (s) => {
      s.profile.name = "Aruna";
      s.friends[1].points = 1;
      s.bag = {
        Tomat: { n: 1, price: 50 },
        "Cincin rubi": { n: 1, price: 260 },
      };
      return s;
    });
    const close = () => click("#close");
    const rest = async () => {
      await click("#day");
      await button("Tidur sampai besok");
      await screen(6);
    };
    const meet = async () => {
      await click("#travel");
      await screen(4);
      await click("#find-1");
      await screen(155, () => page.locator("#menu-panel.talk[open]").count());
    };
    const story = async (first, last, a = 31, b = 31) => {
      console.log(first);
      await button(first);
      await screen(a + 10);
      await button("Lanjut");
      await screen(b + 10);
      await button(last);
    };
    await click("#calendar");
    await screen(32);
    await close();
    await meet();
    await screen(24);
    await button("Beri Tomat +4 ♥ (1 di tas)");
    await screen(27);
    await button("Cerita & hati");
    await screen(19);
    await story("Rayakan ulang tahun", "Tiup lilin bersama", 34, 26);
    await story("Cerita · Benih dari gerobak", "Di tepi pagar", 37, 38);
    await screen(23);
    await story("Ungkapkan perasaan", "Mulai berpacaran", 28, 27);
    await button("Ajak kencan");
    await screen(18);
    await story("Dermaga senja", "Selesaikan kencan", 36, 36);
    await story("Cerita · Kenangan kita", "Simpan kenangan", 30, 30);
    await close();
    await rest();
    await meet();
    await button("Cerita & hati");
    await button("Ajak kencan");
    await story("Malam lampion", "Selesaikan kencan", 28, 32);
    await button("Lamar Nara");
    await screen(26);
    await story("Lamar dengan Cincin rubi", "Berikan cincin", 33, 40);
    assert.equal((await read()).bond.engaged, 4);
    await close();
    await rest();
    await meet();
    await button("Cerita & hati");
    await screen(20);
    await story("Hadiri pernikahan", "Ya, menikah", 46, 47);
    await screen(25);
    await close();
    assert.equal((await read()).bond.married, 5);
    await rest();
    await rest();
    await click("#menu");
    await button("Keluarga");
    await button("Pulang ke rumah");
    await screen(32);
    const family = async () => {
      await click("#furniture");
      await button("Keluarga");
    };
    await family();
    await button("Adopsi anak");
    await page.fill("#child-name", "Kirana");
    await screen(20);
    await button("Lanjut");
    await screen(30);
    await button("Lanjut");
    await screen(36);
    await button("Sambut anak");
    await screen(16);
    await button("Gendong anak");
    await close();
    await screen(36);
    await click("#leave-house");
    await screen(48, () => page.locator("#cottage[hidden]").count());
    await rest();
    await rest();
    await rest();
    await click("#menu");
    await button("Keluarga");
    await button("Pulang ke rumah");
    await screen(29);
    await family();
    await screen(22);
    await button("Ajak bermain");
    await screen(19);
    await close();
    await screen(48);
    const s = await read();
    assert.equal(s.bond.child.name, "Kirana");
    assert.equal(s.bond.child.care, 2);
    assert.equal(s.day, 10);
    await finish();
  },
  84,
);
