import { workPose, workstation, affection } from "./gerak-desa.js";
import { residents } from "./kampung.js";
import { emblems, places } from "./jadwal-desa.js";

const skinTones = [
  "#f5ae70",
  "#ffca93",
  "#df9059",
  "#ffcca5",
  "#db8858",
  "#ffb87f",
];
const ink = "#402332";
const themes = [
  ["#29415e", "#517da1", "#89bbcb"],
  ["#7c3048", "#ca5261", "#ff9990"],
  ["#275039", "#56834a", "#b2d170"],
  ["#225062", "#339894", "#91e1ce"],
  ["#40354b", "#7c5060", "#ca7a51"],
  ["#8e3d2e", "#cf642f", "#ffb952"],
];
const wares = [
  ["log", "hammer", "axe", "log", "rock"],
  ["carrot", "tomato", "corn", "kentang", "stroberi"],
  ["egg", "milk", "hay", "egg", "milk"],
  ["mint", "teh-madu", "jahe", "daun-teh", "carrot"],
  ["batangan-tembaga", "beliung", "batangan-besi", "hammer", "batu-bara"],
  ["telur-rebus", "sup-labu", "teh-madu", "milk", "nasi-sayur"],
];

export function drawCrowd(ctx, art, s, people, t) {
  const { box, oval, sprite } = art;
  for (const p of people) {
    const { x, y, i } = p,
      r = residents[i];
    const hair = [
      "#763727",
      "#422037",
      "#995034",
      "#52394e",
      "#393347",
      "#974b29",
    ][i];
    const skin = skinTones[i];
    const walking = p.walking,
      step = walking ? Math.round(Math.sin(t * 15) * 2) : 0;
    const working = p.room?.startsWith("work");
    const bob = working ? workPose(i, t).bend : Math.round(Math.sin(t * 3 + i));
    const side = walking && p.dx !== 0;
    const back = walking && p.dy < 0 && !side;
    const wave =
      !working && !walking && !p.room && p.nearby
        ? Math.max(0, Math.sin(t * 2.5 + i))
        : 0;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    oval(0, 0, 12, 4, "#35223855");
    if (side && p.dx < 0) ctx.scale(-1, 1);
    for (const d of [-1, 1]) {
      const foot = side ? step * 3 * d : d * 4,
        lift = walking ? Math.min(0, step * d) : 0;
      box(foot - 3, -9, 7, 10 + lift, ink);
      box(foot - 2, -4 + lift, 4, 3, "b");
    }
    ctx.translate(0, bob - Math.abs(step));
    box(-9, -18, 19, 13, ink);
    box(-8, -17, 17, 10, r.color);
    box(-3, -16, 7, 9, i === 4 ? "b" : "w");
    box(0, -15, 2, 6, "s");
    box(-7, -9, 15, 2, themes[i][0]);
    for (const d of [-1, 1]) {
      const reach = d < 0 ? wave : 0,
        arm = side ? d * (2 - step * 3) : d * (9 + 4 * reach);
      const hand = -15 + d * step - reach * (12 + Math.sin(t * 15) * 3);
      box(arm - 2, hand, 5, 8, ink);
      box(arm - 1, hand + 1, 3, 6, skin);
    }
    oval(0, -26, 12, 11, ink);
    oval(0, -26, 11, 10, hair);
    box(-9, -27, 19, 12, ink);
    box(-8, -27, 17, 11, skin);
    box(-6, -16, 13, 2, skin);
    box(-10, -31, 21, 5, hair);
    box(-7, -34, 10, 2, "#ffbe8866");
    for (const d of [-1, 1]) {
      box(d * 9 - 1, -29, 3, i % 2 ? 16 : 8, hair);
      box(d * 4 - 1, -24, 2, Math.sin(t * 2 + i) > 0.992 ? 1 : 4, ink);
      box(d * 6 - 1, -20, 3, 2, "#e88266");
    }
    box(-1, -18, 3, 1, ink);
    if (i === 0 || i === 4) {
      box(-6, -16, 13, 3, hair);
      box(-4, -13, 9, 1, hair);
    }
    if (i === 1) {
      oval(8, -30, 4, 4, "a");
      box(7, -31, 3, 3, "l");
    }
    if (i === 2) {
      box(-9, -37, 19, 8, "d");
      box(-8, -36, 17, 6, "g");
      box(-13, -32, 25, 4, "d");
      box(-12, -32, 23, 2, "h");
    }
    if (i === 3) {
      box(-10, -38, 21, 10, ink);
      box(-9, -37, 19, 8, "w");
      box(-1, -36, 3, 6, "g");
      box(-3, -34, 7, 2, "g");
      for (const a of [-8, 1]) {
        box(a, -25, 8, 1, "x");
        box(a, -20, 8, 1, "x");
        box(a, -25, 1, 5, "x");
        box(a + 7, -25, 1, 5, "x");
      }
    }
    if (i === 4) {
      box(-11, -32, 23, 4, "r");
      box(9, -32, 4, 7, "s");
    }
    if (i === 5) {
      for (let k = -1; k <= 1; k++) oval(k * 7, -37, 6, 5, "w");
      box(-10, -35, 21, 6, "w");
      box(-10, -30, 21, 2, "s");
    }
    if (back) {
      oval(0, -23, 10, 10, hair);
      box(-8, -25, 17, 8, hair);
      box(-7, -20, 4, 2, "#fff2b425");
      box(-4, -12, 9, 4, r.color);
    } else if (side) {
      oval(-4, -25, 7, 9, hair);
      box(-8, -29, 8, 9, hair);
      box(8, -23, 3, 4, skin);
    }
    if (!walking && !p.room && !p.scene) {
      const food =
        p.action === "Makan siang" || p.action === "Piknik hari libur";
      const held = food
        ? "nasi-sayur"
        : ["hammer", "tulip", "milk", "mint", "beliung", "telur-rebus"][i];
      const lift = food ? Math.max(0, Math.sin(t * 3 + i)) : 0;
      sprite(
        held,
        6 - lift * 9,
        -17 - lift * 7 + Math.round(Math.sin(t * 3) * 2),
      );
    }
    if (working) ctx.scale(-1, 1);
    if (!p.scene && s.friends[i].talk !== s.day && !walking) {
      oval(15, -41, 8, 6, "x");
      oval(15, -41, 7, 5, "w");
      box(10, -37, 3, 3, "w");
      for (let a = -3; a <= 3; a += 3)
        box(14 + a, -42 - Math.max(0, Math.sin(t * 6 - a + i)) * 2, 2, 2, "b");
    }
    ctx.restore();
  }
}

// Interior coordinates match the walkable floor in roomBlocked().
export function drawInterior(ctx, art, s, player, t, target) {
  const { box, oval, sprite, farmer } = art;
  const b = places[player.room],
    i = b.owner,
    home = b.home,
    forge = i === 4 && !home,
    clinic = i === 3 && !home;
  const [dark, base, lit] = themes[i],
    stock = wares[i];
  const frame = (x, y, w, h, color, line = ink) => {
    box(x, y, w, h, line);
    box(x + 2, y + 2, w - 4, h - 4, color);
  };
  const panel = (x, y, w, h, c = "#b86638") => {
    frame(x, y, w, h, c);
    box(x + 2, y + 2, w - 4, 2, "#ffc97b");
    box(x + 2, y + h - 6, w - 4, 4, "#70372b");
    box(x + 3, y + 5, 2, h - 12, "#f8a550");
  };
  function glow(x, y, r, c) {
    const f = ctx.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, c);
    f.addColorStop(1, "transparent");
    ctx.fillStyle = f;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function rug(x, y, w, h) {
    frame(x, y, w, h, dark);
    frame(x + 4, y + 4, w - 8, h - 8, base, lit);
    for (let a = x + 10; a < x + w - 5; a += 9)
      for (let j of [y + 7, y + h - 11]) {
        box(a, j, 3, 3, lit);
        box(a - 1, j + 1, 5, 1, lit);
      }
    for (const d of [-1, 1])
      for (let k = 0; k < 9; k++)
        for (let l of [-1, 1])
          box(x + w / 2 + k * d * 2, y + h / 2 + l * (8 - k), 2, 2, lit);
  }
  function plant(x, y) {
    oval(x, y, 12, 4, "#461b2455");
    frame(x - 8, y - 12, 16, 13, "#d65a36");
    frame(x - 10, y - 15, 20, 7, "#ffa659");
    for (let j of [-1, 1, 0]) {
      oval(x + j * 6, y - 20 + (j ? 2 : -5), 6, 8, "d");
      oval(x + j * 6, y - 22 + (j ? 2 : -5), 5, 6, "g");
      box(x + j * 6 - 2, y - 24 + (j ? 2 : -5), 3, 6, "#a2d555");
    }
  }
  function bed(x, y) {
    panel(x, y, 64, 70);
    frame(x + 4, y + 5, 56, 58, "#ffe6bb");
    for (const a of [8, 34]) frame(x + a, y + 7, 22, 13, "w", "#cb8765");
    frame(x + 4, y + 20, 56, 41, base, dark);
    box(x + 6, y + 22, 52, 6, lit);
    box(x + 9, y + 29, 4, 28, lit);
    for (let j = 0; j < 4; j++) box(x + 16 + j * 10, y + 41, 4, 4, lit);
    panel(x, y + 57, 64, 12);
  }
  function shelves(x, y, w) {
    panel(x, y, w, 64);
    for (let j = 0; j < 3; j++) {
      box(x + 5, y + 5 + j * 18, w - 10, 16, "#633337");
      for (let k = 0; k < Math.floor((w - 8) / 16); k++) {
        const a = x + 7 + k * 16,
          h = y + 7 + j * 18;
        if ((k + j) % 3 === 0) {
          for (let l = 0; l < 3; l++) {
            box(
              a + l * 4,
              h + 2 + l,
              4,
              12 - l,
              ["#dc7645", lit, "#ecc36a"][l],
            );
            box(a + l * 4, h + 8, 3, 2, "w");
          }
        } else if (clinic) {
          frame(
            a + 2,
            h + 4,
            11,
            11,
            ["#6bdcc2", "#65aaf7", "#ff7171"][(k + j) % 3],
          );
          box(a + 4, h + 1, 6, 5, "w");
          box(a + 4, h + 7, 7, 3, "w");
        } else sprite(stock[(j + k) % 5], a, h);
      }
      box(x + 4, y + 21 + j * 18, w - 8, 2, "#f7b462");
    }
  }
  function windowAt(x, y) {
    panel(x, y, 48, 48);
    frame(
      x + 5,
      y + 5,
      38,
      35,
      s.hour >= 18 ? "#4f497d" : s.rain ? "#8eaad1" : "#8cdcf0",
    );
    for (let j = 0; j < 4; j++)
      oval(x + 12 + j * 8, y + 31, 5, 6, s.hour >= 18 ? "#2c365d" : "#579951");
    box(x + 22, y + 5, 4, 35, "b");
    box(x + 5, y + 20, 38, 3, "b");
    for (let j = 0; j < 6; j++) {
      box(x + 3 + j * 7, y + 1, 7, 10, j % 2 ? base : lit);
      oval(x + 6 + j * 7, y + 11, 3, 2, j % 2 ? base : lit);
    }
    panel(x - 3, y + 38, 54, 10);
    if (s.hour < 17 && !s.rain) glow(x + 24, y + 43, 59, "#ffed9e51");
  }
  // Dark roof outline, plank floor, wallpaper, skirting and joists.
  const w = ctx.canvas.width,
    h = ctx.canvas.height;
  box(210 - w / 2, 135 - h / 2, w + 2, h + 2, "#26172b");
  for (let j = 0; j < h; j += 12)
    box(210 - w / 2, 135 - h / 2 + j, w + 1, 2, "#301d32");
  frame(14, 13, 392, 250, "#643b34");
  frame(20, 19, 380, 238, forge ? "#423544" : "#a75637");
  for (let y = 92; y < 249; y += 13)
    for (let x = 24; x < 396; x++) {
      const q = Math.floor((x + (y % 2) * 23) / 47);
      if ((x + (y % 2) * 23) % 47 === 0) continue;
      box(
        x,
        y,
        1,
        12,
        forge
          ? ["#71535b", "#674e5a", "#765960"][(q + y) % 3]
          : clinic
            ? ["#c69874", "#e3bb93", "#dfaf86"][(q + y) % 3]
            : ["#cc7947", "#d9874d", "#df9556"][(q + y) % 3],
      );
      box(x, y, 1, 2, "#ffe2a344");
      if ((x * 37 + y * 19) % 57 === 1) box(x, y + 5, 5, 2, "#381d3533");
    }
  frame(24, 21, 372, 74, forge ? "#715162" : clinic ? "#a1d5be" : "#f5bb78");
  for (let x = 28; x < 393; x += 8) {
    box(x, 23, 2, 64, "#67263820");
    if (x % 16 === 4)
      for (let y = 34; y < 80; y += 16) box(x + 3, y, 3, 3, "#fff2b667");
  }
  for (let y of [18, 84]) panel(20, y, 380, 13);
  for (let x of [20, 116, 292, 386]) panel(x, 23, 14, 74);
  for (let x of [141, 232]) windowAt(x, 35);
  shelves(38, 32, 73);
  shelves(309, 32, 71);
  frame(187, 27, 46, 50, dark);
  frame(190, 29, 40, 44, base, lit);
  sprite(home ? "house" : emblems[i], 198, 38, 2);
  rug(131, 162, 158, 67);
  for (let x of [21, 387]) panel(x, 91, 12, 159);
  if (home) {
    bed(44, 97);
    panel(311, 106, 64, 46);
    for (let j = 0; j < 2; j++) {
      frame(315, 123 + j * 12, 56, 12, "t");
      box(338, 127 + j * 12, 10, 3, "l");
    }
    plant(359, 118);
    sprite(stock[0], 319, 95, 2);
    rug(137, 107, 146, 76);
    panel(164, 125, 92, 46);
    sprite("teh-madu", 176, 112, 2);
    sprite(stock[1], 218, 112, 2);
    for (let x of [128, 264]) {
      panel(x, 126, 28, 28);
      panel(x, 119, 28, 14);
    }
    if (player.people.some((p) => p.action === "Tidur")) {
      oval(76, 113, 12, 9, "x");
      oval(76, 115, 9, 6, "p");
      for (const a of [-5, 2]) box(76 + a, 114, 4, 1, "x");
      for (let j = 0; j < 3; j++) {
        const x = 84 + j * 6,
          y = 90 - j * 7 + Math.sin(t * 3 + j) * 2;
        box(x, y, 6, 1, "w");
        box(x, y + 4, 6, 1, "w");
        for (let k = 0; k < 3; k++) box(x + 4 - k, y + 1 + k, 2, 1, "w");
      }
    }
    if (i === 1 || i === 3)
      for (let j = 0; j < 3; j++) {
        plant(316 + j * 23, 191 + 4 * (j % 2));
        art.flower(316 + j * 23, 166 + 4 * (j % 2), j % 2 ? "a" : "y");
      }
  } else if (forge) {
    frame(42, 84, 63, 67, "#503a4c");
    for (let j = 0; j < 6; j++)
      for (let a = 0; a < 4; a++) {
        const x = 44 + a * 14 + (j % 2) * 3;
        box(x, 87 + j * 10, 13, 9, "#92646a");
        box(x, 87 + j * 10, 12, 2, "#d18a6e");
      }
    frame(49, 103, 49, 37, "#2a2032");
    frame(42, 137, 63, 14, "#826578");
    for (let j = 0; j < 12; j++) {
      const height = 13 + Math.round(12 * Math.sin(t * 7 + j * 1.4));
      box(54 + j * 3, 137 - height, 4, height, "o");
      box(54 + j * 3, 128 + Math.sin(j + t * 8) * 6, 4, 7, "y");
    }
    glow(72, 123, 69, "#ff8c3088");
    for (let j = 0; j < 10; j++)
      box(
        52 + 4 * j + Math.sin(t * 4 + j) * 3,
        119 - ((j * 14 + t * 20) % 41),
        2,
        3,
        "y",
      );
    for (let x of [44, 309])
      for (let j = 0; j < 3; j++) {
        const a = x + 17 * j;
        frame(a, 166, 18, 16, "#885744");
        sprite(j % 2 ? "batu-bara" : "bijih-besi", a + 2, 161);
      }
    panel(320, 112, 52, 44);
    frame(326, 101, 42, 17, "k");
    frame(336, 112, 22, 20, "#594854");
    sprite("hammer", 333, 84, 2);
  } else if (clinic) {
    bed(43, 92);
    bed(316, 92);
    for (const x of [76, 349]) {
      box(x - 8, 130, 16, 5, "w");
      box(x - 2, 125, 5, 15, "w");
    }
  } else if (i === 5) {
    // Cast iron range, soup pot and a table for two.
    panel(41, 106, 63, 46);
    frame(44, 109, 57, 36, "#645368");
    frame(49, 124, 46, 17, "x");
    box(51, 131, 42, 8, "o");
    for (let j = 0; j < 5; j++)
      box(55 + j * 8, 129 + Math.sin(t * 7 + j) * 3, 5, 7, "y");
    frame(49, 94, 43, 24, "k");
    oval(70, 95, 22, 7, "x");
    oval(70, 95, 20, 5, "o");
    for (let j = 0; j < 5; j++)
      oval(
        59 + j * 6 + Math.sin(t + j) * 3,
        89 - ((t * 14 + j * 5) % 28),
        4,
        4,
        "#fff5de99",
      );
    for (const x of [315, 366]) {
      panel(x, 104, 13, 37);
      panel(x - 4, 129, 20, 14);
    }
    oval(346, 132, 29, 17, "x");
    oval(346, 129, 27, 16, "t");
    oval(346, 125, 27, 16, "s");
    sprite("teh-madu", 330, 110, 2);
    sprite("telur-rebus", 353, 114);
  } else if (i === 0) {
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 4 - k; j++) {
        const a = 49 + j * 15 + k * 7,
          y = 143 - k * 12;
        oval(a, y, 9, 8, "x");
        oval(a, y, 7, 6, "s");
        oval(a, y, 4, 4, "b");
        oval(a, y, 3, 2, "t");
      }
    panel(314, 105, 64, 45);
    for (let j = 0; j < 6; j++) box(316, 109 + j * 5, 60, 2, "s");
    sprite("axe", 318, 94, 2);
    sprite("hammer", 346, 98, 2);
  } else if (i === 2) {
    for (let x of [43, 318]) {
      frame(x, 109, 59, 37, "#86432c");
      for (let j = 0; j < 25; j++)
        box(x + 3 + j * 2, 103 + Math.sin(j * 7) * 4, 2, 28, j % 2 ? "y" : "s");
      for (let y of [123, 138]) panel(x - 2, y, 63, 10);
      sprite("hen", x + 11 + Math.sin(t + x) * 5, 92 + Math.sin(t * 4), 2);
    }
  } else {
    for (let x of [43, 318]) {
      panel(x, 99, 59, 53);
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 2; k++) {
          frame(x + 4 + j * 26, 99 + k * 20, 26, 23, "#7e3d30", "t");
          sprite(
            stock[(j + 2 * k + (x === 43 ? 0 : 1)) % 5],
            x + 5 + j * 26,
            94 + k * 20,
            2,
          );
        }
    }
  }
  if (!home && i === 1) {
    for (let x of [51, 325])
      for (let j = 0; j < 3; j++) {
        plant(x + j * 20, 179);
        art.flower(x + j * 20, 153, j === 1 ? "a" : "w");
      }
    for (let x of [44, 312])
      for (let j = 0; j < 8; j++) {
        box(x + 8 * j, 24, 8, 10, j % 2 ? "w" : base);
        oval(x + 8 * j + 4, 34, 4, 4, j % 2 ? "w" : lit);
      }
  }
  for (const x of [52, 368]) {
    plant(x, 214);
    plant(x + (x === 52 ? 20 : -20), 232);
  }
  drawCrowd(
    ctx,
    art,
    s,
    player.people.filter((p) => p.action !== "Tidur"),
    t,
  );
  if (!home) {
    panel(128, 127, 164, 31);
    panel(125, 119, 170, 19);
    for (let j = 0; j < 5; j++) {
      frame(133 + 31 * j, 139, 29, 13, dark, "b");
      box(145 + 31 * j, 142, 7, 3, "s");
    }
    for (let a = 0; a < 3; a++) sprite(stock[(a + 2) % 5], 131 + a * 20, 110);
    frame(253, 103, 32, 23, "#725647");
    frame(257, 105, 22, 10, "#70c9ab");
    box(249, 118, 37, 9, "x");
    box(251, 119, 33, 5, "s");
    if (i === 5)
      for (let j = 0; j < 4; j++)
        oval(142 + 4 * j, 106 - ((t * 15 + j * 5) % 18), 3, 4, "#fff3cd80");
    if (clinic) {
      box(200, 125, 21, 7, "w");
      box(207, 119, 7, 19, "w");
    }
  }
  if (!home && player.people.length)
    workstation(art, player.people[0], t, skinTones[i]);
  for (let x of [117, 302]) {
    box(x, 25, 2, 45, "x");
    frame(x - 6, 62, 15, 20, "o");
    box(x - 3, 65, 8, 13, "l");
    box(x, 66, 3, 10, "w");
    glow(x, 72, 32 + Math.sin(t * 3), "#ffcc6055");
  }
  for (let x of [20, 235]) panel(x, 244, 165, 14);
  panel(184, 244, 52, 15);
  box(207, 244, 7, 7, "l");
  for (let j = 0; j < 4; j++) box(201 + 2 * j, 250 + j * 2, 18 - 4 * j, 2, "l");
  if (target) oval(target.x, target.y, 5, 2, "w");
  farmer(player, target, t);
  if (player.reaction) affection(art, player.x, player.y, t - player.reaction);
  if (s.outfit) sprite(s.outfit, player.x - 7, player.y - 18);
}
