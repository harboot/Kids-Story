// The film of scene 5 (docs/WATCH.md): under the banyan Samosir sniffs the rice, looks
// round and eats until one grain is left. nibble-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const NIBBLE_FILM = Object.freeze({ walk: 0, sit: 9, sniff: 18, glance: 28, bite: 36, grain: 52, guilty: 62, end: 74 });
const F = NIBBLE_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const NIBBLE_FILM_MAP = Object.freeze([[0, 0], [9, 2.4], [18, 3.4], [28, 4.6], [36, 5.5], [46, 8.1], [52, 8.6], [62, 9.4], [74, 11.1]]);
export const nibbleStoryAt = timeMap(NIBBLE_FILM_MAP);

export function createNibbleFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [2.9, 1.3, 0.2], angle: -0.58, distance: 8, height: 1.4 },
    { at: F.sit, look: [0.35, 0.8, -0.55], angle: 0.1, distance: 3.2, height: 0.7 },
    { at: F.sniff, look: [0.35, 0.85, -0.45], angle: 0.05, distance: 2.4, height: 0.6 },
    { at: F.glance, look: [0.35, 0.8, -0.45], angle: 0.15, distance: 2.6, height: 0.7 },
    { at: F.bite, look: [0.4, 0.7, -0.4], angle: 0.35, distance: 2.3, height: 0.8 },
    { at: F.grain, look: [0.4, 0.55, -0.35], angle: 0.4, distance: 2.1, height: 0.95 },
    { at: F.guilty, look: [0.35, 0.8, -0.55], angle: 0.1, distance: 2.8, height: 0.65 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.walk, F.sit, F.sniff, F.glance, F.bite, F.grain, F.guilty] });
}
