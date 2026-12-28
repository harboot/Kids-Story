// The film of scene 10 (docs/WATCH.md): the storm throws the ship on the shore, Malin
// begs forgiveness and turns to stone as the sky clears. stone-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const STONE_FILM = Object.freeze({ storm: 0, wreck: 9, ashore: 20, kneel: 31, stone: 42, clear: 52, rest: 62, end: 74 });
const F = STONE_FILM;
/** [film seconds, story seconds]. */
export const STONE_FILM_MAP = Object.freeze([[0, 0], [9, 1.8], [20, 3.5], [31, 5.7], [42, 7.5], [52, 9.6], [62, 11.6], [74, 13.85]]);
export const stoneStoryAt = timeMap(STONE_FILM_MAP);

export function createStoneFilm({ at, start }) {
  const shots = [
    { at: F.storm, look: [5.28, 4.4, 6.72], angle: -0.52, distance: 16.4, height: 4.55 },
    { at: F.wreck, look: [2.43, 2.63, 3.58], angle: -0.72, distance: 9.45, height: 4.2 },
    { at: F.ashore, look: [0.16, 1.19, 1.05], angle: -0.71, distance: 6.54, height: 1.81 },
    { at: F.kneel, look: [-0.57, 0.8, 0.69], angle: -0.66, distance: 3.9, height: 1.36 },
    { at: F.stone, look: [-0.64, 0.69, 0.74], angle: -0.36, distance: 3.93, height: 1.13 },
    { at: F.clear, look: [-0.25, 0.94, 1.04], angle: -0.45, distance: 7.9, height: 2.23 },
    { at: F.rest, look: [-0.75, 0.8, 0.72], angle: -0.6, distance: 4.6, height: 1.3 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.storm, F.wreck, F.ashore, F.kneel, F.stone, F.clear, F.rest] });
}
