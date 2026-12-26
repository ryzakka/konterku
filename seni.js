import { footprints } from "./kamera.js";
import { garland, glow } from "./hangat.js";
import { atmosphere, wind, foliage, chimney, gardenBirds } from "./udara.js";
import { farmWater } from "./riak.js";
import { dress } from "./petani.js";
import { timber, treeSize, variant, fruitSize } from "./tebang.js";
import { beforeImpact, drawAction } from "./aksi.js";
import { townAir, fountain, affection } from "./gerak-desa.js";
import { buildings } from "./jadwal-desa.js";
import { drawCrowd } from "./warna-desa.js";
import { stamp, customArt } from "./ikon.js";
import { byId } from "./barang.js";
import { treeReady } from "./ekonomi.js";
import { pasture, livestock } from "./ternak.js";
import {
  home,
  forestSign,
  riverX,
  riverWidth,
  bridgeY,
  apples,
  farmTrees,
  farmFences,
  villageFences,
  villageTrees,
  plaza,
} from "./peta.js";
import { seasonIndex, residents } from "./kampung.js";
import {
  position,
  fieldIndex,
  field,
  tile,
  plotCount,
  pond,
  inPond,
} from "./lahan.js";
const palette = {
  x: "#462836",
  b: "#83432a",
  t: "#bd6936",
  o: "#ec8731",
  y: "#ffc443",
  l: "#fff39c",
  w: "#fff9db",
  s: "#e5bb88",
  p: "#ffb37b",
  r: "#cd3934",
  a: "#ff6650",
  d: "#22504a",
  g: "#368647",
  h: "#76c640",
  i: "#c1ed56",
  u: "#295885",
  v: "#419dda",
  c: "#91edff",
  k: "#9396a0",
};
const sprites = {
  bebek: `........ggg
.......ghhhg
.......ghhxgoo
.......dgggo
.x.....xwwx
xwxxxxxxbbx
.xwsbbbswsx
.xwwsswwsx
..xsssssxx
...xxxxx
....o..o`,
  puyuh: `.....x
....xbbb
...xbssbx
..xxsbxxbo
.xbstbbpx
xtsbtsbsx
.xbsbssx
..xxxxx
...o.o`,
  kerbau: `............s.......s
............xs.....sx
...xxxxxxxx..xssxssx
..xkkkkkkkkxxxbbbbbx
.xkbbbbbbbbbbbkbbbkbx
xbkbbbbbbbbbbxxbbbxx
x.xbbbbbbbbbbbkbbbkb
x.xbbbbbbbbbbxsssssx
x.xbbbbbbbxbxsbssbsx
x..xbxxxxbxbbxxxxxx
...xbx..xbxxbx..xbx
...xxx..xxx.xx..xxx`,
  "kelinci-anggora": `.......xx..xx
.......xpx.xpx
.......xpx.xpx
.......xwx.xwx
....xxxxwwwwwx
...xwwwwwwwxwx
x.xwwwwwwwswwpx
swxwwsswwwwxx
.xxwsswwwwx
...xwwxxwwx
...xxxx.xxx`,
  alpaka: `..........x...x
..........xs.xsx
..........xssysx
..........xssxsxx
..........xsswwpx
..........xsxxxx
...xx.xx.xxssx
..xssxssxssssx
xxsssssssssssx
.xsyssyssyssx
.xssyssyssysx
..xsxxxxxxsx
..xsx....xsx
..xbx....xbx`,
  pail: `...xxxxx
..x.....x
.x.......x
.x.......x
xxxxxxxxxxx
xkwwwwwwwkx
xkkkkkkkkkx
.xkwkkkkkx
.xkwkkkkkx
.xkuuuuukx
..xxxxxxx`,
  heartEmpty: `.xx..xx
xbtxxbtx
xbbbbbx
.xbbbx
..xbx
...x`,
  hay: `...xxxxxxxx
..xylyyllyx
.xlylyylylx
xsyytyyytyyx
xlyytyyytyyx
xyyytlyytyox
xyyotyyotoyx
xoyytyoytoox
.xxxxxxxxxx`,
  shears: `.x......x
.xk....kx
..xk..kx
...xkkx
....xx
...xkkx
..rx..xr
.r..rr..r
.r..rr..r
..rr..rr`,
  goat: `............x...x
...........xsx.xsx
..........xwpxxwsx
.x......xxwwwsswwxx
xwxxxxxxxwwwwwssxx
.xswwwwswwwwxwwwx
..xwwwswwwwwwpppx
..xwwsswwwsxxpsx
..xsswwsssx..xx
..xwxxxxsxx..sx
..xsx..xwx...x
..xxx..xxx`,
  pig: `..........xx..xx
...xxxxxxxppxxppx
..xpppppppaaappax
.xpwwpppppppppppx
xxpppppppppxpppxx
.xppppppppppaaaax
xxpppppppppxapapx
..xaaaaaaaaxaaaax
...xppxxxxppxxxx
...xxx...xxx`,
  sheep: `....xxxx..xxx
..xxwwwwxxwwwxx
.xwwwwwwwwwwwwxx
.xwwswwwswwwswwwx
xwswwwwwwwwxxxxxxx
xwwwwwwwwwxbbbbxbx
xwswwswwwxbxwxbxx
.xwwwwswwxbbbbbxx
..xxsswsxxbpppx
...xbxxxxbxxxx
...xx...xx`,
  wool: `....xxxx
..xxwwwxx
.xwwsswwwx
xwwswwwswx
xwswwwswwwx
xswwwswwswx
xwwsswwswsx
.xwwwwswsx
..xsssssxx
...xxxxx`,
  goatMilk: `...xxxx
..xggggx
..xwwwwx
..xwwssx
.xwwwwssx
xwwwwwwssx
xggggggggx
xgghhhgggx
xggggggggx
xwwwwwwssx
.xxxxxxxx`,
  truffle: `....xxxx
..xxsbttxx
.xsttbtbbx
xttbbtbbtbx
xbttbtbbbxx
xtbbbtbbtbx
.xbtbbbxbx
..xbbbbxx
...xxxx`,

  house: `......x...xx
.....xrx..xb
....xrarxxbx
...xarraarxx
..xarraarrrax
.xraaarrrarrrx
xxxxxxrrxxxxxx
..xwwwwwwwwx
..xsuxxxxusx
..xscxtbxcsx
..xssxtbxssx
..xbbxobxbbx
..xxxxxxxxxx`,
  chat: `..xxxxxxxxxx
.xwwwwwwwwwwx
xwwwwwwwwwwwwx
xwwxxwxxwxxwwx
xwwxxwxxwxxwwx
xwwwwwwwwwwwwx
.xssssssssssx
..xxxssxxxxx
....xsx
....xx`,
  moon: `.....xxx
...xxlyx...y
..xwlyx
.xwlyyx..y
.xwlyyx
.xwlyyox
.xwlyyyoxxxx
..xwlyyyyyox
...xyyyyyoox
....xxoooxx
......xxx`,
  rain: `....xxxxx
...xwwwwwx
..xwcwwccxx
.xwwcccccccx
xwcccccckkkx
.xkkkkkkkkx
..xxxxxxxx
...v..v..v
..v..v..v
....v..v
...v..v`,
  snow: `.....u
....ucu
.u...u...u
..ucuucu
...ucccu
uuucccccuuu
...ucccu
..ucuucu
.u...u...u
....ucu
.....u`,

  chest: `..xxxxxxxxxx
.xoyyyyyyyyox
xboyooooooyobx
xtoyttttttyotx
xyyyyyyyyyyyyx
xbbbbxxxxbbbbx
xtttxyylyxtttx
xboxxyxxyxxobx
xtotxyxxyxtotx
xbobxxxxxxbobx
xyybbbbbbbbyyx
.xxxxxxxxxxxx`,
  milk: `....xxxxxx
....xaaaax
....xrrrrx
....xwwwwx
...xwcwwwwx
..xwcwwwwwwx
..xwwuuuuwwx
..xwuuwcuuwx
..xwuucwuuwx
..xwwuuuuwwx
..xcwwwwwwcx
..xkcccccckx
...xxxxxxxx`,
  fish: `......xx
.....xvcxx
...xxuuuuxx..x
..xwcwwccvcxxvx
.xccxwccvvvvcux
.xccxxvvvvvvux
.xwwwccvvvuuxvx
..xwwwwwcuux.x
...xxxxxuxx
.......xx`,
  egg: `.....xxxx
....xwwwwx
...xwlwwwsx
...xlwwwwsx
..xwlwwwwssx
..xwwwwwwssx
..xwwwwwsssx
..xswwwssssx
...xssssssx
....xxxxxx`,
  shop: `..xxxxxxxxxx
..xttttttttx
.xrrwwrrwwrrx
.xaawwaawwaax
xrrrwwrrwwrrrx
xrrrwwrrwwrrrx
.xxxxxxwwxxxx
..xbxxxxxxbx
..xbxiiryxbx
.xxxxxxxxxxxx
.xtoytytytotx
.xbbbbbbbbbbx
.xxxxxxxxxxxx`,
  date: `...xx....xx
.xxbxxxxxxbxx
.xrkrrrrrrkrx
.xrrrrrrrrrrx
.xxxxxxxxxxxx
.xwwwwwwwwwwx
.xwbbwwbwwbwx
.xwwwwwwwwwwx
.xwbbwwbwwrwx
.xwwwwwwwwwwx
.xssssssssssx
.xxxxxxxxxxxx`,
  leaf: `..........ddd
........ddihd
..ddd..dihhgd
..dihddhhggd
...dghdggdd
....ddgdd
......d
......d`,

  sun: `.....y
..y..y..y
....ooo
...oyyyo
..oylllyo
yyoillyyoyy
..oyyyoyo
...oyyyo
..y.ooo.y
.....y
.....y`,
  bolt: `....bb
...byb
..blyb
.blyybbb
.byyyob
.bbbob
..bob
..bb`,
  coin: `...bbbb
..byyyyb
.bylllyob
.blyoyyob
.blybyyob
.blybyyob
.byyoyyob
.boyyyotb
..boootb
...bbbb`,
  hoe: `.........xx
......xxxtx
....xxwwxx
...xwkkxtx
..xwkuxox
..xkuxox
..xuxox
..xxox
..xox
.xox
.xx`,
  seed: `....xxxxx
....xtytx
.....xbx
...xxyyyxx
..xlyyyyyox
..xywwwyyox
..xywgwhwox
..xywwgwwox
..xywwgwwox
..xoyyyyotx
...xxxxxxx`,
  water: `......xxx
.....xwcux
..xx.xvuxx
..xuxxxxxxx
...xcwwwcvux
x..xvvvvvxxux
xcxxvcwvvx.xu
.xcvvvcvvxxux
..xuvvvvuxxx
...xuuuux
....xxxx`,
  cut: `....xxxx
...xwwwwxx
..xkxxxxwwx
..xx....xkx
........xkx
.......xwkx
.....xxwkx
....xoxxx
...xox
..xox
..xx`,
  rod: `........xxx
.......xoyx
......xox.x
.....xox..x
....xox...x
...xox...www
..xkux...rar
..xux.....x
.xbx......x
.xx......xx`,
  bag: `....xxxx
...xbttbx
..xxxxxxx
.xtoooooox
.xoyyyyotx
xxbtbbbtbxx
xtxxyyyxxtx
xtxoylyoxtx
xtxtttttxtx
.xbbbbbbbx
..xxxxxxx`,
  axe: `.....xx
....xkkxxx
...xwwkkoxx
..xwwwuxtx
..xkkuxtx
...xxxtx
....xtx
...xox
..xox
.xtx
.xx`,
  hammer: `....xxxxx
...xwkkkux
..xwwkuukkx
...xkuxxkkux
....xxobxux
....xobx.x
...xobx
..xobx
.xobx
.xx`,
  rock: `....xxxx
..xxwwwkxx
.xwwkkwwkkx
.xwkkkkkuux
xkkkkuukuuux
xukkkkuuuukx
.xuuuuukkux
..xxxxxxxx`,
  grass: `.....d...d
.d...dg.dh
.dg.dhd.hd.d
.dhdihdgidgd
..ghigghhhd
d.gghhihhgd
.gdhghhggd
..dgggggd
...ddddd`,
  log: `.......xxx
.....xxtoox
...xxtooobx
.xxxxttbbbx
xssyxbttbbx
xyboyxbbbx
xyysyxbxx
.xooxxx
..xxx`,
  heart: `.rr..rr
rwarrrar
raaaaar
.raaaar
..rrr
...r`,
  duck: `.......ddd
......dhhhd
......dgxgdoo
.x....dggdo
.xbtbbxwwx
..xotbbttx
...xxxxxx`,
  heroSide: `......xxxxx
....xxylllyxx
...xylyyyyyyox
...xyyyyyyyyoox
...xrrrrrrrrrrx
.xxyyyyyyyyyyyoxx
xylllllllllyyyyyox
.xxbbbtttbbbbbbxx
..xbbbbbbttpppx
..xbbbbpppppxpx
..xbbbpbbpppxppx
...xbbpppppapxx
....xxxpppppx
....xvrwwwuvx
....xuvwwwuvx
....xuvpppuvx
....xuuuxuuux`,
  heroBack: `......xxxxx
....xxylllyxx
...xylyyyyyyox
...xyyyyyyyyoox
...xrrrrrrrrrrx
.xxyyyyyyyyyyyoxx
xylllllllllyyyyyox
.xxbbbtbbbbbbbxx
..xbttttbtbbtbx
..xbttbtbbbtbbx
..xsbbbbbbbbbpx
...xbbxbbbxbbx
....xxrxxxrxx
...xrwuvvvuwrx
...xwwuvvvuwwx
...xppuvvvuppx
....xxuuuuuxx
.....xvuxuvx
.....xbbxbbx
.....xxx.xxx`,
  hero: `......xxxxx
....xxylllyxx
...xylyyyyyyox
...xyyyyyyyyoox
...xrrrrrrrrrrx
.xxyyyyyyyyyyyoxx
xylllllllllyyyyyox
.xxbbbtbbbbbbbxx
..xbxttxppppxbx
..xbppxppppxppx
..xsppxppppxpsx
...xpapppppapx
....xxpppppxx
...xrwuvvvuwrx
...xwwuvyvuwwx
...xppuvvvuppx
....xxuuuuuxx
.....xvuxuvx
.....xbbxbbx
.....xxx.xxx`,
  cow: `................xx
...xxxxxxxxxx..xsyx
..xwwwwxxwwwxxxwwx.xx
.xwwwwxxxxwwwwwwwxxsx
.xxxxwxxxxwwwxxxxwwx
.xxxxwwwwwwwwxwwwwwxx
xxwwwwwwwwwwwxwxwwxwx
x.xwwxxxwwwwwxwwwwwwx
x.xswxxxxwwwxxppppppx
..xsswwwwwwsxpxppxppx
..xwxxxxxxxwxxppppxx
..xbx.....xbx.xxxx
..xxx.....xxx`,
  hen: `.....rr
....rar
...xwwwx
.x.xwxwxo
xwxwwwwxr
xwwswwx
.xwsswx
..xxxx
..o.o`,
  carrot: `..dd..dd
..dihdhd
.ddhggd
...dgdd
..bbbbb
.blyooob
.boootob
..byoob
..bootb
...bob
...bb`,
  corn: `....y
...bob
..blyyb
..byoyb.d
.dbylybdg
.dhoyyghd
..dhyhgd
...dggd
....d`,
  tomato: `....d
..dhgdhd
...dgd
..xrgrrx
.xallaaarx
.xaarraarx
.xrrrrrrrx
..xrrrrrx
...xxxxx`,
};
let costume = dress(sprites);
export function setFarmer(profile) {
  costume = dress(sprites, profile);
}
export function previewFarmer(canvas, profile, facing = 0) {
  const saved = costume,
    context = ctx;
  setFarmer(profile);
  portrait(canvas, facing);
  costume = saved;
  ctx = context;
}
let ctx;
function box(x, y, w, h, color) {
  ctx.fillStyle = palette[color] || color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function sprite(name, x, y, n = 1, offset) {
  const frame = costume.frames[name];
  if (frame) {
    frame.forEach((row, j) =>
      row.forEach((pixel, i) => {
        if (pixel !== ".")
          box(x + i * n, y + j * n + (offset ? offset(i, j) : 0), n, n, pixel);
      }),
    );
    if (name === "hero") {
      for (const i of [7, 10]) {
        box(x + i * n, y + 9 * n, n, 2 * n, "#321d31");
        box(x + i * n, y + 9 * n, 1, 1, "#fff7cd");
      }
      box(x + 8 * n, y + 11 * n + 1, n + 1, 1, "#8f3b3b");
    }
    return;
  }
  if (!sprites[name]) {
    stamp(ctx, name, x, y, 12 * n);
    return;
  }
  sprites[name].split("\n").forEach((line, j) =>
    [...line].forEach((c, i) => {
      if (palette[c])
        box(x + i * n, y + j * n + (offset ? offset(i, j) : 0), n, n, c);
    }),
  );
}
export function icon(canvas, name) {
  canvas.width = canvas.height = 14;
  ctx = canvas.getContext("2d");
  sprite(name, 1, 1);
}
function oval(x, y, w, h, c) {
  for (let j = -h; j <= h; j++) {
    let a = Math.round(w * Math.sqrt(1 - (j * j) / (h + 0.4) ** 2));
    box(x - a, y + j, 2 * a + 1, 1, c);
  }
}
let seed = 9;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((n * seed) / 2147483647);
}
function fence(x, y, count) {
  box(x, y - 10, count * 16, 9, "b");
  for (let j of [-9, -4]) {
    box(x, y + j, count * 16, 3, "t");
    box(x, y + j, count * 16, 1, "s");
  }
  for (let i = 0; i <= count; i++) {
    let a = x + i * 16;
    box(a - 3, y - 14, 7, 16, "x");
    box(a - 2, y - 13, 5, 14, "t");
    box(a - 2, y - 13, 5, 3, "s");
    box(a, y - 8, 2, 2, "b");
  }
}
// Architecture uses two-pixel courses like the farmer and crop sprites.
function lodge(x, y, kind, level = 0, winter = false, roof = kind) {
  ctx.save();
  ctx.translate(x, y);
  const outline = "#452933",
    dark = "#73392e",
    beam = "#95502e",
    wood = "#c67942",
    gold = "#f0b660",
    cream = "#ffe5a2";
  const [rim, shadow, tile, lit] = {
    home: ["#7c3540", "#a43734", "#d84d32", "#ff8643"],
    hammer: ["#23344d", "#275074", "#3c7592", "#79bbb4"],
    seed: ["#73304a", "#a33e59", "#d45e67", "#ff9970"],
    hen: ["#25423c", "#336157", "#468868", "#88be65"],
    barn: ["#793337", "#a83226", "#ce4930", "#f78647"],
    clinic: ["#2c3d54", "#23626d", "#329f9f", "#82e7d3"],
    forge: ["#382737", "#4f435d", "#75607a", "#a48b99"],
    cafe: ["#873d37", "#b45a38", "#e18132", "#ffc451"],
  }[roof];
  const extra = level === 2 ? 20 : 0;
  oval(1, 1, 72, 11, "#417746");
  box(-61, -47 - extra, 122, 51 + extra, outline);
  for (let j = 0; j < 2; j++)
    for (let a = -58; a < 51; a += 12) {
      box(a, -8 + j * 5, 10, 4, "#87747a");
      box(a, -8 + j * 5, 8, 2, "#c4b69a");
    }
  box(-58, -46 - extra, 116, 38 + extra, dark);
  for (let j = -44 - extra; j < -8; j += 6) {
    box(-58, j, 116, 5, kind === "barn" ? tile : "#e69b54");
    box(-58, j, 116, 2, kind === "barn" ? lit : "#ffcf7b");
    for (let a = 0; a < 8; a++)
      box(-55 + rand(105), j + 2, rand(6) + 2, 1, wood);
  }
  for (let a of [-60, -44, 6, 54]) {
    box(a, -47 - extra, 7, 42 + extra, outline);
    box(a + 1, -42 - extra, 5, 36 + extra, beam);
    box(a + 1, -38 - extra, 2, 30 + extra, wood);
  }
  function windowAt(a, b) {
    box(a - 3, b - 3, 24, 23, outline);
    box(a - 1, b - 1, 20, 20, wood);
    for (let j of [0, 9])
      for (let k of [0, 9]) {
        box(a + j, b + k, 8, 8, "#473344");
        box(a + j + 1, b + k + 1, 6, 6, "#5595a5");
        box(a + j + 1, b + k + 1, 6, 2, "#387288");
        box(a + j + 2, b + k + 4, 3, 2, "#a6ebdd");
      }
    box(a - 5, b + 18, 28, 5, outline);
    box(a - 4, b + 18, 26, 2, gold);
  }
  windowAt(20, -33);
  if (level === 2) windowAt(20, -58);
  // Oak porch, recessed door, stone steps.
  box(-35, -38, 31, 35, outline);
  box(-32, -36, 25, 32, dark);
  for (let j = -31; j < -9; j += 5) {
    box(j, -33, 4, 26, beam);
    box(j, -33, 1, 26, wood);
  }
  box(-29, -31, 19, 12, outline);
  for (let j = -27; j < -11; j += 5) {
    box(j, -29, 4, 8, "#ffbe49");
    box(j, -29, 4, 4, "#fff295");
  }
  box(-15, -16, 4, 4, outline);
  box(-15, -16, 3, 3, "y");
  for (let j = 0; j < 3; j++) {
    box(-43 + j * 4, -6 + j * 5, 47 - j * 8, 7, outline);
    box(-41 + j * 4, -6 + j * 5, 43 - j * 8, 4, wood);
    box(-41 + j * 4, -6 + j * 5, 43 - j * 8, 2, gold);
  }
  // Chimney and rows of offset, individually shaded tiles.
  ctx.translate(0, -extra);
  if (kind !== "seed" && kind !== "hen") {
    box(29, -99, 18, 37, outline);
    for (let i = 0; i < 6; i++) {
      box(31, -97 + i * 5, 14, 4, "#bc7150");
      box(33 + (i % 2) * 6, -97 + i * 5, 6, 2, "#f3b076");
    }
    box(26, -102, 24, 9, outline);
    box(28, -100, 20, 4, wood);
  }
  box(-65, -50, 132, 13, outline);
  box(-65, -45, 132, 4, dark);
  for (let i = 0; i < 8; i++) {
    const a = 48 + i * 3,
      b = -88 + i * 6;
    box(-a - 2, b, a * 2 + 4, 10, outline);
    box(-a, b + 1, 2 * a, 7, rim);
    for (let k = -a + 1; k < a - 4; k += 9) {
      const c = rand(6);
      box(k, b + 1, 8, 6, shadow);
      box(k, b + 1, 7, 4, c === 0 ? shadow : tile);
      box(k, b + 1, 6, 2, c === 1 ? tile : lit);
      box(k + 1, b + 5, 6, 1, tile);
      if (winter && i < 5) box(k, b + 1, 8, 4 + rand(3), "#e8faff");
    }
    box(a - 4, b, 4, 7, shadow);
    box(-a, b, 3, 6, lit);
  }
  box(-51, -91, 102, 8, outline);
  box(-48, -89, 96, 4, lit);
  box(-46, -87, 92, 2, tile);
  for (let k = -45; k < 49; k += 12) box(k, -89, 2, 4, shadow);
  if (winter) box(-49, -91, 98, 4, "w");
  if (kind === "seed") {
    box(-22, -70, 44, 24, outline);
    box(-20, -68, 40, 20, wood);
    box(-18, -66, 36, 16, cream);
    sprite("seed", -6, -64);
    for (const a of [-15, 5]) sprite("leaf", a, -63);
  } else {
    if (kind === "hammer") ctx.translate(16, 0);
    // Stepped front gable with alternating timber and plaster.
    for (let i = 0; i < 19; i++) {
      let a = 2 * i,
        b = -82 + 2 * i;
      box(-20 - a, b, a * 2 + 2, 3, i % 4 === 0 ? wood : cream);
      for (const dir of [-1, 1]) {
        const k = -20 + dir * a;
        box(k - 5, b - 3, 12, 10, outline);
        box(k - 4, b - 3, 10, 6, dark);
        box(k - 3, b - 4, 8, 5, tile);
        box(k - 2, b - 4, 6, 2, winter ? "w" : lit);
        box(k - 2, b + 3, 6, 2, gold);
      }
    }
    box(-61, -43, 83, 6, outline);
    box(-59, -42, 79, 2, gold);
    oval(-19, -57, 11, 11, outline);
    oval(-19, -57, 9, 9, beam);
    oval(-19, -57, 7, 7, "#355369");
    if (kind === "home") {
      oval(-19, -56, 6, 6, "#78bcc7");
      box(-20, -64, 3, 15, dark);
      box(-26, -58, 15, 3, dark);
    } else sprite(kind === "barn" ? "hen" : kind, -25, -63);
    if (kind === "hammer") ctx.translate(-16, 0);
  }
  ctx.translate(0, extra);
  for (const a of [-49, 5]) {
    box(a, -39 - extra, 6, 38 + extra, outline);
    box(a + 1, -37 - extra, 3, 34 + extra, wood);
    box(a - 2, -9, 10, 8, outline);
    box(a, -8, 6, 3, "k");
  }
  if (kind === "seed" || level) {
    for (let i = 0; i < 8; i++) {
      box(12 + i * 5, -40, 6, 10, outline);
      box(12 + i * 5, -40, 5, 8, i % 2 ? "w" : tile);
    }
  }
  for (const a of [level ? -40 : -42, 0]) {
    box(a, -31, 2, 6, dark);
    box(a - 2, -26, 7, 10, outline);
    box(a, -24, 3, 6, "y");
    box(a, -24, 2, 4, "l");
  }
  if (kind === "home" || kind === "hen") {
    box(16, -9, 32, 10, outline);
    box(18, -7, 28, 6, wood);
    for (let i = 0; i < 8; i++)
      flower(18 + i * 4, -8 - rand(3), i % 2 ? "a" : "w");
  }
  if (kind === "hammer") {
    // Lean-to workshop, stacked lumber and a sawhorse.
    box(49, -48, 34, 43, outline);
    box(53, -42, 26, 36, dark);
    for (let k = 0; k < 6; k++) {
      box(49 + k * 5, -53 + k * 2, 10, 9, outline);
      box(49 + k * 5, -52 + k * 2, 9, 4, lit);
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3 - j; i++) {
        const x = 56 + 5 * j + i * 10,
          y = -4 - 9 * j;
        oval(x, y, 6, 6, outline);
        oval(x, y, 4, 4, gold);
        oval(x, y, 2, 2, wood);
      }
    box(14, -9, 32, 6, outline);
    box(15, -9, 30, 3, wood);
    for (const a of [17, 39]) {
      box(a, -4, 4, 11, outline);
      box(a, -3, 2, 7, wood);
    }
    sprite("hammer", 25, -19);
  }
  if (kind === "seed") {
    // Market canopy over crates of produce.
    for (let j = 0; j < 8; j++) {
      box(-56 - j, -39 + j * 2, 112 + 2 * j, 5, outline);
      for (let i = 0; i < 14; i++)
        box(
          -55 - j + Math.round((i * (110 + 2 * j)) / 14),
          -39 + j * 2,
          Math.ceil((110 + 2 * j) / 14),
          3,
          i % 2 ? cream : tile,
        );
    }
    for (let i = 0; i < 14; i++) {
      const a = -58 + i * 9;
      oval(a, -25, 5, 5, outline);
      oval(a, -26, 4, 4, i % 2 ? "w" : lit);
    }
    for (let i = 0; i < 3; i++) {
      const a = 10 + i * 17;
      box(a, -6, 18, 14, outline);
      box(a + 2, -5, 14, 11, wood);
      box(a + 2, -3, 14, 2, gold);
      sprite(["carrot", "corn", "tomato"][i], a + 4, -14);
    }
  }
  if (kind === "hen" || kind === "barn") {
    box(-39, -37, 39, 39, outline);
    for (let i = 0; i < 7; i++) box(-37 + i * 5, -34, 4, 33, beam);
    for (let i = 0; i < 16; i++)
      for (const x of [-36 + i * 2, -6 - i * 2])
        box(x, -33 + i * 2, 4, 3, cream);
    box(-21, -35, 3, 36, dark);
    for (let a of [-34, -12]) box(a, -20, 5, 3, "k");
  }

  ctx.restore();
}
function flower(x, y, color) {
  box(x, y - 5, 2, 6, "g");
  box(x - 2, y - 3, 3, 2, "h");
  box(x + 2, y - 4, 3, 2, "g");
  box(x - 2, y - 7, 6, 3, color);
  box(x - 1, y - 8, 4, 5, color);
  box(x, y - 7, 2, 2, "y");
}
function bush(x, y) {
  oval(x, y, 14, 4, "#528943");
  for (let i = -1; i < 2; i++) {
    const a = x + i * 7,
      b = y - 6 - Math.abs(i - 1) * 2;
    oval(a, b, 8, 7, "d");
    oval(a, b - 2, 7, 6, "#267349");
    oval(a, b - 4, 6, 4, "#3d9742");
    for (let j = 0; j < 4; j++)
      box(a + rand(10) - 6, b - 6 + rand(5), 3, 2, "#66b83a");
  }
}
function woodland(x, y, style = 0, shadow = "#539346") {
  oval(x, y, 23, 7, shadow);
  box(x - 6, y - 27, 13, 28, "x");
  box(x - 5, y - 20, 10, 20, "b");
  box(x - 3, y - 16, 3, 15, "t");
  for (const d of [-1, 1])
    for (let j = 0; j < 3; j++) {
      box(x + d * (4 + j * 2) - 2, y - 6 + j * 2, 5, 5, "x");
      box(x + d * (4 + j * 2) - 2, y - 6 + j * 2, 4, 3, "b");
    }
  if (style === 1) {
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 10; k++) {
        const w = Math.max(3, k * 2 + 5 - j * 2),
          b = y - 35 - j * 12 + k * 2;
        box(x - w, b, w * 2, 6, "d");
        box(x - w + 2, b, w * 2 - 5, 3, "#267349");
        box(x - w + 3, b, w, 3, "#3d9742");
        if (k % 3 === 2) {
          for (let i = -w + 4; i < w - 3; i += 6) {
            box(x + i, b + 2, 4, 4, i > 0 ? "#267349" : "#50a83c");
            box(x + i + 1, b + 6, 2, 2, "d");
          }
        }
      }
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 12; k++) {
        const a = x + rand(29 - j * 4) - 14 + j * 2,
          b = y - 18 - j * 12 - rand(7);
        box(a, b, 3, 3, a < x ? "#50a83c" : "#267349");
        box(a + 1, b + 3, 2, 2, "#267349");
      }
    return;
  }
  for (const [a, b, r] of [
    [0, -28, 21],
    [-15, -26, 13],
    [15, -26, 13],
    [-12, -38, 14],
    [10, -40, 17],
    [0, -50, 15],
    [-7, -25, 11],
    [8, -30, 11],
  ]) {
    oval(x + a, y + b, r, r - 2, "d");
    oval(x + a, y + b - 2, r - 1, r - 3, "#267349");
    oval(x + a - 2, y + b - 5, r - 4, r - 6, "#3d9742");
    for (let j = 0; j < 16; j++) {
      const dx = rand(2 * r - 9) - r + 2,
        dy = rand(r - 4) - r + 2;
      if (dx * dx + dy * dy >= r * r) continue;
      box(x + a + dx, y + b + dy, 4, 3, j % 2 ? "#50a83c" : "#66b83a");
      box(x + a + dx + 2, y + b + dy - 2, 3, 2, "#50a83c");
    }
  }
  if (style === 2)
    for (const [a, b] of [
      [-14, -40],
      [7, -48],
      [18, -27],
      [-8, -21],
      [2, -34],
    ]) {
      box(x + a, y + b - 3, 2, 3, "b");
      box(x + a - 3, y + b, 7, 6, "x");
      box(x + a - 2, y + b, 5, 5, "r");
      box(x + a - 2, y + b, 2, 2, "w");
    }
}
function meadow(village) {
  const width = ctx.canvas.width,
    height = ctx.canvas.height;
  box(-520, -370, width, height, "#76c760");
  for (let i = 0; i < (village ? 2200 : 4400); i++) {
    const x = rand(width - 180) - 410,
      y = rand(height - 260) - 200;
    if (i % 5 === 0) oval(x, y, 10 + rand(24), 5 + rand(10), "#6cbd59");
    for (let k = 0; k < 9; k++)
      box(
        x + rand(36),
        y + rand(19),
        2 + rand(4),
        2,
        k % 2 ? "#90d968" : "#6cbd59",
      );
  }
  for (let i = 0; i < 1450; i++) {
    const x = rand(width - 300) - 350,
      y = rand(height - 385) - 130;
    box(x, y, 2, 3, "#59ab4c");
    box(x + 3, y - 2, 2, 4, "#59ab4c");
    box(x - 3, y - 1, 2, 2, "#90d968");
    if (i % 8 === 0)
      for (let j = 0; j < 3; j++)
        flower(x + rand(21), y + rand(12), ["w", "a", "y"][i % 3]);
  }
  if (village) {
    // Three streets meet the footpaths from each porch.
    function lane(x, y, length, horizontal, width) {
      for (let j = 0; j < length; j += 4) {
        const bend = Math.round(Math.sin(j / 56) * 3);
        const stroke = (d, w, c) =>
          horizontal
            ? box(x + j, y + bend + d, 4, w, c)
            : box(x + bend + d, y + j, w, 4, c);
        stroke(-width - 2 - rand(3), 2 * width + 6 + rand(3), "#d59d52");
        stroke(-width - rand(2), 2 * width + rand(3), "#f2ce80");
        stroke(rand(width * 2) - width, 2, rand(2) ? "#ffe2a3" : "#dfac5d");
      }
    }
    for (const x of [-363, 86, 549, 977]) lane(x, -91, 736, false, 13);
    for (const y of [-80, 205, 400, 640])
      lane(-396, y, 1428, true, y === 205 ? 23 : 13);
    for (const b of buildings) {
      const end = b.y < 0 ? -77 : b.y < 200 ? 209 : 643;
      lane(b.x - 19, b.y, end - b.y, false, 13);
    }
    lane(239, 197, 210, false, 18);
    for (let y = -355; y < 997; y += 37)
      for (let x = -523; x < 1280; x += 39) {
        if (x < -418 || x > 1034 || y < -310 || y > 803)
          woodland(x + rand(14), y + rand(12), rand(2));
      }
    for (let j = 0; j < 62; j++) {
      const x = rand(1340) - 355,
        y = [-260, -127, 43, 335, 510, 719][rand(6)] + rand(29);
      for (let a = 0; a < 8; a++)
        flower(x + rand(47), y + rand(19), ["w", "y", "a"][rand(3)]);
    }
    return;
  }
  // Tapering, softly stepped edges of the walking paths.
  const tracks = [
    [26, 122, 184],
    [466, 150, 188],
    [328, 188, 301],
    [-222, 105, 350],
  ];
  for (let pass = 0; pass < 2; pass++) {
    const c = pass ? "#f4d58a" : "#d5a254",
      w = pass ? 0 : 4;
    for (let x = -270; x < 618; x += 4) {
      const y = 185 + Math.round(Math.sin(x / 42) * 4) + rand(3);
      box(x, y - 15 - w, 4, 30 + w * 2 + rand(4), c);
    }
    for (const [x, y, end] of tracks)
      for (let j = y; j < end; j += 4) {
        const a = Math.round(Math.sin(j / 27) * 3);
        box(x - 12 - w + a + rand(3), j, 24 + 2 * w + rand(3), 4, c);
      }
  }
  for (let i = 0; i < 260; i++) {
    const x = rand(900) - 230;
    box(x, 174 + rand(23), rand(5) + 2, 2, i % 2 ? "#e7b868" : "#ffedac");
  }
  for (let j = -260; j < 0; j += 43)
    for (let x = -425; x < width - 530; x += 38)
      woodland(x + rand(16), j - 50 + rand(14), rand(2));
  for (let y = -80; y < height - 560; y += 32)
    for (const x of [
      -483, -450, -420, -382, -340, -307, 735, 770, 804, 842, 883, 921,
    ])
      woodland(x + (x > 0 ? 490 : 0) + rand(12), y, rand(2));
  for (let y = 1212; y < height - 370; y += 42)
    for (let x = -370; x < width - 526; x += 36)
      woodland(x + rand(14), y + rand(11), rand(2));
}
function waterside() {
  for (let j = 0; j < 5; j++) {
    const c = ["#478140", "#754638", "#c8844a", "#a9f2ea", "#4cbdcf"][j];
    for (let y = -300; y < 1410; y += 3) {
      const x = riverX(y),
        w = riverWidth(y) - j * 2;
      box(x - w, y, w * 2, 3, c);
    }
    for (const [x, y, w, h] of pond) oval(x, y, w - j * 2, h - j * 2, c);
  }
  // Shallows and a deeper blue centre, inside the bank of each pool.
  for (const [x, y, w, h] of pond) {
    for (let j = 0; j < 4; j++)
      oval(x, y, w - 10 - j * 4, h - 10 - j * 4, "#1372ae1f");
  }
  for (let i = 0; i < 410; i++) {
    const y = rand(1420) - 120;
    box(
      riverX(y) + rand(25) - 12,
      y,
      rand(6) + 2,
      2,
      i % 2 ? "#88e0e9" : "#39a8c8",
    );
  }
  for (let i = 0; i < 120; i++) {
    const x = 370 + rand(210),
      y = 227 + rand(150);
    if (
      inPond(x - 12, y) &&
      inPond(x + 12, y) &&
      inPond(x, y + 14) &&
      inPond(x, y - 14)
    )
      box(x, y, rand(8) + 3, 2, "#85dfe2");
  }
  for (let i = 0; i < 16; i++) {
    const x = 406 + rand(127),
      y = i % 2 ? 262 + rand(24) : 329 + rand(19);
    oval(x, y + 1, 7, 4, "#1d7092");
    oval(x, y - 1, 7, 4, "#247862");
    oval(x, y - 2, 6, 3, "#72bc47");
    box(x - 3, y - 4, 5, 1, "#c3ef5a");
    box(x + 2, y - 1, 4, 2, "#329598");
    if (i % 4 === 0) {
      for (const d of [-1, 1]) {
        box(x + 3 * d - 2, y - 7, 4, 5, "#ba4574");
        box(x + 3 * d - 2, y - 8, 4, 4, "#ff96b8");
      }
      box(x - 2, y - 10, 4, 6, "#fff0dc");
      box(x - 2, y - 6, 4, 3, "y");
    }
  }
  for (const [x, y] of [
    [399, 254],
    [375, 278],
    [421, 369],
    [551, 365],
    [575, 290],
    [496, 247],
  ]) {
    for (let i = 0; i < 5; i++) {
      const a = x + rand(16) - 6,
        b = y + rand(8) - 3;
      box(a, b - 14, 2, 16, "g");
      box(a, b - 16, 2, 7, i % 2 ? "b" : "h");
    }
  }
  for (let i = 0; i < 105; i++) {
    const x = 709 + rand(135),
      y = 894 + rand(78);
    if (
      !inPond(x + 16, y) ||
      !inPond(x - 16, y) ||
      !inPond(x, y - 16) ||
      !inPond(x, y + 16)
    )
      continue;
    if (i % 9 !== 0) box(x, y, rand(7) + 3, 2, "#91e7ed");
    else {
      oval(x, y, 7, 4, "d");
      oval(x, y - 2, 6, 3, "g");
      box(x - 4, y - 5, 5, 2, "i");
      if (i % 2) flower(x, y - 1, "a");
    }
  }
  const bridge = riverX(bridgeY);
  for (const [x, y, n] of [
    [bridge - 48, bridgeY, 13],
    [340, 300, 8],
  ]) {
    box(x, y - 13, n * 8 + 2, 32, "x");
    for (let i = 0; i < n; i++) {
      box(x + 2 + i * 8, y - 12, 7, 28, "b");
      box(x + 2 + i * 8, y - 12, 7, 25, woodColor(i));
      box(x + 3 + i * 8, y - 12, 2, 22, "s");
    }
    for (const a of [x, x + n * 8])
      for (const b of [y - 12, y + 15]) {
        box(a - 3, b - 9, 7, 12, "x");
        box(a - 2, b - 8, 5, 9, "t");
        box(a - 2, b - 8, 5, 3, "s");
      }
  }
  fence(bridge - 48, bridgeY - 12, 6);
}
function woodColor(i) {
  return i % 3 ? "#c88044" : "#d99750";
}
// Soil is continuous under all workable tiles. Only exposed banks get a rim.
function earth(winter) {
  const base = winter ? "#e7cda3" : "#efb960";
  for (let pass = 0; pass < 2; pass++) {
    const size = pass ? 2 : 5;
    for (let i = 0; i < plotCount; i++) {
      const [x, y] = position(i);
      box(
        x - size,
        y - size,
        tile + size * 2,
        tile + size * 2,
        pass ? base : "#aa743f",
      );
    }
  }
  for (let i = 0; i < plotCount; i++) {
    const [x, y] = position(i);
    for (let j = 0; j < 9; j++) {
      const a = x + rand(23),
        b = y + rand(25);
      box(a, b, 1 + rand(4), 1 + rand(2), j % 2 ? "#bf793536" : "#ffe99970");
      if (j === 0 && i % 5 === 0) {
        box(a, b, 4, 2, "#c9924f");
        box(a, b - 1, 3, 1, "#ffe296");
        box(a + 5, b + 2, 2, 1, "#c9924f");
      }
    }
    if (rand(9) === 0) {
      const a = x + rand(17),
        b = y + rand(20);
      box(a, b, 6, 2, "#c48843");
      box(a + 2, b - 2, 2, 3, "#96a740");
      box(a, b - 3, 2, 2, "#779446");
      box(a + 4, b - 4, 2, 3, "#779446");
    }
    for (const [dx, dy] of [
      [0, 1],
      [0, -1],
      [-1, 0],
      [1, 0],
    ]) {
      if (fieldIndex(x + 13 + dx * tile, y + 13 + dy * tile) !== -1) continue;
      for (let n = -13; n < 14; n += 3) {
        const a = x + 13 + dx * 16 + dy * n,
          b = y + 13 + dy * 16 + dx * n;
        box(a - 2, b - 2, 4, 4, rand(3) ? base : "#c68942");
        if (rand(3))
          box(
            a + dx * 3,
            b + dy * 3,
            3,
            rand(5) + 2,
            rand(2) ? "#6cbd59" : "#90d968",
          );
      }
    }
  }
}
function terrain(state, winter) {
  meadow(false);
  earth(winter);
  waterside();
  for (let y = -40; y < 1155; y += 32) {
    if (Math.abs(y - bridgeY) < 34) continue;
    const x = riverX(y),
      w = riverWidth(y);
    bush(x + w + 8, y);
    for (const d of [-1, 1]) flower(x - w - 12 + d * 4, y + 8, "w");
  }

  for (const [x, y] of apples) {
    woodland(x, y, 2);
    flower(x - 13, y + 11, "w");
    flower(x - 9, y + 14, "a");
  }
  for (const rail of farmFences) fence(...rail);
  for (let i = 0; i < 3; i++) {
    const x = -262 + i * 18;
    box(x, 337, 17, 14, "x");
    box(x + 2, 337, 13, 12, "t");
    box(x + 2, 340, 13, 3, "s");
    sprite("tomato", x + 4, 330);
  }

  for (const [i, [x, y]] of farmTrees.entries())
    woodland(x, y, i % 3 === 0 ? 1 : 0);
  for (let x of [-64, 57, 132, 236, 329, 442, 568, 623]) bush(x, -15);
  for (let x of [-30, -20, 61, 69, 84, 98, 108, 118])
    flower(x, 134, rand(2) ? "w" : "a");
  lodge(home.x, home.y, "home", state.home, winter);
  // Curved hedge and mailbox beside the garden gate.
  for (const x of [-38, -23, 130, 143, 314, 326]) bush(x, 144 + rand(7));
  box(58, 144, 6, 17, "x");
  box(59, 144, 3, 16, "t");
  box(52, 134, 18, 14, "x");
  box(54, 136, 14, 10, "r");
  box(54, 136, 14, 2, "a");
  box(56, 140, 10, 2, "x");
  fence(370, 8, 12);
  for (const x of [370, 562]) {
    box(x - 2, 8, 5, 141, "b");
    box(x - 1, 9, 2, 140, "s");
    for (let y = 24; y < 151; y += 18) fence(x, y, 0);
  }
  fence(370, 151, 5);
  fence(482, 151, 5);
  for (const [x, y] of [
    [387, 55],
    [405, 55],
    [396, 42],
    [525, 119],
  ]) {
    box(x, y, 18, 14, "b");
    box(x + 1, y + 1, 16, 10, "y");
    for (let i = 2; i < 16; i += 4) box(x + i, y + 2, 2, 7, "o");
  }
  for (let x of [356, 368, 550, 572]) bush(x, 159);
  if (!state.barn && state.project !== "barn") {
    box(462, 81, 6, 40, "x");
    box(463, 81, 3, 40, "s");
    box(438, 61, 54, 36, "x");
    box(440, 63, 50, 32, "t");
    box(442, 65, 46, 28, "l");
    sprite("coin", 454, 68, 2);
  }
  for (let x = -100; x < 1180; x += 24) {
    if (x > 680 && x < 842) continue;
    if (rand(4) === 0) woodland(x, 1173 + rand(25), rand(2));
    else bush(x, 1151 + rand(27));
    for (let i = 0; i < 3; i++)
      flower(x + rand(24), 1121 + rand(19), ["w", "a", "y"][i]);
  }
  for (let y = 98; y < 1110; y += 29) {
    bush(1190 + rand(18), y);
    if (rand(2)) woodland(1210, y, rand(2));
    for (let j = 0; j < 4; j++)
      flower(1167 + rand(12), y + rand(24), j % 2 ? "y" : "w");
  }
  for (let y = 440; y < 1120; y += 37) {
    if (rand(2)) woodland(-266 + rand(35), y, rand(2));
    else bush(-234 + rand(29), y);
  }
}
function town(winter) {
  meadow(true);
  for (const rail of villageFences) fence(...rail);
  for (const [i, [x, y]] of villageTrees.entries()) woodland(x, y, i % 2);
  for (const r of buildings) {
    const i = r.owner;
    const style = r.home
      ? "home"
      : ["hammer", "seed", "hen", "heart", "beliung", "sup-labu"][i];
    const roof = r.home
      ? ["hammer", "seed", "hen", "clinic", "home", "cafe"][i]
      : ["hammer", "seed", "hen", "clinic", "forge", "cafe"][i];
    lodge(
      r.x,
      r.y,
      style,
      r.home ? i % 3 : i === 1 || i === 3 ? 1 : 0,
      winter,
      roof,
    );
    if (!r.home && i === 3) {
      box(r.x - 35, r.y - 73, 32, 33, "x");
      box(r.x - 33, r.y - 71, 28, 29, "w");
      box(r.x - 22, r.y - 68, 7, 23, "#137878");
      box(r.x - 30, r.y - 60, 23, 7, "#137878");
    }
    if (!r.home && i === 4) {
      for (let j = 0; j < 8; j++) {
        box(r.x + 60, r.y - 9 * j - 9, 21, 9, "x");
        box(r.x + 61, r.y - 9 * j - 9, 18, 7, "#875251");
        box(r.x + 62 + (j % 2) * 7, r.y - 9 * j - 8, 9, 3, "#ca7150");
      }
      box(r.x + 56, r.y - 79, 29, 10, "x");
      box(r.x + 58, r.y - 77, 25, 6, "k");
    }

    for (let d of [-1, 1]) {
      const x = r.x + 56 * d;
      for (let j = 0; j < 6; j++)
        flower(x - 20 + j * 7, r.y + 18, j % 2 ? "a" : "w");
      bush(x + 26 * d, r.y + 29);
    }
    trailSign(r.x + 46, r.y + 37, r.name);
  }
  // Flowerbeds and benches flank the fountain.
  for (const x of [85, 391]) {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 5; k++)
        flower(x + 9 * k, 310 + j * 9, j % 2 ? "a" : "w");
  }
  const { x, y } = plaza;
  oval(x, y, 102, 61, "#be8d58");
  oval(x, y, 99, 59, "#f6d896");
  for (let i = 0; i < 46; i++) {
    const a = (Math.PI * 2 * i) / 46;
    box(x + Math.cos(a) * 92 - 5, y + Math.sin(a) * 52 - 3, 10, 6, "#deb576");
  }
  oval(x, y, 43, 23, "x");
  oval(x, y - 3, 41, 21, "k");
  oval(x, y - 6, 39, 19, "s");
  oval(x, y - 6, 35, 15, "v");
  box(x - 5, y - 36, 10, 32, "k");
  box(x - 3, y - 34, 5, 29, "w");
  oval(x, y - 27, 18, 7, "u");
  oval(x, y - 29, 18, 6, "s");
  oval(x, y - 30, 16, 5, "c");
  for (let j = -2; j <= 2; j++) {
    box(x + j * 7 - 1, y - 26, 3, 20, "#9bebe9");
    box(x + j * 7, y - 20, 1, 11, "w");
  }
  for (let i of [-1, 1]) {
    const a = x + i * 132;
    box(a - 21, y - 9, 43, 21, "x");
    for (let j = 0; j < 4; j++) box(a - 20, y - 8 + 5 * j, 41, 4, "t");
    for (let j of [-16, 16]) box(a + j, y + 11, 4, 5, "b");
    for (let j = 0; j < 6; j++) bush(a - 40 + 14 * j, y - 18);
  }
  for (let x of [0, 472]) {
    for (let j = 0; j < 24; j++)
      flower(x - 58 + rand(120), 323 + rand(23), rand(2) ? "y" : "a");
  }
  // Market pennants between the lamps, orchards and flowerbeds by the houses.
  for (const x of [-355, 550, 777]) {
    const length = x < 0 ? 240 : 177;
    for (let k = 0; k < length; k++) {
      const y = 141 + Math.round(12 * Math.sin((Math.PI * k) / length));
      box(x + k, y, 1, 2, "b");
    }
    box(x + length - 2, 141, 5, 42, "b");
  }
  for (const b of buildings.filter((b) => b.home)) {
    const a = b.x + (b.owner % 2 === 0 ? 108 : -114);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 3; k++) {
        const u = a + j * 24,
          v = b.y - 65 + k * 24;
        oval(u, v, 12, 9, "#965533");
        oval(u, v - 2, 10, 7, "#be7540");
        sprite(
          ["carrot", "tomato", "corn", "mint", "kentang", "stroberi"][b.owner],
          u - 8,
          v - 15,
        );
      }
    for (let j = 0; j < 3; j++) flower(a + j * 10, b.y + 17, j % 2 ? "a" : "w");
  }
  for (const a of [654, 805])
    for (let j = 0; j < 3; j++) sprite("hay", a + j * 11, 326 - (j % 2) * 9, 2);
  for (let x of [-355, 82, 388, 550, 777, 982])
    for (let y of [183, 241]) {
      box(x - 3, y - 34, 6, 35, "x");
      box(x - 1, y - 27, 2, 26, "t");
      box(x - 7, y - 42, 14, 17, "x");
      box(x - 5, y - 40, 10, 12, "y");
      box(x - 3, y - 40, 5, 10, "l");
      box(x - 9, y - 43, 18, 4, "b");
    }
}
// Rasterize a few variants once per season, including full-sized tree crowns.
const debris = new Map();
function prepareDebris() {
  const saved = ctx;
  for (const type of ["g", "l", "r", "t"])
    for (let v = 0; v < 6; v++) {
      const c = document.createElement("canvas");
      c.width = 58;
      c.height = 80;
      ctx = c.getContext("2d");
      ctx.translate(29, 72);
      if (type === "t") {
        const scale = timber[treeSize(v)].scale;
        ctx.scale(scale, scale);
        woodland(0, 0, v % 2, "#c68b44");
        oval(0, 0, 19, 4, "#ad6f37");
        box(-5, -6, 11, 8, "x");
        box(-4, -8, 8, 9, "b");
        box(-3, -9, 3, 10, "t");
        for (let d of [-1, 1]) {
          box(d * 6 - 2, -4, 5, 6, "x");
          box(d * 6 - 1, -4, 3, 5, "t");
        }
      } else {
        oval(0, 0, 11, 4, "#ad733e");
        if (type === "g") {
          for (let k = 0; k < 16; k++) {
            const x = rand(22) - 11,
              y = rand(11) - 6,
              h = rand(10) + 8;
            for (let j = 0; j < h; j += 2) {
              const a = x + Math.floor((j * (k % 2 ? 1 : -1)) / 3);
              box(a - 1, y - j, 5, 4, "d");
              box(a, y - j, 3, 3, j > h / 2 ? "#66b83a" : "#3d9742");
              if (j >= h - 2) box(a, y - j - 1, 2, 2, "#bedb45");
            }
          }
          if (v % 2 === 1) flower(-4, -5, v === 1 ? "a" : "w");
        } else {
          if (v % 2) ctx.scale(-1, 1);
          if (v === 3 || v === 4) ctx.scale(0.8, 0.8);
          sprite(type === "r" ? "rock" : "log", -12, -15, 2);
          if (type === "r" && v % 3 === 0) {
            oval(9, 0, 4, 3, "x");
            oval(9, -1, 3, 2, "k");
            box(8, -3, 3, 1, "w");
          }
          if (type === "l" && v > 3) {
            box(5, -6, 9, 3, "b");
            box(10, -9, 4, 4, "t");
          }
        }
      }
      debris.set(type + v, c);
    }
  ctx = saved;
}
function obstacle(type, x, y, time, i, rain) {
  const v = variant(i),
    image = debris.get(type + v);
  const a = x - 16 + ((i * 137) % 7) - 3,
    b = y - 52 + ((i * 17) % 9) - 4;
  if (type === "g")
    foliage(ctx, image, a, b, 50, 71, wind(x, y, time, rain) * 3.1);
  else if (type === "t") {
    const scale = timber[treeSize(v)].scale;
    foliage(
      ctx,
      image,
      a,
      b,
      72 - 68 * scale,
      72 - 10 * scale,
      wind(x, y, time, rain) * 3 * scale,
    );
  } else ctx.drawImage(image, a, b);
}
// Farm structures use world pixels so the toolbar, blueprint and map stay in sync.
// The ranch fills nine by seven tiles. Keep the older four-row sites within their saved boundaries.
function ranchBuilding(x, y, level, winter) {
  ctx.save();
  ctx.translate(x, y);
  const trim = "#fff1c0",
    shade = "#873437";
  box(0, 0, 234, 182, winter ? "#d2e5da" : "#8abd52");
  for (let i = 0; i < 112; i++)
    box(
      2 + ((71 * i) % 229),
      3 + ((i * 41) % 174),
      3,
      2,
      winter ? "w" : i % 2 ? "#a8d352" : "#70a94f",
    );
  fence(5, 15, 14);
  for (let a of [4, 228]) {
    box(a - 2, 15, 5, 163, "b");
    box(a - 1, 15, 2, 158, "s");
    for (let b = 36; b < 165; b += 26) fence(a, b, 0);
  }
  // Silos with metal hoops and domed roofs.
  for (const a of level === 2 ? [23, 210] : [210]) {
    box(a - 16, 39, 33, 58, "x");
    box(a - 14, 39, 29, 56, "s");
    box(a - 12, 39, 9, 56, trim);
    box(a + 8, 39, 6, 56, "t");
    for (let j = 0; j < 5; j++) {
      box(a - 15, 47 + j * 10, 31, 3, "b");
      box(a - 15, 47 + j * 10, 28, 1, "k");
    }
    oval(a, 38, 18, 14, "x");
    oval(a, 38, 16, 12, "r");
    oval(a - 5, 34, 8, 6, "a");
    box(a - 18, 40, 37, 5, "x");
    box(a - 16, 40, 33, 2, winter ? "w" : "k");
    box(a - 4, 20, 8, 6, "x");
    box(a - 3, 21, 6, 2, "s");
  }
  // Timber walls and stone footing.
  box(33, 49, 166, 54, "x");
  for (let i = 0; i < 20; i++) {
    const a = 36 + i * 8;
    box(a, 53, 8, 43, "#aa3330");
    box(a, 54, 6, 40, "#d64933");
    box(a, 56, 2, 35, "#ed6737");
  }
  for (let j = 0; j < 16; j++)
    box(36 + j * 10, 97, 9, 4, j % 2 ? "k" : "#c39f87");
  for (let a of [37, 84, 144, 189]) {
    box(a, 53, 6, 45, "x");
    box(a + 1, 56, 4, 40, trim);
  }
  for (let a of [50, 158]) {
    box(a, 66, 25, 24, "x");
    box(a + 2, 68, 21, 20, "b");
    for (let j of [3, 13])
      for (let k of [3, 12]) {
        box(a + j, 66 + k, 9, 8, "#346179");
        box(a + j, 69 + k, 8, 5, "#71bdd1");
        box(a + j, 69 + k, 4, 2, "w");
      }
    box(a - 2, 88, 29, 4, "x");
    box(a, 88, 25, 2, "s");
  }
  // Gambrel roof with shaded tile courses and a small cupola.
  for (let j = 0; j < 7; j++) {
    const w = 62 + j * 5,
      b = 15 + j * 6;
    box(116 - w - 2, b - 2, 2 * w + 4, 10, "x");
    box(116 - w, b, 2 * w, 6, j < 3 ? "#536882" : "#30455b");
    for (let a = 117 - w; a < 110 + w; a += 10) {
      box(a, b, 9, 5, j < 3 ? "#628397" : "#44647c");
      box(a, b, 8, 1, winter ? "w" : "#9abccc");
    }
  }
  box(50, 11, 133, 5, "x");
  box(51, 12, 130, 2, winter ? "w" : "k");
  box(103, 5, 28, 20, "x");
  box(105, 6, 24, 17, trim);
  for (let a of [108, 114, 120]) box(a, 8, 4, 11, shade);
  box(100, 2, 34, 6, "x");
  box(102, 3, 30, 3, "r");
  for (let j = 0; j < 24; j++) {
    const w = 8 + j * 2,
      b = 15 + j * 2;
    box(117 - w, b, 2 * w, 3, "x");
    box(121 - w, b, 2 * w - 8, 3, j % 3 ? "#ae392c" : "#ce4931");
    for (let d of [-1, 1]) box(115 + d * (w - 3), b + 1, 5, 3, trim);
  }
  box(27, 59, 180, 6, "x");
  box(29, 59, 176, 3, winter ? "w" : trim);
  box(99, 33, 36, 24, "x");
  box(101, 35, 32, 20, trim);
  box(104, 37, 26, 16, "b");
  for (let j = 0; j < 4; j++) box(105 + j * 6, 40, 5, 13, "y");
  box(91, 62, 52, 40, "x");
  for (let j = 0; j < 12; j++) box(93 + j * 4, 64, 3, 36, "#b53a27");
  for (let a of [93, 117]) {
    box(a, 65, 22, 3, trim);
    box(a, 97, 22, 3, trim);
    for (let j = 0; j < 15; j++)
      for (let d of [-1, 1])
        box(a + 10 + d * Math.round((j - 7) * 1.3), 68 + j * 2, 3, 3, trim);
  }
  box(115, 64, 3, 38, "x");
  box(110, 80, 13, 3, "x");
  box(92, 102, 51, 4, "t");
  for (let [a, b] of [
    [8, 86],
    [23, 86],
    [15, 74],
  ]) {
    box(a, b, 18, 15, "b");
    box(a + 1, b + 1, 16, 12, "y");
    box(a + 1, b + 1, 16, 4, "l");
    for (let k of [4, 12]) box(a + k, b, 2, 14, "t");
  }
  box(109, 106, 16, 76, "#eac578");
  for (let i = 0; i < (level === 2 ? 8 : 4); i++) {
    const a = [31, 81, 152, 202][i % 4],
      b = level === 2 ? 123 + 35 * Math.floor(i / 4) : 143;
    oval(a, b + 4, 21, 7, "#729f47");
    box(a - 3, b - 5, 6, 16, "#add663");
    box(a - 8, b, 16, 6, "#add663");
  }
  for (const a of [55, 178]) {
    box(a, 107, 3, 70, "b");
    box(a, 107, 1, 70, "s");
    if (level === 2) fence(a - 48, 144, 6);
  }
  fence(7, 179, 6);
  fence(130, 179, 6);
  ctx.restore();
}
const ranchCache = new Map();
function ranch(x, y, level, winter) {
  const key = level + "-" + winter;
  if (!ranchCache.has(key)) {
    const saved = ctx;
    const c = document.createElement("canvas");
    c.width = 234;
    c.height = 182;
    ctx = c.getContext("2d");
    ranchBuilding(0, 0, level, winter);
    ctx = saved;
    ranchCache.set(key, c);
  }
  ctx.drawImage(ranchCache.get(key), x, y);
}
function centeredSprite(id, x, y) {
  if (!sprites[id]) return stamp(ctx, id, x - 12, y - 12, 24);
  const lines = sprites[id].split("\n");
  const left = Math.min(...lines.map((line) => line.search(/[^.]/)));
  const right = Math.max(...lines.map((line) => line.length));
  sprite(id, x - left - right, y - lines.length, 2);
}
function trailSign(x, y, text) {
  ctx.save();
  ctx.font = "600 11px Pixelify,monospace";
  ctx.textAlign = "center";
  const w = Math.ceil(ctx.measureText(text).width / 2) + 6;
  oval(x, y, 11, 3, "#2c152e55");
  box(x - 4, y - 22, 9, 24, "x");
  box(x - 2, y - 22, 5, 22, "t");
  box(x - 2, y - 22, 2, 22, "s");
  box(x - w - 2, y - 32, w * 2 + 4, 20, "x");
  box(x - w, y - 30, w * 2, 16, "b");
  box(x - w, y - 30, w * 2, 2, "s");
  ctx.fillStyle = "#ffefb5";
  ctx.fillText(text, x, y - 18);
  ctx.restore();
}
export function farmArt(context, sceneSeed) {
  if (sceneSeed != null) seed = sceneSeed;
  ctx = context;
  return {
    box,
    oval,
    sprite,
    centeredSprite,
    trailSign,
    farmer,
    stockSprite,
    lodge,
    fence,
    flower,
    woodland,
    bush,
  };
}
function stockSprite(kind, x, y, time, index, grazing = false, face = 0) {
  const t = time * 0.9 + index * 1.8,
    step = Math.sin(t * 10);
  const rows = sprites[kind].split("\n");
  const w = Math.max(...rows.map((row) => row.length));
  ctx.save();
  ctx.translate(
    Math.round(x + Math.sin(t) * 3),
    Math.round(y + Math.cos(t) * 2),
  );
  ctx.scale(face || (Math.cos(t) < 0 ? -1 : 1), 1);
  oval(0, 0, w - 1, 3, "#537b35");
  sprite(kind, -w, -rows.length * 2, 2, (i, j) => {
    if (j >= rows.length - 2) return (i < w / 2 ? 1 : -1) * step * 1.6;
    if (grazing && i > w * 0.64) return Math.max(0, Math.sin(t * 2)) * 5;
    if (i > w * 0.68 && Math.cos(t) > 0.6) return Math.abs(step) * 2;
    return 0;
  });
  ctx.restore();
}
function occupiedBarn(state, a, b, time, winter) {
  ctx.save();
  ctx.translate(a, b);
  if (state.compactBarn) ctx.scale(5 / 9, 4 / 7);
  ranch(0, 0, state.barn, winter);
  state.herd.forEach((animal, i) => {
    if (!animal || animal.outside) return;
    const x = [31, 81, 152, 202][i % 4],
      y = state.barn === 2 ? 135 + 34 * Math.floor(i / 4) : 155;
    stockSprite(animal.kind, x, y, time, i);
  });
  ctx.restore();
}

function shed(x, y, winter) {
  ctx.save();
  ctx.translate(x + 52, y + 72);
  const deep = "#214862",
    mid = "#387198",
    light = "#76bac7";
  oval(0, 0, 49, 6, "#b78243");
  box(-43, -34, 86, 35, "x");
  for (let a = -41; a < 41; a += 6) {
    box(a, -32, 5, 30, "#bd713d");
    box(a, -32, 2, 29, "#e99954");
  }
  box(-42, -4, 84, 4, "b");
  for (let a of [-41, -19, 14, 36]) {
    box(a, -33, 5, 31, "x");
    box(a + 1, -31, 3, 28, "s");
  }
  for (let a of [-34, 21]) {
    box(a, -26, 14, 15, "x");
    box(a + 2, -24, 10, 10, "u");
    for (let i of [2, 8])
      for (let j of [2, 8]) box(a + i, -26 + j, 4, 4, "#93ded5");
    box(a - 1, -13, 16, 3, "s");
  }
  box(-15, -26, 30, 27, "x");
  for (let j = -13; j <= 11; j += 4) {
    box(j, -24, 3, 23, "b");
    box(j, -23, 2, 22, "t");
  }
  for (let j of [-21, -7]) box(-13, j, 26, 3, "b");
  box(-6, -15, 12, 3, "k");
  box(-1, -24, 2, 25, "x");
  box(-16, 0, 32, 3, "s");
  for (let j = 0; j < 5; j++) {
    const w = 34 + j * 3,
      b = -62 + j * 6;
    box(-w - 2, b - 2, 2 * w + 4, 10, "x");
    box(-w, b, 2 * w, 6, deep);
    for (let a = -w; a < w - 6; a += 8) {
      box(a, b, 7, 5, mid);
      box(a + 1, b, 6, 2, winter ? "w" : light);
      box(a, b + 4, 2, 1, deep);
    }
  }
  box(-37, -65, 74, 5, "x");
  box(-35, -64, 70, 2, winter ? "w" : light);
  for (let i = 0; i < 18; i++) {
    box(-i - 3, -58 + i, 2 * i + 6, 5, "x");
    box(-i - 1, -56 + i, 2 * i + 2, 3, "s");
  }
  box(-21, -38, 42, 8, "x");
  box(-19, -37, 38, 4, "t");
  box(-10, -48, 20, 19, "x");
  box(-8, -46, 16, 15, "l");
  sprite("chest", -6, -45);
  {
    for (let [a, b] of [
      [-48, -14],
      [-34, -13],
      [-43, -25],
      [32, -12],
    ]) {
      box(a, b, 15, 13, "x");
      box(a + 1, b + 1, 13, 11, "b");
      for (let i = 0; i < 3; i++) box(a + 2, b + 2 + i * 3, 11, 2, "t");
      for (let i = 0; i < 9; i++) box(a + 2 + i, b + 10 - i, 3, 2, "s");
    }
  }
  ctx.restore();
}
function fixture(kind, x, y, plots = [], time = 0, level = 1, winter = false) {
  if (kind === "barn") return ranch(x, y, level || 1, winter);
  if (kind === "shed") return shed(x, y, winter);
  const neighbor = (dx, dy) =>
    plots[fieldIndex(x + dx * tile, y + dy * tile)]?.fixture;
  if (kind === "path") {
    box(x, y, 26, 26, "#bc8148");
    for (let row = 0; row < 3; row++) {
      const split = row === 1 ? 16 : 9;
      for (let [left, w] of [
        [0, split],
        [split, 26 - split],
      ]) {
        const top = y + row * 9,
          a = x + left;
        box(a, top, w - 1, 8, "#987458");
        box(a, top, w - 1, 6, "#e2bf8c");
        box(a + 1, top, w - 3, 2, "#fff0be");
        box(a + 2, top + 4, 3, 1, "#c89b70");
      }
    }
  } else if (kind === "lamp") {
    oval(x + 13, y + 20, 8, 3, "#ad733e");
    box(x + 10, y - 8, 6, 29, "x");
    box(x + 12, y - 7, 2, 27, "s");
    box(x + 8, y + 17, 10, 5, "x");
    box(x + 9, y + 17, 8, 2, "k");
    box(x + 6, y - 15, 14, 16, "x");
    box(x + 8, y - 13, 10, 11, "y");
    box(x + 10, y - 12, 6, 8, "l");
    box(x + 11, y - 17, 4, 4, "x");
    box(x + 4, y - 15, 18, 4, "x");
    box(x + 6, y - 14, 14, 2, "t");
  } else if (kind === "gate" || kind === "fence") {
    const link = (a, b) => ["gate", "fence"].includes(neighbor(a, b));
    const n = link(0, -1),
      s = link(0, 1),
      l = link(-1, 0),
      r = link(1, 0);
    const post = (a, b) => {
      box(a - 3, b - 14, 7, 18, "x");
      box(a - 2, b - 12, 5, 14, "t");
      box(a - 2, b - 12, 5, 3, "s");
      box(a - 1, b - 6, 2, 2, "b");
    };
    if (kind === "gate") {
      for (const d of [3, 22]) {
        post(x + d, y + 16);
        box(x + d - 2, y + 1, 5, 4, "y");
      }
      box(x + 8, y + 18, 10, 2, "s");
      box(x + 9, y + 15, 8, 2, "s");
      return;
    }
    if (n || s) {
      const b = y + (n ? -12 : 14),
        h = n && s ? 52 : 26;
      box(x + 10, b, 6, h, "x");
      box(x + 12, b, 3, h, "t");
      box(x + 12, b, 1, h, "s");
    }
    if (l || r || (!n && !s)) {
      const a = x + (l || !r ? 0 : 13),
        w = l === r ? 26 : 13;
      for (const b of [5, 12]) {
        box(a, y + b, w, 6, "x");
        box(a, y + b + 1, w, 3, "t");
        box(a, y + b + 1, w, 1, "s");
      }
      if (!l && !r) {
        post(x + 3, y + 16);
        post(x + 23, y + 16);
        return;
      }
    }
    post(x + 13, y + 16);
  } else if (kind === "remove") sprite("axe", x + 1, y + 1, 2);
}
export function ranchPortrait(canvas) {
  canvas.width = 234;
  canvas.height = 182;
  ctx = canvas.getContext("2d");
  ranch(0, 0, 1, false);
}
export function siteIcon(canvas, kind) {
  canvas.width = canvas.height = 44;
  ctx = canvas.getContext("2d");
  const size =
    kind === "barn" ? 234 : kind === "shed" ? 104 : kind === "lamp" ? 44 : 30;
  ctx.scale(44 / size, 44 / size);
  fixture(
    kind,
    kind === "lamp" ? 9 : size === 30 ? 2 : 0,
    kind === "lamp" ? 19 : size === 30 ? 2 : 13,
  );
}
export function blueprint(context, state, plan) {
  ctx = context;
  const { e, f } = ctx.getTransform();
  const left = -e,
    top = -f;
  const right = left + ctx.canvas.width,
    bottom = top + ctx.canvas.height;
  for (let y = field.top; y < bottom; y += tile)
    for (let x = field.left; x < right; x += tile) {
      if (x < left - 26 || y < top - 26) continue;
      const p = state.plots[fieldIndex(x, y)];
      if (!p) continue;
      const c = p.block || p.crop || p.fixture ? "#622c232a" : "#fff5ceaa";
      box(x, y, tile, 1, c);
      box(x, y, 1, tile, c);
    }
  if (!plan) return;
  const { kind, x, y, w, h, error } = plan;
  ctx.save();
  const color = error ? "#ff6557" : "#94fa69";
  box(x, y, w * 26, h * 26, error ? "#ed342765" : "#80eb6975");
  if (!error || kind !== "remove") {
    ctx.globalAlpha = error ? 0.43 : 0.85;
    fixture(
      kind,
      x,
      y,
      state.plots,
      0,
      state.barn,
      seasonIndex(state.day) === 3,
    );
  }
  ctx.restore();
  for (let d of [0, 1]) {
    box(x, y + d * (h * 26 - 2), w * 26, 2, color);
    box(x + d * (w * 26 - 2), y, 2, h * 26, color);
    for (let k of [0, 1]) {
      box(x + d * (w * 26 - 9), y + k * (h * 26 - 3), 9, 3, "w");
      box(x + d * (w * 26 - 3), y + k * (h * 26 - 9), 3, 9, "w");
    }
  }
  if (w > 1) {
    const a = x + Math.floor(w / 2) * 26 + 13,
      b = y + h * 26;
    for (let i = 0; i < 5; i++)
      box(a - 2 * i, b + 4 + 2 * i, 4 * i + 2, 2, color);
  }
}

function animals(time, state, winter) {
  if (state.barn) {
    const [x, y] =
      state.sites?.barn != null
        ? position(state.sites.barn)
        : [pasture.x, pasture.y];
    occupiedBarn(state, x, y, time, winter);
  } else
    state.herd.forEach((animal, i) => {
      if (animal) stockSprite(animal.kind, i ? 515 : 410, 122, time, i);
    });
}
function farmer(player, target, time) {
  const cast = player.cast;
  const e = cast
    ? {
        tool: "cast",
        start: cast.start,
        x: cast.node.x,
        y: cast.node.y,
        bite: cast.bite,
        tug:
          cast.tug === undefined
            ? 0
            : Math.max(
                0,
                Math.sin(Math.min(1, (time - cast.tug) / 0.42) * Math.PI),
              ),
      }
    : player.effect;
  const step = target ? Math.sin(time * 17) : 0;
  ctx.save();
  ctx.translate(Math.round(player.x), Math.round(player.y));
  oval(0, 0, 12, 4, "#50302960");
  if (e && !target) {
    ctx.save();
    ctx.scale(e.x < player.x ? -1 : 1, 1);
    const active = drawAction(
      { box, oval, sprite, centeredSprite, costume },
      e,
      player,
      time,
    );
    ctx.restore();
    if (active) {
      ctx.restore();
      return;
    }
  }
  ctx.scale(player.left ? -1 : 1, 1);
  const y = -39 + Math.sin(time * 3) - Math.abs(step) * 2;
  const sideways =
    target && Math.abs(target.x - player.x) > Math.abs(target.y - player.y);
  if (sideways) {
    for (const d of [-1, 1]) {
      const x = -2 + d * Math.round(step * 5),
        lift = Math.min(0, d * step * 4);
      box(x - 3, -9, 7, 8 + lift, "x");
      box(x - 2, -8, 5, 5, costume.cloth);
      box(x - 3, -4 + lift, 10, 5, "x");
      box(x - 1, -3 + lift, 6, 2, "b");
    }
    sprite("heroSide", -18, y, 2);
    const arm = Math.round(-step * 5);
    box(arm - 4, -12, 8, 7, "x");
    box(arm - 3, -12, 6, 4, "w");
    box(arm - 3, -9, 6, 3, costume.skin);
  } else
    sprite(player.back ? "heroBack" : "hero", -18, y, 2, (i, j) => {
      if (j >= 17) return Math.min(0, (i < 9 ? 1 : -1) * step * 4);
      if (j > 12 && (i <= 5 || i >= 12)) return (i < 9 ? -1 : 1) * step * 3;
      return 0;
    });
  if (!sideways && !player.back && !target && time % 3.7 < 0.14) {
    for (const a of [-4, 2]) {
      box(a, y + 18, 2, 4, costume.skin);
      box(a - 1, y + 20, 4, 1, "x");
    }
  }
  ctx.restore();
}
function windowLight(x, y, upper, time, house) {
  const { e, f } = ctx.getTransform();
  if (
    x + e < -78 ||
    x + e > ctx.canvas.width + 78 ||
    y + f < -18 ||
    y + f > ctx.canvas.height + 133
  )
    return;

  if (house) {
    const roof = y - 57 - (upper ? 20 : 0);
    oval(x - 19, roof + 1, 6, 6, "#ffd972");
    box(x - 20, roof - 7, 3, 15, "b");
    box(x - 26, roof - 1, 15, 3, "b");
    glow(ctx, x - 19, roof, 30, "#ffae474d");
  }
  for (let j = 0; j < 4; j++) box(x - 27 + j * 5, y - 29, 4, 8, "#ffde70");
  for (const a of [-41, 1]) {
    glow(ctx, x + a, y - 22, 22 + Math.cos(time * 5 + a), "#ff9a1d79");
    box(x + a, y - 24, 2, 5, "#fff2a4");
  }

  for (let floor = 0; floor <= (upper ? 1 : 0); floor++) {
    const b = y - 32 - floor * 25;
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 2; k++) {
        box(x + 21 + j * 9, b + k * 9, 6, 6, "#ffac49");
        box(x + 21 + j * 9, b + k * 9 + 2, 6, 3, "#fff1a6");
      }
    glow(ctx, x + 29, b + 7, 41 + Math.sin(time * 3 + x) * 2, "#ffac4970");
  }
  glow(ctx, x - 19, y - 22, 29, "#ffb84263");
}
function townsfolk(state, time, player) {
  const art = farmArt(ctx);
  for (const b of buildings) {
    const forge = b.id === "work4";
    if (forge || (b.home && state.hour >= 17))
      chimney(
        ctx,
        art,
        b.x + (forge ? 70 : 38),
        b.y - (forge ? 83 : b.owner % 3 === 2 ? 126 : 106),
        time,
        state.rain,
      );
  }
  for (const x of [-355, 550, 777]) {
    const length = x < 0 ? 240 : 177;
    for (let k = 9; k < length; k += 18) {
      const y = 141 + Math.round(12 * Math.sin((Math.PI * k) / length));
      const gust = wind(x + k, y, time, state.rain);
      for (let j = 0; j < 7; j++)
        box(
          x + k + j - 6 + gust * j * 0.72,
          y + 2 + j,
          13 - 2 * j,
          2,
          ["a", "l", "c", "w"][Math.floor(k / 18) % 4],
        );
    }
  }
  if (state.hour < 18 && !state.rain) {
    stockSprite("cow", 682 + Math.sin(time * 0.5) * 20, 305, time, 0, true);
    stockSprite("hen", 757 + Math.cos(time * 0.6) * 15, 318, time, 1, true);
    stockSprite("hen", 782 + Math.sin(time * 0.7) * 12, 293, time, 2, true);
  }
  fountain(art, plaza.x, plaza.y, time);
  drawCrowd(ctx, art, state, player.people || [], time);
}
const scenes = new Map();
function background(village, season, state) {
  const id = [
    season,
    village ? 0 : state.home,
    !village && (state.barn || state.project === "barn") ? 1 : 0,
  ].join("-");
  const cached = scenes.get(village);
  if (cached?.id === id) return cached.land;
  const land = document.createElement("canvas");
  land.width = village ? 1850 : 1970;
  land.height = village ? 1390 : 1770;
  ctx = land.getContext("2d");
  ctx.translate(520, 370);
  seed = 9;
  const colors = [
    [],
    [
      "#a4ce4f",
      "#89b740",
      "#bed95e",
      "#267647",
      "#368648",
      "#65b844",
      "#91ce40",
    ],
    [
      "#dcb858",
      "#cc994e",
      "#f0d066",
      "#944332",
      "#c7652f",
      "#de8731",
      "#ffc249",
    ],
    [
      "#e2f4fa",
      "#c6e3ef",
      "#f6fcff",
      "#477285",
      "#6694ad",
      "#91bdcd",
      "#e3f5fa",
    ],
  ][season];
  const keys = [
    "#76c760",
    "#6cbd59",
    "#90d968",
    "#267349",
    "#3d9742",
    "#50a83c",
    "#66b83a",
  ];
  const original = { ...palette };
  colors.forEach((c, i) => (palette[keys[i]] = c));
  if (village) town(season === 3);
  else terrain(state, season === 3);
  if (!village) prepareDebris();
  for (const k of keys) delete palette[k];
  Object.assign(palette, original);
  scenes.set(village, { id, land });
  return land;
}
export function draw(context, state, player, time, target, preview = null) {
  const season = seasonIndex(state.day);
  const scene = background(player.village, season, state);
  ctx = context;
  ctx.drawImage(scene, -520, -370);
  if (player.village) townsfolk(state, time, player);
  else {
    const art = farmArt(ctx);
    farmWater(ctx, art, time, state.rain);
    chimney(
      ctx,
      art,
      home.x + 38,
      home.y - 105 - (state.home === 2 ? 20 : 0),
      time,
      state.rain,
    );
    if (!state.rain && season !== 3 && state.hour < 17)
      gardenBirds(ctx, art, time);
    if (
      state.project &&
      (state.project === "home" || state.sites?.barn == null)
    ) {
      const x = state.project === "home" ? 106 : 391;
      box(x, 130, 4, 28, "b");
      box(x - 10, 123, 24, 18, "x");
      box(x - 8, 125, 20, 14, "y");
      sprite("hammer", x - 4, 126);
    }
    // Only visit the visible rows, in back-to-front order.
    const { e, f } = ctx.getTransform();
    const left = Math.max(0, Math.floor((-e - field.left - 24) / tile));
    const right = Math.min(
      field.cols,
      Math.ceil((ctx.canvas.width - e - field.left + 24) / tile),
    );
    const top = Math.max(0, Math.floor((-f - field.top - 12) / tile));
    const bottom = Math.min(
      field.rows,
      Math.ceil((ctx.canvas.height - f - field.top + 64) / tile),
    );
    for (let row = top; row < bottom; row++)
      for (let col = left; col < right; col++) {
        const i = fieldIndex(field.left + col * tile, field.top + row * tile);
        if (i === -1) continue;
        const [x, y] = position(i),
          e = player.effect,
          p =
            e?.index === i && beforeImpact(e, time)
              ? e.previous
              : state.plots[i];
        if (p.fixture) {
          if (p.fixture !== "barn" && p.fixture !== "shed")
            fixture(p.fixture, x, y, state.plots, time);
          continue;
        }
        if (p.block) {
          if (p.block === "g") {
            const east = state.plots[fieldIndex(x + tile, y)]?.block === "g",
              south = state.plots[fieldIndex(x, y + tile)]?.block === "g";
            if (east || south) {
              oval(x + 13, y + 13, 14, 12, "#76a93d");
              if (east) oval(x + 26, y + 13, 12, 9, "#78ad40");
              if (south) {
                oval(x + 13, y + 24, 13, 11, "#78ad40");
                for (let k = 0; k < 11; k++) {
                  const a = x + ((i * 17 + k * 11) % 24),
                    b = y + 21 + ((k * 7 + i) % 9);
                  box(a, b, 3, 4, "#3d9742");
                  box(a + 1, b - 2, 2, 3, "#66b83a");
                }
              }
            }
          }
          obstacle(p.block, x, y, time, i, state.rain);
          continue;
        }
        if (!p.tilled) continue;
        box(x, y, 25, 25, "#854632");
        box(
          x + 1,
          y,
          23,
          22,
          p.wet ? "#915038" : p.tilled ? "#c57540" : "#de9953",
        );
        for (let k = 0; k < 4; k++) {
          box(x + 3, y + 3 + k * 5, 18, 2, p.wet ? "#713936" : "#af6032");
          box(
            x + 5 + k * 3,
            y + 2 + k * 5,
            4,
            1,
            p.wet ? "#bd7751" : "#f2b665",
          );
        }
        if (p.boost) box(x + 3, y + 3, 4, 3, "l");
        if (byId[p.crop]?.tree) {
          const size = timber[fruitSize(state.day, p.planted)].scale;
          ctx.save();
          ctx.translate(x + 13, y + 19);
          ctx.scale(size, size);
          oval(0, 0, 11, 3, "#67322b99");
          box(-3, -23, 6, 23, "x");
          box(-2, -22, 4, 22, "b");
          box(-2, -15, 2, 15, "t");
          for (const side of [-1, 1])
            for (let j = 0; j < 6; j++) box(side * j - 1, -10 - j, 3, 3, "b");
          ctx.translate(Math.round(wind(x, y, time, state.rain) * 1.8), 0);
          const hues = [
            ["#267449", "#479f42", "#91d051"],
            ["#276537", "#439b36", "#88bf37"],
            ["#ad432a", "#d77926", "#ffbb43"],
            ["#387073", "#6ea69d", "#e0f4cc"],
          ][season];
          for (const [a, b, r] of [
            [-5, -17, 8],
            [4, -18, 9],
            [0, -24, 9],
          ]) {
            oval(a, b, r + 1, r, "d");
            oval(a, b - 1, r, r - 1, hues[0]);
            oval(a - 2, b - 3, r - 3, r - 3, hues[1]);
            for (let j = 0; j < 4; j++)
              box(a - 5 + j * 2, b - 6 + ((j * 3) % 5), 3, 2, hues[2]);
          }
          if (treeReady(state, p)) {
            stamp(ctx, p.crop, -11, -25, 12);
            stamp(ctx, p.crop, 1, -21, 12);
            stamp(ctx, p.crop, -3, -32, 10);
          }
          ctx.restore();
        } else if (p.crop) {
          if (p.age >= p.days) {
            const shift = Math.round(wind(x, y, time, state.rain) * 1.5);
            oval(x + 12, y + 18, 11, 4, "#64382c88");
            box(x + 11, y + 7, 3, 12, "d");
            for (const d of [-1, 1]) {
              for (let k = 0; k < 3; k++) {
                const a = x + 12 + d * (5 + k) + (shift * k) / 2,
                  b = y + 17 - 4 * k;
                oval(a, b, 5, 3, "d");
                oval(a - 1, b - 1, 4, 2, k === 1 ? "h" : "g");
                box(a - 2, b - 2, 3, 1, "i");
              }
            }
            if (byId[p.crop].legacy) sprite(p.crop, x + 2 + shift, y - 5, 2);
            else stamp(ctx, p.crop, x + 1 + shift, y - 4, 22);
          } else
            for (let a of [-1, 1]) {
              const h = 5 + Math.round((4 * p.age) / p.days);
              box(x + 11, y + 11, 2, 8, "d");
              oval(x + 12 + a * 4, y + 10, h - 2, 4, "d");
              oval(x + 12 + a * 4, y + 9, h - 3, 3, "h");
              box(x + 11 + a * 5, y + 7, 3, 2, "i");
            }
          const mature = p.age >= p.days;
          if (mature) {
            const sy = y - 7 + Math.round(2 * Math.sin(time * 3 + i));
            box(x + 19, sy - 3, 2, 8, "#fff898");
            box(x + 16, sy, 8, 2, "#fff898");
            box(x + 19, sy, 2, 2, "#fff");
          } else {
            const length = Math.round((18 * p.age) / p.days);
            box(x + 2, y + 19, 21, 5, "#4a2833");
            box(x + 3, y + 20, length, 3, "#9cdf4e");
            if (!p.wet) {
              const top = y - 2 + Math.round(2 * Math.sin(time * 3 + i));
              oval(x + 19, top, 4, 4, "#313758");
              box(x + 18, top - 5, 3, 6, "#3b739e");
              oval(x + 19, top, 3, 3, "#69d4ff");
              box(x + 18, top - 1, 2, 2, "#fbffff");
            }
          }
          if (p.sownWell || p.wateredWell) {
            for (
              let n = 0;
              n < Number(!!p.sownWell) + Number(!!p.wateredWell);
              n++
            )
              box(x + 3 + 5 * n, y + 20, 3, 3, "#fff285");
          }
        }
        if (e?.extra?.includes(i) && time - e.start < 0.96) {
          const t = Math.max(0, (time - e.start - 0.15) / 0.81);
          if (t > 0)
            for (let n = 0; n < 5; n++) {
              const u = Math.min(1, t * 1.4 - n * 0.09);
              if (u <= 0 || u >= 1) continue;
              const a = x + 2 + n * 4,
                b = y + 15 - Math.round(18 * Math.sin(u * Math.PI));
              box(a, b, 3, 4, e.tool === "water" ? "#55c2e5" : "#9a4b31");
              box(a, b, 2, 2, e.tool === "water" ? "#ebffff" : "#ffbc64");
            }
        }
      }

    if (state.irrigation)
      for (let x of [52, 156, 260]) {
        box(x, 208, 5, 10, "u");
        box(x - 3, 207, 11, 3, "k");
        box(x - 1, 206, 7, 2, "c");
      }
    for (const [kind, index] of Object.entries(state.sites || {})) {
      if (preview?.kind === kind && !preview.error) continue;
      const [a, b] = position(index);
      if (kind === "barn" && state.barn) continue;
      if (kind === "barn") {
        ctx.save();
        ctx.translate(a, b);
        if (!state.compactBarn) ctx.scale(9 / 5, 7 / 4);
        ctx.translate(-a, -b);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 5; i++)
            box(a + 26 * i, b + 26 * j, 25, 25, "#b87845");
        fence(a, b + 12, 8);
        fence(a, b + 100, 8);
        box(a + 48, b + 32, 34, 34, "x");
        box(a + 50, b + 34, 30, 30, "s");
        sprite("hammer", a + 53, b + 38, 2);
        ctx.restore();
      } else fixture(kind, a, b, state.plots, time, state.barn, season === 3);
    }
    animals(time, state, season === 3);
    const focus =
      player.focus >= 0 ? player.focus : !target && !preview ? player.aim : -1;
    if (focus >= 0) {
      const [x, y] = position(focus);
      for (const i of [0, 1])
        for (const j of [0, 1]) {
          box(x + i * 19, y + j * 24, 7, 2, "l");
          box(x + i * 24, y + j * 19, 2, 7, "l");
        }
    }
  }
  if (!player.village) trailSign(forestSign.x, forestSign.y, "‹ Hutan");
  if (target && !target.scenic) oval(target.x, target.y, 5, 2, "w");
  if (!player.village && state.owned) {
    if (state.owned["lampu-kristal"]) {
      if (state.hour >= 16) oval(home.x + 30, home.y + 25, 46, 36, "#ffde7388");
      stamp(ctx, "lampu-kristal", home.x + 18, home.y + 7, 25);
    }
    if (state.owned["kotak-lebah"])
      stamp(ctx, "kotak-lebah", home.x - 71, home.y + 20, 32);
    if (state.owned["kolam-hias"]) {
      stamp(ctx, "kolam-hias", home.x - 123, home.y + 18, 47);
      if (state.pondFish)
        sprite(state.pondFish, home.x - 108 + 5 * Math.sin(time), home.y + 39);
    }
  }
  if (!preview && !target?.scenic)
    footprints(ctx, player, time, !!target, state);
  farmer(player, target, time);
  if (player.village && player.reaction)
    affection(farmArt(ctx), player.x, player.y, time - player.reaction);
  if (state.outfit && state.bag[state.outfit]?.n)
    stamp(ctx, state.outfit, player.x - 7, player.y - 18, 14);
  atmosphere(
    ctx,
    farmArt(ctx),
    state,
    time,
    player.village ? "village" : "farm",
  );
  if (!player.village) {
    garland(
      ctx,
      farmArt(ctx),
      home.x - 58,
      home.y - 40,
      114,
      5,
      time,
      state.hour >= 17 || state.rain,
    );
    if (state.hour >= 17) {
      glow(ctx, home.x - 20, home.y + 4, 71, "#ffae345e");
      for (let j = 0; j < 19; j++)
        box(
          home.x - 34 - j * 0.42,
          home.y + 13 + j,
          29 + j * 0.86,
          1,
          "#ffcb6624",
        );
    }
  }
  if (state.hour >= 17) {
    if (player.village) {
      for (const b of buildings)
        windowLight(b.x, b.y, b.home && b.owner % 3 === 2, time, b.home);
    } else windowLight(home.x, home.y, state.home === 2, time, true);
    // Leave a small pool of light around the player after dark.
    glow(ctx, player.x, player.y - 17, 49, "#ffbe6436");
  }
  if (player.village) townAir(ctx, farmArt(ctx), state, time, season);
  if (!player.village && state.hour >= 16)
    for (let i = 0; i < state.plots.length; i++) {
      if (state.plots[i].fixture !== "lamp") continue;
      const [x, y] = position(i);
      glow(ctx, x + 13, y - 7, 45 + Math.sin(time * 4 + i) * 3, "#ffc84cba");
    }
}

// Small pixel scenes in the bag share the same palette as the game.
export function itemArt(canvas, id) {
  if (["barn", "shed", "lamp", "path", "gate", "fence"].includes(id))
    return siteIcon(canvas, id);
  if (!sprites[id] && !["seed-carrot", "seed-corn", "seed-tomato"].includes(id))
    return customArt(canvas, id);
  canvas.width = canvas.height = 18;
  ctx = canvas.getContext("2d");
  if (livestock[id]) {
    canvas.width = 26;
    canvas.height = 16;
    const rows = sprites[id].split("\n");
    sprite(
      id,
      Math.floor((26 - Math.max(...rows.map((r) => r.length))) / 2),
      Math.floor((16 - rows.length) / 2),
    );
    return;
  }
  const packet = id.startsWith("seed-");
  const name = packet ? id.slice(5) : id;
  const rows = sprites[name].split("\n");
  if (packet) {
    box(2, 1, 14, 16, "x");
    box(3, 2, 12, 14, "s");
    box(4, 3, 10, 11, "w");
    box(3, 2, 12, 2, "t");
    box(3, 14, 12, 2, "b");
    box(5, 2, 7, 1, "y");
  }
  const w = Math.max(...rows.map((row) => row.length));
  sprite(name, Math.floor((18 - w) / 2), Math.floor((18 - rows.length) / 2));
}
export function portrait(canvas, facing = 0) {
  canvas.width = 80;
  canvas.height = 76;
  ctx = canvas.getContext("2d");
  box(0, 0, 80, 76, "#74c5e3");
  for (let j = 0; j < 4; j++)
    box(
      0,
      9 + j * 8,
      80,
      32 - j * 8,
      ["#8ddaf1", "#abe8f5", "#d4f4f4", "#fff7d0"][j],
    );
  for (const [x, y] of [
    [3, 17],
    [53, 10],
    [68, 21],
  ]) {
    box(x, y, 23, 3, "w");
    box(x + 4, y - 3, 14, 4, "w");
    box(x + 8, y - 5, 7, 4, "w");
  }
  for (let x = 0; x < 80; x++) {
    const y = 30 + Math.round(5 * Math.sin(x * 0.15));
    box(x, y, 1, 16, "#6095af");
    box(x, y + 2, 1, 16, "#72b4b1");
  }
  for (let x = 0; x < 88; x += 9) {
    oval(x, 45, 9, 9 + Math.round(4 * Math.cos(x)), "#32876b");
    oval(x, 47, 8, 8, "#67af57");
  }
  box(0, 49, 80, 27, "#91ce51");
  fence(1, 56, 5);
  for (let i = 0; i < 60; i++)
    box(
      (i * 19) % 80,
      57 + ((i * 13) % 19),
      3,
      1,
      i % 2 ? "#b9e966" : "#6ab645",
    );
  for (const x of [4, 10, 16, 64, 70, 78]) {
    let y = 62 + (x % 9);
    box(x, y, 1, 5, "g");
    box(x - 2, y + 3, 5, 1, "g");
    box(x - 2, y - 2, 5, 4, x % 3 ? "w" : "a");
    box(x - 1, y - 1, 2, 2, "y");
  }
  oval(40, 67, 19, 4, "#569345");
  if (facing % 2) {
    ctx.save();
    if (facing === 3) {
      ctx.translate(80, 0);
      ctx.scale(-1, 1);
    }
    for (const x of [30, 42]) {
      box(x, 54, 10, 14, "x");
      box(x + 1, 55, 7, 8, costume.cloth);
      box(x + 2, 63, 8, 3, "b");
    }
    sprite("heroSide", 13, 9, 3);
    ctx.restore();
  } else sprite(facing === 2 ? "heroBack" : "hero", 13, 9, 3);
}

// Pixel portraits use the hair and outfit colors of each villager on the map.
export function villagerPortrait(canvas, index) {
  canvas.width = canvas.height = 52;
  ctx = canvas.getContext("2d");
  const r = residents[index],
    nara = [1, 3, 5].includes(index),
    bima = index === 2;
  const hair = [
    "#793a26",
    "#422037",
    "#8e4826",
    "#452f4d",
    "#313045",
    "#a4502e",
  ][index];
  const shine = [
    "#be6935",
    "#854052",
    "#d7833c",
    "#816080",
    "#6c5c6e",
    "#ec9955",
  ][index];
  const skin = [
    "#f5ae70",
    "#ffca93",
    "#df9059",
    "#ffcca5",
    "#db8858",
    "#ffb87f",
  ][index];
  const shade = [
    "#c6744a",
    "#ee8f66",
    "#af5436",
    "#dc876b",
    "#a95540",
    "#c9754a",
  ][index];
  const shirt = r.color;
  box(0, 0, 52, 52, "#83d4f1");
  box(0, 11, 52, 19, "#afe5eb");
  for (const [x, y] of [
    [1, 13],
    [39, 7],
    [37, 20],
  ]) {
    box(x, y, 15, 4, "w");
    box(x + 4, y - 3, 7, 4, "w");
  }
  for (let x = 0; x < 54; x += 5) {
    oval(x, 36, 8, 11 + Math.round(4 * Math.sin(x)), "#468b63");
    oval(x, 40, 6, 12, "#82b747");
  }
  box(0, 43, 52, 9, "#b6d85b");
  for (let x of [1, 5, 46, 49]) {
    box(x, 40 + (x % 5), 1, 6, "g");
    box(x - 1, 40 + (x % 5), 3, 2, "y");
  }
  if (nara) {
    oval(26, 33, 19, 17, "x");
    oval(26, 33, 17, 16, hair);
    for (let x of [11, 38]) box(x, 28, 2, 14, shine);
  }
  // Collar and shoulders
  oval(26, 52, 16, 11, "x");
  oval(26, 53, 14, 10, shirt);
  box(21, 38, 11, 7, "x");
  box(23, 40, 7, 5, shade);
  for (let j = 0; j < 4; j++) {
    box(18 + j * 2, 42 + j, 4, 3, "w");
    box(31 - j * 2, 42 + j, 4, 3, "w");
  }
  for (let x of [15, 34]) {
    box(x, 45, 4, 7, "x");
    box(x + 1, 45, 2, 7, nara ? "s" : "b");
    box(x + 1, 48, 2, 2, "y");
  }
  box(25, 48, 3, 3, "y");
  // Hair, ears and face
  oval(26, 22, 18, 18, "x");
  oval(26, 22, 16, 16, hair);
  for (let x of [11, 41]) {
    oval(x, 30, 4, 4, "x");
    oval(x, 30, 2, 3, shade);
  }
  oval(26, 28, 15, 14, "x");
  oval(26, 28, 14, 13, shade);
  oval(26, 27, 13, 12, skin);
  oval(25, 15, 15, 8, hair);
  for (const [x, y, h] of [
    [11, 17, 12],
    [13, 15, 10],
    [16, 13, 10],
    [18, 16, 5],
    [23, 12, 10],
    [25, 14, 6],
    [32, 13, 10],
    [36, 15, 9],
    [39, 16, 13],
  ]) {
    box(x, y, 3, h, hair);
  }
  for (const [x, y] of [
    [15, 12],
    [18, 10],
    [24, 13],
    [28, 9],
    [32, 11],
  ])
    box(x, y, 4, 2, shine);
  for (let x of [18, 30]) {
    box(x - 1, 24, 6, 1, hair);
    box(x, 27, 4, 6, "x");
    box(x + 1, 27, 2, 2, "w");
    box(x + 1, 31, 2, 1, nara ? "b" : "u");
    if (nara) box(x - 1, 27, 6, 1, "x");
  }
  for (let x of [15, 33]) box(x, 33, 5, 2, nara ? "#f18a79" : shade);
  box(25, 32, 2, 2, shade);
  box(24, 36, 5, 1, "x");
  if (nara) {
    for (const [x, y] of [
      [37, 12],
      [34, 15],
      [40, 15],
      [37, 18],
    ])
      oval(x, y, 2, 2, "a");
    oval(37, 15, 2, 2, "y");
  } else if (bima) {
    oval(26, 13, 15, 10, "x");
    oval(26, 13, 13, 8, "g");
    box(15, 12, 23, 4, "h");
    box(24, 8, 5, 5, "l");
    oval(23, 16, 18, 4, "x");
    oval(23, 15, 16, 3, "g");
    box(9, 14, 21, 2, "h");
  } else {
    box(17, 35, 3, 3, hair);
    box(33, 35, 3, 3, hair);
    box(19, 37, 4, 3, hair);
    box(30, 37, 4, 3, hair);
    box(21, 39, 11, 2, hair);
    box(23, 41, 7, 1, hair);
    box(39, 21, 2, 8, "y");
    box(39, 20, 2, 2, "r");
  }
  if (index === 3) {
    box(11, 4, 30, 10, "x");
    box(12, 5, 28, 8, "w");
    box(24, 5, 4, 8, "g");
    box(22, 7, 8, 4, "g");
    for (const x of [14, 27]) {
      box(x, 25, 12, 2, "x");
      box(x, 25, 2, 9, "x");
      box(x + 10, 25, 2, 9, "x");
      box(x, 33, 12, 2, "x");
    }
  }
  if (index === 4) {
    box(9, 13, 34, 5, "r");
    box(12, 15, 22, 2, "a");
    box(35, 12, 8, 7, "s");
  }
  if (index === 5) {
    for (let i = 0; i < 4; i++) oval(13 + 8 * i, 6, 7, 6, "w");
    box(10, 9, 32, 6, "w");
    box(10, 14, 32, 2, "s");
  }
}
