const assert = require("node:assert/strict");
const test = require("node:test");

test("Petani lama mendapat penampilan awal dan pilihan tidak valid kembali ke bawaan", async () => {
  const { profile } = await import("../petani.js");
  assert.deepEqual(profile(null), {
    name: "Petani",
    farm: "Kenanga",
    hat: 0,
    style: 0,
    hair: 0,
    skin: 0,
    outfit: 0,
  });
  assert.deepEqual(
    profile({
      name: 5,
      farm: "  ",
      hat: -1,
      hair: 99,
      skin: "4",
      style: 1.5,
      outfit: null,
    }),
    profile(),
  );
  assert.equal(profile({ name: " Sari  " }).name, "Sari");
});
test("Warna pilihan berlaku pada petani dan kepala saat bekerja tanpa mewarnai ulang alat", async () => {
  const { dress, options } = await import("../petani.js");
  const frame = Array(20).fill("...BBbtxpppvusx").join("\n");
  const sprites = Object.freeze({
    hero: frame,
    heroSide: frame,
    heroBack: frame,
  });
  for (let i = 0; i < options.hat.length; i++) {
    for (let j = 0; j < options.style.length; j++) {
      const { frames, skin, cloth, light } = dress(sprites, {
        hat: i,
        style: j,
        skin: 4,
        hair: 2,
        outfit: 3,
      });
      assert.equal(skin, options.skin[4][1]);
      assert.equal(cloth, options.outfit[3][2]);
      assert.equal(light, options.outfit[3][1]);
      assert.deepEqual(frames.workingHead, frames.heroSide.slice(0, 13));
      assert.ok(frames.workingHead.flat().includes(skin));
      assert.ok(frames.hero.flat().includes(options.hair[2][1]));
      assert.equal(frames.hero[9][7], "x");
      assert.equal(frames.hero[9][10], "x");
    }
  }
});
