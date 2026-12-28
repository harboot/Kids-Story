// The film of scene 6 (docs/WATCH.md): the great ship moors, Malin and his wife come
// ashore and a fisherman who knows him hurries off to tell Ibu. return-scene.js plays it.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const RETURN_FILM = Object.freeze({ ship: 0, dock: 9, plank: 20, ashore: 31, fisher: 42, look: 52, run: 62, end: 74 });
const F = RETURN_FILM;
/** [film seconds, story seconds]. */
export const RETURN_FILM_MAP = Object.freeze([[0, 0], [9, 1.8], [20, 4.4], [31, 6.2], [42, 8], [52, 9.4], [62, 10.4], [74, 13]]);
export const returnStoryAt = timeMap(RETURN_FILM_MAP);

export function createReturnFilm({ at, start }) {
  const shots = [
    { at: F.ship, look: [7.6, 3.8, 8], angle: -0.27, distance: 17, height: 4.8 },
    { at: F.dock, look: [5, 3.4, 5.4], angle: -0.55, distance: 13, height: 3.6 },
    { at: F.plank, look: [4.6, 1.9, 5.6], angle: -0.9, distance: 8.4, height: 4 },
    { at: F.ashore, look: [1.6, 1.1, 3.6], angle: -0.87, distance: 6, height: 1.7 },
    { at: F.fisher, look: [-0.5, 1.2, 0.3], angle: 2.4, distance: 5.2, height: 1 },
    { at: F.look, look: [-1.4, 1.3, -.2], angle: 2.1, distance: 4.6, height: 1.1 },
    { at: F.run, look: [-2.9, 1.2, -3], angle: 1.7, distance: 5.6, height: 1.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.ship, F.dock, F.plank, F.ashore, F.fisher, F.look, F.run] });
}
