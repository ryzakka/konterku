import { atmosphere } from "./udara.js";
import { farmArt } from "./seni.js";
import { livestock, slots } from "./ternak.js";

export function geometry(width, height) {
  const portrait = width < height * 1.12;
  const w = portrait ? 304 : 604,
    h = portrait ? 510 : 326,
    cols = portrait ? 2 : 4;
  const spots = Array.from({ length: 8 }, (_, i) => ({
    x: (portrait ? [83, 221] : [102, 212, 392, 502])[i % cols],
    y: 118 + Math.floor(i / cols) * (portrait ? 99 : 110),
  }));
  return { w, h, cols, spots, portrait };
}
function background(canvas, geo, outside, count) {
  const { w, h, spots, portrait } = geo;
  const pen = canvas.getContext("2d");
  const { box, oval, fence, flower, woodland, bush, sprite } = farmArt(pen);
  let seed = 167;
  function rand(n) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((n * seed) / 2147483647);
  }
  const marginX = Math.floor((canvas.width - w) / 2),
    marginY = Math.floor((canvas.height - h) / 2);
  pen.translate(marginX, marginY);
  const dark = "#432333",
    edge = "#6a3529",
    shadow = "#88492e",
    light = "#ffca76";
  if (outside) {
    box(-marginX, -marginY, canvas.width, canvas.height, "#7cc85c");
    for (let i = 0; i < 800; i++) {
      const x = rand(canvas.width) - marginX,
        y = rand(canvas.height) - marginY;
      if (i % 6 === 0) oval(x, y, 12 + rand(22), 6 + rand(6), "#70bc53");
      for (let j = 0; j < 6; j++)
        box(
          x + rand(20),
          y + rand(10),
          1 + rand(3),
          2,
          j % 2 ? "#62ad46" : "#9adb68",
        );
      if (i % 5 === 0) flower(x, y, ["w", "a", "y"][i % 3]);
    }
    // Short clumps of fresh grass between the grazing animals.
    for (let i = 0; i < (portrait ? 44 : 60); i++) {
      const x = rand(w - 72) + 36,
        y = rand(h - 124) + 80;
      if (Math.abs(x - w / 2) < 28 && y > h - 75) continue;
      for (let j = 0; j < 7; j++) {
        const a = x + rand(27) - 13,
          b = y + rand(12) - 6;
        oval(a, b, 4, 2, "#5baa46");
        for (let k = -1; k <= 1; k++) {
          const tip = b - 3 - rand(4);
          box(a + k * 2, tip, 2, b - tip, "#3e9544");
          box(a + k * 3, tip - 1, 2, 3, k ? "#a9dc4e" : "#dbeb73");
        }
      }
    }
    for (let j = -marginY; j <= 52; j += 32)
      for (let x = -marginX - 18; x < w + marginX + 42; x += 30)
        woodland(x + rand(12), j + rand(7), rand(2));
    for (let x = -marginX; x < w + marginX; x += 27) bush(x, 49 + rand(5));
    const left = w / 2 - (portrait ? 144 : 288),
      right = w - left;
    fence(left, 65, (right - left) / 16);
    for (let d of [-1, 1]) {
      const a = d < 0 ? left : right;
      for (let y = 66; y < h - 22; y += 16) {
        box(a - 2, y, 5, 16, edge);
        box(a - 1, y, 3, 16, "s");
        if (y % 32 === 2) fence(a, y, 0);
        if (rand(3) === 1) bush(a + 13 * d, y + 4);
      }
      for (
        let x = a + 30 * d;
        Math.abs(x - w / 2) < w / 2 + marginX + 32;
        x += 33 * d
      )
        for (let y = 70; y < h + marginY + 30; y += 38) woodland(x, y, rand(2));
    }
    for (let y = h - 40; y < h + marginY + 4; y += 4) {
      const x = w / 2 + Math.round(5 * Math.sin(y / 19)),
        size = 18 + rand(5);
      box(x - size, y, size * 2, 4, "#efc77c");
      box(x - size + rand(28), y, 3, 2, "#dba353");
    }
    fence(left, h - 18, (w / 2 - 16 - left) / 16);
    fence(w / 2 + 16, h - 18, (w / 2 - 16 - left) / 16);
    for (let x = left + 10; x < right; x += 18)
      if (Math.abs(x - w / 2) > 32) bush(x, h - 3 + rand(6));
    // Trough and wildflower corners by the tree line.
    for (const x of [left + 22, right - 60]) {
      box(x, 51, 40, 18, dark);
      box(x + 2, 53, 36, 14, "t");
      box(x + 3, 54, 34, 10, "u");
      box(x + 4, 55, 32, 7, "#67cde2");
      box(x + 7, 56, 13, 2, "w");
      for (let j of [3, 32]) box(x + j, 63, 4, 5, "b");
    }
    return;
  }
  // Thick joists, irregular plank seams and shafts of sunlight.
  box(-marginX, -marginY, canvas.width, canvas.height, "#341d28");
  for (let y = -marginY; y < h + marginY; y += 12) {
    const floor = y >= 56;
    for (let x = -marginX - rand(45); x < w + marginX;) {
      const length = 40 + rand(57);
      const tone = floor
        ? ["#b9693f", "#b1653d", "#c17645"][rand(3)]
        : ["#854328", "#733528", "#92492d"][rand(3)];
      box(x, y, length - 1, 11, tone);
      box(x + 1, y, length - 3, 2, floor ? "#d5894d" : "#aa6131");
      box(x + 3, y + 5, 2, 2, edge);
      box(x + length - 5, y + 5, 2, 2, edge);
      for (let j = 0; j < 4; j++)
        box(x + rand(length - 11), y + 2 + rand(8), 4 + rand(7), 1, shadow);
      x += length;
    }
  }
  function beam(x, y, width, height) {
    box(x - 2, y - 2, width + 4, height + 4, dark);
    box(x, y, width, height, edge);
    box(x + 1, y + 1, width - 3, height - 4, "#9a5130");
    box(
      x + 1,
      y + 1,
      width > height ? width - 2 : 2,
      width > height ? 2 : height - 4,
      "#d58645",
    );
    for (const dx of [3, width - 5])
      for (const dy of [3, height - 6]) box(x + dx, y + dy, 2, 2, dark);
  }
  beam(-marginX, 2, canvas.width, 10);
  beam(-marginX, 54, canvas.width, 7);
  for (let x of [9, w / 2 - 6, w - 21]) beam(x, 3, 12, 65);
  for (let x of portrait ? [76, 227] : [93, 216, 388, 511]) {
    box(x - 26, 13, 52, 41, dark);
    box(x - 23, 15, 46, 36, "s");
    box(x - 21, 17, 42, 30, "u");
    box(x - 20, 18, 40, 27, "#76cce4");
    box(x - 17, 21, 12, 3, "w");
    for (let k = 0; k < 6; k++) box(x - 20 + k * 7, 33 - rand(5), 6, 10, "g");
    box(x - 20, 39, 40, 6, "i");
    box(x - 1, 17, 3, 29, edge);
    box(x - 21, 29, 42, 3, edge);
    box(x - 28, 46, 56, 6, dark);
    box(x - 26, 46, 52, 3, light);
    for (let j = 0; j < 45; j++)
      box(
        x - 20 - Math.floor(j * 0.45),
        62 + j,
        42 + Math.floor(j * 0.45),
        1,
        "#ffdf7e26",
      );
  }
  function lantern(x, y) {
    box(x - 1, y - 20, 3, 22, dark);
    for (let j of [25, 17, 12]) oval(x, y + 7, j, j, "#ffb7391e");
    box(x - 7, y, 15, 18, dark);
    box(x - 5, y + 2, 11, 13, "o");
    box(x - 3, y + 3, 7, 11, "y");
    box(x - 1, y + 5, 3, 8, "w");
    box(x - 9, y - 1, 19, 4, dark);
    box(x - 5, y - 4, 11, 3, "t");
  }
  for (let x of portrait ? [23, w - 23] : [36, 154, w / 2, 450, w - 36])
    lantern(x, 26);
  for (let x of [10, w - 20]) beam(x, 65, 10, h - 75);
  for (let i = 0; i < spots.length; i++) {
    const { x, y } = spots[i],
      width = portrait ? 45 : 51;
    box(x - width, y - 42, width * 2, 69, edge);
    box(x - width + 3, y - 39, width * 2 - 6, 63, "#c58537");
    for (let j = 0; j < 145; j++)
      box(
        x - width + 5 + rand(width * 2 - 14),
        y - 36 + rand(57),
        3 + rand(4),
        1 + rand(2),
        ["#fbb941", "#e69e33", "#ffda64"][j % 3],
      );
    for (let d of [-1, 1]) {
      beam(x + width * d - 3, y - 47, 6, 74);
      for (let k of [-43, 21]) {
        box(x + width * d - 5, y + k - 3, 11, 9, dark);
        box(x + width * d - 4, y + k - 2, 9, 5, "s");
      }
    }
    beam(x - width + 4, y - 48, width * 2 - 8, 6);
    for (let a of [x - width + 4, x + 16]) beam(a, y + 14, width - 20, 8);
    if (i >= count) {
      for (let a of [-25, 1]) sprite("hay", x + a, y - 12, 2);
      sprite("hay", x - 12, y - 27, 2);
    }
  }
  for (let j = 0; j < 260; j++) {
    const x = rand(w),
      y = rand(h - 70) + 70;
    if (spots.every((q) => Math.abs(q.y - y) > 28 || Math.abs(q.x - x) > 55))
      box(x, y, 2 + rand(4), 1, "#ffcb68");
  }
  for (let d of [-1, 1]) {
    const x = w / 2 + d * (portrait ? 61 : 121);
    for (let k = 0; k < (portrait ? 2 : 5); k++)
      sprite("hay", x + d * k * 22 - 10, h - 30, 2);
    beam(d < 0 ? 10 : w / 2 + 34, h - 10, w / 2 - 44, 9);
    lantern(w / 2 + d * 35, h - 25);
  }
  box(w / 2 - 28, h - 28, 56, 28, edge);
  box(w / 2 - 26, h - 27, 52, 27, "#a7392e");
  for (let d of [-1, 1]) box(w / 2 + 22 * d, h - 27, 3, 27, "y");
}
export function roomRenderer() {
  let bg, signature, geo;
  return function drawRoom(ctx, state, room, time) {
    const { width, height } = ctx.canvas,
      { outside, actor, selected, animals } = room;
    const key = [width, height, outside, state.barn].join("/");
    if (key !== signature) {
      bg = document.createElement("canvas");
      bg.width = width;
      bg.height = height;
      geo = room.geo;
      background(bg, geo, outside, slots(state));
      signature = key;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.translate(
      Math.floor((width - geo.w) / 2),
      Math.floor((height - geo.h) / 2),
    );
    const { box, oval, sprite, centeredSprite, stockSprite, farmer } =
      farmArt(ctx);
    const effect = room.effect;
    if (!outside)
      geo.spots.slice(0, slots(state)).forEach(({ x, y }, i) => {
        const a = state.herd[i];
        box(x - 16, y + 14, 32, 10, "x");
        box(x - 14, y + 15, 28, 7, "b");
        if (
          a?.fed === state.day &&
          !(
            effect?.index === i &&
            effect.item === "hay" &&
            time - effect.start < 0.6
          )
        )
          for (let k = 0; k < 9; k++)
            box(x - 13 + k * 3, y + 10 + (k % 3), 3, 8, k % 2 ? "y" : "l");
        if (!a || a.outside) {
          const type = a ? "grass" : "coin";
          sprite(type, x - 6, y - 14);
        }
      });
    const things = animals
      .filter(Boolean)
      .concat(actor)
      .sort((a, b) => a.y - b.y);
    for (const obj of things) {
      if (obj === actor) {
        farmer(actor, room.route[0], time);
        continue;
      }
      const { i } = obj,
        a = state.herd[i],
        x = Math.round(obj.x),
        y = Math.round(obj.y);
      if (selected === i) oval(x, y + 1, 26, 6, "#fff29b");
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.28, 1.28);
      const engaged = selected === i && !room.route.length;
      const age = effect?.index === i ? time - effect.start : Infinity;
      const bounce = age < 1 ? Math.abs(Math.sin(age * 9)) * 3 : 0;
      stockSprite(
        a.kind,
        0,
        -bounce,
        time,
        i,
        outside && !engaged,
        engaged ? Math.sign(actor.x - x) : 0,
      );
      ctx.restore();
      if (selected === i) {
        box(x - 30, y - 51, 60, 14, "x");
        box(x - 29, y - 50, 58, 12, "#f6c484");
        for (let k = 0; k < 5; k++)
          sprite(
            k < (a.bond || 0) ? "heart" : "heartEmpty",
            x - 26 + k * 11,
            y - 47,
            1,
          );
      } else if (a.fed !== state.day) {
        oval(x + 21, y - 32, 10, 9, "x");
        oval(x + 21, y - 33, 9, 8, "w");
        sprite("hay", x + 15, y - 37);
      } else if (a.last !== state.day) {
        sprite(livestock[a.kind].item, x + 15, y - 40);
      }
      if (age > 0.62 && age < 1.62 && effect.item !== "heart") {
        const t = age - 0.62;
        const left = x > actor.x ? 40 : -40;
        const top = y - 26 - 17 * t;
        oval(x + left, Math.round(top), 17, 17, "x");
        oval(x + left, Math.round(top), 16, 16, "w");
        centeredSprite(effect.item, x + left, top);
      }
    }
    if (outside) atmosphere(ctx, farmArt(ctx), state, time, "field");
    for (let d of [-1, 1])
      for (let i = 0; i < 7; i++)
        box(
          geo.w / 2 + d * i * 2 - 1,
          geo.h - 8 - i * 2 + Math.sin(time * 4) * 2,
          4,
          3,
          "l",
        );
  };
}
