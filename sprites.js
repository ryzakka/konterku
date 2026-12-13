function ellipse(ctx, color, x, y, rx, ry) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

const names = { alya: "Alya", arga: "Arga" };
const labels = { up: "Atas", down: "Bawah", left: "Kiri", right: "Kanan" };
const directionColumns = { down: 0, up: 1, left: 2, right: 3 };
// Each crop records source x, y, width, height, and the horizontal head anchor.
const crops = {
  alya: [
    [[[173, 3, 155, 499, 82], [508, 3, 152, 498, 73], [876, 3, 148, 498, 74], [1207, 3, 144, 498, 71]], [[172, 515, 173, 498, 82], [491, 515, 173, 497, 92], [786, 517, 270, 493, 156], [1158, 517, 268, 493, 122]]],
    [[[173, 4, 162, 500, 82], [491, 3, 168, 498, 90], [778, 5, 298, 491, 172], [1155, 4, 297, 492, 122]], [[172, 516, 158, 492, 82], [497, 516, 165, 492, 86], [867, 517, 153, 492, 74], [1203, 517, 189, 492, 76]]],
    [[[171, 5, 156, 496, 84], [460, 4, 166, 497, 90], [860, 5, 178, 494, 90], [1203, 5, 185, 494, 74]], [[170, 516, 161, 491, 85], [463, 517, 166, 492, 88], [867, 518, 163, 490, 74], [1196, 518, 189, 491, 82]]],
    [[[168, 5, 156, 493, 85], [458, 5, 169, 483, 89], [809, 5, 217, 487, 111], [1165, 5, 218, 487, 102]], [[168, 516, 163, 496, 86], [460, 516, 171, 496, 90], [815, 518, 208, 493, 99], [1164, 519, 221, 493, 109]]],
  ],
  arga: [
    [[[163, 3, 156, 494, 76], [505, 4, 154, 493, 77], [898, 5, 131, 492, 55], [1221, 5, 132, 492, 76]], [[161, 515, 167, 499, 76], [491, 515, 170, 498, 91], [820, 517, 250, 492, 126], [1181, 518, 260, 491, 128]]],
    [[[159, 3, 167, 481, 79], [465, 4, 168, 481, 88], [785, 5, 276, 471, 138], [1152, 5, 290, 471, 138]], [[157, 513, 162, 494, 78], [471, 515, 175, 491, 85], [838, 516, 168, 491, 82], [1207, 516, 185, 491, 97]]],
    [[[141, 2, 177, 491, 96], [443, 4, 168, 489, 85], [797, 5, 192, 487, 94], [1206, 6, 197, 486, 87]], [[154, 515, 167, 490, 82], [443, 515, 175, 489, 87], [807, 518, 180, 485, 84], [1207, 517, 194, 486, 94]]],
    [[[131, 2, 172, 494, 88], [445, 4, 179, 489, 82], [769, 4, 219, 489, 90], [1150, 5, 212, 488, 114]], [[136, 515, 171, 493, 82], [439, 515, 180, 489, 91], [765, 516, 208, 490, 94], [1161, 518, 213, 488, 109]]],
  ],
};
const images = Object.fromEntries(
  [...document.querySelectorAll("[data-art]")].map(image => [image.dataset.art, image]),
);

const sheetNames = ["poses", "langkah", "transisi", "tumpuan"];
const idle = { sheet: 0, row: 0, heightFactor: 1 };
// Each half-cycle has a contact, weight transfer, and passing pose.
const walk = [
  { sheet: 0, row: 1, heightFactor: 1 },
  { sheet: 3, row: 1, heightFactor: .984 },
  { sheet: 1, row: 1, heightFactor: 1.008 },
  { sheet: 1, row: 0, heightFactor: 1 },
  { sheet: 3, row: 0, heightFactor: .984 },
  { sheet: 2, row: 0, heightFactor: 1.008 },
];
function drawSprite(ctx, character, direction, pose, x, y, height) {
  const [sx, sy, width, sourceHeight, anchorX] =
    crops[character][pose.sheet][pose.row][directionColumns[direction]];
  const sheet = images[`${character}-${sheetNames[pose.sheet]}`];
  const drawHeight = height * pose.heightFactor;
  const scale = drawHeight / sourceHeight;
  ctx.drawImage(sheet, sx, sy, width, sourceHeight,
    x - anchorX * scale, y - drawHeight, width * scale, drawHeight);
}
