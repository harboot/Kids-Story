// The film of scene 8 (docs/WATCH.md): in the pouring rain Ibu and Samosir cross the
// bamboo bridge and climb above the rising water. flood-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FLOOD_FILM = Object.freeze({ rain: 0, bridge: 8, back: 15, climb: 22, turn: 30, rise: 43, safe: 58, end: 74 });
const F = FLOOD_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const FLOOD_FILM_MAP = Object.freeze([[0, 0], [8, 0.6], [15, 3.2], [22, 4.8], [30, 7.6], [43, 8.6], [58, 9.6], [74, 10.6]]);
export const floodStoryAt = timeMap(FLOOD_FILM_MAP);

export function createFloodFilm({ at, start }) {
  const shots = [
    { at: F.rain, look: [-1.3, 0.9, -3.3], angle: 1.3, distance: 4.4, height: 1.4 },
    { at: F.bridge, look: [0.2, 1.1, -3.5], angle: 0.6, distance: 4.4, height: 1.4 },
    { at: F.back, look: [4.8, 1, -4.1], angle: 1.3, distance: 5, height: 2 },
    { at: F.climb, look: [8.1, 2.9, -7.5], angle: -2, distance: 5, height: 3.6 },
    { at: F.turn, look: [8.9, 4.2, -8.3], angle: -2, distance: 4.4, height: 1.4 },
    { at: F.rise, look: [8.8, 4, -8.2], angle: 1.6, distance: 5, height: 2.4 },
    { at: F.safe, look: [8.8, 4, -8.2], angle: 1.6, distance: 6, height: 3.2 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.rain, F.bridge, F.back, F.climb, F.turn, F.rise, F.safe] });
}
