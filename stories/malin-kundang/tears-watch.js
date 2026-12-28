// The film of scene 9 (docs/WATCH.md): Ibu kneels and prays by the sea while the storm
// gathers round Malin's ship. tears-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const TEARS_FILM = Object.freeze({ sad: 0, kneel: 9, pray: 21, clouds: 31, rain: 42, ship: 52, tears: 62, end: 74 });
const F = TEARS_FILM;
/** [film seconds, story seconds]. */
export const TEARS_FILM_MAP = Object.freeze([[0, 0], [9, 1.6], [21, 3.6], [31, 4.8], [42, 6.6], [52, 8], [62, 9.4], [74, 11.4]]);
export const tearsStoryAt = timeMap(TEARS_FILM_MAP);

export function createTearsFilm({ at, start }) {
  const shots = [
    { at: F.sad, look: [0.3, 1.3, 3.3], angle: 0.4, distance: 4.4, height: 0.8 },
    { at: F.kneel, look: [0.3, 1, 3.3], angle: 0.1, distance: 3.4, height: 0.5 },
    { at: F.pray, look: [0.3, 0.9, 3.3], angle: -0.4, distance: 3.4, height: 0.45 },
    { at: F.clouds, look: [1.5, 1.6, 8], angle: -2.95, distance: 9, height: 1 },
    { at: F.rain, look: [2.5, 1.5, 12], angle: -2.95, distance: 12.5, height: 0.8 },
    { at: F.ship, look: [5, 1.5, 16], angle: 3.44, distance: 13, height: 3 },
    { at: F.tears, look: [0.3, 0.95, 3.3], angle: -0.25, distance: 3.2, height: 0.45 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.sad, F.kneel, F.pray, F.clouds, F.rain, F.ship, F.tears] });
}
