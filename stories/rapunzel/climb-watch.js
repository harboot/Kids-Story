// The film of scene 4 (docs/WATCH.md): the witch goes home, the prince peeks from the
// bush, calls up, and climbs the golden braid. climb-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const CLIMB_FILM = Object.freeze({ leave: 0, pull: 9, peek: 18, step: 26, call: 34, window: 42, braid: 50, climb: 60, end: 73 });
const F = CLIMB_FILM;
/** [film seconds, story seconds]. */
export const CLIMB_FILM_MAP = Object.freeze([[0, 0], [9, 1.2], [18, 2.8], [26, 4], [34, 5.1], [42, 6.4], [50, 7.4], [56, 9], [60, 9.4], [73, 12]]);
export const climbStoryAt = timeMap(CLIMB_FILM_MAP);

export function createClimbFilm({ at, start }) {
  const shots = [
    { at: F.leave, look: [-1.8, 1.6, 2.4], angle: -.95, distance: 4.4, height: 0.5 },
    { at: F.pull, look: [0, 6.4, .8], angle: -.2, distance: 8, height: -0.3 },
    { at: F.peek, look: [-3.85, 1.3, 2.85], angle: 1.6, distance: 2.6, height: 0.45 },
    { at: F.step, look: [-1.6, 1.6, 2.3], angle: 1.2, distance: 3.6, height: 0.4 },
    { at: F.call, look: [-1.1, 1.8, 2.05], angle: 1.5, distance: 3, height: 0.2 },
    { at: F.window, look: [0, 9.3, .45], angle: -.35, distance: 2.8, height: 0.1 },
    { at: F.braid, look: [0, 5, 1], angle: .5, distance: 9, height: -0.5 },
    { at: F.climb, look: [.06, 2.8, 1.5], angle: 1.55, distance: 4.4, height: 0.7 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.leave, F.pull, F.peek, F.step, F.call, F.window, F.braid, F.climb] });
}
