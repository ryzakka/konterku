// Follow the visible timing window even on slow CI machines.
module.exports = async function mine(page) {
  await page.waitForFunction(
    () => {
      const dialog = document.querySelector("#mining[open]");
      if (!dialog) return false;
      if (["hit", "perfect"].includes(dialog.dataset.aim))
        dialog.querySelector("#strike").click();
      return dialog.dataset.phase === "broken";
    },
    null,
    { timeout: 15000 },
  );
  await page.locator("#mining").waitFor({ state: "hidden" });
};
