// The film of scene 4 (docs/WATCH.md): Pinocchio walks up to Bruno's theatre, dances
// with the puppets, and Bruno sneezes, cries with joy and gives him five gold coins.
// show-scene.js plays the story's own steps; the film only says how fast.
import { createFilm } from '../../core/story-watch.js';
import { timeMap } from './time-map.js';

/** When each part starts (seconds). */
export const SHOW_FILM = Object.freeze({ show: 0, walk: 6, curtain: 13, book: 19, dance: 27, sneeze: 37, sob: 46, gift: 53, coins: 59, home: 67, end: 75 });
const F = SHOW_FILM;
/** [film seconds, story seconds (SHOW_STEPS)]. */
export const SHOW_FILM_MAP = Object.freeze([[0, 0], [13, 2.4], [17, 2.8], [19, 3.5], [22, 3.9], [24, 4], [26, 4.6], [27, 4.8], [37, 6.6], [46, 9.3], [53, 10.2], [58, 11.2], [65, 12.7], [68, 13], [73, 13.8], [75, 14]]);
export const showStoryAt = timeMap(SHOW_FILM_MAP);

export function createShowFilm({ at, start, pinocchio, puppets, audience, coins }) {
  const shots = [
    { at: F.show, look: [-.4, 1.6, .4], angle: -.05, distance: 9.4, height: 3.8 },
    { at: F.walk, look: [-.8, 1.1, 1], angle: 1, distance: 5.2, height: 1.6 },
    { at: F.curtain, look: [0, 2.3, -2.6], angle: .15, distance: 6.2, height: .9 },
    { at: F.book, look: [-.7, 1.6, -1.9], angle: -.35, distance: 4.6, height: .7 },
    { at: F.dance, look: [0, 2, -2.4], angle: -.15, distance: 5.6, height: .8 },
    { at: F.sneeze, look: [2, 2.5, -2.5], angle: -.35, distance: 4.6, height: .5 },
    { at: F.sob, look: [1.9, 2.4, -2.5], angle: -.05, distance: 4.6, height: 2.2 },
    { at: F.gift, look: [1, 2, -2.4], angle: .1, distance: 4.8, height: .7 },
    { at: F.coins, look: [.6, 1.8, -2.3], angle: -.15, distance: 4, height: .7 },
    { at: F.home, look: [0, 2, -2], angle: .1, distance: 7.6, height: 4.4 },
  ];

  function act(t, passed) {
    at(showStoryAt(t));
    if (passed(F.walk + 1) || passed(F.dance + 4) || passed(F.home + 1)) for (const one of audience) if (!one.busy) one.onTap();
    if (passed(F.dance + 5)) for (const puppet of puppets) if (!puppet.busy) puppet.onTap();
    if (passed(F.coins + 2)) coins.onTap();
    if (passed(F.home + 2) && !pinocchio.busy) pinocchio.onTap();
  }

  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: [F.show, F.walk, F.curtain, F.book, F.dance, F.sneeze, F.sob, F.gift, F.coins], act, start });
}
