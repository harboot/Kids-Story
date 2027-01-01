// The film of scene 1 (docs/WATCH.md): Aladdin brings the cloth through the bazaar, nearly
// drops it, throws it home, and sells the red silk with a dance. bazaar-scene.js plays its
// steps in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const BAZAAR_FILM = Object.freeze({ home: 0, jog: 8, wobble: 15, toss: 21.5, mother: 29, shopper: 36.5, silk: 43.5, basket: 51, pay: 58, together: 65, end: 73 });
const F = BAZAAR_FILM;

export function createBazaarFilm({ at, start }) {
  const shots = [
    { at: F.home, look: [.75, 1.6, .6], angle: -.2, distance: 7, height: 1.9 },
    { at: F.jog, look: [3.1, 1.3, 4.4], angle: -2.35, distance: 3.9, height: .75 },
    { at: F.wobble, look: [1, 1.4, 1.6], angle: .1, distance: 3.6, height: .5 },
    { at: F.toss, look: [0, 1.5, -1], angle: .25, distance: 4.9, height: .7 },
    { at: F.mother, look: [-1.35, 1.25, -.3], angle: .35, distance: 3.3, height: .45 },
    { at: F.shopper, look: [1.05, 1.25, -.3], angle: .12, distance: 4.5, height: .5 },
    { at: F.silk, look: [.1, 1.55, 0], angle: .22, distance: 4.5, height: .4 },
    { at: F.basket, look: [1.2, 1.35, .1], angle: .2, distance: 5.1, height: .8 },
    { at: F.pay, look: [.75, 1.3, -.05], angle: -.12, distance: 3.6, height: .45 },
    { at: F.together, look: [-1.45, 1.3, -.25], angle: .25, distance: 3.9, height: .5 },
  ];
  return createFilm({ drift: .18, duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), act: at, start });
}
