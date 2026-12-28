// The film of scene 2 (docs/WATCH.md): Toba tips the fish into the jar by his hut, it
// becomes a kind woman and he gives his word. promise-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const PROMISE_FILM = Object.freeze({ home: 0, pour: 10, glow: 20, rise: 31, woman: 42, look: 52, promise: 62, end: 74 });
const F = PROMISE_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const PROMISE_FILM_MAP = Object.freeze([[0, 0], [10, 2.3], [13, 3.5], [31, 4.7], [42, 6.6], [52, 8.1], [62, 8.9], [74, 11.8]]);
export const promiseStoryAt = timeMap(PROMISE_FILM_MAP);

export function createPromiseFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [-1.6, 1.1, -1.6], angle: 0.45, distance: 6.8, height: 1.8 },
    { at: F.pour, look: [-0.2, 0.75, -0.8], angle: 0.15, distance: 3, height: 0.7 },
    { at: F.glow, look: [-0.1, 0.8, -0.7], angle: 0.05, distance: 2.8, height: 0.6 },
    { at: F.rise, look: [0.15, 1.05, -0.55], angle: -0.15, distance: 3.6, height: 0.55 },
    { at: F.woman, look: [0.15, 1.1, -0.55], angle: -0.1, distance: 3.2, height: 0.45 },
    { at: F.look, look: [0.05, 1.15, -0.6], angle: -0.1, distance: 3, height: 0.4 },
    { at: F.promise, look: [0, 1.2, -0.62], angle: -0.05, distance: 2.8, height: 0.35 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.home, F.pour, F.glow, F.rise, F.woman, F.look, F.promise] });
}
