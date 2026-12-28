// The film of scene 9 (docs/WATCH.md): Jack runs from the stalk, Mother chops it down
// and it falls into the empty field. falling-beanstalk-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FALL_FILM = Object.freeze({ down: 0, mother: 8, chop: 18, creak: 26, fall: 35, thud: 39.5, leaves: 51, safe: 59, cheer: 68, end: 76 });
const F = FALL_FILM;
/** [film seconds, story seconds]. */
export const FALL_FILM_MAP = Object.freeze([[0, 0], [8, .8], [17, 3.7], [21, 4.23], [21.5, 4.6], [27, 5.46], [27.5, 5.83], [33, 6.69], [33.5, 7.06], [35, 7.44], [39, 10.24], [50, 10.9], [59, 11.6], [68, 12.6], [76, 13.6]]);
export const fallStoryAt = timeMap(FALL_FILM_MAP);

export function createFallFilm({ at, start }) {
  const shots = [
    { at: F.down, look: [1.2, 1.3, .2], angle: 0.3, distance: 6.4, height: 2 },
    { at: F.mother, look: [1.87, 1.22, -.65], angle: 0.22, distance: 5.8, height: 1.65 },
    { at: F.chop, look: [2, 1.4, -1.1], angle: 0.08, distance: 5.6, height: 1.9 },
    { at: F.creak, look: [2.2, 1.9, -1.3], angle: 0, distance: 6.6, height: 2.2 },
    { at: F.fall, look: [2.65, 6.15, -1.58], angle: -0.12, distance: 13.2, height: 1.35 },
    { at: F.thud, look: [7.72, 2.38, -2.32], angle: -0.06, distance: 14.4, height: 3.62 },
    { at: F.leaves, look: [8.18, 1.25, -2.44], angle: 0.01, distance: 14, height: 4.6 },
    { at: F.safe, look: [2.14, 1.44, -.43], angle: 0.16, distance: 8.4, height: 3 },
    { at: F.cheer, look: [.8, 1.2, 1], angle: 0.35, distance: 5.4, height: 1.6 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.down, F.mother, F.chop, F.creak, F.fall, F.thud, F.leaves, F.safe, F.cheer], act: t => { at(t); }, start });
}
