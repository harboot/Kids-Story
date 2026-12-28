// The film of scene 8 (docs/WATCH.md): the prince calls in the windy night, climbs,
// finds Dame Gothel waiting, drops into the thorn bush and walks away with his eyes
// shut. fall-scene.js plays the story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const FALL_FILM = Object.freeze({ call: 0, braid: 9, climb: 18, witch: 27, gone: 36, slide: 45, drop: 52, lost: 61, end: 74 });
const F = FALL_FILM;
/** [film seconds, story seconds]. */
export const FALL_FILM_MAP = Object.freeze([[0, 0], [9, 1.8], [18, 4], [27, 6.3], [36, 7.4], [45, 8.4], [52, 9.3], [53.8, 9.9], [61, 10.7], [74, 13]]);
export const fallStoryAt = timeMap(FALL_FILM_MAP);

export function createFallFilm({ at, start }) {
  const shots = [
    { at: F.call, look: [-1.1, 1.75, 2.05], angle: -2.2, distance: 2.2, height: 0.3 },
    { at: F.braid, look: [0, 5.2, 1.1], angle: -.5, distance: 8, height: -2.2 },
    { at: F.climb, look: [.06, 3.2, 1.5], angle: 1.5, distance: 4.2, height: 0.5 },
    { at: F.witch, look: [0, 9.4, .7], angle: .35, distance: 3.8, height: -0.6 },
    { at: F.gone, look: [.05, 4.9, 1.5], angle: 1.3, distance: 3.6, height: 0.3 },
    { at: F.slide, look: [.3, 2.8, 1.8], angle: 1, distance: 6, height: 0.5 },
    { at: F.drop, look: [.9, 1.2, 2.5], angle: .8, distance: 3.6, height: 0.8 },
    { at: F.lost, look: [2.3, 1.5, 3.8], angle: .7, distance: 3, height: 0.3 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.call, F.braid, F.climb, F.witch, F.gone, F.slide, F.drop, F.lost] });
}
