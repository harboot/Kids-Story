// The film of scene 10 (docs/WATCH.md): they ride home, her parents run to hug her,
// welcome the prince, the lanterns light and everyone celebrates. home-scene.js plays
// the story's own steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const HOME_FILM = Object.freeze({ ride: 0, notice: 12, hug: 20, down: 30, welcome: 39, lights: 49, dance: 59, together: 69, end: 78 });
const F = HOME_FILM;
/** [film seconds, story seconds]. */
export const HOME_FILM_MAP = Object.freeze([[0, 0], [12, 2.7], [18, 5.2], [30, 5.8], [39, 7.4], [49, 9.1], [59, 10.4], [69, 12.4], [78, 13.5]]);
export const homeStoryAt = timeMap(HOME_FILM_MAP);

export function createHomeFilm({ at, start }) {
  const shots = [
    { at: F.ride, look: [-.6, 2, 6], angle: 2.4, distance: 4.4, height: 0.3 },
    { at: F.notice, look: [-3.4, 1.45, .1], angle: 1.25, distance: 3.4, height: 0.3 },
    { at: F.hug, look: [-1.6, 1.5, .73], angle: 1.55, distance: 2.4, height: 0.1 },
    { at: F.down, look: [-.4, 1.5, 2], angle: 1.6, distance: 3.2, height: .4 },
    { at: F.welcome, look: [-1.4, 1.45, .95], angle: 1.35, distance: 3.2, height: 0.2 },
    { at: F.lights, look: [-1.4, 2.15, .4], angle: 1.4, distance: 3.8, height: -0.2 },
    { at: F.dance, look: [-.9, 1.5, 1.1], angle: 1.45, distance: 3, height: 0.3 },
    { at: F.together, look: [-1.4, 1.7, .5], angle: 1.3, distance: 4.4, height: 0.6 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.ride, F.notice, F.hug, F.down, F.welcome, F.lights, F.dance, F.together] });
}
