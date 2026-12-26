// Tap during the first half of a green pass to allow for touch latency.
module.exports = async (page) => {
  await page.waitForFunction(() => {
    const rail = document.querySelector('#fishing[data-phase="moving"]');
    if (!rail) return false;
    const zone = rail.querySelector(".green-zone").getBoundingClientRect();
    const marker = rail.querySelector(".needle").getBoundingClientRect();
    const x = marker.left + marker.width / 2;
    return x >= zone.left && x < zone.left + zone.width * 0.55;
  });
  await page.tap("#pull");
  await page.waitForSelector('#fishing[data-phase="caught"]', {
    state: "attached",
  });
  await page.waitForSelector("#fishing", { state: "hidden" });
};
