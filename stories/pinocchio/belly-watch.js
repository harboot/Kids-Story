// The film of scene 8 (docs/WATCH.md): inside Big Blue, Pinocchio finds Geppetto,
// they hug, and a tickle makes the whale sneeze them out.
// belly-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const BELLY_FILM = Object.freeze({ inside: 0, walk: 8, myBoy: 20, hug: 26, safe: 35, feather: 42, tickle: 50, sneeze: 57, out: 66, end: 75 });
const F = BELLY_FILM;
/** [film seconds, story seconds (BELLY_STEPS)]. */
export const BELLY_FILM_MAP = Object.freeze([[0, 0], [8, .3], [20, 3.6], [22, 3.8], [26, 4.4], [44, 7.8], [57, 9], [75, 13]]);
export const bellyStoryAt = timeMap(BELLY_FILM_MAP);

export function createBellyFilm({ at, start, chirp, candle, fish, tickle, pinocchio: P, boat: B }) {
  const shots = [
    { at: F.inside, look: [-.6, 1.4, -1.2], angle: -.2, distance: 5.4, height: 1.4 },
    { at: F.walk, look: [-2.8, 1.4, -.2], angle: -.9, distance: 4.4, height: .8 },
    { at: F.myBoy, look: [-.6, 1.3, -1.2], angle: -.3, distance: 3.6, height: .7 },
    { at: F.hug, look: [-.4, 1.5, -1.2], angle: .25, distance: 3.2, height: .5 },
    { at: F.safe, look: [-.3, 1.4, -1.4], angle: -.15, distance: 3.6, height: .8 },
    { at: F.feather, look: [P.x, 1.3, P.z], angle: .35, distance: 3, height: .5 },
    { at: F.tickle, look: [0, 1.6, -1], angle: .35, distance: 4.4, height: 1.1 },
    { at: F.sneeze, look: [-2, 1.6, -1], angle: -.3, distance: 6, height: 1.4 },
    { at: F.out, look: [B.x, 1.3, B.z], angle: -.35, distance: 5, height: 1.2 },
  ];

  function act(t, passed) {
    at(bellyStoryAt(t));
    if (passed(F.inside + 3)) candle.onTap();
    if (passed(F.walk + 4)) fish.onTap();
    if (passed(F.safe + 2) && !chirp.busy) chirp.onTap();
    if (passed(F.tickle)) tickle(false);
  }

  return createFilm({ drift: .16, duration: F.end, shots, captionTimes: [F.inside, F.walk, F.myBoy, F.hug, F.safe, F.feather, F.tickle, F.sneeze, F.out], act, start });
}
