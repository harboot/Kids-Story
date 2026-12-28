// The film of scene 4 (docs/WATCH.md): Ibu wraps rice in a banana leaf and sends Samosir
// to take it to his father in the field. lunch-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const LUNCH_FILM = Object.freeze({ wrap: 0, tie: 10, call: 21, sniff: 31, hand: 42, field: 52, go: 62, end: 74 });
const F = LUNCH_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const LUNCH_FILM_MAP = Object.freeze([[0, 0], [10, 1.8], [21, 3.3], [31, 5], [42, 7.2], [52, 8.5], [62, 9.6], [74, 10.6]]);
export const lunchStoryAt = timeMap(LUNCH_FILM_MAP);

export function createLunchFilm({ at, start }) {
  const shots = [
    { at: F.wrap, look: [-5.03, 0.9, -3.27], angle: 0.05, distance: 2.9, height: 0.6 },
    { at: F.tie, look: [-4.9, 0.9, -3.2], angle: 0.05, distance: 3.2, height: 0.6 },
    { at: F.call, look: [-4.5, 0.95, -3.0], angle: -0.3, distance: 3.4, height: 0.55 },
    { at: F.sniff, look: [-4.2, 1.05, -2.97], angle: -0.25, distance: 2.5, height: 0.3 },
    { at: F.hand, look: [-4.7, 1.0, -3.25], angle: 0.1, distance: 2.9, height: 0.45 },
    { at: F.field, look: [-4.6, 1.0, -3.1], angle: 0.3, distance: 3.3, height: 0.55 },
    { at: F.go, look: [-4.6, 1.0, -3.0], angle: -0.1, distance: 3.8, height: 0.7 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.wrap, F.tie, F.call, F.sniff, F.hand, F.field, F.go] });
}
