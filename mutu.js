// A crop earns at most one mark for planting and one for watering.
// A careful harvest can add another unit, even after a rainy growing season.
export function yieldCount(plot, precise = false) {
  return 1 + Number(!!(plot.sownWell && plot.wateredWell)) + Number(precise);
}
export function resetCare(plot) {
  delete plot.sownWell;
  delete plot.wateredWell;
}
