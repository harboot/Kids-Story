// The film of scene 1 (docs/WATCH.md): Malin comes down the stairs, kisses Ibu's hand, takes
// her parcel, promises to come back and sets off. promise-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const PROMISE_FILM = Object.freeze({ home: 0, door: 9, foot: 18, kiss: 27, parcel: 36, promise: 46, leave: 56, wave: 65, end: 74 });
const F = PROMISE_FILM;
/** [film seconds, story seconds]. */
export const PROMISE_FILM_MAP = Object.freeze([[0, 0], [9, 0.3], [18, 2.6], [27, 4], [36, 6.2], [46, 7.6], [56, 8.4], [65, 10.2], [74, 12.6]]);
export const promiseStoryAt = timeMap(PROMISE_FILM_MAP);

export function createPromiseFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [-.3, 2.3, -.9], angle: .3, distance: 9.6, height: 1.8 },
    { at: F.door, look: [-.5, 1.8, -.8], angle: .45, distance: 5.4, height: 0.6 },
    { at: F.foot, look: [-.6, 1.25, 1], angle: .9, distance: 3.8, height: 0.5 },
    { at: F.kiss, look: [-.68, 1.2, 1.4], angle: 1.25, distance: 2.8, height: 0.3 },
    { at: F.parcel, look: [-.68, 1.15, 1.4], angle: .6, distance: 2.8, height: 0.3 },
    { at: F.promise, look: [-.6, 1.3, 1.4], angle: 1.5, distance: 2.8, height: 0.25 },
    { at: F.leave, look: [-.2, 1.2, 2.3], angle: 1.15, distance: 4, height: 1.1 },
    { at: F.wave, look: [-.2, 1.2, 2.5], angle: 0.45, distance: 4.2, height: 1.1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.home, F.door, F.foot, F.kiss, F.parcel, F.promise, F.leave, F.wave] });
}
