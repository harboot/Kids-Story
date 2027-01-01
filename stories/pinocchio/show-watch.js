// The film of scene 4 (docs/WATCH.md): Pinocchio walks up to Bruno's theatre, dances
// with the puppets, and Bruno sneezes, cries with joy and gives him five gold coins.
// show-scene.js plays the story's own steps; the film says how fast and directs the faces.
import { createFilm, timeMap } from '../../core/story-watch.js';
import { hold } from '../../core/story-timeline.js';

/** When each part starts (seconds). */
export const SHOW_FILM = Object.freeze({ show: 0, walk: 6, curtain: 13, book: 19, dance: 27, sneeze: 37, sob: 46, gift: 53, coins: 59, home: 67, end: 75 });
const F = SHOW_FILM;
/** [film seconds, story seconds (SHOW_STEPS)]. */
export const SHOW_FILM_MAP = Object.freeze([[0, 0], [11.5, 2.4], [12.8, 2.5], [20, 2.8], [20.75, 3.5], [22.6, 3.9], [23.2, 4], [25, 4.6], [27, 4.8], [37.4, 6.6], [46, 9.3], [52.6, 10.2], [55.2, 11.2], [59.4, 11.38], [62.4, 12.65], [65.4, 12.8], [68.2, 13.8], [75, 14]]);
export const showStoryAt = timeMap(SHOW_FILM_MAP);

export function createShowFilm({ at, start, pinocchio, hero, bruno, chirp, puppets, audience, coins }) {
  const shots = [
    { at: F.show, look: [-.4, 1.7, 0], angle: -.05, distance: 8.2, height: 2.6 },
    { at: F.walk, look: [-1, 1.15, .6], angle: 1, distance: 4.4, height: 1.1 },
    { at: F.curtain, look: [0, 2.3, -2.6], angle: .15, distance: 5.6, height: .7 },
    { at: F.book, look: [-.6, 1.6, -1.8], angle: -.35, distance: 3.8, height: .5 },
    { at: F.dance, look: [0, 1.95, -2.4], angle: -.15, distance: 4.5, height: .5 },
    { at: F.sneeze, look: [2.1, 2.45, -2.5], angle: -.35, distance: 3.5, height: .3 },
    { at: F.sob, look: [2.1, 2.55, -2.5], angle: -.55, distance: 3.2, height: .25 },
    { at: F.gift, look: [1, 2, -2.4], angle: .1, distance: 4.2, height: .5 },
    { at: F.coins, look: [.6, 1.8, -2.3], angle: -.15, distance: 3.2, height: .45 },
    { at: F.home, look: [.3, 2, -2.2], angle: .1, distance: 6.4, height: 2.2 },
  ];
  const during = (t, [a, b], edge = .6) => hold(t, [a, b - edge], edge);

  function act(t, passed) {
    at(showStoryAt(t));
    if (passed(F.curtain + 1) || passed(F.dance + 4) || passed(F.home + 1)) for (const one of audience) one.onTap();
    if (passed(F.dance + 5) || passed(F.dance + 1)) for (const puppet of puppets) puppet.onTap();
    if (passed(F.home + 2)) pinocchio.onTap();
    if (passed(F.curtain + 2)) chirp.onTap();
    // Pinocchio stares up at the theatre, gasps at the curtains, laughs as he dances and thanks the bear.
    Object.assign(hero.travel, {
      up: .6 * during(t, [7, 19.6], 1) + .5 * during(t, [47, 66], 1), look: .5 * during(t, [6, 12], 1.2) * Math.sin(t * .9) + .55 * during(t, [38.4, 52], .8),
      joy: Math.max(during(t, [F.curtain + .6, 20], .5), during(t, [F.dance, 37.2], .5), during(t, [62.4, F.end + 2], .5)), talk: during(t, [63.4, 65.4], .2),
    });
    // Bruno claps in time with the dance, sneezes, sobs, and speaks as he gives the coins.
    Object.assign(bruno.travel, {
      clap: Math.max(during(t, [F.dance + 1, 36.6], .8), during(t, [69.4, F.end + 2], .8)), joy: Math.max(during(t, [F.curtain, 36], .8), during(t, [50, F.end + 2], .8)),
      talk: Math.max(during(t, [14.4, 17.6], .2), during(t, [59.2, 64.6], .2)), look: -.5 * during(t, [20, 36.6], 1),
    });
    Object.assign(chirp.act, { cheer: during(t, [F.dance + 1, 36], .5), look: .4 * during(t, [20, F.end + 2], 1) });
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.show, F.walk, F.curtain, F.book, F.dance, F.sneeze, F.sob, F.gift, F.coins], act, start });
}
