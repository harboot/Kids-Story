// The film of scene 5 (docs/WATCH.md): Jack hides, the giant brings his treasures, the
// hen lays a golden egg and the harp sends him to sleep. giant-kitchen-scene.js plays the
// story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const KITCHEN_FILM = Object.freeze({ hide: 0, giant: 8, table: 17, sit: 25, hen: 33, egg: 38, harp: 49, doze: 58, snore: 67, end: 76 });
const F = KITCHEN_FILM;
/** [film seconds, story seconds]. */
export const KITCHEN_FILM_MAP = Object.freeze([[0, 0], [8, 1], [17, 3.1], [25, 4.45], [33, 5.5], [38, 6.02], [39, 6.55], [42, 6.7], [49, 7.04], [58, 8.49], [67, 11], [76, 13.45]]);
export const kitchenStoryAt = timeMap(KITCHEN_FILM_MAP);

export function createKitchenFilm({ at, start }) {
  const shots = [
    { at: F.hide, look: [-3.4, 1.5, 2.2], angle: 0.25, distance: 4.8, height: 0.2 },
    { at: F.giant, look: [-.64, 3.16, -1.42], angle: 0.19, distance: 7.4, height: -0.86 },
    { at: F.table, look: [-.9, 3, -.8], angle: 0.05, distance: 6.4, height: 0.2 },
    { at: F.sit, look: [-5.2, 1.5, 1.9], angle: .3, distance: 4.6, height: .3 },
    { at: F.hen, look: [-1.07, 2.69, -.69], angle: 0.01, distance: 5.6, height: 0.58 },
    { at: F.egg, look: [-1.6, 2.7, -.4], angle: -0.1, distance: 4.2, height: 0.85 },
    { at: F.harp, look: [.39, 2.98, -.66], angle: 0.18, distance: 6, height: 0.47 },
    { at: F.doze, look: [-.3, 3.3, -1.6], angle: -0.05, distance: 6.6, height: -0.3 },
    { at: F.snore, look: [-.83, 3.13, -1.56], angle: -0.23, distance: 7.69, height: -0.69 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.hide, F.giant, F.table, F.sit, F.hen, F.egg, F.harp, F.doze, F.snore], act: t => { at(t); }, start });
}
