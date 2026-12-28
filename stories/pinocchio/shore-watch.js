// The film of scene 7 (docs/WATCH.md): Chirp brings the news, Big Blue rises far out,
// and Pinocchio dives in and swims to look for Geppetto.
// shore-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const SHORE_FILM = Object.freeze({ night: 0, chirp: 8, news: 18, whale: 27, spout: 33, point: 40, dive: 46, swim: 55, far: 65, end: 75 });
const F = SHORE_FILM;
/** [film seconds, story seconds (SHORE_STEPS)]. */
export const SHORE_FILM_MAP = Object.freeze([[0, 0], [8, 2], [18, 3.6], [22, 4.2], [29, 5.4], [33, 5.6], [40, 6.6], [46, 7.6], [63, 11], [75, 13]]);
export const shoreStoryAt = timeMap(SHORE_FILM_MAP);

export function createShoreFilm({ at, start, crab, moon, pinocchio: P, whale: W }) {
  const shots = [
    { at: F.night, look: [P.x, 1.4, P.z], angle: .5, distance: 5.4, height: 1.8 },
    { at: F.chirp, look: [2.8, 1, 0], angle: .25, distance: 5.6, height: 1.8 },
    { at: F.news, look: [2, 1.1, -1.3], angle: -.1, distance: 4.4, height: 1.1 },
    { at: F.whale, look: [W.x, 2, W.z], angle: .2, distance: 16, height: 3 },
    { at: F.spout, look: [W.x, 3, W.z + 2], angle: -.25, distance: 13, height: 2.6 },
    { at: F.point, look: [P.x, 1.6, P.z], angle: .35, distance: 3.6, height: .7 },
    { at: F.dive, look: [P.x, .7, P.z - 3], angle: .5, distance: 5.8, height: 2 },
    { at: F.swim, look: [P.x, .4, P.z - 11], angle: .15, distance: 6.4, height: 2 },
    { at: F.far, look: [-1, 1.4, -22], angle: .1, distance: 12, height: 3 },
  ];

  function act(t, passed) {
    at(shoreStoryAt(t));
    if (passed(F.night + 3)) moon.onTap();
    if (passed(F.chirp + 5) && !crab.busy) crab.onTap();
  }

  return createFilm({ drift: .16, duration: F.end, shots, captionTimes: [F.night, F.chirp, F.news, F.whale, F.spout, F.point, F.dive, F.swim, F.far], act, start });
}
