// Round trips of the planes (THREE-free): a plane rolls along its grass strip, climbs, turns
// left over the fields, comes back on the far side and lands where it began.
const ease = k => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
/** An even speed with a gentle start and end; k and the result in 0..1. */
const cruise = (k, r = .2) => { const c = Math.max(0, Math.min(1, k)), v = 1 / (1 - r); return c < r ? v * c * c / (2 * r) : c < 1 - r ? v * (c - r / 2) : 1 - v * (1 - c) ** 2 / (2 * r); };

/**
 * A round trip from and to `start` with turns of radius `r` at x = `east` and `west`. `climb` and
 * `sink`: [distance from the start or the end, length] of the way up and the way down. Returns
 * `at(u)`: where the plane is after the part u (0..1) of its time: place, heading (it keeps
 * growing, one full turn), nose-up and lean.
 */
export function createRound({ start: A, east: EAST, west: WEST, r: R, high: HIGH, climb, sink }) {
  const ARC = Math.PI * R, LEGS = [EAST - A.x, ARC, EAST - WEST, ARC, A.x - WEST], FLIGHT_LENGTH = LEGS.reduce((sum, leg) => sum + leg, 0);
  return function at(u) {
    const s = cruise(u) * FLIGHT_LENGTH;
    let rest = s, leg = 0;
    while (leg < 4 && rest > LEGS[leg]) rest -= LEGS[leg++];
    const middle = A.z - R, height = q => HIGH * ease((q - climb[0]) / climb[1]) * (1 - ease((q - FLIGHT_LENGTH + sink[0]) / sink[1]));
    let x, z, yaw = Math.PI / 2;
    if (leg === 0) { x = A.x + rest; z = A.z; }
    else if (leg === 1) { const a = rest / R; x = EAST + R * Math.sin(a); z = middle + R * Math.cos(a); yaw += a; }
    else if (leg === 2) { x = EAST - rest; z = middle - R; yaw += Math.PI; }
    else if (leg === 3) { const a = Math.PI + rest / R; x = WEST + R * Math.sin(a); z = middle + R * Math.cos(a); yaw += a; }
    else { x = WEST + rest; z = A.z; yaw += Math.PI * 2; }
    const around = (from, to) => ease((s - from + 4) / 8) * (1 - ease((s - to + 4) / 8)), second = LEGS[0] + ARC + LEGS[2];
    return { x, y: height(s), z, yaw, pitch: Math.atan((height(s + .5) - height(s - .5)) * .8), lean: .32 * (around(LEGS[0], LEGS[0] + ARC) + around(second, second + ARC)) };
  };
}
export const STRIP = Object.freeze({ x: -1, z: -13.5 });
/** The Tin Goose of scene 1. */
export const flightAt = createRound({ start: STRIP, east: 9, west: -10, r: 9, high: 7, climb: [6, 24], sink: [32, 25] });

/**
 * Camera keys that fly beside the plane's right-hand windows, from second t0 to t1 of a flight
 * [start, end]. A little behind and below the wing, so neither wing nor engine hides the windows;
 * `along`: how far before the middle of the plane it looks.
 */
export function besideKeys([start, end], t0, t1, { distance = 5.7, height = .25, step = .3, behind = .7, up = 2, along = 0, flight = flightAt } = {}) {
  const count = Math.round((t1 - t0) / step);
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = t0 + (t1 - t0) * i / count, at = flight((t - start) / (end - start));
    return Object.freeze({ t, look: Object.freeze([at.x + Math.sin(at.yaw) * along, at.y + up, at.z + Math.cos(at.yaw) * along]), angle: at.yaw - Math.PI / 2 - behind, distance, height });
  });
}
