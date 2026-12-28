// The film of scene 1 (docs/WATCH.md): Mother longs for the leaves, Father climbs the
// wall and picks them, Dame Gothel catches him, and one day she takes their baby girl.
// garden-scene.js plays the story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). `guard` is where Mother moves to the wall, off screen. */
export const GARDEN_FILM = Object.freeze({ garden: 0, wish: 7, climb: 15, pick: 25, notice: 34, guard: 40.5, sorry: 51, baby: 60, end: 72 });
const F = GARDEN_FILM;
/** [film seconds, story seconds]. */
export const GARDEN_FILM_MAP = Object.freeze([[0, 0], [7, .3], [15, .9], [20, 2.4], [23.5, 3.8], [25, 4.3], [33, 5.4],
  [34.5, 5.6], [40.5, 7.2], [51, 8.3], [60, 9.5], [66, 10.9], [72, 12]]);
export const gardenStoryAt = timeMap(GARDEN_FILM_MAP);

export function createGardenFilm({ at, start }) {
  const shots = [
    { at: F.garden, look: [-1.3, 1.1, -.9], angle: 1.5, distance: 4.8, height: 1.2 },
    { at: F.wish, look: [-1.95, 1.35, -.3], angle: 1.2, distance: 3.2, height: .4 },
    { at: F.climb, look: [.6, 1.6, -1.5], angle: 2.4, distance: 4, height: 2.1 },
    { at: F.pick, look: [1.9, .95, -2.45], angle: 2.9, distance: 3, height: .9 },
    { at: F.notice, look: [2.8, 1.15, -3.45], angle: -.85, distance: 4.1, height: 1.7 },
    { at: F.guard, look: [3.3, 1.55, -4.3], angle: -.85, distance: 2.6, height: 1.5 },
    { at: F.sorry, look: [2.7, 1.3, -3.35], angle: 1.4, distance: 3.2, height: 1.2 },
    { at: F.baby, look: [-.85, 1.3, -4.2], angle: 1.33, distance: 2.6, height: 1 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.garden, F.wish, F.climb, F.pick, F.notice, F.guard, F.sorry, F.baby] });
}
