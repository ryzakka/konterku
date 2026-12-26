// Each palette belongs to the farmer only. Tools, animals and scenery keep their own colors.
export const options = {
  style: ["Pendek", "Bob", "Kepang", "Ikal"],
  hat: ["Jerami", "Tanpa topi", "Topi merah", "Bunga", "Bandana"],
  skin: [
    ["Madu", "#ffb37b", "#dc8558"],
    ["Gading", "#ffdab2", "#eeac8b"],
    ["Persik", "#ffc3a1", "#e09376"],
    ["Sawo matang", "#ce855a", "#aa573e"],
    ["Karamel", "#a96140", "#87412d"],
    ["Kakao", "#804832", "#61332d"],
  ],
  hair: [
    ["Cokelat", "#83432a", "#bd6936"],
    ["Hitam", "#302337", "#504057"],
    ["Pirang", "#d7832f", "#ffe078"],
    ["Merah", "#9c3925", "#ec663b"],
    ["Ungu", "#63457c", "#af80bd"],
    ["Perak", "#928897", "#eee7de"],
  ],
  outfit: [
    ["Biru", "#419dda", "#295885"],
    ["Hijau", "#54ad65", "#286456"],
    ["Merah", "#ef5843", "#9f3239"],
    ["Kuning", "#ffc642", "#b06322"],
    ["Ungu", "#aa7add", "#5b488f"],
    ["Merah muda", "#ff93b3", "#b14573"],
  ],
};
export function profile(input = {}) {
  const clean = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const result = {
    name: clean(input?.name, 16) || "Petani",
    farm: clean(input?.farm, 20) || "Kenanga",
  };
  for (const [k, list] of Object.entries(options)) {
    const v = input?.[k];
    result[k] = Number.isInteger(v) && v >= 0 && v < list.length ? v : 0;
  }
  return result;
}
const hairTop = [
  "......xxxxx",
  "....xxTTTBBxx",
  "...xTTTBBBBBBx",
  "..xTTBBBBBBBBBx",
  "..xBBBBBBBBBBBx",
  "..xBBTBBBBBBBBx",
];
const hats = [
  null,
  [],
  [
    "......xxxxx",
    "....xxaaaraxx",
    "...xaarrrrrrrx",
    "...xarrrwwrrrx",
    "...xrrrrywrrrx",
    "...xrrrrrrrrrxxx",
    "...xxxxxxxxxxxxxx",
  ],
  [],
  [
    "......xxxxx",
    "....xxaaarrxx",
    "...xaaarrrarrx",
    "...xaarrrrrrrx",
    "..xrrrwwwrrrrrx",
    "..xwwwrrrwwwrrx",
    "..xrrrrrrrrrrrx",
  ],
];
// Overlay individual hair locks at the sides of the face without replacing the eyes.
export function dress(sprites, input) {
  const p = profile(input);
  const [, skin, shade] = options.skin[p.skin];
  const [, dark, hair] = options.hair[p.hair];
  const [, light, cloth] = options.outfit[p.outfit];
  const colors = { B: dark, T: hair, p: skin, s: shade, v: light, u: cloth };
  const frames = {};
  for (const name of ["hero", "heroSide", "heroBack"]) {
    const side = name === "heroSide",
      back = name === "heroBack";
    const rows = sprites[name]
      .split("\n")
      .map((r, i) => [
        ...(i < 13 ? r.replaceAll("b", "B").replaceAll("t", "T") : r).padEnd(
          18,
          ".",
        ),
      ]);
    const paint = (x, y, pattern) =>
      [...pattern].forEach((c, i) => {
        if (c !== ".") rows[y][x + i] = c;
      });
    if (p.hat !== 0) {
      for (let i = 0; i < 7; i++) rows[i] = Array(18).fill(".");
      hairTop.forEach((r, i) => paint(0, i + 2, r));
      const cap = hats[p.hat];
      cap.forEach((r, i) => paint(0, i + 1, r));
      if (p.hat === 2 && side) paint(12, 7, "raaaxx");
      if (p.hat === 4 && !side) paint(1, 7, "xrrx");
    }
    if (p.style === 1) {
      for (let y = 9; y < 14; y++) {
        paint(2, y, y === 13 ? "xxx" : "xTB");
        if (!side) paint(12, y, y === 13 ? "xxx" : "BBx");
        if (back && y <= 12) paint(5, y, "BBTBTBB");
      }
      if (!back) paint(side ? 6 : 5, 8, side ? "TBBTB" : "TBBBTBB");
    } else if (p.style === 2) {
      for (const x of side ? [1] : [1, 13]) {
        ["xBBx", "xTBx", "xBTx", "xBBx", "xarx", ".xx"].forEach((r, j) =>
          paint(x, j + 10, r),
        );
      }
      if (!side && !back) paint(5, 8, "BBpppTB");
    } else if (p.style === 3) {
      for (const x of side ? [1] : [1, 13]) {
        ["xTBx", "xBBx", "xTBx", ".xx"].forEach((r, j) => paint(x, j + 8, r));
      }
      paint(4, 7, "BTBBTBBTB");
      if (!back) paint(4, 8, "BBTppBB");
      if (p.hat === 1 || p.hat === 3) {
        paint(3, 4, "xTTBBBTTBBx");
        paint(4, 2, "xTBxxTTBx");
      }
    }
    if (p.hat === 3) {
      const x = side ? 3 : 11;
      [".ww.", "wyyw", "wyyw", ".wwg"].forEach((r, i) => paint(x, i + 4, r));
    }
    // Leave clear skin on either side of the eyes, including under the longer fringes.
    if (!side && !back) {
      paint(6, 9, "pxppxp");
      paint(6, 10, "pxppxp");
    }
    frames[name] = rows.map((row) => row.map((c) => colors[c] || c));
  }
  frames.workingHead = frames.heroSide.slice(0, 13);
  return { frames, skin, cloth, light };
}
