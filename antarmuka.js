import { itemArt, villagerPortrait } from "./seni.js";

export const pic = (name) =>
  `<canvas aria-hidden="true" data-pic="${name}"></canvas>`;
export const face = (i) =>
  `<canvas aria-hidden="true" data-person="${i}"></canvas>`;
export function paintUI(element) {
  for (const c of element.querySelectorAll("[data-pic]"))
    itemArt(c, c.dataset.pic);
  for (const c of element.querySelectorAll("[data-person]"))
    villagerPortrait(c, Number(c.dataset.person));
}
export function hearts(n) {
  return `<div class="hearts" aria-label="${n} dari 10 hati">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? "full" : ""}">${pic("heart")}</i>`).join("")}</div>`;
}
export function resources(gold, wood, rock, fiber) {
  return `<div class="resources">${["coin", "log", "rock", "grass"].map((id, i) => `<span title="${["Koin", "Kayu", "Batu", "Serat"][i]}">${pic(id)}${[gold, wood, rock, fiber][i]}</span>`).join("")}</div>`;
}
export function windowPanel(
  dialog,
  title,
  body,
  actions,
  { kind = "", icons = [] } = {},
) {
  const section = dialog.querySelector("section");
  dialog.className = kind;
  dialog.querySelector("h2").textContent = title;
  section.innerHTML = body;
  const options = document.createElement("div");
  options.className = "choices";
  for (const [i, [label, action, markup]] of actions.entries()) {
    const b = document.createElement("button");
    if (markup) {
      b.innerHTML = markup;
      b.setAttribute("aria-label", label);
    } else {
      if (icons[i]) b.innerHTML = pic(icons[i]);
      b.append(document.createTextNode(label));
    }
    b.onclick = () => {
      dialog.close();
      action();
    };
    const slot = section.querySelector(`[data-action="${i}"]`);
    if (slot) slot.replaceWith(b);
    else options.append(b);
  }
  if (options.childElementCount) section.append(options);
  paintUI(section);
  dialog.showModal();
  dialog.scrollTop = 0;
}
export function starRow(grade) {
  if (!grade) return "";
  const color = ["", "#daecff", "#ffd542", "#f59cfd"][grade];
  const svg =
    '<svg aria-hidden="true" viewBox="0 0 15 15"><path stroke="#542338" stroke-width="1.5" fill="' +
    color +
    '" d="M7.5 1 9.6 5.1 14 5.8 10.8 9 11.6 13.6 7.5 11.5 3.4 13.6 4.2 9 1 5.8 5.4 5.1Z"/><path fill="white" d="M6 6h2v2H6z"/></svg>';
  return (
    '<i class="star-row" aria-label="' +
    grade +
    ' bintang">' +
    svg.repeat(grade) +
    "</i>"
  );
}
export function badge(entry) {
  return entry?.stars ? starRow(entry.stars.findLastIndex(Boolean) + 1) : "";
}
