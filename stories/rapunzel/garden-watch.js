// The film of scene 1 (docs/WATCH.md): Mother longs for the leaves, Father climbs the
// wall and picks them, Dame Gothel catches him and lets him go home, a baby girl is born,
// and one day the witch carries her away. The acting is in garden-scene.js (GARDEN_STEPS),
// in the film's own seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each shot starts (seconds). At `notice`, `family`, `goodbye` and `taken` people change places in the dark. */
export const GARDEN_FILM = Object.freeze({ garden: 0, wish: 7, climb: 14.5, pick: 24, notice: 31, guard: 36.8, gulp: 42.3, sorry: 46, home: 52.5, family: 60.6, goodbye: 67, taken: 70.5, end: 79 });
const F = GARDEN_FILM;

export function createGardenFilm({ at, start }) {
  const shots = [
    // Over the bright leaves to Mother and Father behind the wall.
    { at: F.garden, look: [.9, .95, -2.3], angle: 1.85, distance: 3.6, height: 1, push: .2, drift: .12 },
    { at: F.wish, look: [-1.55, 1.3, -.5], angle: 1.45, distance: 2.9, height: .5 },
    { at: F.climb, look: [.95, 1.45, -1.65], angle: 2.72, distance: 3.5, height: 1.2, drift: .1 },
    { at: F.pick, look: [1.95, .8, -2.6], angle: 2.95, distance: 2.3, height: .95, push: .2 },
    { at: F.notice, look: [3.1, 1.2, -3.5], angle: -.85, distance: 3.9, height: 1.75 },
    { at: F.guard, look: [3.3, 1.55, -4.3], angle: .35, distance: 2.4, height: .85, push: .22 },
    { at: F.gulp, look: [2, 1.4, -2.35], angle: 1.75, distance: 1.8, height: .35, drift: .1 },
    { at: F.sorry, look: [2.75, 1.25, -3.45], angle: 1.5, distance: 3.6, height: 1.1 },
    { at: F.home, look: [3.95, 1.05, -2], angle: -.05, distance: 4.1, height: 1.75 },
    { at: F.family, look: [-.95, 1.2, .45], angle: .35, distance: 2.7, height: .55, push: .2 },
    { at: F.goodbye, look: [-1.15, 1.35, -3], angle: 1.6, distance: 2.4, height: .6, drift: .08 },
    { at: F.taken, look: [4.5, 1.3, -6.1], angle: 1.88, distance: 2.6, height: .8, drift: .12 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.garden, F.wish, F.climb, F.pick, F.notice, F.guard, F.sorry, F.home, F.family, F.goodbye] });
}
