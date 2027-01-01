// The film of scene 2 (docs/WATCH.md): the long road, the busy market, a trader in a big
// hat, three shining beans, a goodbye to the cow, and the run home. magic-beans-scene.js
// plays its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const MARKET_FILM = Object.freeze({ road: 0, market: 6.6, meet: 13.4, praise: 20, offer: 26.5, shine: 33, grow: 39.5, deal: 46, rope: 53, bag: 61, home: 67.5, end: 75 });
const F = MARKET_FILM;

export function createMarketFilm({ at, start }) {
  const shots = [
    { at: F.road, look: [-.6, 1, 8.4], angle: 2.75, distance: 4.6, height: 1 },
    { at: F.market, look: [-.3, 1.2, 2.2], angle: -.5, distance: 7.4, height: 2.5 },
    { at: F.meet, look: [0, 1.15, 1.1], angle: .3, distance: 4.9, height: 1.3 },
    { at: F.praise, look: [-.1, 1.15, .4], angle: .05, distance: 3.9, height: .9 },
    { at: F.offer, look: [.25, 1.2, .5], angle: .1, distance: 3.1, height: .8 },
    { at: F.shine, look: [.3, 1.1, .45], angle: .35, distance: 2.3, height: .9 },
    { at: F.grow, look: [.35, 1.35, .45], angle: -.1, distance: 3, height: .5 },
    { at: F.deal, look: [.2, 1.1, .5], angle: .25, distance: 2.9, height: .8 },
    { at: F.rope, look: [-.4, 1.05, .15], angle: .1, distance: 3.2, height: .8 },
    { at: F.bag, look: [-.3, 1, .85], angle: .75, distance: 2.7, height: .7 },
    { at: F.home, look: [-.7, 1.05, 2], angle: .1, distance: 6.6, height: 1.7 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
