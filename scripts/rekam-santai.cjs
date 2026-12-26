const path = require("node:path");
const record = require("./rekaman.cjs");
record(
  "Kenanga-Santai.mp4",
  async (page, capture) => {
    await page.click("#menu");
    await page.getByRole("button", { name: "Mode Santai" }).click();
    await page.waitForSelector("#cinema[open]");
    const seconds = await page.evaluate(
      async () => (await import("./santai.js")).duration,
    );
    await capture("Sehari di Kenanga", 24 * seconds, {
      canvas: "#cinema canvas",
      native: true,
    });
  },
  { audio: path.resolve(__dirname, "../assets/alam-kenanga.mp3") },
);
