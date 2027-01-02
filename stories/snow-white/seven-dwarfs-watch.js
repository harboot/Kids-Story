// The film of scene 5 (docs/WATCH.md): a day in the crystal mine, where we meet all seven by
// name, and the march home at sunset, not knowing who sleeps in their cottage.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const MINE_FILM = Object.freeze({ seven: 0, work: 7, oak: 13.5, moss: 20.5, pebble: 27.5, young: 34.5, tap: 41.5, cart: 48, sunset: 55, march: 62, bridge: 69.5, end: 78 });
const F = MINE_FILM;
/** What happens when. */
export const MINE_STEPS = Object.freeze({
  work: [.4, F.sunset], oak: [F.oak + .5, F.oak + 2.6], flint: [F.oak + 3.2, F.oak + 5.8], moss: [F.moss + .6, F.moss + 3], berry: [F.moss + 3, F.moss + 6.2], count: [F.pebble + .8, F.pebble + 5.4], pip: [F.young + .6, F.young + 3], spark: [F.young + 3, F.young + 5.6],
  roll: [F.cart + .8, F.cart + 5], cheer: [F.cart + 4, F.sunset - .3], call: [F.sunset + .8, F.sunset + 3.6], answer: [F.sunset + 3.4, F.sunset + 6.2], march: F.march, wave: [F.bridge + 1, F.bridge + 5],
});

export function createSevenDwarfsFilm({ start, reset, act }) {
  const shots = [
    { at: F.seven, look: [-.3, 1.1, -.9], angle: .1, distance: 9.2, height: 3.3 },
    { at: F.work, look: [-.4, 1.05, -1.9], angle: -.2, distance: 5.6, height: 1.6 },
    { at: F.oak, look: [-.4, .95, -1.55], angle: .05, distance: 6.6, height: 1.2 },
    { at: F.moss, look: [2.65, .95, 1.1], angle: .32, distance: 4.2, height: .8 },
    { at: F.pebble, look: [.25, .95, 1.65], angle: .75, distance: 3.3, height: .8 },
    { at: F.young, look: [-1.7, 1, -.5], angle: .1, distance: 5.6, height: .8 },
    { at: F.tap, look: [-1.9, .85, -1], angle: .55, distance: 3.6, height: 1 },
    { at: F.cart, look: [-4.4, .8, .4], angle: -.55, distance: 5.2, height: 1.6 },
    { at: F.sunset, look: [-.5, 1.05, .2], angle: .15, distance: 8, height: 2.4 },
    { at: F.march, look: [-.9, .9, -.4], angle: .48, distance: 7.2, height: 1.2 },
    { at: F.bridge, look: [-.1, .95, 7.8], angle: .9, distance: 7, height: 1.1 },
  ];
  return createFilm({ duration: F.end, shots, drift: .18, captionTimes: Object.values(F).slice(0, -1), start, reset, act });
}
