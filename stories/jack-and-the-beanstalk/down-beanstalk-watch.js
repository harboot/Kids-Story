// The film of scene 8 (docs/WATCH.md): Jack climbs down with the hen, the giant's hand
// shakes the stalk, and he runs to Mother. down-beanstalk-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const DESCENT_FILM = Object.freeze({ bag: 0, climb: 8, grab: 17, hold: 26, lower: 34, jump: 43, mother: 50, walk: 59, look: 68, end: 76 });
const F = DESCENT_FILM;
/** [film seconds, story seconds]. */
export const DESCENT_FILM_MAP = Object.freeze([[0, 0], [8, 1.1], [17, 2.4], [26, 4.2], [34, 5.45], [43, 8.2], [46.5, 8.89], [47.6, 9.62], [50, 9.9], [59, 11], [68, 12.4], [76, 13.6]]);
export const descentStoryAt = timeMap(DESCENT_FILM_MAP);

export function createDescentFilm({ at, start }) {
  const shots = [
    { at: F.bag, look: [2.1, 11.5, -1.3], angle: 0.0, distance: 6, height: -0.3 },
    { at: F.climb, look: [2.4, 10.8, -1.25], angle: 0.0, distance: 6.4, height: -0.3 },
    { at: F.grab, look: [2.6, 9.8, -1.2], angle: 0.05, distance: 7.6, height: 1 },
    { at: F.hold, look: [2.8, 7.6, -1.3], angle: 0.72, distance: 6.6, height: 0.95 },
    { at: F.lower, look: [2.7, 4.4, -1], angle: -0.1, distance: 9, height: 1.4 },
    { at: F.jump, look: [2.43, 1.84, -.77], angle: 0.53, distance: 6.8, height: 1.85 },
    { at: F.mother, look: [1.1, 1.4, .4], angle: 0.35, distance: 6.6, height: 1.5 },
    { at: F.walk, look: [.42, 1.41, .87], angle: 0.25, distance: 6, height: 1.4 },
    { at: F.look, look: [-.2, 1.3, 1], angle: 0.15, distance: 5.2, height: 1.3 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.bag, F.climb, F.grab, F.hold, F.lower, F.jump, F.mother, F.walk, F.look], act: t => { at(t); }, start });
}
