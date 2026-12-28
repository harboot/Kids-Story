// The film of scene 1 (docs/WATCH.md): Toba casts, waits by the misty river and lands a
// golden fish in his basket. fishing-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FISHING_FILM = Object.freeze({ river: 0, cast: 9, wait: 20, bite: 31, land: 40, look: 52, smile: 62, end: 74 });
const F = FISHING_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const FISHING_FILM_MAP = Object.freeze([[0, 0], [9, 1.8], [11, 3.2], [31, 4.6], [33.6, 6.8], [52, 7.6], [62, 8.8], [74, 10.9]]);
export const fishingStoryAt = timeMap(FISHING_FILM_MAP);

export function createFishingFilm({ at, start }) {
  const shots = [
    { at: F.river, look: [0.2, 0.7, 1.4], angle: 1.25, distance: 7.6, height: 1.9 },
    { at: F.cast, look: [-0.85, 1.25, 0.75], angle: 1.15, distance: 3.4, height: 0.6 },
    { at: F.wait, look: [0.45, 0.4, 0.8], angle: 1.0, distance: 4.4, height: 1.1 },
    { at: F.bite, look: [0.2, 0.8, 0.8], angle: 0.9, distance: 4.2, height: 0.9 },
    { at: F.land, look: [-0.45, 0.75, 1.2], angle: 0.7, distance: 3.2, height: 0.9 },
    { at: F.look, look: [-0.8, 1.2, 1.0], angle: 0.62, distance: 2.8, height: 0.5 },
    { at: F.smile, look: [-0.75, 1.15, 1.0], angle: 0.55, distance: 3, height: 0.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.river, F.cast, F.wait, F.bite, F.land, F.look, F.smile] });
}
