// The film of scene 6 (docs/WATCH.md): the party boat brings Pinocchio and Wick to
// Playtime Island, they play until donkey ears pop out, and Pinocchio thinks of home.
// playtime-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const PLAYTIME_FILM = Object.freeze({ sea: 0, boat: 9, hop: 17, run: 26, climb: 36, play: 43, ears: 50, heehaw: 57, home: 64, end: 75 });
const F = PLAYTIME_FILM;
/** [film seconds, story seconds (PLAYTIME_STEPS)]. */
export const PLAYTIME_FILM_MAP = Object.freeze([[0, 0], [16, 3.4], [17, 3.6], [21, 4.4], [26, 5.2], [36, 7.4], [39, 7.9], [42, 8.1], [46, 8.3], [50, 9], [57, 10.4], [63, 10.9], [73, 12.4], [75, 13]]);
export const playtimeStoryAt = timeMap(PLAYTIME_FILM_MAP);

export function createPlaytimeFilm({ at, start, chirp, others, pinocchio: P, boat, dock }) {
  const shots = [
    { at: F.sea, look: [boat[0] + 3, 1.5, boat[1] - 3], angle: -.4, distance: 8.5, height: 4.6 },
    { at: F.boat, look: [boat[0], 1.6, boat[1]], angle: .35, distance: 6.8, height: 2.8 },
    { at: F.hop, look: [dock[0], 1.2, dock[1]], angle: .25, distance: 6.4, height: 2.8 },
    { at: F.run, look: [3.2, 1.2, .2], angle: .4, distance: 5.8, height: 4 },
    { at: F.climb, look: [P.x, 1.5, P.z], angle: .15, distance: 4.8, height: 2.9 },
    { at: F.play, look: [P.x - .5, 2, P.z], angle: -.2, distance: 4.4, height: 2.4 },
    { at: F.ears, look: [P.x, 2, P.z], angle: .3, distance: 3.2, height: .6 },
    { at: F.heehaw, look: [.1, 1.6, 2.5], angle: .1, distance: 4.6, height: 3 },
    { at: F.home, look: [-.8, 1.8, 2.3], angle: 1.3, distance: 6, height: 4.2 },
  ];

  function act(t, passed) {
    at(playtimeStoryAt(t));
    if (passed(F.run + 2) || passed(F.play + 2)) for (const one of others) if (!one.busy) one.onTap();
    if (passed(F.home + 4) && !chirp.busy) chirp.onTap();
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.sea, F.boat, F.hop, F.run, F.climb, F.play, F.ears, F.heehaw, F.home], act, start });
}
