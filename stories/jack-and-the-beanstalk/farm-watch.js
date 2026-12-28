// The film of scene 1 (docs/WATCH.md): the empty pail, Mother hands Jack the cow's
// rope, he pats her nose, sets off and waves. farm-scene.js plays the story's own
// steps; the film only says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FARM_FILM = Object.freeze({ home: 0, pail: 8, poor: 16, ask: 24, rope: 33, pat: 42, walk: 50, wave: 60, bye: 68, end: 76 });
const F = FARM_FILM;
/** [film seconds, story seconds (FARM_STEPS)]. */
export const FARM_FILM_MAP = Object.freeze([[0, 0], [8, 1.5], [16, 2.4], [24, 3.5], [33, 3.8], [41, 4.45], [50, 5.9], [62, 8.95], [68, 10], [76, 12]]);
export const farmStoryAt = timeMap(FARM_FILM_MAP);

export function createFarmFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [-.5, 1.2, .3], angle: .22, distance: 7.4, height: 3 },
    { at: F.pail, look: [-1, .9, .9], angle: .35, distance: 4.6, height: 2 },
    { at: F.poor, look: [-.9, 1.2, .7], angle: .2, distance: 4.8, height: 1.5 },
    { at: F.ask, look: [-.6, 1.2, .9], angle: .42, distance: 4.6, height: 1.3 },
    { at: F.rope, look: [-.4, 1.1, 1], angle: .55, distance: 4.4, height: 1.3 },
    { at: F.pat, look: [.4, 1.07, 1.2], angle: .43, distance: 4.4, height: 1.3 },
    { at: F.walk, look: [.9, 1.1, 2.9], angle: .6, distance: 5.8, height: 1.8 },
    { at: F.wave, look: [1.3, 1.2, 4], angle: .75, distance: 5.6, height: 1.9 },
    { at: F.bye, look: [.2, 1.1, 2.6], angle: .4, distance: 7, height: 2.4 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.home, F.pail, F.poor, F.ask, F.rope, F.pat, F.walk, F.wave, F.bye], act: t => at(farmStoryAt(t)), start });
}
