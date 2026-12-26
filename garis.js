const mix = (a, b, t) => a + (b - a) * t;
export function stroke(box, x, y, u, v, size, color) {
  const n = Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))) || 1;
  for (let i = 0; i <= n; i++)
    box(
      mix(x, u, i / n) - size / 2,
      mix(y, v, i / n) - size / 2,
      size,
      size,
      color,
    );
}
