// The film of scene 6 (docs/WATCH.md): Toba finds one grain of rice, shouts and breaks
// his promise, and Samosir cries. broken-promise-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const BROKEN_PROMISE_FILM = Object.freeze({ walk: 0, give: 10, open: 20, shout: 31, promise: 42, cry: 52, sad: 62, end: 74 });
const F = BROKEN_PROMISE_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const BROKEN_PROMISE_FILM_MAP = Object.freeze([[0, 0], [10, 1.9], [20, 3], [31, 4.6], [34, 5.2], [52, 8.3], [62, 9.6], [74, 10.8]]);
export const brokenPromiseStoryAt = timeMap(BROKEN_PROMISE_FILM_MAP);

export function createBrokenPromiseFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [-3.0, 0.95, 4.3], angle: 0.5, distance: 4.4, height: 0.9 },
    { at: F.give, look: [-3.67, 1.0, 4.77], angle: 0.05, distance: 3.6, height: 0.65 },
    { at: F.open, look: [-4.0, 0.95, 4.85], angle: 0.9, distance: 2.1, height: 0.65 },
    { at: F.shout, look: [-4.15, 1.3, 4.85], angle: 0.95, distance: 2.6, height: 0.4 },
    { at: F.promise, look: [-3.67, 1.05, 4.77], angle: 0.05, distance: 3.2, height: 0.5 },
    { at: F.cry, look: [-3.0, 1.0, 4.68], angle: -0.6, distance: 2.6, height: 0.55 },
    { at: F.sad, look: [-3.4, 1.0, 4.7], angle: -0.2, distance: 3.6, height: 0.8 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.walk, F.give, F.open, F.shout, F.promise, F.cry, F.sad] });
}
