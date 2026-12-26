export const seasons = [
  { name: "Semi", bonus: "Wortel", rain: 4 },
  { name: "Panas", bonus: "Tomat", rain: 6 },
  { name: "Gugur", bonus: "Jagung", rain: 3 },
  { name: "Dingin", bonus: "Ikan nila", rain: 2 },
];
export const seasonIndex = (day) => Math.floor((day - 1) / 7) % 4;
export const season = (day) => seasons[seasonIndex(day)];
export const date = (day) =>
  season(day).name + " · " + (((day - 1) % 7) + 1) + "/7";
export const capacity = (s) => 20 + s.home * 5;
