// The ground of a puzzle's place: the story's own slope, level under each item.
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** `slope(x, z)` made level within `r` of each place ([{ x, z, r }]), then back to the slope over `edge`. */
export function levelPlaces(slope, places, edge = .9) {
  const level = places.map(place => ({ ...place, y: slope(place.x, place.z) }));
  return (x, z) => {
    const ground = slope(x, z);
    let sum = 0, change = 0;
    for (const place of level) {
      const weight = 1 - smooth((Math.hypot(x - place.x, z - place.z) - place.r) / edge);
      sum += weight; change += weight * (place.y - ground);
    }
    return ground + change / Math.max(1, sum);
  };
}
