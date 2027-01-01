// The film of scene 5 (docs/WATCH.md): Pinocchio plays with a squirrel and skips through the
// woods, Stella asks about school, he fibs and his nose grows, then he says sorry and it pops
// back. treehouse-scene.js plays the story's own steps; the film says how fast and directs the faces.
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold, smooth } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const TREEHOUSE_FILM = Object.freeze({ woods: 0, skip: 7, stella: 17, ask: 26, lie: 33, grow: 39, birds: 46.6, sorry: 53.5, home: 63, end: 72.5 });
const F = TREEHOUSE_FILM;
/** [film seconds, story seconds (TREEHOUSE_STEPS)]: he skips and she glides at their own pace, and the talk takes its time. */
export const TREEHOUSE_FILM_MAP = Object.freeze([[0, 0], [1.8, .4], [7.2, .6], [15.8, 3.5], [17.4, 3.6], [25, 5.5], [27.2, 6], [33.2, 6.4], [54.2, 11.4], [63.6, 13], [72.5, 14.2]]);
/** Seconds after the lie at which the nose grows: slower than in play. */
export const FILM_GROW = Object.freeze([6.2, 9.4, 13.8, 16]);
/** Seconds after "I am sorry" at which the nose pops back. */
export const FILM_POP = 9.4;
export const treehouseStoryAt = timeMap(TREEHOUSE_FILM_MAP);

export function createTreehouseFilm({ at, start, chirp, oak, others, hero, fairy, pinocchio: P, stella: S, nose }) {
  const along = d => [P.x + Math.sin(P.yaw) * d, 1.45, P.z + Math.cos(P.yaw) * d];
  const shots = [
    { at: F.woods, look: [-4, 1.5, -1.5], angle: .95, distance: 4.3, height: .8 },
    { at: F.skip, look: [-1.5, 1.15, 1.9], angle: .1, distance: 5.2, height: 1.1 },
    { at: F.stella, look: [S.x + .1, 2.9, S.z], angle: -.2, distance: 5, height: .3 },
    { at: F.ask, look: [-.25, 1.75, 1.45], angle: .25, distance: 4, height: .5 },
    { at: F.lie, look: along(.1), angle: nose + .7, distance: 1.9, height: .1 },
    { at: F.grow, look: along(.5), angle: nose + 1.15, distance: 2.7, height: .2 },
    { at: F.birds, look: along(.85), angle: nose + 1.45, distance: 3.2, height: .35 },
    { at: F.sorry, look: along(.65), angle: nose + 1.05, distance: 3.1, height: .3 },
    { at: F.home, look: [-.15, 1.75, 1.5], angle: .3, distance: 4.8, height: .9 },
  ];
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge), grown = k => F.lie + .2 + FILM_GROW[k], gasp = (t, k) => during(t, [grown(k) - .05, grown(k) + 1], .3);

  function act(t, passed) {
    at(treehouseStoryAt(t));
    if (passed(4.4) && !oak.busy) oak.onTap(); // she pops out once more
    if (passed(F.skip + 3) || passed(F.home + 3)) for (const one of others) if (!one.busy) one.onTap();
    if (passed(F.skip + 6) && !chirp.busy) chirp.onTap();
    // Pinocchio laughs at the squirrel, gapes at Stella, fibs with his eyes turned away,
    // gasps each time his nose grows, hangs his head, and laughs when it is small again.
    Object.assign(hero.travel, {
      up: .25 * during(t, [.3, 6.4], .8) + .75 * during(t, [17.4, 25.4], 1.2) + .3 * during(t, [25, 33], 1) + .4 * during(t, [34.4, 38.6], .5) - .45 * during(t, [56.6, 63], .8) + .35 * during(t, [64.4, F.end + 2], .8),
      look: -.7 * during(t, [17, 33.4], 1.2) + .55 * during(t, [34.2, 38.8], .6) - .5 * during(t, [57, 62.8], .8) - .6 * during(t, [64.4, F.end + 2], .8),
      tilt: .7 * during(t, [1, 5], .7),
      joy: Math.max(during(t, [1.8, 15.6], .6), .7 * during(t, [18, 24], .7), gasp(t, 0), gasp(t, 1), gasp(t, 2), gasp(t, 3), during(t, [63.7, F.end + 2], .3)),
      sad: Math.max(...[0, 1, 2].map(k => .8 * during(t, [grown(k) + 1, grown(k + 1) - .1], .5)), during(t, [grown(3) + 1, 63.5], .5)),
      talk: Math.max(during(t, [33.3, 35.8], .2), during(t, [57.2, 59], .2), during(t, [59.8, 61.8], .2)),
      wave: Math.max(during(t, [2.6, 4.8], .5), during(t, [67.4, 71], .6)),
    });
    // Stella bends to ask, waits for the truth with her hands together, then opens her arms and lights the way.
    Object.assign(fairy.act, {
      talk: Math.max(during(t, [26.8, 29.8], .2), during(t, [65, 67.4], .2)), open: Math.max(.6 * during(t, [20, 25], 1), during(t, [64, 68], .7)),
      point: .7 * during(t, [27, 30.4], .7) + during(t, [68.4, F.end + 2], .8), clasp: during(t, [36, 63.2], 1.1), look: .8 * during(t, [24.6, 68.4], 1),
    });
    fairy.root.rotation.y = S.yaw + .45 * smooth((t - 24) / 2); // she turns to face him
    Object.assign(chirp.act, { look: -.6 * during(t, [26, F.end + 2], 1), cheer: during(t, [63.8, 70], .5), talk: gasp(t, 1) });
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.woods, F.skip, F.stella, F.ask, F.lie, F.grow, F.birds, F.sorry, F.home], act, start });
}
