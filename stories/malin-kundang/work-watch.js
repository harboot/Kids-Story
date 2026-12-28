// The film of scene 3 (docs/WATCH.md): Malin washes the deck, carries a spice crate, hauls
// the sail open and is paid his coins. work-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const WORK_FILM = Object.freeze({ ship: 0, mop: 9, lift: 20, put: 30, sail: 40, captain: 52, coins: 62, end: 74 });
const F = WORK_FILM;
/** [film seconds, story seconds]. */
export const WORK_FILM_MAP = Object.freeze([[0, 0], [9, 0.6], [20, 3.1], [30, 4.7], [40, 6.4], [52, 8.6], [62, 10.7], [74, 13]]);
export const workStoryAt = timeMap(WORK_FILM_MAP);

export function createWorkFilm({ at, start }) {
  const shots = [
    { at: F.ship, look: [0, 3, 0], angle: 2.5, distance: 11, height: 3.4 },
    { at: F.mop, look: [-1.1, 2.2, -.7], angle: 2.7, distance: 4.2, height: 1 },
    { at: F.lift, look: [-.1, 2.1, -.8], angle: 2.6, distance: 4, height: 0.9 },
    { at: F.put, look: [.2, 2.2, -.1], angle: 2.5, distance: 4.4, height: 1.1 },
    { at: F.sail, look: [.7, 3.4, -.2], angle: 2.5, distance: 6.4, height: 0.3 },
    { at: F.captain, look: [-.6, 2.4, .1], angle: 2.35, distance: 4.4, height: 0.8 },
    { at: F.coins, look: [-.25, 2.45, -.5], angle: 1.75, distance: 3.2, height: 0.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.ship, F.mop, F.lift, F.put, F.sail, F.captain, F.coins] });
}
