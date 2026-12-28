// The film of scene 9 (docs/WATCH.md): the boat breaks on the big waves, Pinocchio
// swims to Geppetto, takes him on his back and brings him to the shore.
// swim-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const SWIM_FILM = Object.freeze({ sea: 0, waves: 8, crack: 16, help: 23, climb: 31, away: 39, chirp: 47, dolphins: 56, shore: 65, end: 75 });
const F = SWIM_FILM;
/** [film seconds, story seconds (SWIM_STEPS)]. */
export const SWIM_FILM_MAP = Object.freeze([[0, 0], [8, .5], [15, 1.7], [17, 1.9], [20, 2.9], [23, 3], [31, 4.4], [39, 5.6], [41, 5.8], [53, 8.2], [57, 8.8], [66, 11], [75, 13.5]]);
export const swimStoryAt = timeMap(SWIM_FILM_MAP);

export function createSwimFilm({ at, start, boat: B, meet: M, chirp: C, village: V }) {
  const shots = [
    { at: F.sea, look: [B.x, .9, B.z], angle: .5, distance: 7.4, height: 3 },
    { at: F.waves, look: [B.x, 1, B.z], angle: .8, distance: 6.4, height: 2.8 },
    { at: F.crack, look: [B.x + .6, .8, B.z - .6], angle: .9, distance: 6.6, height: 2.9 },
    { at: F.help, look: [-3.6, .6, -.6], angle: 1.1, distance: 5.2, height: 2.3 },
    { at: F.climb, look: [M.x, .7, M.z], angle: 1.4, distance: 4.4, height: 2 },
    { at: F.away, look: [-1.6, .7, -.8], angle: 1.4, distance: 5.2, height: 2.1 },
    { at: F.chirp, look: [C.x / 2, .9, C.z / 2], angle: -.4, distance: 5.4, height: 2.5 },
    { at: F.dolphins, look: [2.2, .8, -1.8], angle: -.6, distance: 8, height: 3 },
    { at: F.shore, look: [V.x, 1.4, V.z], angle: -.54, distance: 7.4, height: 2.7 },
  ];
  return createFilm({ drift: .16, duration: F.end, shots, captionTimes: [F.sea, F.waves, F.crack, F.help, F.climb, F.away, F.chirp, F.dolphins, F.shore], act: t => at(swimStoryAt(t)), start });
}
