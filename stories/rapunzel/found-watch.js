// The film of scene 9 (docs/WATCH.md): the prince walks with his eyes shut, hears the
// song, Rapunzel runs to him, her happy tears let him see and they ride off together.
// found-scene.js plays the story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FOUND_FILM = Object.freeze({ walk: 0, hear: 11, run: 20, hug: 29, tears: 37, see: 46, horse: 55, ride: 65, end: 77 });
const F = FOUND_FILM;
/** [film seconds, story seconds]. */
export const FOUND_FILM_MAP = Object.freeze([[0, 0], [11, 3.6], [20, 4.6], [23.5, 6.2], [37, 7.1], [43, 8.3], [46, 8.6], [55, 9.2], [59, 10.4], [65, 11.3], [72, 12.8], [77, 13]]);
export const foundStoryAt = timeMap(FOUND_FILM_MAP);

export function createFoundFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [3.2, 1.45, 1.3], angle: -1.3, distance: 3.4, height: 0.3 },
    { at: F.hear, look: [.5, 1.6, .25], angle: -1.1, distance: 2.2, height: 0.1 },
    { at: F.run, look: [-2, 1.35, -.6], angle: .4, distance: 3.8, height: 0.3 },
    { at: F.hug, look: [0, 1.5, .2], angle: .6, distance: 2.2, height: 0.1 },
    { at: F.tears, look: [0, 1.6, .2], angle: .3, distance: 1.6, height: 0.05 },
    { at: F.see, look: [.15, 1.65, .2], angle: -.55, distance: 1.6, height: 0.05 },
    { at: F.horse, look: [1.1, 1.4, -.1], angle: .35, distance: 3.8, height: 0.35 },
    { at: F.ride, look: [.4, 1.9, 0], angle: -.25, distance: 3.8, height: 0.2 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.walk, F.hear, F.run, F.hug, F.tears, F.see, F.horse, F.ride] });
}
