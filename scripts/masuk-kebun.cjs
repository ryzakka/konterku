// Exercise the same entry points as a player, including after a page reload.
module.exports = async function enterFarm(page) {
  await page.locator("#new-game").waitFor();
  if (await page.locator("#resume").count()) {
    await page.click("#resume");
  } else {
    await page.click("#new-game");
    await page.fill("#farmer-name", "Petani");
    await page.fill("#farm-name", "Kenanga");
    await page.click("#create");
  }
  await page.locator("#axe").waitFor({ state: "attached" });
  if (await page.isVisible("#skip-intro")) await page.click("#skip-intro");
};
