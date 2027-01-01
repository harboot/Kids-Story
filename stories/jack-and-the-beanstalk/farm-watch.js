// The film of scene 1 (docs/WATCH.md): a happy morning on the farm, no milk, Mother's
// worry, and a sad goodbye to the cow that turns into a brave wave. farm-scene.js plays
// its steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const FARM_FILM = Object.freeze({ home: 0, cow: 7.2, milk: 14, poor: 21.5, ask: 29, sad: 36.5, rope: 43, pat: 50, walk: 57, wave: 64.5, bye: 70.5, end: 78 });
const F = FARM_FILM;

export function createFarmFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [-.6, 1.35, .1], angle: .34, distance: 6.6, height: 2.2 },
    { at: F.cow, look: [.15, .95, .8], angle: .1, distance: 3.2, height: 1 },
    { at: F.milk, look: [-1, .85, 1], angle: .45, distance: 3.4, height: 1.2 },
    { at: F.poor, look: [-.95, 1.15, .9], angle: .15, distance: 3.3, height: 1 },
    { at: F.ask, look: [-.7, 1.15, .9], angle: .2, distance: 3.7, height: 1.05 },
    { at: F.sad, look: [-.2, .95, 1.35], angle: .05, distance: 2.8, height: 1.2 },
    { at: F.rope, look: [-.45, .95, .85], angle: -.3, distance: 3.4, height: 1.2 },
    { at: F.pat, look: [.1, 1, .8], angle: -.1, distance: 2.8, height: 1.05 },
    { at: F.walk, look: [.9, 1, 3.2], angle: 0, distance: 6.2, height: 1.4 },
    { at: F.wave, look: [1.6, 1.05, 4.9], angle: 3.02, distance: 4, height: .9 },
    { at: F.bye, look: [.5, 1.15, 2.7], angle: .3, distance: 6.3, height: 1.7 },
  ];
  return createFilm({ drift: .2, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
