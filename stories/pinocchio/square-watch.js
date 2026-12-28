// The film of scene 3 (docs/WATCH.md): Geppetto's coat is on the stall, he gives
// Pinocchio the ABC book, and Pinocchio skips round the fountain and waves.
// square-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const SQUARE_FILM = Object.freeze({ morning: 0, coat: 8, book: 16, walk: 24, give: 33, off: 40, skip: 46, folk: 56, wave: 64, end: 75 });
const F = SQUARE_FILM;
/** [film seconds, story seconds (SQUARE_STEPS)]. */
export const SQUARE_FILM_MAP = Object.freeze([[0, 0], [8, .4], [16, 1.5], [24, 2.2], [33, 4.2], [37, 4.6], [40, 5.2], [46, 6.2], [63, 11.2], [65, 11.4], [72, 13], [75, 13.8]]);
export const squareStoryAt = timeMap(SQUARE_FILM_MAP);

export function createSquareFilm({ at, start, geppetto, chirp, others }) {
  const shots = [
    { at: F.morning, look: [-2, 1.6, 3.5], angle: .1, distance: 7.4, height: 2.6 },
    { at: F.coat, look: [-3.9, 1.6, 5.4], angle: .55, distance: 4.8, height: 1.2 },
    { at: F.book, look: [-3.7, 1.4, 5.1], angle: .35, distance: 4.6, height: .9 },
    { at: F.walk, look: [-2, 1.4, 4.3], angle: .5, distance: 6, height: .9 },
    { at: F.give, look: [-.85, 1.3, 4], angle: .15, distance: 4.8, height: .6 },
    { at: F.off, look: [.2, 1.5, 3.7], angle: .35, distance: 5.8, height: 1 },
    { at: F.skip, look: [-1.8, 1.2, -.3], angle: -1.35, distance: 6, height: 1.6 },
    { at: F.folk, look: [1.9, 1.2, .2], angle: 1.25, distance: 6.6, height: 1.8 },
    { at: F.wave, look: [.4, 1.7, 3.4], angle: .35, distance: 6.2, height: 1.3 },
  ];

  function act(t, passed) {
    at(squareStoryAt(t));
    if (passed(F.morning + 3) && !chirp.busy) chirp.onTap();
    if (passed(F.walk + 1) || passed(F.folk + 2)) for (const one of others) if (!one.busy) one.onTap();
    if (passed(F.book + 4) && !geppetto.busy) geppetto.onTap();
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.morning, F.coat, F.book, F.walk, F.give, F.off, F.skip, F.folk, F.wave], act, start });
}
