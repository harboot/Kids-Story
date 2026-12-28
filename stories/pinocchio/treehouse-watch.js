// The film of scene 5 (docs/WATCH.md): Pinocchio skips through the woods, Stella asks
// about school, he fibs and his nose grows, then he says sorry and it pops back.
// treehouse-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const TREEHOUSE_FILM = Object.freeze({ woods: 0, skip: 8, stella: 22, ask: 30, lie: 37, grow: 43, birds: 49, sorry: 55, home: 65, end: 75 });
const F = TREEHOUSE_FILM;
/** [film seconds, story seconds (TREEHOUSE_STEPS)]. */
export const TREEHOUSE_FILM_MAP = Object.freeze([[0, 0], [8, .6], [22, 3.5], [30, 5.5], [33, 6], [37, 6.4], [55, 11.4], [65, 13], [75, 14.2]]);
/** Seconds after the lie at which the nose grows: slower than in play. */
export const FILM_GROW = Object.freeze([2, 6, 10, 14]);
export const treehouseStoryAt = timeMap(TREEHOUSE_FILM_MAP);

export function createTreehouseFilm({ at, start, chirp, others, pinocchio: P, stella: S, nose }) {
  const along = d => [P.x + Math.sin(P.yaw) * d, 1.45, P.z + Math.cos(P.yaw) * d];
  const shots = [
    { at: F.woods, look: [-2, 1.5, 1.2], angle: -.4, distance: 7.4, height: 2 },
    { at: F.skip, look: [-1.6, 1.2, 2], angle: .1, distance: 6, height: 1.4 },
    { at: F.stella, look: [S.x, 2.4, S.z], angle: -.25, distance: 5.4, height: .8 },
    { at: F.ask, look: [-.2, 1.5, 1.5], angle: .2, distance: 4.6, height: .7 },
    { at: F.lie, look: along(.15), angle: nose + .8, distance: 2.2, height: .15 },
    { at: F.grow, look: along(.5), angle: nose + 1.15, distance: 3, height: .25 },
    { at: F.birds, look: along(.8), angle: nose + 1.45, distance: 3.8, height: .4 },
    { at: F.sorry, look: along(.2), angle: nose + .75, distance: 3, height: .4 },
    { at: F.home, look: [-.1, 1.7, 1.5], angle: .3, distance: 5.8, height: 1.3 },
  ];

  function act(t, passed) {
    at(treehouseStoryAt(t));
    if (passed(F.woods + 3) || passed(F.home + 3)) for (const one of others) if (!one.busy) one.onTap();
    if (passed(F.skip + 6) && !chirp.busy) chirp.onTap();
  }

  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.woods, F.skip, F.stella, F.ask, F.lie, F.grow, F.birds, F.sorry, F.home], act, start });
}
