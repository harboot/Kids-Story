// The film of scene 9 (docs/WATCH.md): the valley fills, Ibu waves goodbye, leaps into the
// water as a golden fish again, and the hill becomes an island. lake-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const LAKE_FILM = Object.freeze({ fill: 0, wave: 11, goodbye: 21, dive: 31, lake: 37, farewell: 49, island: 59, end: 72 });
const F = LAKE_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const LAKE_FILM_MAP = Object.freeze([[0, 0], [11, 2.6], [21, 3.9], [30, 5.6], [32, 6.2], [32.85, 7.05], [48, 8.4], [50.5, 8.7], [51.3, 9.5], [59, 9.8], [72, 10.8]]);
export const lakeStoryAt = timeMap(LAKE_FILM_MAP);

export function createLakeFilm({ at, start }) {
  const shots = [
    { at: F.fill, look: [12.36, 8.43, -11.81], angle: -1, distance: 8, height: 3 },
    { at: F.wave, look: [13.07, 8.88, -11.96], angle: -1.03, distance: 3.6, height: 0.5 },
    { at: F.goodbye, look: [13.28, 8.98, -11.6], angle: -1.5, distance: 2.6, height: 0.4 },
    { at: F.dive, look: [10.51, 8.13, -10.88], angle: -0.6, distance: 5.5, height: 1.8 },
    { at: F.lake, look: [8.98, 6.36, -10.04], angle: -0.4, distance: 6, height: 2.4 },
    { at: F.farewell, look: [10.06, 7.4, -10.4], angle: 0.55, distance: 9.2, height: 1.3 },
    { at: F.island, look: [12.4, 8.5, -11.6], angle: -0.6, distance: 9, height: 3.5 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.fill, F.wave, F.goodbye, F.dive, F.lake, F.farewell, F.island] });
}
