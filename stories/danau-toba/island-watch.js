// The film of scene 10 (docs/WATCH.md): sunrise over Samosir Island, the golden fish leaps
// to greet Samosir and the neighbours row in. island-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const ISLAND_FILM = Object.freeze({ dawn: 0, boy: 10, fish: 20, hello: 29, boats: 40, welcome: 52, promise: 61, end: 72 });
const F = ISLAND_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const ISLAND_FILM_MAP = Object.freeze([[0, 0], [10, 3.4], [20, 4.9], [22, 5.3], [23.3, 6.6], [32, 7.8], [33.3, 9.1], [51, 10.6], [61, 11.8], [72, 12.8]]);
export const islandStoryAt = timeMap(ISLAND_FILM_MAP);

export function createIslandFilm({ at, start }) {
  const shots = [
    { at: F.dawn, look: [-0.5, 1.3, 0.2], angle: 2.35, distance: 8, height: 1.9 },
    { at: F.boy, look: [-0.72, 1.15, 0], angle: 1.95, distance: 2.6, height: 0.4 },
    { at: F.fish, look: [0.6, 0.95, -0.15], angle: 0.3, distance: 4, height: 0.8 },
    { at: F.hello, look: [0.65, 1.0, -0.2], angle: 0.12, distance: 4.1, height: 0.75 },
    { at: F.boats, look: [-1.9, 0.85, -2.2], angle: -0.02, distance: 5, height: 1.15 },
    { at: F.welcome, look: [-1.4, 1.0, -1.4], angle: 0.15, distance: 5.4, height: 1.4 },
    { at: F.promise, look: [-0.72, 1.15, 0], angle: 1.7, distance: 3.6, height: 0.7 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.dawn, F.boy, F.fish, F.hello, F.boats, F.welcome, F.promise] });
}
