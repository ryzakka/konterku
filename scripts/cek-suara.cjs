const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const enter = require("./masuk-kebun.cjs");
const tap = require("./ketuk-peta.cjs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const p = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const Base = window.AudioContext;
      window.AudioContext = class extends Base {
        constructor() {
          super();
          window.context = this;
          window.active = new Set();
          window.actions = [];
        }
        createBufferSource() {
          const node = super.createBufferSource();
          const play = node.start.bind(node);
          node.start = (...args) => {
            if (node.loop) {
              active.add(node);
              node.addEventListener("ended", () => active.delete(node));
            } else actions.push(Math.round(args[1] * 24000));
            play(...args);
          };
          return node;
        }
      };
    });
    const button = (name) => p.getByRole("button", { name, exact: true }).tap();
    const read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("kenanga.audio.v1")));
    const resume = async () => {
      await enter(p);
      await p.waitForFunction(
        () => window.context?.state === "running" && active.size === 3,
      );
    };
    await p.goto(process.env.KONTERKU_URL || "http://localhost:3000");
    await resume();
    const saved = await p.evaluate(() =>
      localStorage.getItem("kenanga.farm.v1"),
    );
    await p.tap("#menu");
    await button("Pengaturan suara");
    await p.locator(".mixer input").first().fill("23");
    await button("Bisukan semua suara");
    assert.deepEqual(await read(), {
      music: 23,
      nature: 36,
      effects: 66,
      muted: true,
    });
    assert.equal(
      await p.evaluate(() => localStorage.getItem("kenanga.farm.v1")),
      saved,
    );
    await p.reload();
    await resume();
    await p.keyboard.press("v");
    assert.equal(await p.inputValue('[data-key="music"]'), "23");
    await button("Nyalakan semua suara");
    await p.tap("#close");
    await p.setViewportSize({ width: 1152, height: 720 });
    await tap(p, 179, 131);
    const bank = require("../assets/suara/aksi.json");
    await p.waitForFunction((offset) => actions.includes(offset), bank.cut[0]);
    assert.equal(
      await p.evaluate(
        (offset) => actions.filter((x) => x === offset).length,
        bank.cut[0],
      ),
      1,
    );
    await p.keyboard.press("c");
    await p.waitForFunction(
      () => document.querySelector("#cinema").open && active.size === 0,
    );
    await p.tap("#end-cinema");
    await p.waitForFunction(() => active.size === 3);
    // Advance from the last night of spring, verifying the old song is retired.
    await p.evaluate(() => {
      const k = "kenanga.farm.v1",
        s = JSON.parse(localStorage.getItem(k));
      s.day = 7;
      s.hour = 18;
      s.rain = false;
      localStorage.setItem(k, JSON.stringify(s));
    });
    await p.reload();
    await resume();
    await p.waitForFunction(() =>
      Array.from(active).some((n) => n.buffer.duration > 69),
    );
    await p.tap("#day");
    await button("Tidur sampai besok");
    await p.waitForFunction(
      () =>
        active.size === 3 &&
        Array.from(active).some(
          (n) => n.buffer.duration > 57 && n.buffer.duration < 60,
        ) &&
        Array.from(active).every((n) => n.buffer.duration < 60),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Audio lulus · musim, efek tunggal, volume tersimpan, sentuh, tombol V dan Mode Santai.",
    );
  } finally {
    await browser.close();
  }
})();
