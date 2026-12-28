// The film of scene 2 (docs/WATCH.md): Malin walks to the water, hops into the little boat
// and sails away while Ibu waves. farewell-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FAREWELL_FILM = Object.freeze({ boat: 0, walk: 9, hop: 22, sail: 36, mother: 45, far: 56, last: 65, end: 74 });
const F = FAREWELL_FILM;
/** [film seconds, story seconds]. */
export const FAREWELL_FILM_MAP = Object.freeze([[0, 0], [9, 0.6], [22, 3.6], [27, 4.3], [36, 5.8], [45, 7.2], [56, 8.8], [65, 10], [74, 11.2]]);
export const farewellStoryAt = timeMap(FAREWELL_FILM_MAP);

export function createFarewellFilm({ at, start }) {
  const shots = [
    { at: F.boat, look: [.4, 1.2, 1], angle: .7, distance: 4.6, height: 1.1 },
    { at: F.walk, look: [1, 1.1, 1.5], angle: .55, distance: 4.2, height: 0.8 },
    { at: F.hop, look: [1.5, 1.1, 2.3], angle: .25, distance: 4.2, height: 1 },
    { at: F.sail, look: [2.6, 1.2, 3.1], angle: -2.16, distance: 5.2, height: 0.8 },
    { at: F.mother, look: [.35, 1.3, 1.4], angle: .3, distance: 3.2, height: 0.3 },
    { at: F.far, look: [5.9, 1.1, 5.6], angle: -2.3, distance: 5.6, height: 1 },
    { at: F.last, look: [.35, 1.3, 1.4], angle: .9, distance: 4, height: 0.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.boat, F.walk, F.hop, F.sail, F.mother, F.far, F.last] });
}
