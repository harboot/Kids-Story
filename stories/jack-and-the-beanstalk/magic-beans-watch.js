// The film of scene 2 (docs/WATCH.md): Jack meets the trader, sees the three beans,
// pockets them, gives up the cow and hurries home. magic-beans-scene.js plays the
// story's own steps; the film only says how fast.
import { createFilm, timeMap } from '../../core/story-watch.js';

/** When each part starts (seconds). */
export const MARKET_FILM = Object.freeze({ road: 0, meet: 9, praise: 17, offer: 25, shine: 33, deal: 41, rope: 49, pocket: 57, home: 65, end: 76 });
const F = MARKET_FILM;
/** [film seconds, story seconds (MARKET_STEPS)]. */
export const MARKET_FILM_MAP = Object.freeze([[0, 0], [9, 2.2], [17, 3.1], [25, 4.2], [33, 5.6], [41, 6.6], [49, 7.4], [57, 8.3], [65, 9.6], [76, 13.25]]);
export const marketStoryAt = timeMap(MARKET_FILM_MAP);

export function createMarketFilm({ at, start }) {
  const shots = [
    { at: F.road, look: [-.3, 1, 3.8], angle: .42, distance: 7, height: 3 },
    { at: F.meet, look: [0, 1.1, 1.6], angle: .7, distance: 5.2, height: 1.7 },
    { at: F.praise, look: [.2, 1.2, .9], angle: .95, distance: 4.4, height: 1.2 },
    { at: F.offer, look: [.3, 1.2, .5], angle: .95, distance: 3.8, height: 1 },
    { at: F.shine, look: [.3, 1.14, .52], angle: 1.08, distance: 3.6, height: 1.1 },
    { at: F.deal, look: [.1, 1.15, .7], angle: .9, distance: 3.9, height: 1.2 },
    { at: F.rope, look: [0, 1.1, 1.1], angle: .94, distance: 4.8, height: 1.5 },
    { at: F.pocket, look: [-.3, 1.1, 1], angle: .75, distance: 3.9, height: 1.2 },
    { at: F.home, look: [-.6, 1, 2.4], angle: .45, distance: 7.4, height: 2.8 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: [F.road, F.meet, F.praise, F.offer, F.shine, F.deal, F.rope, F.pocket, F.home], act: t => at(marketStoryAt(t)), start });
}
