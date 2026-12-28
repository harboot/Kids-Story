// The film of scene 7 (docs/WATCH.md): Samosir runs home in tears, Ibu holds him and
// points to the highest hill as the clouds gather. warning-scene.js plays the steps.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const WARNING_FILM = Object.freeze({ run: 0, tell: 10, hug: 20, point: 31, climb: 42, look: 52, storm: 62, end: 74 });
const F = WARNING_FILM;
/** [film seconds, story seconds]; actions keep about their own speed. */
export const WARNING_FILM_MAP = Object.freeze([[0, 0], [7, 2.3], [20, 3.6], [31, 5.3], [42, 7], [52, 8.4], [62, 9.6], [74, 10.8]]);
export const warningStoryAt = timeMap(WARNING_FILM_MAP);

export function createWarningFilm({ at, start }) {
  const shots = [
    { at: F.run, look: [-8.2, 0.9, -11.4], angle: 2.6, distance: 4.6, height: 0.9 },
    { at: F.tell, look: [-6.1, 0.8, -10.9], angle: 2.85, distance: 2.8, height: 0.6 },
    { at: F.hug, look: [-5.9, 0.85, -10.85], angle: -2.75, distance: 2.6, height: 0.6 },
    { at: F.point, look: [-5.6, 1.3, -10.75], angle: 2.3, distance: 3.2, height: 0.4 },
    { at: F.climb, look: [-5.6, 1.3, -10.75], angle: 2.7, distance: 4, height: 0.6 },
    { at: F.look, look: [-4.7, 1.4, -11], angle: 3.14, distance: 5.4, height: 0.4 },
    { at: F.storm, look: [-4.7, 1.6, -11], angle: 2.9, distance: 6.6, height: 0.9 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.run, F.tell, F.hug, F.point, F.climb, F.look, F.storm] });
}
