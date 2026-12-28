// The film of scene 7 (docs/WATCH.md): Rapunzel walks into the quiet valley, builds her
// home, a sparrow comes to her hand and she sings. away-scene.js plays the story's own
// steps; the film says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const AWAY_FILM = Object.freeze({ walk: 0, stop: 10, work: 19, build: 28, home: 38, bird: 47, sing: 57, evening: 66, end: 76 });
const F = AWAY_FILM;
/** [film seconds, story seconds]. */
export const AWAY_FILM_MAP = Object.freeze([[0, 0], [10, 2.9], [19, 4.2], [28, 5.6], [38, 8], [47, 9], [57, 10.6], [66, 12.2], [76, 13.6]]);
export const awayStoryAt = timeMap(AWAY_FILM_MAP);

export function createAwayFilm({ at, start }) {
  const shots = [
    { at: F.walk, look: [3.4, 1.3, .3], angle: -1.2, distance: 5, height: .5 },
    { at: F.stop, look: [.4, 1.5, -.6], angle: -.75, distance: 2.1, height: 0.1 },
    { at: F.work, look: [-1.6, 1.3, -2.4], angle: .5, distance: 4.4, height: 0.6 },
    { at: F.build, look: [-2.9, 1.5, -2.8], angle: .85, distance: 4.8, height: 0.6 },
    { at: F.home, look: [-2.7, 1.5, -2.6], angle: .6, distance: 4.4, height: 0.5 },
    { at: F.bird, look: [-.65, 1.5, -.8], angle: .75, distance: 1.9, height: 0.1 },
    { at: F.sing, look: [-.75, 1.55, -.9], angle: .45, distance: 2.6, height: 0.15 },
    { at: F.evening, look: [-.9, 1.6, -1.1], angle: .55, distance: 3.6, height: 0.3 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, act: t => { at(t); }, start,
    captionTimes: [F.walk, F.stop, F.work, F.build, F.home, F.bird, F.sing, F.evening] });
}
