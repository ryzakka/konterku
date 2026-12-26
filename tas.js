import { describe, transferUnits, valueOfStack } from "./keahlian.js";
import { badge } from "./antarmuka.js";
import { rank, metals, benefit } from "./perkakas.js";
import { produce, seedFor, byId } from "./barang.js";
export { produce };
import { itemArt, portrait } from "./seni.js";
import { capacity } from "./kampung.js";

const pack = document.querySelector("#pack");
const find = (selector) => pack.querySelector(selector);
const toolInfo = {
  hoe: "Gemburkan tanah kosong.",
  seed: "Pilih benih untuk ditanam.",
  water: "Siram tanaman di ladang.",
  cut: "Panen atau potong rumput.",
  axe: "Tebang pohon dan potong kayu.",
  hammer: "Pecahkan batu di lahan.",
  rod: "Ketuk kolam, lalu tarik saat jarum di zona hijau.",
};
const materials = { Kayu: "log", Batu: "rock", Serat: "grass" };
// Each stack has a stable ID. Stored goods stay out of market, gift and crafting totals.
function contents(state, crops, salePrice) {
  const stacks = [];
  for (const [key, [name, days]] of Object.entries(crops)) {
    stacks.push({
      id: seedFor(byId[key]).id,
      name: seedFor(byId[key]).name,
      key,
      store: state.stock,
      info: "Tumbuh dalam " + days + " hari.",
      seed: true,
    });
  }
  for (const [name, id] of Object.entries(materials)) {
    stacks.push({
      id,
      name,
      key: name,
      store: state.materials,
      info: "Bahan bangunan dan irigasi.",
    });
  }
  for (const [name, id] of Object.entries(produce)) {
    const price = state.bag[name]?.price ?? state.chest[id]?.price;
    if (price)
      stacks.push({
        id,
        name,
        key: name,
        store: state.bag,
        price,
        info: "Harga jual " + salePrice(name, price) + " koin per buah.",
      });
  }
  return stacks;
}
function count(item, stored, state) {
  if (item.tool) return 1;
  if (stored) return state.chest[item.id]?.n ?? 0;
  return item.price ? (item.store[item.key]?.n ?? 0) : item.store[item.key];
}
function move(item, stored, quantity, state) {
  if (item.tool || quantity <= 0 || quantity > count(item, stored, state))
    return;
  const { id, price, store, key } = item;
  if (price) {
    if (stored) transferUnits(state.chest, id, store, key, quantity);
    else transferUnits(store, key, state.chest, id, quantity);
    return;
  }
  const change = stored ? quantity : -quantity;
  const n = count(item, false, state) + change;
  store[key] = n;
  const remaining = count(item, true, state) - change;
  if (remaining) state.chest[id] = { n: remaining, price };
  else delete state.chest[id];
}
function art(name) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  itemArt(canvas, name);
  return canvas;
}
function button(text, onClick) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = onClick;
  return b;
}
export function openPack({
  book,
  warehouse = false,
  state,
  crops,
  tools,
  active,
  inVillage,
  save,
  salePrice,
  equip,
  shortcuts,
}) {
  state.chest ??= {};
  let chest = false;
  const pages = [0, 0];
  const stacks = contents(state, crops, salePrice);
  const gear = Object.entries(toolInfo).map(([id, info]) => ({
    id,
    name: tools[id],
    tool: true,
    info: rank(state, id)
      ? metals[rank(state, id)] + " · " + benefit(id, rank(state, id))
      : info,
  }));
  let selected = gear.find((i) => i.id === active) ?? gear[0],
    stored = false;
  const close = () => pack.close();
  find(".cross").onclick = close;
  for (const c of pack.querySelectorAll("[data-art]"))
    itemArt(c, c.dataset.art);
  portrait(find(".portrait"));
  find(".farmer-name").textContent = state.profile.name;
  find(".stamina span").textContent = state.energy + " / " + capacity(state);
  find(".gauge div").style.width = (state.energy / capacity(state)) * 100 + "%";
  find(".purse span").textContent = state.gold.toLocaleString("id-ID");
  const bar = find(".shortcuts");
  bar.replaceChildren();
  for (const [id, label, action] of shortcuts) {
    const b = button(label, () => {
      close();
      action();
    });
    b.prepend(art(id));
    bar.append(b);
  }
  function transfer(all) {
    const qty = all ? count(selected, stored, state) : 1;
    move(selected, stored, qty, state);
    if (!count(selected, stored, state)) stored = !stored;
    chest = true;
    save();
    render();
  }
  function details() {
    const box = find(".inspect");
    box.replaceChildren();
    const info = document.createElement("div");
    info.className = "caption";
    const title = document.createElement("strong");
    title.textContent = selected ? selected.name : "Peti kosong";
    const subtitle = document.createElement("div");
    subtitle.textContent = selected
      ? chest
        ? (stored ? "Di peti" : "Di tas") +
          " · " +
          count(selected, stored, state) +
          " buah"
        : selected.info
      : "Simpan benih, bahan, atau hasil panen.";
    if (selected?.price) {
      const entry = stored
        ? state.chest[selected.id]
        : state.bag[selected.name];
      if (entry?.stars) {
        title.insertAdjacentHTML("beforeend", badge(entry));
        subtitle.textContent =
          describe(entry) +
          " · " +
          valueOfStack(entry, salePrice(selected.name, entry.price)) +
          " koin";
      }
    }
    info.append(title, subtitle);
    box.append(art(selected?.id ?? "chest"), info);
    if (!selected) return;
    const actions = document.createElement("div");
    actions.className = "actions";
    if (!chest && (selected.tool || selected.seed) && !inVillage) {
      actions.append(
        button("Pakai", () => {
          close();
          equip(selected);
        }),
      );
    }
    if (!chest && selected.price)
      actions.append(button("Kelola", () => book("Tas", selected.id)));
    if (!selected.tool) {
      const label = stored ? "Ambil" : "Simpan";
      actions.append(button(label + " 1", () => transfer(false)));
      if (chest && count(selected, stored, state) > 1)
        actions.append(button(label + " semua", () => transfer(true)));
    }
    box.append(actions);
  }
  function grid(items, isChest, size) {
    const grid = document.createElement("div");
    grid.className = "cells";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", isChest ? "Isi peti" : "Isi tas");
    const key = Number(isChest),
      last = Math.max(0, Math.ceil(items.length / size) - 1);
    const page = (pages[key] = Math.min(last, pages[key]));
    if (last) {
      const controls = document.createElement("div");
      controls.className = "page-slots";
      for (const dir of [-1, 1]) {
        const b = button(dir < 0 ? "◀" : "▶", () => {
          pages[key] += dir;
          render();
        });
        b.disabled = page + dir < 0 || page + dir > last;
        controls.append(b);
        if (dir < 0)
          controls.append(" " + (page + 1) + " / " + (last + 1) + " ");
      }
      grid.append(controls);
    }
    items = items.slice(page * size, page * size + size);
    for (let i = 0; i < size; i++) {
      const item = items[i];
      if (!item) {
        grid.append(document.createElement("span"));
        continue;
      }
      const n = count(item, isChest, state);
      const b = button("", () => {
        selected = item;
        stored = isChest;
        for (const slot of pack.querySelectorAll(".cells button"))
          slot.setAttribute("aria-pressed", slot === b);
        details();
      });
      b.dataset.id = item.id;
      b.title = item.name;
      b.setAttribute("aria-label", item.name + (item.tool ? "" : " × " + n));
      b.setAttribute("aria-pressed", item === selected && stored === isChest);
      b.append(art(item.id));
      if (item.price)
        b.insertAdjacentHTML(
          "beforeend",
          badge(isChest ? state.chest[item.id] : state.bag[item.name]),
        );
      if (item.tool && rank(state, item.id))
        b.dataset.rank = rank(state, item.id);
      if (!item.tool) {
        const number = document.createElement("b");
        number.textContent = n;
        b.append(number);
      }
      grid.append(b);
    }
    return grid;
  }
  function render() {
    const held = stacks.filter((i) => count(i, false, state) > 0);
    const saved = stacks.filter((i) => count(i, true, state) > 0);
    const items = [...gear, ...held];
    pack.classList.toggle("storing", chest);
    for (const b of pack.querySelectorAll("[data-mode]")) {
      const isChest = b.dataset.mode === "chest";
      b.setAttribute("aria-pressed", isChest === chest);
      b.onclick = () => {
        chest = isChest;
        stored = chest && saved.length > 0;
        selected = stored ? saved[0] : chest ? held[0] : items[0];
        render();
      };
    }
    find(".filled").textContent = chest
      ? "Peti · " + saved.length + " jenis"
      : items.length + " jenis";
    const grids = find(".grids");
    grids.replaceChildren();
    if (chest) {
      for (const isChest of [true, false]) {
        const bin = document.createElement("div");
        bin.className = isChest ? "bin" : "bin carried";
        const heading = document.createElement("div");
        heading.className = "bin-name";
        heading.textContent = isChest
          ? warehouse
            ? "Gudang"
            : "Isi peti"
          : "Isi tas";
        bin.append(heading, grid(isChest ? saved : held, isChest, 12));
        grids.append(bin);
      }
    } else grids.append(grid(items, false, 24));
    details();
  }
  render();
  if (warehouse) find('[data-mode="chest"]').click();
  pack.showModal();
  pack.scrollTop = 0;
}
