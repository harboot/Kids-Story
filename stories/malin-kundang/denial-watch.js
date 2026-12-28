// The film of scene 8 (docs/WATCH.md): Ibu reaches out to Malin, he says he does not
// know her and walks back to his ship. denial-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const DENIAL_FILM = Object.freeze({ come: 0, reach: 9, refuse: 20, wife: 31, turn: 42, ship: 52, alone: 62, end: 74 });
const F = DENIAL_FILM;
/** [film seconds, story seconds]. */
export const DENIAL_FILM_MAP = Object.freeze([[0, 0], [9, 2], [20, 3.8], [31, 5.2], [42, 6.8], [52, 8.4], [62, 10.4], [74, 12.4]]);
export const denialStoryAt = timeMap(DENIAL_FILM_MAP);

export function createDenialFilm({ at, start }) {
  const shots = [
    { at: F.come, look: [-2.5, 1.3, -3], angle: -0.38, distance: 7, height: 2.6 },
    { at: F.reach, look: [0.2, 1.14, -0.4], angle: -0.47, distance: 4.4, height: 1 },
    { at: F.refuse, look: [0.38, 1.33, -0.22], angle: -0.6, distance: 3.6, height: 0.85 },
    { at: F.wife, look: [0.6, 1.3, -0.1], angle: -0.5, distance: 4.2, height: 1 },
    { at: F.turn, look: [0.1, 1.3, -0.3], angle: 1.4, distance: 3.8, height: 0.8 },
    { at: F.ship, look: [1.6, 1.6, 1.4], angle: 2.3, distance: 6, height: 1.8 },
    { at: F.alone, look: [-0.4, 1.2, -0.5], angle: 2.37, distance: 3.4, height: 0.8 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.come, F.reach, F.refuse, F.wife, F.turn, F.ship, F.alone] });
}
