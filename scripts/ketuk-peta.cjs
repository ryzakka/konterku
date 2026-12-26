// Convert map coordinates through the actual camera, including mobile viewports.
module.exports = async function tapMap(page, x, y) {
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
  const point = await page.evaluate(
    ([x, y]) => {
      const c = document.querySelector("#world");
      const m = c.getContext("2d").getTransform();
      const u = ((x + m.e) * c.clientWidth) / c.width,
        v = ((y + m.f) * c.clientHeight) / c.height;
      if (document.elementFromPoint(u, v) !== c)
        throw new Error(
          "Petak tertutup atau di luar layar: " + [x, y] + " → " + [u, v],
        );
      return [u, v];
    },
    [x, y],
  );
  await page.touchscreen.tap(...point);
};
