// The film of scene 4 (docs/WATCH.md): years later Malin steps off a great ship a rich
// trader, meets his wife-to-be and waves to his crew. rantau-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const RANTAU_FILM = Object.freeze({ ship: 0, down: 9, woman: 21, wife: 31, greet: 41, look: 52, wave: 62, end: 74 });
const F = RANTAU_FILM;
/** [film seconds, story seconds]. */
export const RANTAU_FILM_MAP = Object.freeze([[0, 0], [9, 0.9], [21, 2.8], [31, 4.3], [41, 5.3], [52, 7.1], [62, 8.4], [74, 10.8]]);
export const rantauStoryAt = timeMap(RANTAU_FILM_MAP);

export function createRantauFilm({ at, start }) {
  const shots = [
    { at: F.ship, look: [0, 3, 1], angle: 1.6, distance: 11, height: 5 },
    { at: F.down, look: [-.8, 2.2, 1], angle: 1.9, distance: 6.4, height: 2.2 },
    { at: F.woman, look: [-1.9, 1.5, -.6], angle: 2.2, distance: 4.8, height: 2.2 },
    { at: F.wife, look: [-1.5, 1.3, -.5], angle: 2.5, distance: 3.6, height: 0.4 },
    { at: F.greet, look: [-1.6, 1.3, -.6], angle: 2.47, distance: 3, height: 0.35 },
    { at: F.look, look: [-1.4, 1.6, .2], angle: 2.3, distance: 4.4, height: 0.5 },
    { at: F.wave, look: [-1.3, 1.5, -.3], angle: 2.6, distance: 3.8, height: 0.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.ship, F.down, F.woman, F.wife, F.greet, F.look, F.wave] });
}
