// The film of scene 2 (docs/WATCH.md): Rapunzel sings in her tall tower, Dame Gothel
// comes with a basket and calls, the golden braid tumbles down and she climbs it.
// tower-scene.js plays the story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const TOWER_FILM = Object.freeze({ tower: 0, sing: 8, arrive: 18, call: 28, braid: 36, basket: 43, climb: 51, window: 61, end: 72 });
const F = TOWER_FILM;
/** [film seconds, story seconds]. */
export const TOWER_FILM_MAP = Object.freeze([[0, 0], [8, .4], [18, 1.2], [28, 4.2], [36, 5.6], [39.5, 8], [46.5, 9.4], [57, 11.6], [72, 12]]);
export const towerStoryAt = timeMap(TOWER_FILM_MAP);

export function createTowerFilm({ at, start }) {
  const shots = [
    { at: F.tower, look: [0, 5, .6], angle: .55, distance: 11.5, height: -.8 },
    { at: F.sing, look: [0, 9.35, .45], angle: .2, distance: 3.4, height: .1 },
    { at: F.arrive, look: [-.7, 1.3, 3.6], angle: .25, distance: 6, height: 1 },
    { at: F.call, look: [2.2, 1.7, 3.8], angle: -1.95, distance: 3, height: .1 },
    { at: F.braid, look: [0, 4.8, 1.1], angle: .5, distance: 9, height: -.5 },
    { at: F.basket, look: [.4, 1.1, 2], angle: 1, distance: 4, height: .7 },
    { at: F.climb, look: [.1, 2.3, 1.6], angle: 1.75, distance: 4, height: .5 },
    { at: F.window, look: [0, 9.3, .45], angle: .35, distance: 3.6, height: .1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.tower, F.sing, F.arrive, F.call, F.braid, F.basket, F.climb, F.window] });
}
